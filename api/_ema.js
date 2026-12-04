// EMA Lightning (Türkçe TTS) — Node sunucu motoru.
// mrfakename/ema-lightning-webgpu tarayıcı sürümünün (Apache-2.0) Node portu:
// normalizer-tr (WASM) + üç ONNX grafiği, onnxruntime-web'in WASM arka ucuyla çalışır.
import fs from 'fs';
import path from 'path';
import * as ort from 'onnxruntime-web';

const RATE = 48000, MAX_WORD_FRAMES = 250, MAX_FRAMES = 3000;
let S = null, meta = null, stoi = null, norm = null, loading = null;

const enc = new TextEncoder(), dec = new TextDecoder();
function normalize(text) {
    const b = enc.encode(text);
    const p = norm.alloc(b.length);
    new Uint8Array(norm.memory.buffer, p, b.length).set(b);
    const o = norm.normalize(p, b.length);
    norm.dealloc(p, b.length);
    if (!o) return text;
    return dec.decode(new Uint8Array(norm.memory.buffer, o, norm.out_len()).slice());
}
const TURKISH = new Set('çğıöşüÇĞİÖŞÜ');
const TYPO = { '’': "'", '‘': "'", 'ʼ': "'", '´': "'", '`': "'", '“': '"', '”': '"', '„': '"', '«': '"', '»': '"',
    '–': '-', '—': '-', '−': '-', '…': '...' };
const UNSAFE = /[\x00-\x08\x0b-\x1f\x7f-\x9f؜‎‏‪-‮⁦-⁩]/g;
function blocks(text) {
    const out = []; let block = [], size = 0;
    for (const w of text.split(/\s+/).filter(Boolean)) {
        const n = enc.encode(w).length + 1;
        if (block.length && size + n > 8192) { out.push(block.join(' ')); block = []; size = 0; }
        block.push(w); size += n;
    }
    if (block.length) out.push(block.join(' '));
    return out;
}
function alphabet(text) {
    text = [...text].map(c => TYPO[c] ?? c).join('').replaceAll('İ', 'i').replaceAll('I', 'ı').toLowerCase();
    let out = '';
    for (let ch of text) {
        if (!TURKISH.has(ch)) ch = ch.normalize('NFKD').replace(/\p{M}/gu, '');
        out += ch && [...ch].every(c => stoi.has(c)) ? ch : ' ';
    }
    return out.replace(/\s+/g, ' ').trim();
}
function frontend(text) {
    text = text.replace(UNSAFE, ' ');
    if (!text.trim()) return '';
    return alphabet(blocks(text).map(normalize).join(' '));
}

const CUTS = [[/[.!?]+["')]*(?= )/g, 0.25], [/[,;:](?= )/g, 0.12], [/\S(?= )/g, 0.12]];
function finish(p) {
    if (/[.!?]$/.test(p.replace(/["')]+$/, ''))) return p;
    return p.replace(/[,;:\- ]+$/, '') + '.';
}
function chunk(text, speed) {
    const limit = Math.floor(Math.min(250, 18 * 10 * speed));
    const pieces = []; let rest = text.trim();
    while (rest) {
        let cut = rest.length, pause = 0;
        if (rest.length > limit) {
            cut = limit;
            const win = rest.slice(0, limit + 1);
            for (const [re, gap] of CUTS) {
                const ends = [...win.matchAll(re)].map(m => m.index + m[0].length);
                if (ends.length) { cut = ends[ends.length - 1]; pause = gap; break; }
            }
        }
        const piece = rest.slice(0, cut).trim(); rest = rest.slice(cut).trim();
        if (/\p{L}/u.test(piece)) pieces.push([finish(piece), pause]);
    }
    if (pieces.length) pieces[pieces.length - 1][1] = 0;
    return pieces;
}

function rng(seed) {
    let a = seed >>> 0;
    const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) + 1) / 4294967297; };
    return () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
}
const roundHalfEven = x => { const r = Math.round(x); return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r; };
const i64 = (arr) => new ort.Tensor('int64', BigInt64Array.from(arr, BigInt), [1, arr.length]);

async function speakPiece(text, speed, seed) {
    const chars = [...text];
    const ids = chars.map(c => stoi.get(c) ?? 1);
    const starts = []; chars.forEach((c, i) => { if (c !== ' ' && (i === 0 || chars[i - 1] === ' ')) starts.push(i); });
    if (!starts.length) starts.push(0);
    const bounds = [0, ...starts.slice(1), chars.length];
    const cw = [], wstart = [];
    for (let w = 0; w + 1 < bounds.length; w++) for (let i = bounds[w]; i < bounds[w + 1]; i++) { cw.push(w); wstart.push(bounds[w]); }
    const L = ids.length;
    const t1 = await S.text.run({ ids: i64(ids) });
    const h = t1.h, dur = Float32Array.from(t1.dur.data, d => d / speed);
    const nW = cw[L - 1] + 1, sums = new Float64Array(nW);
    for (let i = 0; i < L; i++) sums[cw[i]] += dur[i];
    const counts = Array.from(sums, s => Math.min(MAX_WORD_FRAMES, Math.max(1, roundHalfEven(Math.fround(s)))));
    const fw = [], fp = [];
    for (let w = 0; w < nW && fw.length < MAX_FRAMES; w++)
        for (let k = 0; k < counts[w] && fw.length < MAX_FRAMES; k++) { fw.push(w); fp.push(k / counts[w]); }
    const T = fw.length, steps = meta.times.length, D = meta.latent_dim;
    const g = rng(seed), noise = new Float32Array(steps * T * D);
    for (let i = 0; i < noise.length; i++) noise[i] = g();
    const s = await S.sound.run({
        h, dur: new ort.Tensor('float32', dur, [1, L]), cw: i64(cw), wstart: i64(wstart), fw: i64(fw),
        fp: new ort.Tensor('float32', Float32Array.from(fp), [1, T]),
        noise: new ort.Tensor('float32', noise, [1, steps, T, D]) });
    const a = await S.decoder.run({ latents: s.latents });
    return a.audio.data;
}

export function load(dir) {
    if (loading) return loading;
    loading = (async () => {
        ort.env.wasm.numThreads = 1;
        ort.env.logLevel = 'error';
        meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
        stoi = new Map(meta.vocab.map((c, i) => [c, i]));
        norm = (await WebAssembly.instantiate(fs.readFileSync(path.join(dir, 'normalizer.wasm')), {})).instance.exports;
        S = {};
        for (const n of ['text', 'sound', 'decoder']) {
            S[n] = await ort.InferenceSession.create(fs.readFileSync(path.join(dir, n + '.onnx')), { executionProviders: ['wasm'] });
        }
    })();
    loading.catch(() => { loading = null; });
    return loading;
}

// Metni 48 kHz mono Float32 sese çevirir. speed: 0.25–4, seed sabitse ses hep aynıdır.
export async function synthesize(dir, text, { speed = 1, seed = 0 } = {}) {
    await load(dir);
    const pieces = chunk(frontend(text), speed);
    const parts = [];
    for (let i = 0; i < pieces.length; i++) {
        const [p, pause] = pieces[i];
        parts.push(await speakPiece(p, speed, (seed * 1000003 + i) >>> 0));
        if (pause) parts.push(new Float32Array(Math.round(pause * RATE)));
    }
    const n = parts.reduce((a, b) => a + b.length, 0), audio = new Float32Array(n);
    let o = 0; for (const p of parts) { audio.set(p, o); o += p.length; }
    return { audio, rate: RATE };
}

// Float32 → 16-bit PCM WAV. 48 kHz'i 2'ye bölüp (ortalama alarak) 24 kHz verir; boyut yarıya iner.
export function toWav(audio, rate, halve = true) {
    let samples = audio, sr = rate;
    if (halve) {
        samples = new Float32Array(Math.floor(audio.length / 2));
        for (let i = 0; i < samples.length; i++) samples[i] = (audio[2 * i] + audio[2 * i + 1]) / 2;
        sr = rate / 2;
    }
    const buf = Buffer.alloc(44 + samples.length * 2);
    buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples.length * 2, 4); buf.write('WAVE', 8);
    buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
    buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
    buf.write('data', 36); buf.writeUInt32LE(samples.length * 2, 40);
    for (let i = 0; i < samples.length; i++) {
        const v = Math.max(-1, Math.min(1, samples[i]));
        buf.writeInt16LE(Math.round(v < 0 ? v * 0x8000 : v * 0x7fff), 44 + i * 2);
    }
    return buf;
}

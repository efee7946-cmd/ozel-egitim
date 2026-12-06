// Piper sesleri (Türkçe dışındaki diller). Modeller Vercel paketine sığmadığı için
// sunucu bir dilin sesini ilk kullanımda indirir ve /tmp'de tutar; yerelde bin/models kullanılır.
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { Readable } from 'stream';
import { finished } from 'stream/promises';

const _downloads = new Map();

export function loadPiperConfig(rootDir) {
    return JSON.parse(fs.readFileSync(path.join(rootDir, 'piper-config.json'), 'utf8'));
}

export function piperVoice(config, lang) {
    return (config.voices && config.voices[lang]) || null;
}

async function downloadTo(url, dest) {
    const tmp = dest + '.part-' + process.pid + '-' + Date.now();
    const res = await fetch(url);
    if (!res.ok) throw new Error('MODEL_DOWNLOAD ' + res.status);
    await finished(Readable.fromWeb(res.body).pipe(fs.createWriteStream(tmp)));
    fs.renameSync(tmp, dest);
}

async function ensureModel(rootDir, voice) {
    const name = voice.id + '.onnx';
    const bundled = path.join(rootDir, 'bin', 'models', name);
    if (fs.existsSync(bundled) && fs.existsSync(bundled + '.json')) return bundled;

    const dir = path.join(os.tmpdir(), 'piper-models');
    const modelPath = path.join(dir, name);
    if (fs.existsSync(modelPath) && fs.existsSync(modelPath + '.json')) return modelPath;
    if (!_downloads.has(name)) {
        const p = (async () => {
            fs.mkdirSync(dir, { recursive: true });
            await downloadTo(voice.jsonUrl, modelPath + '.json');
            await downloadTo(voice.onnxUrl, modelPath);
            return modelPath;
        })();
        _downloads.set(name, p);
        p.catch(() => _downloads.delete(name));
    }
    return _downloads.get(name);
}

export async function piperSynthesize(rootDir, voice, text) {
    const exe = path.join(rootDir, 'bin', 'piper', process.platform === 'win32' ? 'piper.exe' : 'piper');
    if (!fs.existsSync(exe)) throw new Error('TTS_ENGINE_MISSING');
    const modelPath = await ensureModel(rootDir, voice);
    const args = ['-m', modelPath, '--output_file', '-'];
    if (voice.speaker !== undefined) args.push('-s', String(voice.speaker));
    if (voice.length_scale) args.push('--length_scale', String(voice.length_scale));
    return new Promise((resolve, reject) => {
        const child = spawn(exe, args);
        const chunks = [];
        let errorOutput = '';
        child.stdout.on('data', chunk => chunks.push(chunk));
        child.stderr.on('data', data => { errorOutput += data.toString(); });
        child.on('close', code => code === 0
            ? resolve(Buffer.concat(chunks))
            : reject(new Error(`Piper exited with code ${code}: ${errorOutput}`)));
        child.on('error', reject);
        child.stdin.write(text);
        child.stdin.end();
    });
}

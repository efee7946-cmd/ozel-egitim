// YıldızCan atlas: uygulamanın bütün ekranlarını telefon boyutunda çeker ve tek sayfada gösterir.
//   npm run atlas            yerel sürüm (node server.js gerekirse kendiliğinden açılır)
//   npm run atlas:compare    yerel sürümü canlı siteyle karşılaştırır, değişen ekranları işaretler
//   npm run atlas:tasarim    tasarım modu: değişkenleri değiştirince bütün ekranlar aynı anda değişir
//                            (--no-capture: ekranları yeniden çekmeden son kopyalarla açar)
// Çıktı: atlas/index.html (git dışı). Ekran listesi: scripts/atlas/screens.mjs
import { chromium } from '@playwright/test';
import { spawn, exec } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCREENS, GROUPS, resetOverlays } from './screens.mjs';
import { renderPage } from './page.mjs';
import { takeSnapshot } from './snapshot.mjs';
import { renderDesignPage } from './design-page.mjs';
import { startDesignServer } from './design-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const outDir = path.join(root, 'atlas');
const LOCAL = 'http://127.0.0.1:3000';
const LIVE = 'https://ozel-egitim.vercel.app';
const args = process.argv.slice(2);
const design = args.includes('--design');
const compare = args.includes('--compare') && !design;
const DESIGN_PORT = 3100;
const shouldOpen = !args.includes('--no-open');
const only = (args.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const screens = only.length ? SCREENS.filter((s) => only.includes(s.id)) : SCREENS;
const VIEWPORT = { width: 390, height: 844 };
const FIXED_TIME = new Date('2026-12-07T10:00:00+03:00');
const DIFF_THRESHOLD = 0.0003;

async function reachable(url) {
    try { const res = await fetch(url, { signal: AbortSignal.timeout(2000) }); return res.ok; } catch { return false; }
}

async function ensureLocalServer() {
    if (await reachable(LOCAL)) return null;
    const child = spawn(process.execPath, ['server.js'], { cwd: root, stdio: 'ignore' });
    for (let i = 0; i < 40; i++) {
        if (await reachable(LOCAL)) return child;
        await new Promise((r) => setTimeout(r, 500));
    }
    child.kill();
    throw new Error('Yerel sunucu açılmadı (node server.js, port 3000).');
}

function seededRandomScript() {
    let seed = 20261207;
    window.__atlasSeed = (n) => { seed = n; };
    Math.random = () => {
        seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

async function shoot(page, options) {
    try {
        await page.screenshot({ ...options, animations: 'disabled', timeout: 60000 });
    } catch {
        await page.screenshot({ ...options, timeout: 60000 });
    }
}

async function captureAll(browser, base, label) {
    const context = await browser.newContext({
        viewport: VIEWPORT, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
        locale: 'tr-TR', serviceWorkers: 'block',
    });
    const page = await context.newPage();
    await page.clock.setFixedTime(FIXED_TIME);
    await page.addInitScript(seededRandomScript);
    await page.addInitScript(() => {
        const style = () => {
            const el = document.createElement('style');
            // Bulanık arka plan sanal ekran kartında bozuk ve çok yavaş çiziliyor; çekimde kapatılır
            el.textContent = '.app-toast{display:none!important}*{caret-color:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
            document.documentElement.appendChild(el);
        };
        if (document.documentElement) style(); else document.addEventListener('DOMContentLoaded', style);
    });
    // Canlı veritabanına ve kullanım ölçümüne hiçbir şey yazılmasın; dış görseller de her çekimde aynı olsun
    const origin = new URL(base).origin;
    await page.route('**/*', (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort();
        return route.continue();
    });

    const dir = path.join(outDir, 'shots', label);
    const fullDir = path.join(outDir, 'full', label);
    await fs.mkdir(dir, { recursive: true });
    await fs.mkdir(fullDir, { recursive: true });
    const snapDir = path.join(outDir, 'snap');
    if (label === 'local') await fs.mkdir(snapDir, { recursive: true });

    await page.goto(base + '/');
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem('lms_lang', 'tr'); });
    await page.reload();

    const results = {};
    for (const screen of screens) {
        process.stdout.write(`  ${label} · ${screen.id} ... `);
        try {
            await resetOverlays(page);
            await page.evaluate((n) => window.__atlasSeed(n), 1000 + screens.indexOf(screen));
            await screen.run(page);
            await page.waitForFunction(() => {
                const splash = document.getElementById('splash-screen');
                return !splash || getComputedStyle(splash).display === 'none';
            }, null, { timeout: 10000 });
            await page.waitForTimeout(700);
            await page.evaluate(() => window.scrollTo(0, 0));
            await shoot(page, { path: path.join(dir, screen.id + '.png') });
            await shoot(page, { path: path.join(fullDir, screen.id + '.png'), fullPage: true });
            if (label === 'local') await fs.writeFile(path.join(snapDir, screen.id + '.html'), await takeSnapshot(page));
            results[screen.id] = { ok: true };
            console.log('tamam');
        } catch (err) {
            results[screen.id] = { ok: false, error: String(err.message || err).split('\n')[0] };
            if (process.env.ATLAS_DEBUG) console.log(err.message);
            console.log('HATA: ' + results[screen.id].error);
        }
    }
    await context.close();
    return results;
}

async function diffAll(browser) {
    const page = await browser.newPage();
    const out = {};
    await fs.mkdir(path.join(outDir, 'shots', 'diff'), { recursive: true });
    for (const screen of screens) {
        const a = path.join(outDir, 'shots', 'live', screen.id + '.png');
        const b = path.join(outDir, 'shots', 'local', screen.id + '.png');
        let bufA, bufB;
        try { [bufA, bufB] = await Promise.all([fs.readFile(a), fs.readFile(b)]); } catch { continue; }
        const result = await page.evaluate(async ({ a, b }) => {
            const load = (src) => new Promise((resolve, reject) => {
                const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = src;
            });
            const [ia, ib] = await Promise.all([load(a), load(b)]);
            const w = Math.max(ia.width, ib.width), h = Math.max(ia.height, ib.height);
            const draw = (img) => {
                const c = document.createElement('canvas'); c.width = w; c.height = h;
                const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0);
                return ctx.getImageData(0, 0, w, h);
            };
            const da = draw(ia).data, db = draw(ib).data;
            const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
            const ctx = canvas.getContext('2d');
            const outImg = ctx.createImageData(w, h);
            const o = outImg.data;
            let changed = 0;
            for (let i = 0; i < da.length; i += 4) {
                const d = Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]);
                if (d > 60) {
                    changed++;
                    o[i] = 225; o[i + 1] = 29; o[i + 2] = 72; o[i + 3] = 255;
                } else {
                    const g = 0.3 * db[i] + 0.59 * db[i + 1] + 0.11 * db[i + 2];
                    const v = 200 + g * 0.2;
                    o[i] = v; o[i + 1] = v; o[i + 2] = v; o[i + 3] = 255;
                }
            }
            ctx.putImageData(outImg, 0, 0);
            return { ratio: changed / (w * h), png: canvas.toDataURL('image/png') };
        }, { a: 'data:image/png;base64,' + bufA.toString('base64'), b: 'data:image/png;base64,' + bufB.toString('base64') });
        await fs.writeFile(path.join(outDir, 'shots', 'diff', screen.id + '.png'), Buffer.from(result.png.split(',')[1], 'base64'));
        out[screen.id] = result.ratio;
    }
    await page.close();
    return out;
}

function openFile(file) {
    const cmd = process.platform === 'win32' ? `start "" "${file}"` : process.platform === 'darwin' ? `open "${file}"` : `xdg-open "${file}"`;
    exec(cmd);
}

async function capture() {
    const server = await ensureLocalServer();
    const browser = await chromium.launch({ args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    try {
        await fs.rm(path.join(outDir, 'shots'), { recursive: true, force: true });
        await fs.rm(path.join(outDir, 'full'), { recursive: true, force: true });
        await fs.rm(path.join(outDir, 'snap'), { recursive: true, force: true });
        console.log('Yerel sürüm çekiliyor (' + LOCAL + ')');
        const local = await captureAll(browser, LOCAL, 'local');
        let live = null, diff = null;
        if (compare) {
            console.log('Canlı sürüm çekiliyor (' + LIVE + ')');
            live = await captureAll(browser, LIVE, 'live');
            console.log('Farklar hesaplanıyor');
            diff = await diffAll(browser);
        }
        const data = {
            createdAt: new Date().toISOString(),
            local: LOCAL, live: compare ? LIVE : null, threshold: DIFF_THRESHOLD,
            groups: GROUPS,
            screens: screens.map((s) => ({
                id: s.id, group: s.group, title: s.title, note: s.note, tolerance: s.tolerance || DIFF_THRESHOLD,
                local: local[s.id], live: live ? live[s.id] : null,
                diff: diff && s.id in diff ? diff[s.id] : null,
            })),
        };
        const file = path.join(outDir, 'index.html');
        await fs.writeFile(file, renderPage(data));
        const changed = data.screens.filter((s) => s.diff !== null && s.diff > s.tolerance).length;
        const failed = data.screens.filter((s) => !s.local.ok).length;
        console.log(`
Atlas hazır: ${file}`);
        console.log(`${data.screens.length} ekran` + (compare ? `, ${changed} ekran canlıdan farklı` : '') + (failed ? `, ${failed} ekran çekilemedi` : ''));
        return file;
    } finally {
        await browser.close();
        if (server) server.kill();
    }
}

async function startDesign() {
    const exists = async (id) => fs.access(path.join(outDir, 'snap', id + '.html')).then(() => true, () => false);
    const list = [];
    for (const s of screens) list.push({ id: s.id, group: s.group, title: s.title, note: s.note, ok: await exists(s.id) });
    if (!list.some((s) => s.ok)) throw new Error('Ekran kopyası yok. Önce --no-capture olmadan çalıştırın.');
    await fs.writeFile(path.join(outDir, 'tasarim.html'), renderDesignPage({ groups: GROUPS, screens: list }));
    await startDesignServer(root, DESIGN_PORT);
    const url = `http://127.0.0.1:${DESIGN_PORT}/atlas/tasarim.html`;
    console.log(`
Tasarım modu açık: ${url}`);
    console.log('Kapatmak için Ctrl+C.');
    if (shouldOpen) openFile(url);
}

if (design) {
    if (!args.includes('--no-capture')) await capture();
    await startDesign();
} else {
    const file = await capture();
    if (shouldOpen) openFile(file);
}

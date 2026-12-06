// Tasarım modunun yerel sunucusu: depo kökünü yalnızca okunur sunar, panelin "Kaydet"
// düğmesi için tek bir yazma ucu vardır ve o uç yalnızca :root içindeki mevcut değişkenleri değiştirir.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { TOKEN_FILES, parseTokens, applyTokens, validValue } from './tokens.mjs';

const TYPES = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary',
};

async function readBody(req) {
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
        size += chunk.length;
        if (size > 100000) throw new Error('too large');
        chunks.push(chunk);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

async function saveTokens(root, changes) {
    const saved = [];
    for (const file of TOKEN_FILES) {
        const full = path.join(root, file);
        const css = await fs.readFile(full, 'utf8');
        const known = new Set(parseTokens(css, file).map((t) => t.name));
        const mine = {};
        for (const [name, value] of Object.entries(changes)) {
            if (known.has(name)) mine[name] = value;
        }
        if (!Object.keys(mine).length) continue;
        const result = applyTokens(css, mine);
        if (result.applied.length) {
            await fs.writeFile(full, result.css);
            saved.push({ file, names: result.applied });
        }
    }
    return saved;
}

export function startDesignServer(root, port) {
    const origin = `http://127.0.0.1:${port}`;
    const server = http.createServer(async (req, res) => {
        try {
            const url = new URL(req.url, origin);
            if (req.method === 'POST' && url.pathname === '/atlas-kaydet') {
                if (req.headers.origin !== origin || !String(req.headers['content-type']).startsWith('application/json')) {
                    res.writeHead(403); res.end(); return;
                }
                const { changes } = await readBody(req);
                const clean = {};
                for (const [name, value] of Object.entries(changes || {})) {
                    if (!/^--[\w-]+$/.test(name) || !validValue(value)) {
                        res.writeHead(400, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ error: `Geçersiz değer: ${name}` }));
                        return;
                    }
                    clean[name] = value;
                }
                const saved = await saveTokens(root, clean);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ saved }));
                return;
            }
            if (req.method === 'GET' && url.pathname === '/atlas-tokens') {
                const tokens = [];
                for (const file of TOKEN_FILES) tokens.push(...parseTokens(await fs.readFile(path.join(root, file), 'utf8'), file));
                res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
                res.end(JSON.stringify(tokens));
                return;
            }
            if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
            const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
            const full = path.resolve(root, rel);
            if (!full.startsWith(path.resolve(root) + path.sep) || rel.split('/').some((p) => p.startsWith('.'))) {
                res.writeHead(404); res.end(); return;
            }
            const data = await fs.readFile(full);
            res.writeHead(200, { 'Content-Type': TYPES[path.extname(full).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
            res.end(req.method === 'HEAD' ? undefined : data);
        } catch {
            res.writeHead(404); res.end();
        }
    });
    return new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(port, '127.0.0.1', () => resolve(server));
    });
}

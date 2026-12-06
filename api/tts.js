import path from 'path';
import fs from 'fs';
import { sessionUsername, guestCallAllowed } from './_auth.js';
import { checkRateLimit } from './_rateLimit.js';
import { allowOrigin } from './_cors.js';
import { synthesize, toWav } from './_ema.js';
import { piperVoice, piperSynthesize } from './_piper.js';

const GUEST_TTS_CAP = 80;

export default async function handler(req, res) {
    allowOrigin(req, res);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') return res.status(200).end();

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Sadece POST isteği atılabilir.' });
    }

    let actor = await sessionUsername(req);
    if (!actor) actor = await guestCallAllowed(req, 'tts_calls', GUEST_TTS_CAP);
    if (!actor) {
        return res.status(401).json({ error: 'AUTH_REQUIRED' });
    }
    if (!(await checkRateLimit('tts:' + actor, 120))) {
        return res.status(429).json({ error: 'RATE_LIMITED' });
    }

    const { text, lang } = req.body;
    if (!text) return res.status(400).json({ error: 'text zorunlu.' });
    if (String(text).length > 800) return res.status(400).json({ error: 'text çok uzun' });

    const rootDir = process.cwd();

    // Read config to find the active model ID
    const configPath = path.join(rootDir, 'piper-config.json');
    if (!fs.existsSync(configPath)) {
        console.error('piper-config.json not found!');
        return res.status(500).json({ error: 'CONFIG_MISSING' });
    }
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

    // Türkçe: EMA Lightning (sunucuda, onnxruntime-web WASM). Diğer diller: Piper.
    const voice = lang && lang !== 'tr' ? piperVoice(config, lang) : null;
    if (lang && lang !== 'tr' && !voice) {
        return res.status(400).json({ error: 'LANG_UNSUPPORTED' });
    }
    if (!voice) {
        try {
            const speed = Math.min(1.5, Math.max(0.5, Number(req.body.speed) || config.ema.speed || 1));
            const { audio, rate } = await synthesize(path.join(rootDir, 'bin', 'ema'), String(text), { speed, seed: 0 });
            res.setHeader('Content-Type', 'audio/wav');
            res.setHeader('Cache-Control', 'no-store');
            return res.send(toWav(audio, rate));
        } catch (emaError) {
            console.error('EMA TTS failed:', emaError);
            return res.status(500).json({ error: 'TTS_FAILED' });
        }
    }

    try {
        const audioBuffer = await piperSynthesize(rootDir, voice, String(text));
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'no-store');
        return res.send(audioBuffer);
    } catch (piperError) {
        console.error('Piper TTS failed:', piperError);
        return res.status(500).json({ error: piperError.message === 'TTS_ENGINE_MISSING' ? 'TTS_ENGINE_MISSING' : 'TTS_FAILED' });
    }
}

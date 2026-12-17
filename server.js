import express from 'express';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import fs from 'fs';
import path from 'path';
import { synthesize, toWav } from './api/_ema.js';
import { piperVoice, piperSynthesize } from './api/_piper.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const port = 3000;

app.use(express.json());

// Depo kökünü servis etme — 0.0.0.0'a bağlandığımız için kökteki her dosya
// (android/app/keystore.jks dahil) yerel ağa açılır. Yalnızca uygulamanın
// gerçekten istediği dosyalar servis edilir.
const STATIC_FILES = [
    'index.html', 'error.html', 'privacy.html', 'gizlilik.html',
    'destek.html', 'indir.html', 'delete-account.html', 'tasarim-sistemi.html',
    'script.js', 'style.css', 'aac.css', 'aac-data.js', 'db-client.js', 'reply-engine.js', 'therapy-replies.js', 'therapy-replies-de.js', 'report-text.js',
    'sw.js', 'avatar.png', 'og-image.jpg',
];
const STATIC_DIRS = ['aac-assets', 'map-assets', 'models', 'store-assets', 'vendor'];

app.get('/', (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));
for (const file of STATIC_FILES) {
    app.get('/' + file, (_req, res) => res.sendFile(path.join(__dirname, file)));
}
for (const dir of STATIC_DIRS) {
    app.use('/' + dir, express.static(path.join(__dirname, dir)));
}

app.post('/api/chat', (_req, res) => res.status(410).json({ error: 'AI_DISABLED' }));

app.post('/api/tts', async (req, res) => {
    const { text, lang } = req.body;
    if (!text) return res.status(400).json({ error: 'text zorunlu.' });

    // Read config
    const configPath = path.join(__dirname, 'piper-config.json');
    if (!fs.existsSync(configPath)) {
        return res.status(500).json({ error: 'CONFIG_MISSING', detail: 'piper-config.json is missing.' });
    }
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

    // Türkçe: EMA Lightning. Diğer diller: Piper.
    const voice = lang && lang !== 'tr' ? piperVoice(config, lang) : null;
    if (lang && lang !== 'tr' && !voice) return res.status(400).json({ error: 'LANG_UNSUPPORTED' });
    if (!voice) {
        try {
            const speed = Math.min(1.5, Math.max(0.5, Number(req.body.speed) || config.ema.speed || 1));
            const { audio, rate } = await synthesize(path.join(__dirname, 'bin', 'ema'), String(text), { speed, seed: 0 });
            res.setHeader('Content-Type', 'audio/wav');
            res.setHeader('Cache-Control', 'no-store');
            return res.send(toWav(audio, rate));
        } catch (error) {
            console.error('[Local API] EMA synthesis failed:', error);
            return res.status(500).json({ error: 'TTS_FAILED', detail: error.message });
        }
    }

    try {
        const audioBuffer = await piperSynthesize(__dirname, voice, String(text));
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'no-store');
        return res.send(audioBuffer);
    } catch (error) {
        console.error('[Local API] Piper synthesis failed:', error);
        return res.status(500).json({ error: 'TTS_FAILED', detail: error.message });
    }
});

app.get('/api/video', (req, res) => {
    res.json({
        videos: [{
            video_files: [{
                file_type: 'video/mp4',
                height: 480,
                link: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
            }]
        }]
    });
});

app.listen(port, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${port}`);
});

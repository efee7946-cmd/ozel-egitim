// LMS veri kalıcılığı — Aiven PostgreSQL üzerinde çalışır.
// Her istek oturum token'ı gerektirir; veriler kullanıcı bazında ayrılır
// (user_key = "<kullanıcıadı>:<anahtar>"). DATABASE_URL env var'ı gereklidir.

import { query } from './_db.js';
import { sessionUsername } from './_auth.js';
import { allowOrigin } from './_cors.js';
import { checkWrite, QUOTA_STATUS } from './_quota.js';

function cors(req, res) {
    allowOrigin(req, res);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

let _cleanupDone = false;
async function cleanupLeakedAuthKeys() {
    if (_cleanupDone) return;
    _cleanupDone = true;
    try {
        // Eski sürüm oturum token'larını paylaşılan anahtarlara yazmıştı — temizle
        await query("DELETE FROM app_data WHERE user_key IN ('auth_token', 'auth_user')");
    } catch (err) {
        console.warn('cleanupLeakedAuthKeys failed:', err);
    }
}

export default async function handler(req, res) {
    cors(req, res);
    if (req.method === 'OPTIONS') return res.status(200).end();

    try {
        await cleanupLeakedAuthKeys();

        const username = await sessionUsername(req);
        if (!username) return res.status(401).json({ error: 'AUTH_REQUIRED' });

        if (req.method === 'GET' && req.query.probe === '1') {
            const prefRows = await query('SELECT value FROM app_data WHERE user_key = $1', [`${username}:sync_pref`]);
            let pref = null;
            if (prefRows.length) { try { pref = JSON.parse(prefRows[0].value); } catch {} }
            const dataRows = await query(
                "SELECT 1 FROM app_data WHERE split_part(user_key, ':', 1) = $1 AND user_key <> $2 LIMIT 1",
                [username, `${username}:sync_pref`]
            );
            return res.json({ pref, hasData: dataRows.length > 0 });
        }

        if (req.method === 'GET') {
            const { key } = req.query;
            if (!key) return res.status(400).json({ error: 'key gerekli' });
            const scoped = `${username}:${key}`;
            const rows = await query('SELECT value, updated_at FROM app_data WHERE user_key = $1', [scoped]);

            const raw = rows.length ? rows[0].value : null;
            let value = null;
            if (raw) { try { value = JSON.parse(raw); } catch { value = raw; } }
            return res.json({
                value,
                updatedAt: rows.length ? rows[0].updated_at : null
            });
        }

        if (req.method === 'POST') {
            const { key, value } = req.body || {};
            if (!key) return res.status(400).json({ error: 'key gerekli' });
            const v = JSON.stringify(value);
            const quotaError = await checkWrite(username, [{ key: String(key), json: v ?? 'null' }]);
            if (quotaError) return res.status(QUOTA_STATUS[quotaError]).json({ error: quotaError });
            const rows = await query(
                `INSERT INTO app_data (user_key, value, updated_at) VALUES ($1, $2, now())
                 ON CONFLICT (user_key) DO UPDATE SET value = $2, updated_at = now()
                 RETURNING updated_at`,
                [`${username}:${key}`, v]
            );
            return res.json({ ok: true, updatedAt: rows[0].updated_at });
        }

        if (req.method === 'DELETE' && req.query.all === '1') {
            await query(
                "DELETE FROM app_data WHERE split_part(user_key, ':', 1) = $1 AND user_key <> $2",
                [username, `${username}:sync_pref`]
            );
            return res.json({ ok: true });
        }

        if (req.method === 'DELETE') {
            const { key } = req.query;
            if (!key) return res.status(400).json({ error: 'key gerekli' });
            await query('DELETE FROM app_data WHERE user_key = $1', [`${username}:${key}`]);
            return res.json({ ok: true });
        }

        return res.status(405).json({ error: 'Method not allowed' });

    } catch (err) {
        console.error('Data error:', err);
        return res.status(500).json({ error: 'SERVER_ERROR' });
    }
}

// Kullanıcı başına veri kotası: app_data'ya yazan uçlar (data.js, data/batch.js) kullanır.
// Doğrulanmış bir hesabın sınırsız kayıt yazıp veritabanını doldurmasını engeller.
// Sınırlar gerçek kullanımın çok üstünde: kalabalık bir sınıfı olan öğretmen bile yaklaşmaz.

import { query } from './_db.js';
import { checkRateLimit } from './_rateLimit.js';

export const MAX_VALUE_BYTES = 262144;      // tek kayıt: 256 KB
export const MAX_KEYS = 2000;               // kullanıcı başına kayıt sayısı
export const MAX_TOTAL_BYTES = 20 * 1048576; // kullanıcı başına toplam: 20 MB
export const MAX_WRITES_PER_HOUR = 1500;    // yazma isteği (batch tek istek sayılır)
export const MAX_BATCH_ITEMS = 200;

export function byteLength(s) {
    return Buffer.byteLength(String(s), 'utf8');
}

// Saf karar fonksiyonu (test edilebilir).
// usage: { keys, totalBytes, replacedKeys, replacedBytes } — replaced* yalnızca
// gelen anahtarlardan zaten var olanlar. incoming: [{ size }] (anahtarlar tekil).
export function quotaDecision(usage, incoming) {
    for (const it of incoming) {
        if (it.size > MAX_VALUE_BYTES) return 'VALUE_TOO_LARGE';
    }
    const newKeys = usage.keys - usage.replacedKeys + incoming.length;
    if (newKeys > MAX_KEYS && newKeys > usage.keys) return 'QUOTA_EXCEEDED';
    const incomingBytes = incoming.reduce((n, it) => n + it.size, 0);
    const newTotal = usage.totalBytes - usage.replacedBytes + incomingBytes;
    // Mevcut toplamı küçülten yazma (temizlik) her zaman geçer.
    if (newTotal > MAX_TOTAL_BYTES && newTotal > usage.totalBytes) return 'QUOTA_EXCEEDED';
    return null;
}

// Kullanıcının anahtarları "<username>:" ile başlar. split_part, auth.js'teki silmeyle
// aynı: LIKE'taki '_' joker sorunu ve dil sıralamasına bağlı aralık hatası yok.
export async function readUsage(username, scopedKeys) {
    const rows = await query(
        `SELECT count(*)::int AS keys,
                coalesce(sum(octet_length(value)), 0)::bigint AS total,
                count(*) FILTER (WHERE user_key = ANY($2))::int AS replaced_keys,
                coalesce(sum(octet_length(value)) FILTER (WHERE user_key = ANY($2)), 0)::bigint AS replaced_bytes
         FROM app_data WHERE split_part(user_key, ':', 1) = $1`,
        [username, scopedKeys]
    );
    const r = rows[0] || {};
    return {
        keys: r.keys || 0,
        totalBytes: Number(r.total || 0),
        replacedKeys: r.replaced_keys || 0,
        replacedBytes: Number(r.replaced_bytes || 0),
    };
}

// items: [{ key, json }] (json = JSON.stringify edilmiş değer). Hata kodu ya da null döner.
export async function checkWrite(username, items) {
    if (!(await checkRateLimit('data_write:' + username, MAX_WRITES_PER_HOUR))) return 'RATE_LIMITED';
    // Aynı anahtar iki kez gelirse son değer yazılır; kotada bir kez sayılır.
    const last = new Map();
    for (const it of items) last.set(it.key, it.json);
    const scoped = [...last.keys()].map(k => `${username}:${k}`);
    const incoming = [...last.values()].map(j => ({ size: byteLength(j) }));
    for (const it of incoming) if (it.size > MAX_VALUE_BYTES) return 'VALUE_TOO_LARGE';
    const usage = await readUsage(username, scoped);
    return quotaDecision(usage, incoming);
}

export const QUOTA_STATUS = { VALUE_TOO_LARGE: 413, QUOTA_EXCEEDED: 413, RATE_LIMITED: 429 };

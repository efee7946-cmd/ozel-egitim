// Kullanım ölçümü raporu: analytics_events tablosunu yalnızca OKUR.
// İki yerden kullanılır: yönetim paneli (api/admin.js, resource=analytics) ve
// scripts/olcum/analitik.mjs. İkisi de aynı sayıyı görsün diye sorgular tek yerde.
// Çıktıda cihaz kimliği, kullanıcı adı ya da e-posta yok. readAnalytics yalnızca toplam
// sayı verir; readJourneys yeni cihazların adımlarını "Cihaz 1, 2, …" diye numaralı verir.

export const MIN_DAYS = 1;
export const MAX_DAYS = 90;

export function clampDays(v, fallback = 14) {
    const n = parseInt(v, 10);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(MIN_DAYS, Math.min(MAX_DAYS, n));
}

// $1 = gün sayısı
const W = `ts > now() - make_interval(days => $1::int)`;

// Huni adımları: [anahtar, etiket, koşul]. Koşul analytics_events satırına uygulanır.
// Tanıtımı atlamak isteğe bağlı olduğu için huni adımı değil, ayrı sayı (introSkip).
export const FIRST_OPEN_STEPS = [
    ['guest_start', 'Misafir girdi', `event = 'guest_start'`],
    ['wiz_1', 'Ad adımı', `event = 'wiz_step' AND detail = '1'`],
    ['wiz_done', 'Profil oluşturuldu', `event = 'wiz_done'`],
    ['session_start', 'Seans başladı', `event = 'session_start'`],
    ['mic_granted', 'Mikrofon izni verdi', `event = 'mic_perm' AND detail = 'granted'`],
    ['session_done', 'Seansı bitirdi', `event = 'session_end' AND detail = 'completed'`],
];

export const REGISTER_STEPS = [
    ['limit_view', 'Deneme bitti penceresi', `event = 'guest_limit_view'`],
    ['cta', 'Kayıt davetine tıkladı', `event = 'guest_cta'`],
    ['reg_email', 'Kayıt: e-posta adımı', `event = 'register_step' AND detail = 'email'`],
    ['reg_password', 'Kayıt: şifre adımı', `event = 'register_step' AND detail = 'password'`],
    ['reg_username', 'Kayıt: kullanıcı adı', `event = 'register_step' AND detail = 'username'`],
    ['register_ok', 'Hesap oluşturuldu', `event = 'register_ok'`],
    ['verify_ok', 'E-postayı doğruladı', `event = 'verify_ok'`],
];

const DAILY = `
SELECT to_char(day, 'YYYY-MM-DD') AS day,
  count(DISTINCT device)::int AS devices,
  count(DISTINCT device) FILTER (WHERE platform = 'web')::int AS web,
  count(DISTINCT device) FILTER (WHERE platform = 'android')::int AS android,
  count(DISTINCT device) FILTER (WHERE platform = 'ios')::int AS ios,
  count(DISTINCT device) FILTER (WHERE event = 'app_open' AND detail = 'first')::int AS new_devices
FROM analytics_events WHERE ${W}
GROUP BY day ORDER BY day`;

// İlk açılış hunisi: bu dönemde ilk kez açan cihazlar hangi adıma kadar geldi.
const FIRST_OPEN = `
WITH yeni AS (SELECT DISTINCT device FROM analytics_events WHERE ${W} AND event = 'app_open' AND detail = 'first'),
ev AS (SELECT e.event, e.detail, e.device FROM analytics_events e JOIN yeni USING (device))
SELECT (SELECT count(*) FROM yeni)::int AS first_open,
  (SELECT count(DISTINCT device) FROM ev WHERE event = 'intro_skip' OR (event = 'welcome' AND detail = 'login'))::int AS intro_skip,
${FIRST_OPEN_STEPS.map(([k, , c]) => `  (SELECT count(DISTINCT device) FROM ev WHERE ${c})::int AS ${k}`).join(',\n')}`;

const REGISTER = `
SELECT
${REGISTER_STEPS.map(([k, , c]) => `  count(DISTINCT device) FILTER (WHERE ${c})::int AS ${k}`).join(',\n')},
  count(DISTINCT device) FILTER (WHERE event = 'verify_exit')::int AS verify_exit
FROM analytics_events WHERE ${W}`;

const SCREENS = `
SELECT detail AS screen, count(DISTINCT device)::int AS devices, count(*)::int AS opens
FROM analytics_events WHERE ${W} AND event = 'screen'
GROUP BY detail ORDER BY devices DESC, screen`;

const SESSIONS = `
SELECT
  count(DISTINCT device)::int AS devices,
  count(*) FILTER (WHERE event = 'session_start')::int AS speech_started,
  count(*) FILTER (WHERE event = 'session_end' AND detail = 'completed')::int AS speech_completed,
  count(*) FILTER (WHERE event = 'session_end' AND detail = 'left')::int AS speech_left,
  coalesce(round(avg(value) FILTER (WHERE event = 'session_end' AND detail = 'completed'), 1), 0)::float AS avg_questions,
  count(*) FILTER (WHERE event = 'obj_start')::int AS obj_started,
  count(*) FILTER (WHERE event = 'obj_end' AND detail = 'completed')::int AS obj_completed,
  count(*) FILTER (WHERE event = 'aac_speak')::int AS aac_speak,
  count(*) FILTER (WHERE event = 'aac_use')::int AS aac_use,
  count(DISTINCT device) FILTER (WHERE event = 'aac_use')::int AS aac_use_devices,
  count(*) FILTER (WHERE event = 'mic_perm' AND detail = 'granted')::int AS mic_granted,
  count(*) FILTER (WHERE event = 'mic_perm' AND detail = 'denied')::int AS mic_denied
FROM analytics_events WHERE ${W}`;

function funnel(row, steps, firstKey, firstLabel) {
    const out = [];
    if (firstKey) out.push({ key: firstKey, label: firstLabel, devices: row[firstKey] || 0 });
    for (const [key, label] of steps) out.push({ key, label, devices: row[key] || 0 });
    return out;
}

// run(sql, params) -> Promise<rows>. Tablo yoksa { ready: false } döner.
export async function readAnalytics(run, days) {
    const d = clampDays(days);
    const exists = (await run(`SELECT to_regclass('analytics_events') IS NOT NULL AS ok`, []))[0];
    if (!exists || !exists.ok) return { ready: false, days: d };
    const p = [d];
    const [daily, firstOpen, register, screens, sessions] = await Promise.all([
        run(DAILY, p), run(FIRST_OPEN, p), run(REGISTER, p), run(SCREENS, p), run(SESSIONS, p),
    ]);
    const reg = register[0] || {};
    const fo = firstOpen[0] || {};
    const { devices: totalDevices = 0, ...sessionCounts } = sessions[0] || {};
    return {
        ready: true,
        days: d,
        generatedAt: new Date().toISOString(),
        totalDevices,
        daily,
        firstOpen: funnel(fo, FIRST_OPEN_STEPS, 'first_open', 'İlk açılış'),
        introSkip: fo.intro_skip || 0,
        register: funnel(reg, REGISTER_STEPS),
        verifyExit: reg.verify_exit || 0,
        screens,
        sessions: sessionCounts,
    };
}

// ---- Cihaz yolculuğu ----
// Bu dönemde ilk kez açan cihazların adımları, sırasıyla. Kişiye bağlanmasın diye:
// cihaz kimliği dönmez (Cihaz 1, 2, …), saat dönmez (yalnızca gün ve ilk açılıştan
// geçen saniye), hesapla eşleştirilmez.
export const MAX_JOURNEYS = 50;
const MAX_JOURNEY_ROWS = 5000;

const JOURNEYS = `
WITH yeni AS (
  SELECT device, min(ts) AS t0 FROM analytics_events
  WHERE ${W} AND event = 'app_open' AND detail = 'first'
  GROUP BY device ORDER BY t0 DESC LIMIT ${MAX_JOURNEYS}
)
SELECT y.device, to_char(y.t0 AT TIME ZONE 'Europe/Istanbul', 'YYYY-MM-DD') AS day,
  GREATEST(0, floor(extract(epoch FROM e.ts - y.t0)))::int AS at,
  e.platform, e.is_guest, e.event, e.detail, e.value
FROM analytics_events e JOIN yeni y USING (device)
ORDER BY y.t0, e.ts, e.id
LIMIT ${MAX_JOURNEY_ROWS}`;

const SCREEN_LABELS = {
    'menu-screen': 'Ana menü', 'speechmap-screen': 'Konuşma haritası', 'game-container': 'Konuşma seansı',
    'object-screen': 'Nesne tanıma', 'aac-screen': 'AAC', 'schedule-screen': 'Günlük program',
    'store-screen': 'Mağaza', 'analysis-screen': 'Analiz', 'login-screen': 'Öğrenci seçimi',
    'student-setup-screen': 'Profil sihirbazı', 'auth-screen': 'Giriş / kayıt',
};
const LEVEL_LABELS = { word: 'Tek Kelime', sentence: 'Kısa Cümle', tell: 'Anlat Bakalım', emotions: 'Duygular' };

export function journeyLabel(event, detail, value) {
    switch (event) {
        case 'app_open': return detail === 'first' ? 'Uygulamayı ilk kez açtı' : 'Uygulamayı yeniden açtı';
        case 'intro_step': return `Tanıtım ${detail}. sayfa`;
        case 'intro_skip': return 'Tanıtımı atladı';
        case 'welcome': return { shown: 'Karşılama ekranı', guest: 'Karşılamada misafir girişi seçti', login: 'Karşılamada giriş yapmayı seçti' }[detail] || 'Karşılama';
        case 'guest_start': return detail === 'resume' ? 'Misafir olarak devam etti' : 'Misafir olarak başladı';
        case 'login_ok': return 'Giriş yaptı';
        case 'register_step': return { email: 'Kayıt: e-posta adımı', password: 'Kayıt: şifre adımı', username: 'Kayıt: kullanıcı adı adımı' }[detail] || 'Kayıt adımı';
        case 'register_ok': return 'Hesap oluşturdu';
        case 'verify_ok': return 'E-postayı doğruladı';
        case 'verify_exit': return 'E-posta doğrulamadan çıktı';
        case 'wiz_step': return `Profil sihirbazı ${detail}. adım`;
        case 'wiz_done': return 'Profili oluşturdu';
        case 'screen': return 'Ekran: ' + (SCREEN_LABELS[detail] || detail);
        case 'map_tour': return detail === 'skip' ? 'Harita turunu atladı' : detail === 'done' ? 'Harita turunu bitirdi' : `Harita turu ${detail}. adım`;
        case 'level_pick': return 'Düzey seçti: ' + (LEVEL_LABELS[detail] || detail);
        case 'mic_perm': return detail === 'granted' ? 'Mikrofon izni verdi' : 'Mikrofon iznini reddetti';
        case 'session_start': return 'Konuşma seansı başladı';
        case 'session_end': return detail === 'completed'
            ? 'Konuşma seansını bitirdi' + (value != null ? ` (${value} cevap)` : '')
            : 'Konuşma seansından çıktı' + (value != null ? ` (${value} cevaptan sonra)` : '');
        case 'obj_start': return 'Nesne tanıma başladı';
        case 'obj_end': return detail === 'completed' ? 'Nesne tanımayı bitirdi' : 'Nesne tanımadan çıktı';
        case 'aac_speak': return 'AAC ile konuştu';
        case 'aac_use': return 'AAC kartına dokundu';
        case 'guest_limit_view': return 'Deneme bitti penceresini gördü';
        case 'guest_cta': return 'Kayıt davetine tıkladı';
        default: return event + (detail ? ': ' + detail : '');
    }
}

// Satırları cihaz cihaz toplar; cihaz kimliği çıktıya girmez.
export function shapeJourneys(rows) {
    const byDevice = new Map();
    for (const r of rows) {
        let j = byDevice.get(r.device);
        if (!j) {
            j = { n: byDevice.size + 1, day: r.day, platforms: new Set(), guest: false, steps: [] };
            byDevice.set(r.device, j);
        }
        j.platforms.add(r.platform);
        if (r.is_guest) j.guest = true;
        j.steps.push({ at: r.at, label: journeyLabel(r.event, r.detail, r.value) });
    }
    return [...byDevice.values()].map((j) => ({
        n: j.n, day: j.day, platform: [...j.platforms].join(', '), guest: j.guest, steps: j.steps,
    }));
}

export async function readJourneys(run, days) {
    const d = clampDays(days, 1);
    const exists = (await run(`SELECT to_regclass('analytics_events') IS NOT NULL AS ok`, []))[0];
    if (!exists || !exists.ok) return { ready: false, days: d, journeys: [] };
    const rows = await run(JOURNEYS, [d]);
    return { ready: true, days: d, generatedAt: new Date().toISOString(), journeys: shapeJourneys(rows) };
}

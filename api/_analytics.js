// Kullanım ölçümü raporu: analytics_events tablosunu yalnızca OKUR.
// İki yerden kullanılır: yönetim paneli (api/admin.js, resource=analytics) ve
// scripts/olcum/analitik.mjs. İkisi de aynı sayıyı görsün diye sorgular tek yerde.
// Çıktıda yalnızca sayı var: cihaz kimliği, kullanıcı adı ya da e-posta yok.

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
    ['wiz_1', 'Sihirbaz 1: ad', `event = 'wiz_step' AND detail = '1'`],
    ['wiz_2', 'Sihirbaz 2: avatar', `event = 'wiz_step' AND detail = '2'`],
    ['wiz_3', 'Sihirbaz 3: destek', `event = 'wiz_step' AND detail = '3'`],
    ['wiz_5', 'Sihirbaz 5: onay', `event = 'wiz_step' AND detail = '5'`],
    ['wiz_done', 'Profil oluşturuldu', `event = 'wiz_done'`],
    ['map', 'Harita açıldı', `event = 'screen' AND detail = 'speechmap-screen'`],
    ['level_pick', 'Düzey seçti', `event = 'level_pick'`],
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
  (SELECT count(DISTINCT device) FROM ev WHERE event = 'intro_skip')::int AS intro_skip,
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

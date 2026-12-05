// YıldızCan kullanım ölçümü: analytics_events tablosunu yalnızca OKUR.
// Kullanım (PowerShell):
//   $env:DATABASE_URL = "<Aiven Service URI>"
//   node analitik.mjs            (son 14 gün)
//   node analitik.mjs 30         (son 30 gün)
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
    console.error('DATABASE_URL tanımlı değil. Önce: $env:DATABASE_URL = "<Aiven Service URI>"');
    process.exit(1);
}
const days = Math.max(1, Math.min(90, parseInt(process.argv[2], 10) || 14));

const client = new pg.Client({
    connectionString: url.replace(/([?&])sslmode=[^&]*/g, '$1').replace(/[?&]$/, ''),
    ssl: { rejectUnauthorized: false },
});

const W = `ts > now() - interval '${days} days'`;

const GUNLUK = `
SELECT to_char(day, 'YYYY-MM-DD') AS gun,
  count(DISTINCT device)::int AS cihaz,
  count(DISTINCT device) FILTER (WHERE platform = 'web')::int AS web,
  count(DISTINCT device) FILTER (WHERE platform = 'android')::int AS android,
  count(DISTINCT device) FILTER (WHERE platform = 'ios')::int AS ios,
  count(DISTINCT device) FILTER (WHERE event = 'app_open' AND detail = 'first')::int AS yeni
FROM analytics_events WHERE ${W}
GROUP BY day ORDER BY day`;

// İlk açılış hunisi: bu dönemde ilk kez açan cihazlar hangi adıma kadar geldi
const ILK_ACILIS = `
WITH yeni AS (SELECT DISTINCT device FROM analytics_events WHERE ${W} AND event = 'app_open' AND detail = 'first'),
ev AS (SELECT e.* FROM analytics_events e JOIN yeni USING (device))
SELECT adim, cihaz FROM (VALUES
  (1,  '1 ilk açılış',               (SELECT count(*) FROM yeni)),
  (2,  '2 tanıtımı atladı',          (SELECT count(DISTINCT device) FROM ev WHERE event = 'intro_skip')),
  (3,  '3 misafir girdi',            (SELECT count(DISTINCT device) FROM ev WHERE event = 'guest_start')),
  (4,  '4 sihirbaz 1: ad',           (SELECT count(DISTINCT device) FROM ev WHERE event = 'wiz_step' AND detail = '1')),
  (5,  '5 sihirbaz 2: avatar',       (SELECT count(DISTINCT device) FROM ev WHERE event = 'wiz_step' AND detail = '2')),
  (6,  '6 sihirbaz 3: destek',       (SELECT count(DISTINCT device) FROM ev WHERE event = 'wiz_step' AND detail = '3')),
  (7,  '7 sihirbaz 5: onay',         (SELECT count(DISTINCT device) FROM ev WHERE event = 'wiz_step' AND detail = '5')),
  (8,  '8 profil oluşturuldu',       (SELECT count(DISTINCT device) FROM ev WHERE event = 'wiz_done')),
  (9,  '9 harita açıldı',            (SELECT count(DISTINCT device) FROM ev WHERE event = 'screen' AND detail = 'speechmap-screen')),
  (10, '10 düzey seçti',             (SELECT count(DISTINCT device) FROM ev WHERE event = 'level_pick')),
  (11, '11 seans başladı',           (SELECT count(DISTINCT device) FROM ev WHERE event = 'session_start')),
  (12, '12 mikrofon izni verdi',     (SELECT count(DISTINCT device) FROM ev WHERE event = 'mic_perm' AND detail = 'granted')),
  (13, '13 seansı bitirdi',          (SELECT count(DISTINCT device) FROM ev WHERE event = 'session_end' AND detail = 'completed'))
) AS t(sira, adim, cihaz) ORDER BY sira`;

const KAYIT = `
SELECT adim, cihaz FROM (VALUES
  (1, '1 deneme bitti penceresi', (SELECT count(DISTINCT device) FROM analytics_events WHERE ${W} AND event = 'guest_limit_view')),
  (2, '2 kayıt davetine tıkladı', (SELECT count(DISTINCT device) FROM analytics_events WHERE ${W} AND event = 'guest_cta')),
  (3, '3 kayıt: e-posta adımı',   (SELECT count(DISTINCT device) FROM analytics_events WHERE ${W} AND event = 'register_step' AND detail = 'email')),
  (4, '4 kayıt: şifre adımı',     (SELECT count(DISTINCT device) FROM analytics_events WHERE ${W} AND event = 'register_step' AND detail = 'password')),
  (5, '5 kayıt: kullanıcı adı',   (SELECT count(DISTINCT device) FROM analytics_events WHERE ${W} AND event = 'register_step' AND detail = 'username')),
  (6, '6 hesap oluşturuldu',      (SELECT count(DISTINCT device) FROM analytics_events WHERE ${W} AND event = 'register_ok')),
  (7, '7 e-postayı doğruladı',    (SELECT count(DISTINCT device) FROM analytics_events WHERE ${W} AND event = 'verify_ok')),
  (8, '7b doğrulamadan çıktı',    (SELECT count(DISTINCT device) FROM analytics_events WHERE ${W} AND event = 'verify_exit'))
) AS t(sira, adim, cihaz) ORDER BY sira`;

const EKRANLAR = `
SELECT detail AS ekran, count(DISTINCT device)::int AS cihaz, count(*)::int AS acilis
FROM analytics_events WHERE ${W} AND event = 'screen'
GROUP BY detail ORDER BY cihaz DESC`;

const SEANS = `
SELECT
  count(*) FILTER (WHERE event = 'session_start')::int AS konusma_baslayan,
  count(*) FILTER (WHERE event = 'session_end' AND detail = 'completed')::int AS konusma_biten,
  count(*) FILTER (WHERE event = 'session_end' AND detail = 'left')::int AS konusma_yarida,
  round(avg(value) FILTER (WHERE event = 'session_end' AND detail = 'completed'), 1) AS ort_soru,
  count(*) FILTER (WHERE event = 'obj_start')::int AS nesne_baslayan,
  count(*) FILTER (WHERE event = 'obj_end')::int AS nesne_biten,
  count(*) FILTER (WHERE event = 'aac_speak')::int AS aac_konusma,
  count(*) FILTER (WHERE event = 'mic_perm' AND detail = 'denied')::int AS mikrofon_red,
  count(*) FILTER (WHERE event = 'mic_perm' AND detail = 'granted')::int AS mikrofon_izin
FROM analytics_events WHERE ${W}`;

try {
    await client.connect();
    await client.query('BEGIN READ ONLY');
    const var_ = (await client.query(`SELECT to_regclass('analytics_events') AS t`)).rows[0].t;
    if (!var_) {
        console.log('analytics_events tablosu henüz yok: yeni sürümle ilk olay gelince oluşur.');
    } else {
        const out = {};
        for (const [name, sql] of Object.entries({ GUNLUK, ILK_ACILIS, KAYIT, EKRANLAR, SEANS })) {
            out[name] = (await client.query(sql)).rows;
        }
        console.log(`\nGünlük cihaz (son ${days} gün)`); console.table(out.GUNLUK);
        console.log('\nİlk açılış hunisi (bu dönemde ilk kez açanlar)'); console.table(out.ILK_ACILIS);
        console.log('\nKayıt hunisi'); console.table(out.KAYIT);
        console.log('\nEkranlar'); console.table(out.EKRANLAR);
        console.log('\nSeanslar'); console.table(out.SEANS);
    }
    await client.query('ROLLBACK');
} catch (e) {
    console.error('Ölçüm yapılamadı:', e.message);
    process.exitCode = 1;
} finally {
    await client.end().catch(() => {});
}

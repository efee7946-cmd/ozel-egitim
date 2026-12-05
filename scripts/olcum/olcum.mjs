// YıldızCan kayıt hunisi ölçümü: yalnızca SAYILARI okur, hiçbir şey yazmaz.
// Kullanım (PowerShell):
//   $env:DATABASE_URL = "<Aiven Service URI>"
//   node olcum.mjs
// Bağlantı adresini kimseyle paylaşma; çıktıda adres, kullanıcı adı ya da e-posta yoktur.
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
    console.error('DATABASE_URL tanımlı değil. Önce: $env:DATABASE_URL = "<Aiven Service URI>"');
    process.exit(1);
}

const client = new pg.Client({
    connectionString: url.replace(/([?&])sslmode=[^&]*/g, '$1').replace(/[?&]$/, ''),
    ssl: { rejectUnauthorized: false },
});

const OZET = `
SELECT
  (SELECT count(*) FROM guest_devices WHERE created_at > now() - interval '30 days')::int AS misafir_cihaz,
  (SELECT count(*) FROM guest_devices WHERE created_at > now() - interval '30 days' AND (therapy_used OR obj_used))::int AS bir_seyi_deneyen,  -- tts_calls 5 Ara'dan beri ısınma isteğiyle hep >0, kullanılmaz
  (SELECT count(*) FROM guest_devices WHERE created_at > now() - interval '30 days' AND therapy_used)::int AS konusma_deneyen,
  (SELECT count(*) FROM guest_devices WHERE created_at > now() - interval '30 days' AND obj_used)::int AS nesne_deneyen,
  (SELECT count(*) FROM guest_devices WHERE created_at > now() - interval '30 days' AND therapy_used AND obj_used)::int AS hakkini_bitiren,
  (SELECT count(*) FROM users WHERE created_at > now() - interval '30 days')::int AS kayit,
  (SELECT count(*) FROM users WHERE created_at > now() - interval '30 days' AND email_verified)::int AS e_postasini_dogrulayan,
  (SELECT count(*) FROM users)::int AS toplam_kayit,
  (SELECT count(*) FROM users WHERE email_verified)::int AS toplam_dogrulanmis
`;

// İlk ekran hunisi: profil işareti yeni sürümün yayınından sonra gelen cihazlarda var.
// Sütun yeni sürümle ilk misafir girişinde oluşur; henüz yoksa bu bölüm atlanır.
const ILK_EKRAN = `
SELECT
  count(*)::int AS misafir_cihaz,
  count(*) FILTER (WHERE profile_at IS NOT NULL)::int AS profil_olusturan,
  count(*) FILTER (WHERE therapy_used OR obj_used)::int AS bir_seyi_deneyen,
  count(*) FILTER (WHERE profile_at IS NOT NULL AND NOT (therapy_used OR obj_used))::int AS profilden_sonra_birakan,
  round(avg(extract(epoch FROM profile_at - created_at)) FILTER (WHERE profile_at IS NOT NULL))::int AS profil_suresi_sn
FROM guest_devices
WHERE created_at > timestamptz '2026-12-07 00:00+03'
`;

const HAFTALIK = `
WITH h AS (SELECT generate_series(date_trunc('week', now()) - interval '7 weeks', date_trunc('week', now()), interval '1 week') AS hafta)
SELECT to_char(h.hafta, 'YYYY-MM-DD') AS hafta_basi,
  (SELECT count(*) FROM guest_devices g WHERE date_trunc('week', g.created_at) = h.hafta)::int AS misafir,
  (SELECT count(*) FROM users u WHERE date_trunc('week', u.created_at) = h.hafta)::int AS kayit,
  (SELECT count(*) FROM users u WHERE date_trunc('week', u.created_at) = h.hafta AND u.email_verified)::int AS dogrulanan
FROM h ORDER BY h.hafta
`;

try {
    await client.connect();
    await client.query('BEGIN READ ONLY');
    const ozet = (await client.query(OZET)).rows[0];
    const haftalik = (await client.query(HAFTALIK)).rows;
    const sutun = (await client.query(`SELECT 1 FROM information_schema.columns WHERE table_name = 'guest_devices' AND column_name = 'profile_at'`)).rows.length;
    const ilk = sutun ? (await client.query(ILK_EKRAN)).rows[0] : null;
    await client.query('ROLLBACK');
    console.log('\nSon 30 gün');
    console.table(ozet);
    console.log('\nSon 8 hafta (haftanın pazartesisi)');
    console.table(haftalik);
    console.log('\nİlk ekran (7 Aralık 2026 ve sonrası gelen misafirler)');
    if (ilk) console.table(ilk); else console.log('Profil sütunu henüz yok: yeni sürümle ilk misafir girişinden sonra oluşur.');
} catch (e) {
    console.error('Ölçüm yapılamadı:', e.message);
    process.exitCode = 1;
} finally {
    await client.end().catch(() => {});
}

// YıldızCan kullanım ölçümü: analytics_events tablosunu yalnızca OKUR.
// Aynı rapor yönetim panelinin "Kullanım" sayfasında da var (api/admin.js, resource=analytics).
// Kullanım (PowerShell, repo kökünden):
//   $env:DATABASE_URL = "<Aiven Service URI>"
//   node scripts/olcum/analitik.mjs        (son 14 gün)
//   node scripts/olcum/analitik.mjs 30     (son 30 gün)
import pg from 'pg';
import { readAnalytics, clampDays } from '../../api/_analytics.js';

const url = process.env.DATABASE_URL;
if (!url) {
    console.error('DATABASE_URL tanımlı değil. Önce: $env:DATABASE_URL = "<Aiven Service URI>"');
    process.exit(1);
}
const days = clampDays(process.argv[2]);

const client = new pg.Client({
    connectionString: url.replace(/([?&])sslmode=[^&]*/g, '$1').replace(/[?&]$/, ''),
    ssl: { rejectUnauthorized: false },
});

const pct = (n, base) => (base ? Math.round((n / base) * 100) + '%' : '-');
const funnelTable = (steps) => steps.map((s, i) => ({
    adim: s.label, cihaz: s.devices, ilke_gore: pct(s.devices, steps[0].devices),
    oncekine_gore: i ? pct(s.devices, steps[i - 1].devices) : '',
}));

try {
    await client.connect();
    await client.query('BEGIN READ ONLY');
    const r = await readAnalytics((sql, params) => client.query(sql, params).then(x => x.rows), days);
    await client.query('ROLLBACK');
    if (!r.ready) {
        console.log('analytics_events tablosu henüz yok: yeni sürümle ilk olay gelince oluşur.');
    } else {
        console.log(`\nSon ${r.days} gün: ${r.totalDevices} tekil cihaz`);
        console.log('\nGünlük cihaz'); console.table(r.daily);
        console.log(`\nİlk açılış hunisi (bu dönemde ilk kez açanlar; tanıtımı atlayan: ${r.introSkip})`); console.table(funnelTable(r.firstOpen));
        console.log(`\nKayıt hunisi (doğrulamadan çıkan: ${r.verifyExit})`); console.table(funnelTable(r.register));
        console.log('\nEkranlar'); console.table(r.screens);
        console.log('\nSeanslar'); console.table(r.sessions);
    }
} catch (e) {
    console.error('Ölçüm yapılamadı:', e.message);
    process.exitCode = 1;
} finally {
    await client.end().catch(() => {});
}

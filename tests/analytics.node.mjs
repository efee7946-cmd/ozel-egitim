// Kullanım raporu (api/_analytics.js). Çalıştırma: node --test tests/analytics.node.mjs
// Gerçek veritabanı yok: sorgu fonksiyonu sahte, gönderilen SQL ve dönen şekil denetlenir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readAnalytics, clampDays, FIRST_OPEN_STEPS, REGISTER_STEPS } from '../api/_analytics.js';

function fakeRun(tableExists = true) {
    const calls = [];
    const run = async (sql, params) => {
        calls.push({ sql, params });
        if (sql.includes('to_regclass')) return [{ ok: tableExists }];
        if (sql.includes('GROUP BY day')) return [{ day: '2026-12-06', devices: 3, web: 1, android: 2, ios: 0, new_devices: 2 }];
        if (sql.includes('WITH yeni')) return [{ first_open: 10, intro_skip: 4, guest_start: 6, wiz_1: 5, session_done: 1 }];
        if (sql.includes('verify_exit')) return [{ limit_view: 3, cta: 2, register_ok: 1, verify_exit: 1 }];
        if (sql.includes("event = 'screen'")) return [{ screen: 'menu-screen', devices: 3, opens: 9 }];
        return [{ devices: 5, speech_started: 4, speech_completed: 2, avg_questions: 6 }];
    };
    return { run, calls };
}

test('gün sayısı 1..90 arasına sıkışır, geçersizse 14', () => {
    assert.equal(clampDays('7'), 7);
    assert.equal(clampDays(0), 1);
    assert.equal(clampDays('500'), 90);
    assert.equal(clampDays('abc'), 14);
    assert.equal(clampDays(undefined), 14);
});

test('tablo yoksa ready:false, başka sorgu çalışmaz', async () => {
    const { run, calls } = fakeRun(false);
    const r = await readAnalytics(run, 7);
    assert.deepEqual(r, { ready: false, days: 7 });
    assert.equal(calls.length, 1);
});

test('rapor şekli: huniler sıralı, eksik adım 0', async () => {
    const { run } = fakeRun();
    const r = await readAnalytics(run, '30');
    assert.equal(r.ready, true);
    assert.equal(r.days, 30);
    assert.equal(r.daily[0].devices, 3);
    assert.equal(r.firstOpen.length, FIRST_OPEN_STEPS.length + 1);
    assert.deepEqual(r.firstOpen[0], { key: 'first_open', label: 'İlk açılış', devices: 10 });
    assert.equal(r.firstOpen.find(s => s.key === 'guest_start').devices, 6);
    assert.equal(r.firstOpen.find(s => s.key === 'intro_skip'), undefined, 'isteğe bağlı adım hunide olmamalı');
    assert.equal(r.introSkip, 4);
    assert.equal(r.totalDevices, 5);
    assert.equal(r.sessions.devices, undefined);
    assert.equal(r.firstOpen.find(s => s.key === 'mic_granted').devices, 0);
    assert.equal(r.register.length, REGISTER_STEPS.length);
    assert.equal(r.register[0].key, 'limit_view');
    assert.equal(r.verifyExit, 1);
    assert.equal(r.screens[0].screen, 'menu-screen');
    assert.equal(r.sessions.speech_completed, 2);
});

test('gün sayısı SQL metnine değil parametreye gider', async () => {
    const { run, calls } = fakeRun();
    await readAnalytics(run, "7'; DROP TABLE users; --");
    for (const c of calls.slice(1)) {
        assert.deepEqual(c.params, [7]);
        assert.ok(c.sql.includes('$1'));
        assert.ok(!c.sql.includes('DROP'));
    }
});

test('rapor yalnızca okur ve cihaz kimliği döndürmez', async () => {
    const { run, calls } = fakeRun();
    await readAnalytics(run, 14);
    for (const c of calls) {
        assert.ok(!/\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE)\b/i.test(c.sql), c.sql);
        assert.ok(!/SELECT\s+device\b/i.test(c.sql.replace(/SELECT DISTINCT device FROM/g, '')), 'cihaz kimliği seçilmemeli');
    }
});

test('yolculuk: cihaz kimliği çıkmaz, cihazlar ilk açılış sırasıyla numaralanır', async () => {
    const { readJourneys, shapeJourneys } = await import('../api/_analytics.js');
    const rows = [
        { device: 'gizli-a', day: '2026-12-06', at: 0, platform: 'android', is_guest: false, event: 'app_open', detail: 'first', value: null },
        { device: 'gizli-a', day: '2026-12-06', at: 12, platform: 'android', is_guest: true, event: 'guest_start', detail: 'server', value: null },
        { device: 'gizli-a', day: '2026-12-06', at: 95, platform: 'android', is_guest: true, event: 'session_end', detail: 'left', value: 3 },
        { device: 'gizli-b', day: '2026-12-06', at: 0, platform: 'web', is_guest: false, event: 'app_open', detail: 'first', value: null },
        { device: 'gizli-b', day: '2026-12-06', at: 30, platform: 'web', is_guest: false, event: 'screen', detail: 'auth-screen', value: null },
    ];
    const out = shapeJourneys(rows);
    assert.equal(out.length, 2);
    assert.deepEqual(out.map((j) => j.n), [1, 2]);
    assert.equal(out[0].platform, 'android');
    assert.equal(out[0].guest, true);
    assert.deepEqual(out[0].steps.map((s) => s.at), [0, 12, 95]);
    assert.equal(out[0].steps[2].label, 'Konuşma seansından çıktı (3 cevaptan sonra)');
    assert.equal(out[1].steps[1].label, 'Ekran: Giriş / kayıt');
    assert.ok(!JSON.stringify(out).includes('gizli-'), 'cihaz kimliği çıktıda olmamalı');

    const calls = [];
    const run = async (sql, params) => { calls.push({ sql, params }); return sql.includes('to_regclass') ? [{ ok: true }] : rows; };
    const r = await readJourneys(run, undefined);
    assert.equal(r.days, 1, 'varsayılan dönem 1 gün');
    assert.equal(r.journeys.length, 2);
    assert.ok(!/to_char\([^)]*HH/.test(calls[1].sql), 'saat dönmemeli');
    assert.ok(!JSON.stringify(r).includes('gizli-'));
});

// Kullanım ölçümü olay doğrulaması. Çalıştırma: node --test tests/events.node.mjs
// (Playwright bu dosyayı almaz: adında .spec/.test yok.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanBatch, EVENTS, MAX_BATCH } from '../api/_events.js';

const NOW = Date.UTC(2026, 11, 8, 10, 0, 0);
const base = (events, extra = {}) => ({ device: 'web_abcdef123456', platform: 'android', guest: true, events, ...extra });

test('listedeki olay ve detay kabul edilir', () => {
    const out = cleanBatch(base([{ e: 'wiz_step', d: '3', t: NOW }, { e: 'session_end', d: 'completed', v: 6, t: NOW }]), NOW);
    assert.equal(out.events.length, 2);
    assert.deepEqual(out.events[0], { event: 'wiz_step', detail: '3', value: null, ts: NOW });
    assert.equal(out.events[1].value, 6);
    assert.equal(out.platform, 'android');
    assert.equal(out.guest, true);
});

test('liste dışı olay ve detay atılır: serbest metin geçemez', () => {
    const out = cleanBatch(base([
        { e: 'student_name', d: 'Ali' },
        { e: 'wiz_step', d: 'Ali' },
        { e: 'screen', d: 'menu-screen' },
    ]), NOW);
    assert.equal(out.events.length, 1);
    assert.equal(out.events[0].detail, 'menu-screen');
});

test('detayı olmayan olayda gelen detay saklanmaz', () => {
    const out = cleanBatch(base([{ e: 'aac_speak', d: 'Su istiyorum' }]), NOW);
    assert.equal(out.events[0].detail, null);
});

test('değer yalnızca 0..100000 tam sayı', () => {
    const out = cleanBatch(base([
        { e: 'session_start', v: -1 }, { e: 'session_start', v: 1.5 }, { e: 'session_start', v: '12abc' },
        { e: 'session_start', v: 100001 }, { e: 'session_start', v: 42 },
    ]), NOW);
    assert.equal(out.events.length, 1);
    assert.equal(out.events[0].value, 42);
});

test('geçersiz cihaz kimliği ya da boş liste: hiçbir şey yazılmaz', () => {
    assert.equal(cleanBatch(base([{ e: 'login_ok' }], { device: 'x' }), NOW), null);
    assert.equal(cleanBatch(base([{ e: 'login_ok' }], { device: 'a@b.com12345' }), NOW), null);
    assert.equal(cleanBatch(base([]), NOW), null);
    assert.equal(cleanBatch(null, NOW), null);
});

test('bilinmeyen platform web sayılır, misafir yalnızca true ise', () => {
    const out = cleanBatch(base([{ e: 'login_ok' }], { platform: 'windows', guest: 'yes' }), NOW);
    assert.equal(out.platform, 'web');
    assert.equal(out.guest, false);
});

test('tek istekte en fazla MAX_BATCH olay', () => {
    const many = Array.from({ length: MAX_BATCH + 10 }, () => ({ e: 'aac_speak' }));
    assert.equal(cleanBatch(base(many), NOW).events.length, MAX_BATCH);
});

test('zaman son 1 günün dışındaysa sunucu zamanı kullanılır', () => {
    const out = cleanBatch(base([{ e: 'login_ok', t: NOW + 3600000 }, { e: 'login_ok', t: NOW - 2 * 86400000 }, { e: 'login_ok', t: NOW - 5000 }]), NOW);
    assert.deepEqual(out.events.map(e => e.ts), [NOW, NOW, NOW - 5000]);
});

test('olay listesindeki her detay kısa ve boşluksuz', () => {
    for (const [name, allowed] of Object.entries(EVENTS)) {
        assert.match(name, /^[a-z_]+$/);
        if (allowed) for (const d of allowed) assert.match(d, /^[a-z0-9-]{1,24}$/, name);
    }
});

test('karşılama ekranı seçimi: yalnızca üç değer', () => {
    const out = cleanBatch(base([
        { e: 'welcome', d: 'shown', t: NOW },
        { e: 'welcome', d: 'guest', t: NOW },
        { e: 'welcome', d: 'login', t: NOW },
        { e: 'welcome', d: 'Ali', t: NOW },
    ]), NOW);
    assert.deepEqual(out.events.map(e => e.detail), ['shown', 'guest', 'login']);
});

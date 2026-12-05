// Veri kotası ve günlük hız penceresi. Çalıştırma: node --test tests/quota.node.mjs
// Veritabanı gerekmez: yalnızca saf karar fonksiyonları denenir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { quotaDecision, byteLength, MAX_KEYS, MAX_TOTAL_BYTES, MAX_VALUE_BYTES } from '../api/_quota.js';
import { windowStartFor } from '../api/_rateLimit.js';

const usage = (o = {}) => ({ keys: 10, totalBytes: 1000, replacedKeys: 0, replacedBytes: 0, ...o });

test('normal yazma geçer', () => {
    assert.equal(quotaDecision(usage(), [{ size: 500 }]), null);
});

test('tek kayıt 256 KB üstüyse VALUE_TOO_LARGE', () => {
    assert.equal(quotaDecision(usage(), [{ size: MAX_VALUE_BYTES + 1 }]), 'VALUE_TOO_LARGE');
    assert.equal(quotaDecision(usage(), [{ size: MAX_VALUE_BYTES }]), null);
});

test('kayıt sayısı tavanında yeni anahtar reddedilir, var olanın üstüne yazmak geçer', () => {
    const full = usage({ keys: MAX_KEYS });
    assert.equal(quotaDecision(full, [{ size: 10 }]), 'QUOTA_EXCEEDED');
    assert.equal(quotaDecision({ ...full, replacedKeys: 1, replacedBytes: 10 }, [{ size: 10 }]), null);
});

test('toplam boyut tavanı: büyüten yazma reddedilir, küçülten geçer', () => {
    const near = usage({ totalBytes: MAX_TOTAL_BYTES - 100 });
    assert.equal(quotaDecision(near, [{ size: 200 }]), 'QUOTA_EXCEEDED');
    assert.equal(quotaDecision(near, [{ size: 50 }]), null);
    // Zaten tavanın üstündeki kullanıcı veriyi küçültebilmeli (temizlik)
    const over = usage({ totalBytes: MAX_TOTAL_BYTES + 5000, replacedKeys: 1, replacedBytes: 4000 });
    assert.equal(quotaDecision(over, [{ size: 100 }]), null);
    assert.equal(quotaDecision(over, [{ size: 4100 }]), 'QUOTA_EXCEEDED');
});

test('boyut bayt olarak ölçülür (Türkçe harf 2 bayt)', () => {
    assert.equal(byteLength('ab'), 2);
    assert.equal(byteLength('ğş'), 4);
});

test('günlük pencere UTC gün başı, saatlik pencere saat başı', () => {
    const t = Date.UTC(2026, 11, 6, 15, 42, 17);
    assert.equal(windowStartFor(t, true).toISOString(), '2026-12-06T00:00:00.000Z');
    const h = windowStartFor(t, false);
    assert.equal(h.getMinutes(), 0);
    assert.equal(h.getSeconds(), 0);
    assert.ok(t - h.getTime() < 3600000 && t >= h.getTime());
});

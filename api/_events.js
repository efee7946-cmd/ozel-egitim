// Kullanım ölçümü: kabul edilen olaylar ve doğrulama.
// Kişisel veri gelmesin diye yalnızca bu listedeki olay adları ve her olayın
// izin verilen "detail" değerleri kabul edilir; serbest metin hiçbir alana yazılmaz.
// null: olayın detayı yoktur. Dizi: yalnızca bu değerler. Liste dışı olay atılır.

const SCREENS = ['menu-screen', 'speechmap-screen', 'game-container', 'object-screen', 'aac-screen',
    'schedule-screen', 'store-screen', 'analysis-screen', 'login-screen', 'student-setup-screen', 'auth-screen'];

export const EVENTS = {
    app_open: ['first', 'return'],
    intro_step: ['1', '2', '3', '4'],
    intro_skip: null,
    welcome: ['shown', 'guest', 'login'],
    guest_start: ['server', 'local', 'resume'],
    login_ok: null,
    register_step: ['email', 'password', 'username'],
    register_ok: null,
    verify_ok: null,
    verify_exit: null,
    wiz_step: ['1', '2', '3', '4', '5'],
    wiz_done: null,
    screen: SCREENS,
    map_tour: ['1', '2', '3', 'skip', 'done'],
    level_pick: ['word', 'sentence', 'tell', 'emotions'],
    mic_perm: ['granted', 'denied'],
    session_start: null,
    session_end: ['completed', 'left'],
    obj_start: null,
    obj_end: ['completed', 'left'],
    aac_speak: null,
    aac_use: null,
    guest_limit_view: ['therapy', 'obj'],
    guest_cta: ['complete', 'modal', 'banner'],
};

export const PLATFORMS = ['web', 'android', 'ios'];
export const MAX_BATCH = 30;
const MAX_VALUE = 100000;

// İstemcinin gönderdiği gövdeyi temizler. Geçersiz olaylar sessizce atılır.
// Dönen: { device, platform, guest, events: [{ event, detail, value, ts }] } ya da null.
export function cleanBatch(body, now = Date.now()) {
    if (!body || typeof body !== 'object') return null;
    const device = typeof body.device === 'string' ? body.device.trim() : '';
    if (!/^[A-Za-z0-9_-]{8,64}$/.test(device)) return null;
    const platform = PLATFORMS.includes(body.platform) ? body.platform : 'web';
    const guest = body.guest === true;
    const list = Array.isArray(body.events) ? body.events.slice(0, MAX_BATCH) : [];
    const events = [];
    for (const item of list) {
        if (!item || typeof item !== 'object') continue;
        const name = item.e;
        if (typeof name !== 'string' || !Object.prototype.hasOwnProperty.call(EVENTS, name)) continue;
        const allowed = EVENTS[name];
        let detail = null;
        if (allowed) {
            detail = String(item.d);
            if (!allowed.includes(detail)) continue;
        }
        let value = null;
        if (item.v !== undefined && item.v !== null) {
            const n = Number(item.v);
            if (!Number.isInteger(n) || n < 0 || n > MAX_VALUE) continue;
            value = n;
        }
        // Zaman istemciden gelir ama son 1 günle sınırlanır; yoksa sunucu zamanı.
        let ts = Number(item.t);
        if (!Number.isFinite(ts) || ts > now + 60000 || ts < now - 86400000) ts = now;
        events.push({ event: name, detail, value, ts });
    }
    if (!events.length) return null;
    return { device, platform, guest, events };
}

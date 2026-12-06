// Atlas sayfası: uygulamanın style.css'ini (renk, yazı, köşe, boşluk değişkenleri) kullanır,
// tasarim-sistemi.html ile aynı yaklaşım. Sayfa atlas/ klasöründe durduğu için yollar ../ ile başlar.

export function renderPage(data) {
    const json = JSON.stringify(data).replace(/</g, '\\u003c');
    return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>YıldızCan atlas</title>
<link rel="stylesheet" href="../style.css">
<style>
    body { display: block; padding: var(--space-6) var(--space-5) var(--space-8); user-select: text; -webkit-user-select: text; background: var(--color-bg); }
    .at { max-width: 1440px; margin: 0 auto; }
    .at-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--space-4); margin-bottom: var(--space-5); }
    .at-head h1 { font-size: var(--fs-xl); margin: 0 0 var(--space-1); color: var(--color-ink); }
    .at-meta { color: var(--color-muted); font-size: var(--fs-sm); margin: 0; line-height: var(--lh-body); }
    .at-meta b { color: var(--color-ink); }
    .at-bar { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-5); align-items: center;
        padding: var(--space-3) 0; margin-bottom: var(--space-2); background: var(--color-bg); border-bottom: 1px solid var(--color-border); }
    .at-group { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; }
    .at-group-label { font-size: var(--fs-xs); font-weight: var(--fw-bold); color: var(--color-muted); margin-right: var(--space-1); }
    .at-chip { min-height: var(--tap-min); padding: 0 var(--space-4); border-radius: var(--radius-full); border: 2px solid var(--color-border);
        background: var(--color-surface); color: var(--color-ink); font-size: var(--fs-sm); font-weight: var(--fw-bold); cursor: pointer; }
    .at-chip[aria-pressed="true"] { border-color: var(--color-primary); background: var(--color-primary-soft); color: var(--color-primary-strong); }
    .at-chip:focus-visible, .at-card:focus-visible, .at-close:focus-visible { outline: 3px solid var(--color-primary); outline-offset: 2px; }
    .at-chip .at-count { color: var(--color-muted); font-weight: var(--fw-regular); margin-left: 4px; }
    .at-section h2 { font-size: var(--fs-lg); color: var(--color-ink); margin: var(--space-6) 0 var(--space-3); }
    .at-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: var(--space-5) var(--space-4); }
    .at-card { display: flex; flex-direction: column; gap: var(--space-2); padding: 0; border: none; background: none; text-align: left; cursor: pointer; font: inherit; color: inherit; border-radius: var(--radius-lg); }
    .at-phone { position: relative; border-radius: 26px; border: 6px solid var(--color-ink); background: var(--color-ink); overflow: hidden; box-shadow: var(--shadow-md); aspect-ratio: 390 / 844; }
    .at-phone img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; border-radius: 20px; background: var(--color-surface); }
    .at-card.is-changed .at-phone { border-color: var(--color-danger); }
    .at-missing { display: flex; align-items: center; justify-content: center; height: 100%; padding: var(--space-4); text-align: center; color: #fff; font-size: var(--fs-sm); }
    .at-title { font-size: var(--fs-md); font-weight: var(--fw-bold); color: var(--color-ink); margin: 0; }
    .at-note { font-size: var(--fs-xs); color: var(--color-muted); margin: 0; line-height: 1.4; }
    .at-tags { display: flex; flex-wrap: wrap; gap: var(--space-1); align-items: center; }
    .at-tag { font-size: var(--fs-xs); font-weight: var(--fw-bold); padding: 2px 8px; border-radius: var(--radius-full); background: var(--color-surface-2); color: var(--color-muted); }
    .at-tag.is-changed { background: var(--color-danger); color: #fff; }
    .at-tag.is-same { background: var(--color-surface-2); color: var(--color-success); }
    .at-tag.is-error { background: var(--color-warning); color: var(--color-ink); }
    .at-id { font-family: ui-monospace, Consolas, monospace; font-size: var(--fs-xs); color: var(--color-muted); }
    .at-empty { color: var(--color-muted); font-size: var(--fs-sm); padding: var(--space-6) 0; }
    .at-dialog { position: fixed; inset: 0; z-index: 20; display: none; background: rgba(15, 23, 42, 0.72); overflow: auto; padding: var(--space-5); }
    .at-dialog.is-open { display: block; }
    .at-dialog-box { max-width: 1280px; margin: 0 auto; background: var(--color-surface); border-radius: var(--radius-xl); padding: var(--space-5); }
    .at-dialog-head { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--space-4); margin-bottom: var(--space-4); }
    .at-dialog-head h2 { margin: 0; font-size: var(--fs-lg); color: var(--color-ink); }
    .at-close { min-width: var(--tap-min); min-height: var(--tap-min); border-radius: var(--radius-md); border: 2px solid var(--color-border); background: var(--color-surface); font-size: var(--fs-sm); font-weight: var(--fw-bold); color: var(--color-ink); cursor: pointer; padding: 0 var(--space-4); }
    .at-cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: var(--space-5); align-items: start; }
    .at-col h3 { font-size: var(--fs-sm); color: var(--color-muted); margin: 0 0 var(--space-2); }
    .at-col img { display: block; width: 100%; max-width: 390px; border-radius: var(--radius-md); border: 1px solid var(--color-border); }
</style>
</head>
<body>
<main class="at">
    <header class="at-head">
        <div>
            <h1>YıldızCan atlas</h1>
            <p class="at-meta" id="atMeta"></p>
        </div>
    </header>
    <div class="at-bar" role="toolbar" aria-label="Görünüm">
        <div class="at-group" id="atGroups"><span class="at-group-label">Bölüm</span></div>
        <div class="at-group" id="atViews" hidden><span class="at-group-label">Görünen</span></div>
        <div class="at-group" id="atFilters" hidden></div>
    </div>
    <div id="atList"></div>
</main>
<div class="at-dialog" id="atDialog" role="dialog" aria-modal="true" aria-labelledby="atDialogTitle">
    <div class="at-dialog-box">
        <div class="at-dialog-head">
            <div>
                <h2 id="atDialogTitle"></h2>
                <p class="at-note" id="atDialogNote"></p>
            </div>
            <button type="button" class="at-close" id="atClose">Kapat</button>
        </div>
        <div class="at-cols" id="atDialogCols"></div>
    </div>
</div>
<script>
var DATA = ${json};
var state = { group: 'all', view: 'local', changedOnly: false };
var compare = !!DATA.live;
var stamp = Date.now();

function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function isChanged(s) { return s.diff !== null && s.diff > s.tolerance; }
function pct(x) { return (x * 100).toLocaleString('tr-TR', { maximumFractionDigits: x < 0.01 ? 2 : 1 }) + '%'; }
function shot(kind, view, id) { return kind + '/' + view + '/' + id + '.png?v=' + stamp; }

function renderMeta() {
    var d = new Date(DATA.createdAt);
    var when = d.toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    var html = '<b>' + DATA.screens.length + ' ekran</b> · ' + esc(when) + ' · telefon 390×844';
    if (compare) {
        var n = DATA.screens.filter(isChanged).length;
        html += '<br>Yerel sürüm canlı siteyle karşılaştırıldı: <b>' + (n ? n + ' ekran değişti' : 'değişen ekran yok') + '</b>';
    } else {
        html += '<br>Canlıyla karşılaştırmak için: <code>npm run atlas:compare</code>';
    }
    document.getElementById('atMeta').innerHTML = html;
}

function chip(label, pressed, onClick, count) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'at-chip';
    b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    b.innerHTML = esc(label) + (count !== undefined ? '<span class="at-count">' + count + '</span>' : '');
    b.addEventListener('click', onClick);
    return b;
}

function renderBar() {
    var groups = document.getElementById('atGroups');
    groups.querySelectorAll('.at-chip').forEach(function (el) { el.remove(); });
    var all = [{ key: 'all', label: 'Tümü' }].concat(DATA.groups);
    all.forEach(function (g) {
        var count = g.key === 'all' ? DATA.screens.length : DATA.screens.filter(function (s) { return s.group === g.key; }).length;
        groups.appendChild(chip(g.label, state.group === g.key, function () { state.group = g.key; render(); }, count));
    });
    if (!compare) return;
    var views = document.getElementById('atViews');
    views.hidden = false;
    views.querySelectorAll('.at-chip').forEach(function (el) { el.remove(); });
    [['local', 'Yeni'], ['live', 'Canlı'], ['diff', 'Fark']].forEach(function (v) {
        views.appendChild(chip(v[1], state.view === v[0], function () { state.view = v[0]; render(); }));
    });
    var filters = document.getElementById('atFilters');
    filters.hidden = false;
    filters.innerHTML = '';
    filters.appendChild(chip('Yalnızca değişenler', state.changedOnly, function () { state.changedOnly = !state.changedOnly; render(); }, DATA.screens.filter(isChanged).length));
}

function tags(s) {
    var out = [];
    if (!s.local.ok) out.push('<span class="at-tag is-error">Çekilemedi</span>');
    else if (compare && s.live && !s.live.ok) out.push('<span class="at-tag">Canlıda yok</span>');
    else if (compare && s.diff !== null) out.push(isChanged(s) ? '<span class="at-tag is-changed">Değişti · ' + pct(s.diff) + '</span>' : '<span class="at-tag is-same">Aynı</span>');
    out.push('<span class="at-id">' + esc(s.id) + '</span>');
    return out.join('');
}

function card(s) {
    var view = state.view;
    var ok = view === 'live' ? (s.live && s.live.ok) : view === 'diff' ? s.diff !== null : s.local.ok;
    var img = ok
        ? '<img loading="lazy" alt="" src="' + shot('shots', view, s.id) + '">'
        : '<div class="at-missing">' + (s.local.ok ? 'Bu görünümde resim yok' : esc(s.local.error || 'Çekilemedi')) + '</div>';
    return '<button type="button" class="at-card' + (isChanged(s) ? ' is-changed' : '') + '" data-id="' + esc(s.id) + '">' +
        '<div class="at-phone">' + img + '</div>' +
        '<p class="at-title">' + esc(s.title) + '</p>' +
        '<p class="at-note">' + esc(s.note) + '</p>' +
        '<div class="at-tags">' + tags(s) + '</div></button>';
}

function render() {
    renderBar();
    var list = document.getElementById('atList');
    var html = '';
    DATA.groups.forEach(function (g) {
        if (state.group !== 'all' && state.group !== g.key) return;
        var items = DATA.screens.filter(function (s) { return s.group === g.key && (!state.changedOnly || isChanged(s)); });
        if (!items.length) return;
        html += '<section class="at-section"><h2>' + esc(g.label) + '</h2><div class="at-grid">' + items.map(card).join('') + '</div></section>';
    });
    list.innerHTML = html || '<p class="at-empty">Bu seçimde gösterilecek ekran yok.</p>';
    list.querySelectorAll('.at-card').forEach(function (el) {
        el.addEventListener('click', function () { openDialog(el.getAttribute('data-id'), el); });
    });
}

var lastFocus = null;
function openDialog(id, from) {
    var s = DATA.screens.filter(function (x) { return x.id === id; })[0];
    lastFocus = from;
    document.getElementById('atDialogTitle').textContent = s.title;
    document.getElementById('atDialogNote').textContent = s.note + (s.diff !== null ? ' · fark ' + pct(s.diff) : '');
    var cols = [];
    if (s.local.ok) cols.push(['Yeni (yerel), sayfanın tamamı', shot('full', 'local', s.id)]);
    if (compare && s.live && s.live.ok) cols.push(['Canlı, sayfanın tamamı', shot('full', 'live', s.id)]);
    if (s.diff !== null) cols.push(['Fark (kırmızı: değişen yer)', shot('shots', 'diff', s.id)]);
    document.getElementById('atDialogCols').innerHTML = cols.length
        ? cols.map(function (c) { return '<div class="at-col"><h3>' + esc(c[0]) + '</h3><img alt="" src="' + c[1] + '"></div>'; }).join('')
        : '<p class="at-empty">' + esc(s.local.error || 'Resim yok') + '</p>';
    var dlg = document.getElementById('atDialog');
    dlg.classList.add('is-open');
    dlg.scrollTop = 0;
    document.getElementById('atClose').focus();
}
function closeDialog() {
    document.getElementById('atDialog').classList.remove('is-open');
    if (lastFocus) lastFocus.focus();
}
document.getElementById('atClose').addEventListener('click', closeDialog);
document.getElementById('atDialog').addEventListener('click', function (e) { if (e.target.id === 'atDialog') closeDialog(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDialog(); });

renderMeta();
render();
</script>
</body>
</html>
`;
}


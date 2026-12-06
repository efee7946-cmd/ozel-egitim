// Tasarım modu sayfası: solda tasarım sistemi değişkenleri, sağda bütün ekranların canlı kopyaları.
// Bir değer değişince her kopyanın #atlas-tokens stiline yazılır, ekranlar aynı anda yeniden çizilir.

export function renderDesignPage(data) {
    const json = JSON.stringify(data).replace(/</g, '\\u003c');
    return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>YıldızCan atlas: tasarım</title>
<link rel="stylesheet" href="/style.css">
<style>
    html, body { height: 100%; }
    body { display: block; padding: 0; margin: 0; min-height: 0; overflow: hidden; user-select: text; -webkit-user-select: text; background: var(--color-bg); }
    .dz { display: grid; grid-template-columns: 380px 1fr; height: 100vh; }
    .dz-panel { display: flex; flex-direction: column; min-height: 0; background: var(--color-surface); border-right: 1px solid var(--color-border); }
    .dz-panel-head { padding: var(--space-5) var(--space-5) var(--space-3); border-bottom: 1px solid var(--color-border); }
    .dz-panel-head h1 { font-size: var(--fs-lg); margin: 0 0 var(--space-1); color: var(--color-ink); }
    .dz-help { font-size: var(--fs-xs); color: var(--color-muted); margin: 0; line-height: 1.45; }
    .dz-actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-3); }
    .dz-btn { min-height: var(--tap-min); padding: 0 var(--space-4); border-radius: var(--radius-md); border: 2px solid var(--color-border);
        background: var(--color-surface); color: var(--color-ink); font-size: var(--fs-sm); font-weight: var(--fw-bold); cursor: pointer; }
    .dz-btn.is-primary { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
    .dz-btn:disabled { opacity: .5; cursor: default; }
    .dz-btn:focus-visible, .dz-chip:focus-visible, .dz-input:focus-visible, .dz-color:focus-visible { outline: 3px solid var(--color-primary); outline-offset: 2px; }
    .dz-status { font-size: var(--fs-sm); color: var(--color-muted); margin: var(--space-2) 0 0; min-height: 1.4em; }
    .dz-status.is-ok { color: var(--color-success); }
    .dz-status.is-error { color: var(--color-danger); }
    .dz-tokens { overflow: auto; padding: var(--space-2) var(--space-5) var(--space-8); }
    .dz-section { margin-top: var(--space-4); }
    .dz-section h2 { font-size: var(--fs-sm); color: var(--color-ink); margin: 0 0 var(--space-2); }
    .dz-token { padding: var(--space-2) 0; border-bottom: 1px dashed var(--color-border); }
    .dz-token.is-changed { background: var(--color-primary-soft); margin: 0 calc(-1 * var(--space-2)); padding-left: var(--space-2); padding-right: var(--space-2); border-radius: var(--radius-sm); }
    .dz-token-head { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-2); }
    .dz-name { font-family: ui-monospace, Consolas, monospace; font-size: var(--fs-xs); color: var(--color-ink); font-weight: var(--fw-bold); }
    .dz-file { font-size: var(--fs-xs); color: var(--color-muted); }
    .dz-note { font-size: var(--fs-xs); color: var(--color-muted); margin: 2px 0 var(--space-1); }
    .dz-row { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; }
    .dz-color { width: 44px; height: 44px; padding: 2px; border: 2px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); cursor: pointer; }
    .dz-input { flex: 1; min-width: 120px; min-height: var(--tap-min); padding: 0 var(--space-3); border: 2px solid var(--color-border); border-radius: var(--radius-sm);
        font-family: ui-monospace, Consolas, monospace; font-size: var(--fs-xs); color: var(--color-ink); background: var(--color-surface); }
    .dz-contrast { font-size: var(--fs-xs); color: var(--color-muted); }
    .dz-contrast b { color: var(--color-ink); }
    .dz-contrast .is-low { color: var(--color-danger); font-weight: var(--fw-bold); }
    .dz-main { overflow: auto; padding: var(--space-4) var(--space-6) var(--space-8); }
    .dz-bar { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; margin-bottom: var(--space-2); }
    .dz-bar-label { font-size: var(--fs-xs); font-weight: var(--fw-bold); color: var(--color-muted); }
    .dz-chip { min-height: var(--tap-min); padding: 0 var(--space-4); border-radius: var(--radius-full); border: 2px solid var(--color-border); background: var(--color-surface);
        color: var(--color-ink); font-size: var(--fs-sm); font-weight: var(--fw-bold); cursor: pointer; }
    .dz-chip[aria-pressed="true"] { border-color: var(--color-primary); background: var(--color-primary-soft); color: var(--color-primary-strong); }
    .dz-group h2 { font-size: var(--fs-md); color: var(--color-ink); margin: var(--space-5) 0 var(--space-3); }
    .dz-grid { display: flex; flex-wrap: wrap; gap: var(--space-5) var(--space-4); }
    .dz-screen { margin: 0; }
    .dz-phone { position: relative; overflow: hidden; border-radius: 22px; border: 5px solid var(--color-ink); background: var(--color-ink); box-shadow: var(--shadow-sm); }
    .dz-phone iframe { position: absolute; top: 0; left: 0; width: 390px; height: 844px; border: 0; transform-origin: 0 0; background: #fff; }
    .dz-phone.is-picked { border-color: var(--color-danger); }
    .dz-pick { margin-top: var(--space-3); padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-primary-soft); font-size: var(--fs-xs); color: var(--color-ink); line-height: 1.45; }
    .dz-pick p { margin: 0 0 var(--space-1); }
    .dz-pick code { font-family: ui-monospace, Consolas, monospace; font-weight: var(--fw-bold); word-break: break-all; }
    .dz-pick .dz-btn { margin-top: var(--space-2); }
    .dz-pick.is-hint { background: transparent; padding: 0; color: var(--color-muted); }
    .dz-screen figcaption { font-size: var(--fs-sm); font-weight: var(--fw-bold); color: var(--color-ink); margin-top: var(--space-2); }
    .dz-screen figcaption span { display: block; font-size: var(--fs-xs); font-weight: var(--fw-regular); color: var(--color-muted); }
</style>
</head>
<body>
<div class="dz">
    <aside class="dz-panel" aria-label="Tasarım sistemi">
        <div class="dz-panel-head">
            <h1>Tasarım sistemi</h1>
            <p class="dz-help">Bir değeri değiştirin, bütün ekranlar aynı anda değişsin. Kaydedene kadar dosyalara bir şey yazılmaz. Kaydet, <code>style.css</code> ve <code>aac.css</code> içindeki <code>:root</code> değerlerini günceller; canlıya gönderilmez. Bir ekrandaki öğeye tıklayınca yalnızca onun değişkenleri görünür.</p>
            <div class="dz-actions">
                <button type="button" class="dz-btn is-primary" id="dzSave" disabled>Kaydet</button>
                <button type="button" class="dz-btn" id="dzUndo" disabled title="Ctrl+Z">Geri al</button>
                <button type="button" class="dz-btn" id="dzRedo" disabled title="Ctrl+Y">Yinele</button>
                <button type="button" class="dz-btn" id="dzReset" disabled>Sıfırla</button>
                <button type="button" class="dz-btn" id="dzCopy" disabled>Değişiklikleri kopyala</button>
            </div>
            <p class="dz-status" id="dzStatus" role="status" aria-live="polite"></p>
        </div>
        <div class="dz-tokens" id="dzTokens"></div>
    </aside>
    <main class="dz-main">
        <div class="dz-bar" role="toolbar" aria-label="Görünüm">
            <span class="dz-bar-label">Bölüm</span><span id="dzGroups"></span>
            <span class="dz-bar-label" style="margin-left:var(--space-4)">Boyut</span><span id="dzSizes"></span>
        </div>
        <div id="dzScreens"></div>
    </main>
</div>
<script>
var DATA = ${json};
var tokens = [];
var original = {};
var current = {};
var state = { group: 'all', scale: 0.5 };

function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var HEX = /#([0-9a-f]{6}|[0-9a-f]{3})\\b/gi;
function full6(hex) { hex = hex.replace('#', ''); if (hex.length === 3) hex = hex.split('').map(function (c) { return c + c; }).join(''); return '#' + hex.toLowerCase(); }
function lum(hex) {
    var h = full6(hex).slice(1);
    var c = [0, 2, 4].map(function (i) { var v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function fmt(r) { return r.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ':1'; }
function changedNames() { return Object.keys(current).filter(function (n) { return current[n] !== original[n]; }); }

function cssText() {
    var names = changedNames();
    if (!names.length) return '';
    return ':root{' + names.map(function (n) { return n + ':' + current[n]; }).join(';') + '}';
}

function applyAll() {
    var text = cssText();
    document.querySelectorAll('.dz-phone iframe').forEach(function (f) { applyTo(f, text); });
    var n = changedNames().length;
    document.getElementById('dzUndo').disabled = !undoStack.length;
    document.getElementById('dzRedo').disabled = !redoStack.length;
    document.getElementById('dzSave').disabled = !n;
    document.getElementById('dzReset').disabled = !n;
    document.getElementById('dzCopy').disabled = !n;
    if (n) setStatus(n + ' değişiklik kaydedilmedi', '');
}
function applyTo(frame, text) {
    try {
        var doc = frame.contentDocument;
        var el = doc && doc.getElementById('atlas-tokens');
        if (el) el.textContent = text;
    } catch (e) {}
}
function setStatus(text, kind) {
    var el = document.getElementById('dzStatus');
    el.textContent = text;
    el.className = 'dz-status' + (kind ? ' is-' + kind : '');
}

function contrastHtml(value) {
    var m = value.match(HEX);
    if (!m || m.length !== 1 || value.trim().toLowerCase() !== m[0].toLowerCase()) return '';
    var onWhite = ratio(m[0], '#ffffff');
    var ink = (current['--color-ink'] || '#1d2746').match(HEX);
    var withInk = ink ? ratio(m[0], ink[0]) : null;
    var cls = function (r) { return r < 4.5 ? ' class="is-low"' : ''; };
    return '<span class="dz-contrast">Beyazla <b' + cls(onWhite) + '>' + fmt(onWhite) + '</b>' +
        (withInk ? ' · koyu yazıyla <b' + cls(withInk) + '>' + fmt(withInk) + '</b>' : '') + '</span>';
}

function tokenHtml(t) {
    var v = current[t.name];
    var stops = v.match(HEX) || [];
    var pickers = stops.map(function (hex, i) {
        return '<input type="color" class="dz-color" data-name="' + esc(t.name) + '" data-stop="' + i + '" value="' + full6(hex) + '" aria-label="' + esc(t.name) + ' renk ' + (i + 1) + '">';
    }).join('');
    return '<div class="dz-token' + (v !== original[t.name] ? ' is-changed' : '') + '" data-token="' + esc(t.name) + '">' +
        '<div class="dz-token-head"><span class="dz-name">' + esc(t.name) + '</span>' + (t.file !== 'style.css' ? '<span class="dz-file">' + esc(t.file) + '</span>' : '') + '</div>' +
        (t.note ? '<p class="dz-note">' + esc(t.note) + '</p>' : '') +
        '<div class="dz-row">' + pickers +
        '<input type="text" class="dz-input" data-name="' + esc(t.name) + '" value="' + esc(v) + '" aria-label="' + esc(t.name) + ' değeri" spellcheck="false"></div>' +
        '<div class="dz-row">' + contrastHtml(v) + '</div></div>';
}

// Seçim: ekrandaki bir öğeye tıklanınca o öğeye uyan CSS kurallarındaki var(--...) adları toplanır,
// bu değişkenlerin kendi değerlerinde geçen değişkenler de eklenir. Öğenin kendi değişkeni yoksa
// (ör. düğmenin içindeki yazı) onu saran öğeye çıkılır.
var pick = null;
var PICK_CSS = '[data-atlas-hover]{outline:3px dashed #e11d48!important;outline-offset:-3px!important}' +
    '[data-atlas-pick]{outline:4px solid #e11d48!important;outline-offset:-4px!important}*{cursor:pointer!important}' +
    'html,body{overscroll-behavior:auto!important}';

function varsIn(text, out) {
    var re = /var\\(\\s*(--[\\w-]+)/g, m;
    while ((m = re.exec(text || ''))) out[m[1]] = 1;
}
function splitSelectors(text) {
    var parts = [], depth = 0, start = 0;
    for (var i = 0; i < text.length; i++) {
        var c = text[i];
        if (c === '(') depth++;
        else if (c === ')') depth--;
        else if (c === ',' && !depth) { parts.push(text.slice(start, i)); start = i + 1; }
    }
    parts.push(text.slice(start));
    return parts;
}
function selectorFits(el, part) {
    // :hover, :focus gibi durumlar ve ::before gibi parçalar da öğenin görünümüne aittir, onları sayarak eşleştir
    var s = part.replace(/::?(before|after|placeholder|selection|marker|-webkit-[\\w-]+|-moz-[\\w-]+)/g, '')
        .replace(/:(hover|focus-visible|focus-within|focus|active|visited|checked|disabled)/g, '').trim();
    var last = s.split(/[\\s>+~]+/).pop();
    if (!s || !last || last === '*' || /^:root/.test(last) || /^html/.test(last)) return false;
    try { return el.matches(s); } catch (e) { return false; }
}
function collectRules(el, rules, win, out) {
    for (var i = 0; i < rules.length; i++) {
        var r = rules[i];
        if (r.media && r.cssRules) { if (win.matchMedia(r.media.mediaText).matches) collectRules(el, r.cssRules, win, out); continue; }
        if (r.conditionText !== undefined && r.cssRules) { collectRules(el, r.cssRules, win, out); continue; }
        if (!r.selectorText || !r.style) continue;
        if (splitSelectors(r.selectorText).some(function (p) { return selectorFits(el, p); })) out.push(r.style.cssText);
    }
}
function splitDecls(text) {
    var out = [], depth = 0, quote = '', start = 0;
    for (var i = 0; i <= text.length; i++) {
        var c = text[i];
        if (quote) { if (c === quote) quote = ''; continue; }
        if (c === '"' || c === "'") quote = c;
        else if (c === '(') depth++;
        else if (c === ')') depth--;
        else if ((c === ';' && !depth) || i === text.length) {
            var part = text.slice(start, i), k = part.indexOf(':');
            start = i + 1;
            if (k > 0) out.push({ prop: part.slice(0, k).trim(), value: part.slice(k + 1).replace('!important', '').trim() });
        }
    }
    return out;
}
function declsOf(el) {
    var doc = el.ownerDocument, texts = [], list = [];
    [].forEach.call(doc.styleSheets, function (sheet) {
        try { collectRules(el, sheet.cssRules, doc.defaultView, texts); } catch (e) {}
    });
    texts.push(el.getAttribute('style') || '');
    texts.forEach(function (t) { list = list.concat(splitDecls(t)); });
    return list;
}
function varsOf(decls) {
    var out = {};
    decls.forEach(function (d) { varsIn(d.value, out); });
    return Object.keys(out);
}
function lastWins(decls, test) {
    var vals = {}, order = [];
    decls.forEach(function (d) { if (!test(d.prop)) return; if (!(d.prop in vals)) order.push(d.prop); vals[d.prop] = d.value; });
    return order.map(function (p) { return { prop: p, value: vals[p] }; });
}
// Yazı rengi ve arka plan çoğu zaman öğenin kendisinden değil, dışındaki bir öğeden gelir; kaynağı bulunur
function colorSource(el) {
    for (var x = el; x && x.nodeType === 1; x = x.parentElement) {
        var d = lastWins(declsOf(x), function (p) { return p === 'color'; });
        if (d.length && !/^(inherit|currentcolor)$/i.test(d[0].value)) return { el: x, decls: d };
    }
    return null;
}
function bgSource(el) {
    var win = el.ownerDocument.defaultView;
    for (var x = el; x && x.nodeType === 1; x = x.parentElement) {
        var cs = win.getComputedStyle(x);
        if (cs.backgroundImage !== 'none' || cs.backgroundColor !== 'rgba(0, 0, 0, 0)') {
            return { el: x, decls: lastWins(declsOf(x), function (p) { return /^background/.test(p); }) };
        }
    }
    return null;
}
function expandVars(names) {
    var seen = {}, queue = names.slice();
    while (queue.length) {
        var n = queue.shift();
        if (seen[n] || !(n in current)) continue;
        seen[n] = 1;
        var inner = {};
        varsIn(current[n], inner);
        queue = queue.concat(Object.keys(inner));
    }
    return Object.keys(seen);
}
function describe(el) {
    var tag = el.tagName.toLowerCase();
    var cls = [].slice.call(el.classList).slice(0, 2).map(function (c) { return '.' + c; }).join('');
    var text = (el.textContent || '').replace(/\\s+/g, ' ').trim();
    return { code: tag + (el.id ? '#' + el.id : '') + cls, text: text.length > 40 ? text.slice(0, 40) + '…' : text };
}
function clearMarks(attr) {
    document.querySelectorAll('.dz-phone iframe').forEach(function (f) {
        try { [].forEach.call(f.contentDocument.querySelectorAll('[' + attr + ']'), function (x) { x.removeAttribute(attr); }); } catch (e) {}
    });
}
function choose(el, frame) {
    // Kendi değişkeni olmayan satır içi parçadan (düğmedeki yazı, simge) onu saran öğeye çıkılır
    var win = el.ownerDocument.defaultView;
    var inline = function (x) { return x instanceof win.SVGElement || /^inline/.test(win.getComputedStyle(x).display) && !/^(BUTTON|INPUT|SELECT|TEXTAREA|IMG)$/.test(x.tagName); };
    var target = el, own = varsOf(declsOf(el)), steps = 0;
    while (!own.length && steps < 3 && inline(target) && target.parentElement && target.parentElement !== el.ownerDocument.body) {
        target = target.parentElement;
        own = varsOf(declsOf(target));
        steps++;
    }
    if (!own.length) target = el;
    var sources = [], all = own.slice();
    [['Yazı rengi', colorSource(target)], ['Arka plan', bgSource(target)]].forEach(function (x) {
        if (!x[1]) return;
        var vars = varsOf(x[1].decls);
        all = all.concat(vars);
        sources.push({ label: x[0], from: x[1].el === target ? '' : describe(x[1].el).code, vars: vars,
            fixed: x[1].decls.map(function (d) { return d.value; }).join(' ') });
    });
    clearMarks('data-atlas-pick');
    document.querySelectorAll('.dz-phone.is-picked').forEach(function (p) { p.classList.remove('is-picked'); });
    target.setAttribute('data-atlas-pick', '');
    frame.parentNode.classList.add('is-picked');
    var d = describe(target);
    pick = { names: expandVars(all), code: d.code, text: d.text, screen: frame.title, sources: sources };
    renderTokens();
    document.getElementById('dzTokens').scrollTop = 0;
}
function clearPick() {
    pick = null;
    clearMarks('data-atlas-pick');
    document.querySelectorAll('.dz-phone.is-picked').forEach(function (p) { p.classList.remove('is-picked'); });
    renderTokens();
}
function bindFrame(frame) {
    var doc;
    try { doc = frame.contentDocument; } catch (e) { return; }
    if (!doc || !doc.body || doc.__atlasBound) return;
    doc.__atlasBound = true;
    var style = doc.createElement('style');
    style.textContent = PICK_CSS;
    doc.head.appendChild(style);
    doc.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (e.target.nodeType === 1) choose(e.target, frame);
    }, true);
    doc.addEventListener('mouseover', function (e) {
        [].forEach.call(doc.querySelectorAll('[data-atlas-hover]'), function (x) { x.removeAttribute('data-atlas-hover'); });
        if (e.target.nodeType === 1 && e.target !== doc.body && e.target !== doc.documentElement) e.target.setAttribute('data-atlas-hover', '');
    });
    doc.addEventListener('mouseleave', function () {
        [].forEach.call(doc.querySelectorAll('[data-atlas-hover]'), function (x) { x.removeAttribute('data-atlas-hover'); });
    });
    doc.addEventListener('keydown', onKey);
}

function pickHtml() {
    if (!pick) return '<div class="dz-pick is-hint">Bir ekrandaki öğeye tıklayın, burada yalnızca onun değişkenleri görünsün.</div>';
    var cut = function (v) { return v.length > 70 ? v.slice(0, 70) + '…' : v; };
    var lines = pick.sources.map(function (s) {
        return '<p><b>' + s.label + ':</b> ' + (s.from ? '<code>' + esc(s.from) + '</code> öğesinden, ' : '') +
            (s.vars.length ? s.vars.map(function (v) { return '<code>' + esc(v) + '</code>'; }).join(', ') : 'sabit yazılmış <code>' + esc(cut(s.fixed || 'tarayıcı varsayılanı')) + '</code>') + '</p>';
    }).join('');
    return '<div class="dz-pick"><p><b>Seçili:</b> <code>' + esc(pick.code) + '</code>' + (pick.text ? ' “' + esc(pick.text) + '”' : '') + ' · ' + esc(pick.screen) + '</p>' + lines +
        '<p>' + (pick.names.length ? pick.names.length + ' değişken aşağıda.' : 'Tasarım değişkeni yok.') +
        (pick.sources.some(function (s) { return !s.vars.length; }) ? ' Sabit yazılmış renkler panelden değişmez; önce değişkene bağlanmaları gerekir.' : '') + '</p>' +
        '<button type="button" class="dz-btn" id="dzShowAll">Tümünü göster</button></div>';
}

function renderTokens() {
    var host = document.getElementById('dzTokens');
    var sections = [];
    tokens.forEach(function (t) {
        if (pick && pick.names.indexOf(t.name) < 0) return;
        var key = t.section || (t.file === 'aac.css' ? 'AAC panosu' : 'Diğer');
        var s = sections.filter(function (x) { return x.key === key; })[0];
        if (!s) { s = { key: key, items: [] }; sections.push(s); }
        s.items.push(t);
    });
    var rank = function (s) { return /^Renk/.test(s.key) ? 0 : /^Eski/.test(s.key) ? 2 : 1; };
    sections = sections.map(function (s, i) { s.i = i; return s; }).sort(function (a, b) { return rank(a) - rank(b) || a.i - b.i; });
    host.innerHTML = pickHtml() + sections.map(function (s) {
        return '<section class="dz-section"><h2>' + esc(s.key) + '</h2>' + s.items.map(tokenHtml).join('') + '</section>';
    }).join('');
    var all = document.getElementById('dzShowAll');
    if (all) all.addEventListener('click', clearPick);
}

function refreshToken(name) {
    var t = tokens.filter(function (x) { return x.name === name; })[0];
    var el = document.querySelector('.dz-token[data-token="' + name + '"]');
    if (!t || !el) return;
    var active = document.activeElement;
    var wasText = active && active.classList.contains('dz-input') && active.getAttribute('data-name') === name;
    var pos = wasText ? active.selectionStart : null;
    var wrap = document.createElement('div');
    wrap.innerHTML = tokenHtml(t);
    var fresh = wrap.firstChild;
    if (wasText) {
        el.querySelector('.dz-input').value = current[name];
        el.className = fresh.className;
        var oldContrast = el.querySelectorAll('.dz-row')[1];
        oldContrast.innerHTML = fresh.querySelectorAll('.dz-row')[1].innerHTML;
        el.querySelectorAll('.dz-color').forEach(function (c, i) { var f = fresh.querySelectorAll('.dz-color')[i]; if (f) c.value = f.value; });
        try { active.setSelectionRange(pos, pos); } catch (e) {}
    } else {
        el.replaceWith(fresh);
        if (active && active.classList.contains('dz-color') && active.getAttribute('data-name') === name) {
            var same = fresh.querySelector('.dz-color[data-stop="' + active.getAttribute('data-stop') + '"]');
            if (same) same.focus();
        }
    }
}

document.addEventListener('input', function (e) {
    var t = e.target;
    var name = t.getAttribute && t.getAttribute('data-name');
    if (!name) return;
    var before = current[name];
    if (t.classList.contains('dz-color')) {
        var i = +t.getAttribute('data-stop'), n = -1;
        current[name] = current[name].replace(HEX, function (m) { n++; return n === i ? t.value : m; });
    } else {
        current[name] = t.value.trim();
    }
    if (current[name] === before) return;
    var vals = {};
    vals[name] = { b: before, a: current[name] };
    pushStep(vals, name);
    refreshToken(name);
    applyAll();
});

// Geçmiş: her adım {değişken: {b: önceki, a: sonraki}}. Aynı değişkende art arda gelen değişiklikler
// (renk seçicide sürükleme, yazarken her harf) tek adım sayılır; başka değişkene geçince ya da
// 1,5 saniye ara verince yeni adım başlar.
var undoStack = [], redoStack = [];
function pushStep(vals, merge) {
    var now = Date.now(), last = undoStack[undoStack.length - 1];
    if (merge && last && last.merge === merge && now - last.t < 1500) {
        last.vals[merge].a = vals[merge].a;
        last.t = now;
        if (last.vals[merge].a === last.vals[merge].b) undoStack.pop();
    } else {
        undoStack.push({ vals: vals, merge: merge, t: now });
    }
    redoStack = [];
}
function stepHistory(back) {
    var from = back ? undoStack : redoStack, to = back ? redoStack : undoStack;
    var step = from.pop();
    if (!step) return;
    step.merge = null;
    var names = Object.keys(step.vals);
    names.forEach(function (n) { current[n] = back ? step.vals[n].b : step.vals[n].a; });
    to.push(step);
    renderTokens();
    applyAll();
    setStatus((back ? 'Geri alındı: ' : 'Yinelendi: ') + (names.length > 3 ? names.length + ' değişken' : names.join(', ')), '');
}
document.getElementById('dzUndo').addEventListener('click', function () { stepHistory(true); });
document.getElementById('dzRedo').addEventListener('click', function () { stepHistory(false); });
function onKey(e) {
    var k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) {
        e.preventDefault();
        stepHistory(k === 'z' && !e.shiftKey);
    } else if (k === 'escape' && pick) {
        clearPick();
    }
}
document.addEventListener('keydown', onKey);

document.getElementById('dzReset').addEventListener('click', function () {
    var vals = {};
    changedNames().forEach(function (n) { vals[n] = { b: current[n], a: original[n] }; current[n] = original[n]; });
    pushStep(vals, null);
    renderTokens();
    applyAll();
    setStatus('Değerler kayıtlı hallerine döndü. Geri almak için Geri al.', '');
});

document.getElementById('dzCopy').addEventListener('click', function () {
    var text = ':root {\\n' + changedNames().map(function (n) { return '    ' + n + ': ' + current[n] + ';'; }).join('\\n') + '\\n}';
    navigator.clipboard.writeText(text).then(function () { setStatus('Değişiklikler panoya kopyalandı', 'ok'); }, function () { setStatus('Kopyalanamadı', 'error'); });
});

document.getElementById('dzSave').addEventListener('click', function () {
    var names = changedNames();
    var changes = {};
    names.forEach(function (n) { changes[n] = current[n]; });
    var btn = this;
    btn.disabled = true;
    fetch('/atlas-kaydet', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ changes: changes }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Kaydedilemedi'); return j; }); })
        .then(function (j) {
            names.forEach(function (n) { original[n] = current[n]; });
            var files = j.saved.map(function (s) { return s.file; }).join(', ');
            renderTokens();
            applyAll();
            reloadFrames();
            setStatus('Kaydedildi: ' + files + '. Göndermeden önce npm run atlas:compare ile ekranlara bakın.', 'ok');
        })
        .catch(function (err) { btn.disabled = false; setStatus(err.message, 'error'); });
});

function reloadFrames() {
    document.querySelectorAll('.dz-phone iframe').forEach(function (f) { f.src = f.getAttribute('data-src') + '?v=' + Date.now(); });
}

function chip(label, pressed, onClick) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'dz-chip';
    b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
}

function renderBar() {
    var g = document.getElementById('dzGroups');
    g.innerHTML = '';
    [{ key: 'all', label: 'Tümü' }].concat(DATA.groups).forEach(function (x) {
        g.appendChild(chip(x.label, state.group === x.key, function () { state.group = x.key; renderScreens(); }));
    });
    var s = document.getElementById('dzSizes');
    s.innerHTML = '';
    [[0.5, 'Küçük'], [0.75, 'Büyük']].forEach(function (x) {
        s.appendChild(chip(x[1], state.scale === x[0], function () { state.scale = x[0]; renderScreens(); }));
    });
}

function renderScreens() {
    renderBar();
    var w = Math.round(390 * state.scale), h = Math.round(844 * state.scale);
    var html = '';
    DATA.groups.forEach(function (g) {
        if (state.group !== 'all' && state.group !== g.key) return;
        var items = DATA.screens.filter(function (s) { return s.group === g.key && s.ok; });
        if (!items.length) return;
        html += '<section class="dz-group"><h2>' + esc(g.label) + '</h2><div class="dz-grid">' + items.map(function (s) {
            var src = '/atlas/snap/' + s.id + '.html';
            return '<figure class="dz-screen"><div class="dz-phone" style="width:' + w + 'px;height:' + h + 'px">' +
                '<iframe tabindex="-1" title="' + esc(s.title) + '" data-src="' + src + '" src="' + src + '" style="transform:scale(' + state.scale + ')"></iframe></div>' +
                '<figcaption>' + esc(s.title) + '<span>' + esc(s.note) + '</span></figcaption></figure>';
        }).join('') + '</div></section>';
    });
    var host = document.getElementById('dzScreens');
    host.innerHTML = html;
    var text = cssText();
    host.querySelectorAll('iframe').forEach(function (f) {
        f.addEventListener('load', function () { applyTo(f, cssText()); bindFrame(f); });
        applyTo(f, text);
        bindFrame(f);
    });
}

fetch('/atlas-tokens').then(function (r) { return r.json(); }).then(function (list) {
    tokens = list;
    tokens.forEach(function (t) { original[t.name] = t.value; current[t.name] = t.value; });
    renderTokens();
    renderScreens();
});
</script>
</body>
</html>
`;
}

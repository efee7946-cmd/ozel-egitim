// Tasarım sistemi değişkenlerini style.css ve aac.css içindeki :root bloklarından okur ve yazar.
// Panel her açılışta değişkenleri buradan alır; tasarım sistemine eklenen yeni değişken kendiliğinden görünür.

export const TOKEN_FILES = ['style.css', 'aac.css'];

function rootBlock(css) {
    const start = css.search(/^:root\s*\{/m);
    if (start < 0) return null;
    const open = css.indexOf('{', start);
    const close = css.indexOf('\n}', open);
    return { start: open + 1, end: close };
}

export function parseTokens(css, file) {
    const block = rootBlock(css);
    if (!block) return [];
    const tokens = [];
    let section = '';
    for (const raw of css.slice(block.start, block.end).split('\n')) {
        const line = raw.trim();
        const heading = line.match(/^\/\*\s*-*\s*(.*?)\s*-*\s*\*\/$/);
        if (heading) { section = heading[1]; continue; }
        const m = line.match(/^(--[\w-]+)\s*:\s*(.+?);\s*(?:\/\*\s*(.*?)\s*\*\/)?$/);
        if (m) tokens.push({ name: m[1], value: m[2].trim(), note: m[3] || '', section, file });
    }
    return tokens;
}

export function validValue(value) {
    return typeof value === 'string' && value.length > 0 && value.length < 300 && !/[;{}<>\n\r]/.test(value);
}

export function applyTokens(css, changes) {
    const block = rootBlock(css);
    if (!block) return { css, applied: [] };
    const applied = [];
    const body = css.slice(block.start, block.end).split('\n').map((raw) => {
        const m = raw.match(/^(\s*)(--[\w-]+)(\s*:\s*)(.+?)(;.*)$/);
        if (!m || !(m[2] in changes)) return raw;
        applied.push(m[2]);
        return m[1] + m[2] + m[3] + changes[m[2]] + m[5];
    }).join('\n');
    return { css: css.slice(0, block.start) + body + css.slice(block.end), applied };
}

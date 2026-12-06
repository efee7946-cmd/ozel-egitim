// Ekranın o anki halini betiksiz bir HTML kopyası olarak saklar. Tasarım modunda bu kopyalar
// yan yana açılır ve tasarım sistemi değişkenleri değişince hepsi aynı anda yeniden çizilir.

export async function takeSnapshot(page) {
    const canvases = await page.locator('canvas').all();
    const pictures = [];
    for (const canvas of canvases) {
        try {
            const visible = await canvas.isVisible();
            pictures.push(visible ? 'data:image/png;base64,' + (await canvas.screenshot({ timeout: 15000 })).toString('base64') : null);
        } catch {
            pictures.push(null);
        }
    }
    return page.evaluate((pictures) => {
        const liveInputs = [...document.querySelectorAll('input, textarea, select')];
        const doc = document.documentElement.cloneNode(true);
        const cloneInputs = [...doc.querySelectorAll('input, textarea, select')];
        liveInputs.forEach((el, i) => {
            const copy = cloneInputs[i];
            if (!copy) return;
            if (el.type === 'checkbox' || el.type === 'radio') {
                if (el.checked) copy.setAttribute('checked', ''); else copy.removeAttribute('checked');
            } else if (el.tagName === 'TEXTAREA') {
                copy.textContent = el.value;
            } else if (el.tagName === 'SELECT') {
                [...copy.options].forEach((o, j) => { if (el.options[j] && el.options[j].selected) o.setAttribute('selected', ''); else o.removeAttribute('selected'); });
            } else if (el.type !== 'password') {
                copy.setAttribute('value', el.value);
            }
        });
        [...doc.querySelectorAll('canvas')].forEach((canvas, i) => {
            if (!pictures[i]) return;
            const img = document.createElement('img');
            img.src = pictures[i];
            img.className = canvas.className;
            img.id = canvas.id;
            img.setAttribute('style', canvas.getAttribute('style') || '');
            img.style.width = img.style.width || '100%';
            canvas.replaceWith(img);
        });
        doc.querySelectorAll('script, video, audio, iframe').forEach((el) => el.remove());
        doc.querySelectorAll('*').forEach((el) => {
            [...el.attributes].forEach((a) => { if (a.name.startsWith('on')) el.removeAttribute(a.name); });
        });
        const head = doc.querySelector('head');
        const base = document.createElement('base');
        base.href = '/';
        head.insertBefore(base, head.firstChild);
        const tokens = document.createElement('style');
        tokens.id = 'atlas-tokens';
        doc.querySelector('body').appendChild(tokens);
        return '<!DOCTYPE html>\n' + doc.outerHTML;
    }, pictures);
}

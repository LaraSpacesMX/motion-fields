// Bridge to After Effects (CEP). Outside After Effects the panels run on sample data.
export const inAE = !!window.__adobe_cep__;
const ascii = s => s.replace(/[\u007f-\uffff]/g, c => '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4));
export const call = (fn, arg) => window.MF_MOCK ? window.MF_MOCK(fn, arg) : new Promise((ok, bad) => window.__adobe_cep__.evalScript(`MF.run("${fn}",${arg === undefined ? 'null' : ascii(JSON.stringify(arg))})`, r => { let o; try { o = JSON.parse(r); } catch { return bad(new Error('After Effects did not answer. ' + String(r).slice(0, 120))); } o.error ? bad(new Error(o.error)) : ok(o.ok); }));
export const openExtension = id => window.__adobe_cep__?.requestOpenExtension?.(id, '');
// Files on disk, through the panel's own file access.
const fsx = () => { if (!window.cep || !window.cep.fs) throw new Error('File access is not available in this panel.'); return window.cep; };
export const readFile = async p => { const c = fsx(), r = c.fs.readFile(p, c.encoding.Base64); if (r.err) throw new Error('Could not open ' + p); const b = atob(r.data), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
export const writeFile = (p, b64) => { const c = fsx(), r = c.fs.writeFile(p, b64, c.encoding.Base64); if (r.err) throw new Error('Could not write ' + p); };
export const makeFolder = p => { const c = fsx(), r = c.fs.makedir(p); if (r.err && r.err !== 17 && c.fs.stat(p).err) throw new Error('Could not create ' + p); };
export const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const n in a) n in e && n !== 'list' ? e[n] = a[n] : e.setAttribute(n, a[n]); e.append(...k.flat(9).filter(x => x !== null && x !== undefined && x !== false)); return e; };
// Replaces what a box holds, skipping the parts that do not apply.
export const fill = (box, ...k) => box.replaceChildren(...k.flat(9).filter(x => x !== null && x !== undefined && x !== false));
let timer; export function say(msg, bad) { const s = document.getElementById('status'); s.textContent = msg; s.className = bad ? 'bad' : ''; clearTimeout(timer); if (!bad) timer = setTimeout(() => { s.textContent = ''; }, 5000); }
export const guard = f => async (...a) => { try { return await f(...a); } catch (e) { say(e.message, true); } };
// Number field: type a value or drag sideways, as in After Effects. Shift ×10, Alt ×0.1.
export function num(v, set, { step = 1, min = -1e9, max = 1e9, unit = '', label = '' } = {}) {
  const dec = Math.max(0, -Math.floor(Math.log10(step) + 1e-9)), fmt = x => (+x.toFixed(dec + 1)).toString(), i = el('input', { type: 'text', className: 'num', value: v === null ? '' : fmt(v), placeholder: v === null ? 'mixed' : '', inputMode: 'decimal' }); i.setAttribute('aria-label', label); let cur = v ?? 0;
  const put = x => { x = Math.max(min, Math.min(max, x)); cur = x; i.value = fmt(x); set(x); };
  i.onchange = () => { const x = parseFloat(i.value.replace(',', '.')); Number.isFinite(x) ? put(x) : i.value = fmt(cur); }; i.onkeydown = e => { if (e.key === 'Enter') i.blur(); if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); put(cur + (e.key === 'ArrowUp' ? 1 : -1) * step * (e.shiftKey ? 10 : 1)); } e.stopPropagation(); };
  i.onpointerdown = e => { if (document.activeElement === i) return; const x0 = e.clientX, c0 = cur; let moved = false; e.preventDefault(); i.setPointerCapture(e.pointerId); i.onpointermove = m => { const d = m.clientX - x0; if (!moved && Math.abs(d) < 3) return; moved = true; put(c0 + Math.round(d / 2) * step * (m.shiftKey ? 10 : m.altKey ? .1 : 1)); }; i.onpointerup = () => { i.onpointermove = i.onpointerup = null; if (!moved) { i.focus(); i.select(); } }; };
  return unit ? el('span', { className: 'numwrap' }, i, el('i', {}, unit)) : i;
}
export const pick = (opts, v, set, label = '') => { const s = el('select', {}, opts.map(o => { const [k, t] = Array.isArray(o) ? o : [o, o]; return el('option', { value: k, selected: String(k) === String(v) }, t); })); s.setAttribute('aria-label', label); if (v === null) { s.prepend(el('option', { value: '', selected: true, disabled: true }, 'mixed')); } s.onchange = () => set(s.value); return s; };
export const check = (v, set, text) => { const c = el('input', { type: 'checkbox', checked: !!v, indeterminate: v === null }); c.onchange = () => set(c.checked); return el('label', { className: 'check' }, c, text); };

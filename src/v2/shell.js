// The window of version 2: a rail with every dock, and room for one or several of them.
// A dock runs inside its own shadow root, with its own document, so the panels of version 1 work here without changes and never touch each other.
import { DOCKS } from './docks.js'; import { news } from './news.js';
import { initAppearance, tokens } from './appearance.js';
import dockTheme from './dock-theme.css';
const $ = i => document.getElementById(i), rail = $('rail'), work = $('work'), q = $('q'), hits = $('hits'), by = id => DOCKS.find(d => d.id === id), live = {}, loading = {};
const make = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; e.append(...k.filter(Boolean)); return e; }, icon = s => `<svg viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`;
const PIN = '<path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8"/>', FOLD = '<path d="M6 9l6 6 6-6"/>', SHUT = '<path d="M9 6l6 6-6 6"/>', X = '<path d="M6 6l12 12M18 6L6 18"/>';
// What is open, in order: {id, pin, shut}. One dock without a pin at a time: opening another takes its place.
let open = [{ id: 'fields' }]; try { const s = JSON.parse(localStorage.getItem('mf2')); if (Array.isArray(s)) open = s.map(o => ['web', 'trails'].includes(o.id) ? { ...o, id: 'lines' } : o).filter((o, i, a) => by(o.id) && a.findIndex(x => x.id === o.id) === i); } catch { }
const keep = () => { try { localStorage.setItem('mf2', JSON.stringify(open)); } catch { } };
export function show(id) { const at = open.find(o => o.id === id); if (at) { at.shut = false; } else { const i = open.findIndex(o => !o.pin); i < 0 ? open.push({ id }) : open.splice(i, 1, { id }); } draw(); rail.querySelector('button[data-id="' + id + '"]')?.scrollIntoView({ block: 'nearest' }); const d = live[id]; if (d) d.box.scrollIntoView({ block: 'nearest' }); }
const close = id => { open = open.filter(o => o.id !== id); draw(); };
const script = src => loading[src] = loading[src] || new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => bad(new Error(src)); document.head.append(s); });
// The document that a panel sees: its own shadow root.
function inner(root, host) { return { getElementById: i => root.getElementById(i), querySelector: s => root.querySelector(s), querySelectorAll: s => root.querySelectorAll(s), createElement: t => document.createElement(t), createElementNS: (n, t) => document.createElementNS(n, t), createTextNode: t => document.createTextNode(t), addEventListener: (...a) => root.addEventListener(...a), removeEventListener: (...a) => root.removeEventListener(...a), get activeElement() { return root.activeElement; }, documentElement: host, body: root.querySelector('.body'), defaultView: window, ownerDocument: document }; }
function dock(id) {
  if (live[id]) return live[id]; const D = by(id), host = make('div'), box = make('section', 'dock' + (D.wide ? ' wide' : '')), h = make('h1', '', D.name), b = (svg, t, f) => { const e = make('button'); e.innerHTML = icon(svg); e.title = t; e.setAttribute('aria-label', t + ': ' + D.name); e.onclick = f; return e; };
  const pin = b(PIN, 'Keep it open next to others', () => { const o = open.find(o => o.id === id); o.pin = !o.pin; draw(); }), fold = b(FOLD, 'Fold', () => { const o = open.find(o => o.id === id); o.shut = !o.shut; draw(); }), room = make('div', 'room', host), L = live[id] = { box, pin, fold, D, host }; box.setAttribute('aria-label', D.name); box.append(make('div', 'head', h, fold, pin, b(X, 'Close', () => close(id))), room);
  // The title drags the dock to another place.
  h.onpointerdown = e => { if (open.length < 2) return; h.setPointerCapture(e.pointerId); let to = null; box.classList.add('drag'); const over = m => { const t = document.elementsFromPoint(m.clientX, m.clientY).map(x => x.closest && x.closest('.dock')).find(x => x && x !== box) || null; if (t !== to) { to && to.classList.remove('into'); to = t; to && to.classList.add('into'); } }, end = () => { h.onpointermove = h.onpointerup = h.onpointercancel = null; box.classList.remove('drag'); if (!to) return; to.classList.remove('into'); const n = Object.keys(live).find(k => live[k].box === to), a = open.findIndex(o => o.id === id), z = open.findIndex(o => o.id === n), [o] = open.splice(a, 1); open.splice(z, 0, o); draw(); }; h.onpointermove = over; h.onpointerup = h.onpointercancel = end; };
  const root = host.attachShadow({ mode: 'open' }); root.innerHTML = '<div style="padding:12px;color:#9a9aa3">Loading…</div>';
  script(D.panel + '.js').then(() => { const P = window.MF2[D.panel]; root.innerHTML = `<style>${P.css}\n${dockTheme}</style><div class="body dock-${id}">${P.html}</div>`; const body = root.querySelector('.body'); new ResizeObserver(() => { const w = host.offsetWidth; body.classList.toggle('narrow', w > 0 && w < 620); body.classList.toggle('slim', w > 0 && w < 300); }).observe(host); P.run(inner(root, host), id, (t, f, o) => window.addEventListener(t, e => host.isConnected && f(e), o)); }).catch(e => { root.innerHTML = `<div style="padding:12px;color:#fff">${D.name} could not open: ${e.message}</div>`; });
  return L;
}
// As many columns as fit. A wide dock takes a column of its own when there is room.
function draw() {
  const W = work.clientWidth || innerWidth - rail.offsetWidth, n = Math.max(1, Math.min(open.length, Math.floor(W / 300))), cols = []; let left = open.slice();
  if (n > 1) { const total = left.length; for (let i = 0; i < n; i++) cols.push(left.splice(0, Math.ceil((total - (total - left.length)) / (n - i)))); } else cols.push(left);
  const now = [...work.children], same = now.length === cols.length && now.every((c, i) => c.className === 'col' && [...c.children].map(x => x.dataset.id).join() === cols[i].map(o => o.id).join());
  if (!same) { work.replaceChildren(...(open.length ? cols.map(c => make('div', 'col', ...c.map(o => { const b = dock(o.id).box; b.dataset.id = o.id; tokens(b,o.id); return b; }))) : [Object.assign(make('p'), { id: 'none', textContent: 'Choose a dock on the left.' })])); }
  if (open.length) [...work.children].forEach((c, i) => { c.style.flexGrow = cols[i].some(o => by(o.id).wide && !o.shut) && n > 1 ? 1.9 : 1; });
  for (const o of open) { const L = dock(o.id); L.box.classList.toggle('shut', !!o.shut); L.fold.innerHTML = icon(o.shut ? SHUT : FOLD); L.fold.title = o.shut ? 'Unfold' : 'Fold'; L.pin.setAttribute('aria-pressed', String(!!o.pin)); }
  rail.querySelectorAll('button').forEach(b => { const o = open.find(o => o.id === b.dataset.id); b.classList.toggle('on', !!o); b.classList.toggle('pin', !!(o && o.pin)); b.setAttribute('aria-pressed', String(!!o)); }); keep();
}
initAppearance();
DOCKS.forEach(d => { const b = make('button'); b.dataset.id = d.id; tokens(b, d.id); b.setAttribute('aria-label', d.name); b.innerHTML = icon(d.icon); b.append(make('span', '', d.name)); b.title = d.name; b.onclick = () => { const o = open.find(o => o.id === d.id); o && open.length > 1 && !o.shut ? close(d.id) : show(d.id); }; rail.append(b); });
// ---- Find ----
const ALL = DOCKS.flatMap(d => [{ d, t: d.name, top: 1 }, ...d.find.map(t => ({ d, t }))]); let at = 0, found = [];
function look() { const w = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean); at = 0; found = w.length ? ALL.map(a => { const s = (a.t + ' ' + a.d.name).toLowerCase(); return { ...a, n: w.filter(x => s.includes(x)).length }; }).filter(a => a.n === w.length).sort((a, b) => (b.top || 0) - (a.top || 0)).slice(0, 9) : DOCKS.map(d => ({ d, t: d.find[0] })); hits.replaceChildren(...(found.length ? found.map((f, i) => { const b = make('button', i === at ? 'at' : '', f.t, make('span', '', f.d.name)); b.dataset.id = f.d.id; tokens(b, f.d.id); b.setAttribute('role', 'option'); b.onpointerdown = e => { e.preventDefault(); go(i); }; return b; }) : [make('p', '', 'Nothing with those words.')])); hits.hidden = false; }
const go = i => { if (!found[i]) return; q.value = ''; hits.hidden = true; q.blur(); show(found[i].d.id); };
q.onfocus = q.oninput = look; q.onblur = () => { hits.hidden = true; }; q.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(at); if (e.key === 'Escape') { q.value = ''; q.blur(); } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = Math.max(0, Math.min(found.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1))); [...hits.children].forEach((b, i) => b.classList.toggle('at', i === at)); hits.children[at]?.scrollIntoView({ block: 'nearest' }); } };
$('mark').onclick = () => { q.focus(); }; let w0 = 0; new ResizeObserver(() => { if (Math.abs(work.clientWidth - w0) > 8) { w0 = work.clientWidth; draw(); } }).observe(work); draw();
news($('news'), $('ver'), make);

// Is there a newer version? Asks GitHub once a day for a small file of the repository. It sends nothing about the user or the project, and it can be turned off.
const REPO = 'https://github.com/LaraSpacesMX/motion-fields', FILE = 'https://raw.githubusercontent.com/LaraSpacesMX/motion-fields/main/update.json', DAY = 864e5, KEY = 'mfnews';
export const VERSION = typeof __VERSION__ === 'string' ? __VERSION__ : '0.0.0', LINKS = { get: REPO + '/raw/main/download/MotionFields.zip', news: REPO + '/blob/main/CHANGELOG.md' };
export const newer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; };
// What the file says, as plain text and never as code. Anything strange counts as no news.
export function read(o) { if (!o || !/^\d+\.\d+\.\d+$/.test(o.version)) return null; return { version: o.version, notes: (Array.isArray(o.notes) ? o.notes : []).filter(n => typeof n === 'string').slice(0, 3).map(n => n.slice(0, 140)) }; }
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { } };
const link = url => { if (window.cep && window.cep.util && window.cep.util.openURLInDefaultBrowser) window.cep.util.openURLInDefaultBrowser(url); else window.open(url, '_blank', 'noopener'); };
export function news(bar, tag, make) {
  let S = load(), busy = false; tag.textContent = VERSION; tag.title = 'Version ' + VERSION + '. Click for updates';
  const button = (t, c, f) => { const b = make('button', c, t); b.onclick = f; return b; }, shut = () => { bar.hidden = true; }, fresh = () => S.last && newer(S.last.version, VERSION) ? S.last : null;
  const ask = async () => { if (busy || typeof fetch !== 'function') return false; busy = true; try { const r = await fetch(FILE, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }), n = r.ok ? read(await r.json()) : null; if (!n) return false; S.last = n; S.at = Date.now(); save(S); return true; } catch { return false; } finally { busy = false; } };
  const show = text => {
    const n = fresh(), on = make('input'); on.type = 'checkbox'; on.checked = !S.off; on.onchange = () => { S.off = !on.checked; save(S); }; const x = button('×', 'x', () => { if (n) { S.skip = n.version; save(S); } shut(); }); x.setAttribute('aria-label', 'Close');
    bar.replaceChildren(...[make('b', '', text || (n ? `${n.version} is available` : `${VERSION} is the latest version`)), x, n && n.notes.length ? make('p', '', n.notes.join(' ')) : null, make('div', 'do', ...(n ? [button('Download', 'main', () => link(LINKS.get)), button('What is new', '', () => link(LINKS.news))] : [button('Check now', '', async () => { show('Asking GitHub…'); show(await ask() ? '' : 'GitHub did not answer. Try again later'); })]), make('label', '', on, 'Tell me about updates'))].filter(Boolean)); bar.hidden = false; tag.classList.toggle('new', !!n);
  };
  tag.onclick = async () => { if (!bar.hidden) return shut(); show(); if (!fresh() && !(Date.now() - (S.at || 0) < 6e4)) { show('Asking GitHub…'); const r = await ask(); if (!bar.hidden) show(r ? '' : 'GitHub did not answer. Try again later'); } };
  const quiet = async () => { if (S.off) return; if (!(Date.now() - (S.at || 0) < DAY)) await ask(); const n = fresh(); tag.classList.toggle('new', !!n); if (n && S.skip !== n.version && bar.hidden) show(); };
  setTimeout(quiet, 1500); setInterval(quiet, DAY / 4); return { quiet, show };
}

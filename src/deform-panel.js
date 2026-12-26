// What the Deform window works out before it writes to After Effects: matched forms for a Morph, and few keys for a Cache.
import { morph } from './morph.js'; import { fitForms } from './softkeys.js'; import { fitKeys } from './fit.js';
const r2 = v => Math.round(v * 100) / 100 + 0, flat = (P, c) => P.flatMap(p => [r2(p[0] - (c ? c[0] : 0)), r2(p[1] - (c ? c[1] : 0))]);
export const boxOf = F => { const p = F.filter(Boolean).flatMap(q => q.v), x = p.map(a => a[0]), y = p.map(a => a[1]), l = Math.min(...x), r = Math.max(...x), t = Math.min(...y), b = Math.max(...y); return { c: [(l + r) / 2, (t + b) / 2], w: Math.max(1, r - l), h: Math.max(1, b - t) }; };
// from, to: outlines, with null for open ones. fit: the target takes the size of the layer.
export function matchForms(from, to, { fit = false, order = true, turn = false } = {}) {
  const real = from.map((q, i) => q ? i : -1).filter(i => i >= 0), A = real.map(i => from[i]), T = to.filter(Boolean); if (!A.length || !T.length) return []; const a = boxOf(A), b = boxOf(T), k = fit ? Math.min(a.w / b.w, a.h / b.h) : 1, put = p => [(p[0] - b.c[0]) * k + a.c[0], (p[1] - b.c[1]) * k + a.c[1]], z = p => [p[0] * k, p[1] * k];
  const M = morph([A, T.map(q => ({ v: q.v.map(put), i: q.i.map(z), o: q.o.map(z) }))], { order, turn });
  // A path that only the second form has goes next to the one it belongs to: a hole, in the group of its letter.
  const mid = n => M.pivots[n][0], home = n => { let k = M.up[n]; while (k !== null && M.at[k][0] === null) k = M.up[k]; if (k === null || k === undefined) k = M.at.map((a, i) => i).filter(i => M.at[i][0] !== null).sort((a, b) => Math.hypot(mid(a)[0] - mid(n)[0], mid(a)[1] - mid(n)[1]) - Math.hypot(mid(b)[0] - mid(n)[0], mid(b)[1] - mid(n)[1]))[0]; return real[M.at[k][0]]; };
  return M.slots.map((s, n) => ({ at: M.at[n][0] === null ? null : real[M.at[n][0]], into: M.at[n][0] === null ? home(n) : undefined, a: JSON.stringify({ v: flat(s[0].v, M.pivots[n][0]), i: flat(s[0].i), o: flat(s[0].o), c: M.pivots[n][0].map(r2), p: M.about[n][0].map(r2), n: Math.round(M.nth[n] * 1000) / 1000 }), b: JSON.stringify({ v: flat(s[1].v, M.pivots[n][1]), i: flat(s[1].i), o: flat(s[1].o), c: M.pivots[n][1].map(r2), p: M.about[n][1].map(r2), g: Math.round((M.turns[n][1] - M.turns[n][0]) * 1e5) / 1e5 }) }));
}
const absolute = a => { const o = new Float64Array(a.length); for (let k = 0; k < a.length; k += 6) { o[k] = a[k]; o[k + 1] = a[k + 1]; o[k + 2] = a[k] + a[k + 2]; o[k + 3] = a[k + 1] + a[k + 3]; o[k + 4] = a[k] + a[k + 4]; o[k + 5] = a[k + 1] + a[k + 5]; } return o; };
const tidy = K => K.map(q => ({ t: +q.t.toFixed(5), in: q.in, out: q.out }));
// frames: one list of numbers for each frame. A path that changes its number of points keeps every frame, without anything in between.
export function cachePath(T, frames, tol = 0.6) { if (frames.some(f => f.length !== frames[0].length)) { const K = []; frames.forEach((f, i) => { if (!i || f.join() !== frames[i - 1].join()) K.push(i); }); return { held: true, keys: K.map(i => ({ t: +T[i].toFixed(5), in: 0, out: 0 })), forms: K.map(i => frames[i]) }; } const K = frames.length < 2 ? [{ i: 0, t: T[0], in: 0, out: 0 }] : fitForms(T, frames.map(absolute), tol); return { keys: tidy(K), forms: K.map(q => frames[q.i]) }; }
export function cachePoints(T, frames, tol = 0.6) { const K = frames.length < 2 ? [{ i: 0, t: T[0], in: 0, out: 0 }] : fitForms(T, frames.map(f => Float64Array.from(f)), tol); return { keys: tidy(K), forms: K.map(q => frames[q.i]) }; }
export function cacheSeat(T, seat, three) {
  const tol = three ? [0.6, 0.6, 0.6, 0.002, 0.002, 0.002, 0.004, ...(seat[0].length > 7 ? [0.2, 0.2] : [])] : [0.6, 0.6, 0.2, 0.004]; if (!three) { let add = 0; for (let i = 1; i < seat.length; i++) { const d = seat[i][2] + add - seat[i - 1][2]; add -= Math.round(d / 360) * 360; seat[i] = [seat[i][0], seat[i][1], seat[i][2] + add, seat[i][3]]; } }
  return tol.map((e, k) => { const v = seat.map(s => s[k]); if (v.length < 2) return [[T[0], v[0], 0, 0]]; return fitKeys(T, v, e).map(q => [+q.t.toFixed(5), +q.v.toFixed(5), +q.in.toFixed(5), +q.out.toFixed(5)]); });
}

// Jiggle against a spring worked out step by step: after a move, with any damping, and with movement that never stops.
import { EXPR } from '../src/deform.js';
let ok = 0, bad = 0; const T = (n, c, x) => { if (c) ok++; else { bad++; console.log('FAIL', n, JSON.stringify(x)); } };
const ease = u => (u = Math.max(0, Math.min(1, u))) * u * (3 - 2 * u), turn = (p, q, a) => [q[0] + p[0] * Math.cos(a) - p[1] * Math.sin(a), q[1] + p[0] * Math.sin(a) + p[1] * Math.cos(a)];
// path(t) gives x, y and turn in radians
export function jiggle(path, fx, t, o = {}) {
  let reads = 0; const world = (p, u = t) => { reads++; const q = path(u); return turn(p, q, q[2]); }, fps = o.fps || 24, body = (o.expr || EXPR.jiggle).replace(/@K@/g, '1').replace(/@J@/g, o.placed ? '1' : '0');
  const layer = { anchorPoint: { value: [0, 0] }, toWorld: world }, effect = () => () => ({ effect: n => () => { if (!(n in fx)) throw 0; return { value: fx[n] }; } }), position = { valueAtTime: u => { reads++; return path(u).slice(0, 2); } };
  const r = new Function('effect', 'time', 'thisLayer', 'thisComp', 'position', 'hasParent', 'parent', body)(effect, t, layer, { frameDuration: 1 / fps }, position, !!o.placed, { toWorld: p => p }); return { r, reads };
}
export function exact(path, f, z, t1, t0 = -12) { // where the spring is, less where the layer is, at every frame
  const w = f * Math.PI * 2, dt = 1 / 9600, x = path(t0).slice(), v = [0, 0, 0], out = new Map(); for (let k = 0, n = Math.round((t1 - t0) / dt); k <= n; k++) { const t = t0 + k * dt, p = path(t); if (k % 400 === 0) out.set(Math.round(t * 24), x.map((q, i) => (q - p[i]) * (i === 2 ? 180 / Math.PI : 1))); for (let i = 0; i < 3; i++) { v[i] += (w * w * (p[i] - x[i]) - 2 * z * w * v[i]) * dt; x[i] += v[i] * dt; } } return out;
}
export const PATHS = {
  'one move': t => [1000 * ease(t / 0.5), 200, 0], 'quick move': t => [1000 * ease(t / 0.15), 200, 0], 'there and back, turning': t => [600 * ease(t / 0.4) - 600 * ease((t - 1.1) / 0.4), 300 * ease((t - 0.5) / 0.3), 4 * ease((t - 0.2) / 0.8)], 'never stops': t => [300 * Math.sin(t * 3), 200 * Math.cos(t * 2.1), Math.sin(t * 1.7)],
};
export function compare(name, f, z, expr) { const p = PATHS[name], E = exact(p, f, z, 9), r = { px: 0, deg: 0, reads: 0, jump: 0 }; let was = null, n = 0; for (let k = 0; k <= 216; k++) { const { r: a, reads } = jiggle(p, { Frequency: f, 'Damping %': z * 100, 'Amount %': 100, Enabled: 1 }, k / 24, { expr }), b = E.get(k), e = Math.hypot(a[0] - b[0], a[1] - b[1]); r.px = Math.max(r.px, e); r.deg = Math.max(r.deg, Math.abs(a[2] - b[2])); r.reads += reads; n++; } r.reads = Math.round(r.reads / n); return r; }
if (!globalThis.JIGGLE_ONLY) {
  for (const n of Object.keys(PATHS)) for (const [f, z] of [[2.5, 0.18], [2.5, 0.09], [2.5, 0.04], [1, 0.15], [5, 0.1], [0.5, 0.5], [2.5, 0.9]]) { const r = compare(n, f, z); T(`${n} ${f} ${z}`, r.px < 7 && r.deg < 1, r); }
  const fx = { Frequency: 2.5, 'Damping %': 2, 'Amount %': 100, Enabled: 1 }, go = PATHS['one move'], at = (t, o) => jiggle(go, { ...fx, ...o }, t).r;
  T('ends within ten seconds', Math.hypot(...at(10.6)) < 0.01, at(10.6)); T('still going at five', Math.abs(at(5.1)[0]) + Math.abs(at(5.2)[0]) > 5, [at(5.1), at(5.2)]);
  T('no jump when it ends', (() => { let m = 0; for (let k = 240; k < 262; k++) m = Math.max(m, Math.abs(at(k / 24)[0] - at((k - 1) / 24)[0])); return m < 6; })()); T('nothing before', at(-1).every(v => v === 0)); T('off', at(0.3, { Enabled: 0 }).every(v => v === 0)); T('half', Math.abs(at(0.8, { 'Amount %': 50 })[0] * 2 - at(0.8)[0]) < 1e-9);
  const a = jiggle(go, { ...fx, 'Damping %': 18 }, 0.8, { placed: true }).r, b = at(0.8, { 'Damping %': 18 }); T('a placed layer', Math.abs(a[0] - b[0]) < 1e-6, [a, b]); for (const fps of [12, 25, 29.97, 60]) { const q = jiggle(go, { ...fx, 'Damping %': 18 }, 0.8, { fps }).r; T(`${fps} frames a second`, Math.abs(q[0] - b[0]) < 6, [q, b]); }
  console.log(`Jiggle: ${ok} ok, ${bad} failed`); if (bad) process.exit(1);
}

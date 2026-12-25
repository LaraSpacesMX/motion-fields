// Smart keys: turns dense samples into few keys with in/out speed, the way an animator would.
// With 33.33 % influence, an After Effects segment is a cubic in time, so free fall needs only its two contacts.
export const lsq = (t, v, a, b, pa, pb) => { // best end speeds for fixed end values, time normalized to 0…1
  let A = 0, B = 0, D = 0, E = 0, F = 0; const L = t[b] - t[a];
  for (let i = a + 1; i < b; i++) { const u = (t[i] - t[a]) / L, h0 = u * (1 - u) ** 2, h1 = -u * u * (1 - u), r = v[i] - (pa * (1 + 2 * u) * (1 - u) ** 2 + pb * u * u * (3 - 2 * u)); A += h0 * h0; B += h0 * h1; D += h1 * h1; E += h0 * r; F += h1 * r; }
  if (b - a < 2) return [pb - pa, pb - pa]; if (b - a === 2) return [4 * v[a + 1] - 3 * pa - pb, 3 * pb + pa - 4 * v[a + 1]]; // parabola through the mid sample
  const det = A * D - B * B; return Math.abs(det) < 1e-12 ? [pb - pa, pb - pa] : [(E * D - B * F) / det, (A * F - B * E) / det];
};
export const herm = (u, p0, m0, p1, m1) => p0 * (1 + 2 * u) * (1 - u) ** 2 + m0 * u * (1 - u) ** 2 + p1 * u * u * (3 - 2 * u) - m1 * u * u * (1 - u);
// t: seconds. v: values. corners: [{ i, v? }] sample indices where speed may break (contacts), optional exact value.
export function fitKeys(t, v, tol, corners = []) {
  const n = v.length, C = new Map(corners.filter(c => c.i > 0 && c.i < n - 1).map(c => [c.i, c.v])), cut = [0, ...[...C.keys()].sort((a, b) => a - b), n - 1], val = i => C.has(i) && C.get(i) !== undefined ? C.get(i) : v[i], keys = [];
  const seg = (a, b) => { const pa = val(a), pb = val(b), [m0, m1] = lsq(t, v, a, b, pa, pb), L = t[b] - t[a]; let e = 0; for (let i = a + 1; i < b; i++) { let d = Math.abs(herm((t[i] - t[a]) / L, pa, m0, pb, m1) - v[i]); if (C.size && (i === a + 1 && C.has(a) || i === b - 1 && C.has(b))) d *= 0.35; e = Math.max(e, d); } return { a, b, m0: m0 / L, m1: m1 / L, e }; };
  const add = (i, inS, outS) => { const k = keys[keys.length - 1]; if (k && k.i === i) { k.out = outS; return; } keys.push({ i, t: t[i], v: val(i), in: inS, out: outS }); };
  for (let c = 1; c < cut.length; c++) { let a = cut[c - 1]; const end = cut[c];
    while (a < end) { let lo = a + 1, best = seg(a, lo), w = 2; for (let b = Math.min(end, a + w); ; b = Math.min(end, a + w)) { const s = seg(a, b); if (s.e <= tol) { best = s; lo = b; if (b === end) break; w *= 2; } else { let hi = b; while (hi - lo > 1) { const m = (hi + lo) >> 1, q = seg(a, m); if (q.e <= tol) { best = q; lo = m; } else hi = m; } break; } }
      add(best.a, best.m0, best.m0); add(best.b, best.m1, best.m1); a = best.b; } }
  if (keys.length > 1) { keys[0].in = 0; keys[keys.length - 1].out = 0; }
  // flat channel: a single key is enough
  if (keys.every(k => Math.abs(k.v - keys[0].v) < tol * 0.5 && Math.abs(k.in) + Math.abs(k.out) < tol)) return [{ ...keys[0], in: 0, out: 0 }];
  for (let i = 1; i < keys.length - 1; i++) { const k = keys[i], j = C.has(k.i); if (!j) { const d = Math.abs(k.in - k.out); if (d < 0.25 * Math.max(Math.abs(k.in), Math.abs(k.out), 1)) { // one smooth speed, if the curve still follows the samples
        const m = (k.in + k.out) / 2, p = keys[i - 1], q = keys[i + 1], L = k.t - p.t, N = q.t - k.t, off = (a, b, W, x, y, z, w) => { let e = 0; for (let f = a + 1; f < b; f++) e = Math.max(e, Math.abs(herm((t[f] - t[a]) / W, x, y * W, z, w * W) - v[f])); return e; };
        if (Math.max(off(p.i, k.i, L, p.v, p.out, k.v, m), off(k.i, q.i, N, k.v, m, q.v, q.in)) <= tol * 1.6) k.in = k.out = m; } } k.corner = j; }
  return keys;
}
export function evalKeys(K, t) { if (t <= K[0].t || K.length === 1) return K[0].v; const z = K[K.length - 1]; if (t >= z.t) return z.v; let i = 1; while (K[i].t < t) i++; const a = K[i - 1], b = K[i], L = b.t - a.t; return herm((t - a.t) / L, a.v, a.out * L, b.v, b.in * L); }
// Speed break between frames f and f+1: contact time and value from both sides, snapped to the nearest frame.
export function findContacts(v, hits, min) { const out = []; let last = -9; for (const f of [...new Set(hits)].sort((a, b) => a - b)) { for (const c of [f, f + 1, f - 1]) { if (c < 2 || c > v.length - 3) continue; const a = v[c - 1] - v[c - 2], b = v[c + 2] - v[c + 1]; if (Math.abs(b - a) < min || c - last < 3) continue; const g0 = a - (v[c - 2] - (v[c - 3] ?? 2 * v[c - 2] - v[c - 1])), g1 = (v[c + 3] ?? 2 * v[c + 2] - v[c + 1]) - v[c + 2] - b; // extrapolate both arcs
      const L = u => v[c - 1] + a * u + g0 * u * (u + 1) / 2, Rr = u => v[c + 1] - b * (2 - u) + g1 * (2 - u) * (3 - u) / 2; let bu = 1, bd = 1e9; for (let u = 0; u <= 2; u += 0.05) { const d = Math.abs(L(u) - Rr(u)); if (d < bd) { bd = d; bu = u; } } const i = Math.max(c - 1, Math.min(c + 1, Math.round(c - 1 + bu))); out.push({ i, v: (L(bu) + Rr(bu)) / 2 }); last = c; break; } } return out; }

// Finds the tempo and the beats of a song. Works on plain samples, so it runs in the panel and in the tests.
const RATE = 22050, WIN = 1024, HOP = 220; // about 100 readings per second
export function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let l = 2; l <= n; l <<= 1) { const h = l >> 1, a = -2 * Math.PI / l, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += l) { let cr = 1, ci = 0; for (let k = i; k < i + h; k++) { const xr = re[k + h] * cr - im[k + h] * ci, xi = re[k + h] * ci + im[k + h] * cr; re[k + h] = re[k] - xr; im[k + h] = im[k] - xi; re[k] += xr; im[k] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } }
export function resample(x, from, to = RATE) { if (from === to) return x; const k = from / to, n = Math.floor(x.length / k), y = new Float32Array(n); for (let i = 0; i < n; i++) { const a = Math.floor(i * k), b = Math.max(a + 1, Math.min(x.length, Math.floor((i + 1) * k))); let s = 0; for (let j = a; j < b; j++) s += x[j]; y[i] = s / (b - a); } return y; }
const EDGES = [[20, 160], [160, 2000], [2000, 10000]];
// How much each part of the sound rises at every moment: low, mid, high.
export function onsets(samples, rate) {
  const x = resample(samples, rate), n = Math.max(1, Math.floor((x.length - 1) / HOP) + 1), W = Float64Array.from({ length: WIN }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / WIN)), re = new Float64Array(WIN), im = new Float64Array(WIN), E = EDGES.map(([a, b]) => [Math.max(1, Math.round(a * WIN / RATE)), Math.round(b * WIN / RATE)]), prev = new Float64Array(WIN / 2), out = EDGES.map(() => new Float32Array(n));
  for (let f = 0; f < n; f++) { const c = f * HOP - WIN / 2; for (let i = 0; i < WIN; i++) { const j = c + i; re[i] = j >= 0 && j < x.length ? x[j] * W[i] : 0; im[i] = 0; } fft(re, im); for (let b = 0; b < 3; b++) { let s = 0; for (let k = E[b][0]; k < E[b][1]; k++) { const m = Math.log1p(40 * Math.hypot(re[k], im[k])); const d = m - prev[k]; if (d > 0) s += d; prev[k] = m; } out[b][f] = s / (E[b][1] - E[b][0]); } }
  const fps = RATE / HOP; for (const o of out) { const w = Math.round(fps * 0.4), c = new Float64Array(n + 1); for (let i = 0; i < n; i++) c[i + 1] = c[i] + o[i]; const y = o.slice(); for (let i = 0; i < n; i++) { const a = Math.max(0, i - w), b = Math.min(n, i + w); o[i] = Math.max(0, y[i] - (c[b] - c[a]) / (b - a)); } const top = Float32Array.from(o).sort()[Math.floor(n * 0.985)] || 1; for (let i = 0; i < n; i++) o[i] = Math.min(1.5, o[i] / top); }
  return { fps, bands: out, all: out[0].map((v, i) => v * 1.2 + out[1][i] * 0.8 + out[2][i] * 0.6) };
}
const at = (o, x) => { const i = Math.floor(x); if (i < 0 || i + 1 >= o.length) return 0; const f = x - i; return o[i] * (1 - f) + o[i + 1] * f; };
// How strong each note is around a moment, from 40 to 640 Hz.
function notes(x, rate, t, secs) { const n = 4096, re = new Float64Array(n), im = new Float64Array(n), w = Math.min(n, Math.round(secs * rate)), a = Math.round(t * rate - w / 2), out = Array(48).fill(0); for (let i = 0; i < w; i++) re[i] = (x[a + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / w)); fft(re, im); for (let k = Math.ceil(40 * n / rate); k * rate / n < 640; k++) { const b = Math.floor(12 * Math.log2(k * rate / n / 40)); if (b >= 0 && b < 48) out[b] += re[k] ** 2 + im[k] ** 2; } const m = Math.sqrt(out.reduce((s, v) => s + v, 0)) || 1; return out.map(v => Math.sqrt(v) / m); }
// The window sees a hit a little before it happens.
const LAG = 0.012;
// Tempo, first beat and start of the bar. steady says how well one fixed tempo explains the whole song, from 0 to 1.
export function findBeats(samples, rate, { min = 70, max = 180 } = {}) {
  const O = onsets(samples, rate), { fps, all } = O, n = all.length, L = []; if (n < fps * 3) return null;
  // Candidates come from how the sound repeats.
  const ac = lag => { let s = 0, m = 0; const a = Math.floor(lag), f = lag - a; for (let i = 0; i + a + 1 < n; i++) { s += all[i] * (all[i + a] * (1 - f) + all[i + a + 1] * f); m++; } return s / Math.max(1, m); };
  for (let b = min; b <= max; b += 0.5) { const l = 60 / b * fps; L.push([b, (ac(l) + 0.5 * ac(l * 2) + 0.25 * ac(l * 4)) * Math.exp(-0.5 * (Math.log2(b / 122) / 0.7) ** 2)]); }
  L.sort((a, b) => b[1] - a[1]); const pick = []; for (const [b] of L) { if (pick.every(p => Math.abs(p - b) > 2)) pick.push(b); if (pick.length > 5) break; }
  for (const b of [...pick]) for (const k of [1.5, 2 / 3, 2, 0.5]) if (b * k >= min && b * k <= max && pick.every(p => Math.abs(p - b * k) > 1)) pick.push(b * k);
  // One exact grid over the whole song: beats have to land on hits, and drums weigh more than hats.
  const beat = all.map((v, i) => O.bands[0][i] * 1.3 + O.bands[1][i] + O.bands[2][i] * 0.25), wide = beat.map((v, i) => Math.max(v, 0.9 * (beat[i - 1] || 0), 0.9 * (beat[i + 1] || 0)));
  const grid = (b, off) => { const p = 60 / b * fps; let s = 0, m = 0; for (let x = off; x < n - 1; x += p) { s += at(wide, x); m++; } return s / Math.max(1, m); };
  const phase = (b, step, a = 0, z = 60 / b * fps) => { let best = [0, -1]; for (let o = a; o < z; o += step) { const s = grid(b, o); if (s > best[1]) best = [o, s]; } return best; };
  let best = null; const tight = 60 / (n / fps); // smallest change of BPM that moves the last beat by one beat
  for (const c of pick) { let b = c, o = 0, s = -1, w = 1.2; while (w > tight * 0.02) { const from = b, st = Math.max(tight * 0.01, w / 12); for (let q = from - w; q <= from + w + 1e-9; q += st) { const [oo, ss] = phase(q, w > 0.3 ? 2 : 1); if (ss > s) { s = ss; b = q; o = oo; } } w /= 5; } const pr = Math.exp(-0.5 * (Math.log2(b / 126) / 0.9) ** 2); if (!best || s ** 2.5 * pr > best.k) best = { bpm: b, off: o, s, k: s ** 2.5 * pr }; }
  // Whole numbers win when they fit as well.
  { const [o, s] = phase(best.bpm, 0.25); best.off = o; best.s = s; } for (const r of [Math.round(best.bpm), Math.round(best.bpm * 2) / 2, Math.round(best.bpm * 10) / 10]) { if (Math.abs(r - best.bpm) > tight * 0.25) continue; const [o, s] = phase(r, 0.25); if (s >= best.s * 0.96) { best = { bpm: r, off: o, s }; break; } }
  const p = 60 / best.bpm * fps, low = off => { let s = 0; for (let x = off; x < n - 1; x += p) s += Math.max(at(O.bands[0], x - 1), at(O.bands[0], x), at(O.bands[0], x + 1)); return s; };
  if (low(best.off + p / 2) > low(best.off) * 1.3) best.off = (best.off + p / 2) % p;
  { let b = [best.off, 0]; for (let o = best.off - 2; o <= best.off + 2; o += 0.1) { let s = 0; for (let x = o; x < n - 1; x += p) s += at(beat, x); if (s > b[1]) b = [o, s]; } best.off = b[0]; }
  const mean = beat.reduce((a, v) => a + v, 0) / n; let hit = 0, m = 0; for (let x = best.off; x < n - 1; x += p) { let v = 0; for (let k = -3; k <= 3; k++) v = Math.max(v, at(beat, x + k)); if (v > mean * 2.5) hit++; m++; }
  // The bar starts where the low notes change and the kick is strong, and not on the clap.
  const N = Math.floor((n - 1 - best.off) / p), low4 = resample(samples, rate, RATE / 4), V = Array.from({ length: N }, (_, i) => notes(low4, RATE / 4, (best.off + (i + 0.5) * p) / fps, p / fps));
  const top = (o, i) => { let v = 0; for (let k = -2; k <= 2; k++) v = Math.max(v, at(o, best.off + i * p + k)); return v; }, f1 = V.map((t, i) => i ? Math.sqrt(t.reduce((s, v, k) => s + (v - V[i - 1][k]) ** 2, 0)) : 0), avg = a => a.reduce((x, v) => x + v, 0) / Math.max(1, a.length) || 1, kick = V.map((_, i) => top(O.bands[0], i)), clap = V.map((_, i) => top(O.bands[1], i)), mf = avg(f1), mk = avg(kick), mc = avg(clap);
  const bar = per => { const q = Array.from({ length: per }, (_, k) => { const g = a => avg(a.filter((_, i) => i % per === k)); let last = null, d = 0, c = 0; for (let i = k; i + per <= V.length; i += per) { const m = V[0].map((_, j) => { let s = 0; for (let u = 0; u < per; u++) s += V[i + u][j]; return s / per; }); if (last) { d += Math.sqrt(m.reduce((s, v, j) => s + (v - last[j]) ** 2, 0)); c++; } last = m; } return { a: g(f1) / mf * 0.6 + g(kick) / mk - 0.5 * g(clap) / mc, d: d / Math.max(1, c) }; }).map((v, _, A) => v.a + 3 * v.d / (avg(A.map(z => z.d)) || 1)), t = Math.max(...q); return { first: q.indexOf(t), gain: t - avg(q) }; };
  const b4 = bar(4), b3 = bar(3), per = b3.gain > b4.gain * 1.3 ? 3 : 4, B = per === 3 ? b3 : b4; let first = (best.off + B.first * p) / fps + LAG; while (first - per * p / fps >= -0.02) first -= per * p / fps;
  return { bpm: Math.round(best.bpm * 1000) / 1000, first: Math.max(0, first), bar: per, steady: m ? hit / m : 0, onsets: O };
}
// Beats that follow a song played by people: each one stays near the tempo and looks for a hit.
export function followBeats(O, bpm, loose = 100) {
  const { fps, all } = O, n = all.length, p = 60 / bpm * fps, sm = all.map((v, i) => 0.25 * (all[i - 1] || 0) + 0.5 * v + 0.25 * (all[i + 1] || 0)), sc = new Float64Array(n), from = new Int32Array(n).fill(-1); for (let i = 0; i < n; i++) { let b = 0, w = -1; for (let j = Math.max(0, Math.round(i - 2 * p)); j <= i - p / 2; j++) { const v = sc[j] - loose / 100 * 3 * Math.log((i - j) / p) ** 2 * 4; if (v > b) { b = v; w = j; } } sc[i] = sm[i] + b; from[i] = w; }
  let e = n - 1; for (let i = Math.max(0, Math.floor(n - 2 * p)); i < n; i++) if (sc[i] > sc[e]) e = i; const out = []; for (let i = e; i >= 0; i = from[i]) out.push(i / fps + LAG); return out.reverse();
}
// Taps on a button: the tempo that fits them best.
export function tapped(t) { if (t.length < 3) return null; const n = t.length, mx = (n - 1) / 2, my = t.reduce((a, v) => a + v, 0) / n; let a = 0, b = 0; for (let i = 0; i < n; i++) { a += (i - mx) * (t[i] - my); b += (i - mx) ** 2; } return { bpm: 60 / (a / b), first: my - mx * a / b }; }

// Cuts flat shapes into pieces, once. The expressions only move them. ES3: the same text runs in After Effects and in the tests.
export const CUTS = ['Shards', 'Blocks', 'Strips', 'Triangles', 'Glass', 'Whole'];
export const CUT = `
  function cutArea(P) { var a = 0, i, j = P.length - 1; for (i = 0; i < P.length; j = i++) a += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return a / 2; }
  function cutHas(P, p) { var r = false, i, j = P.length - 1; for (i = 0; i < P.length; j = i++) if ((P[i][1] > p[1]) !== (P[j][1] > p[1])) { if (p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; } return r; }
  function cutRnd(n, s) { var x = Math.sin(n * 127.1 + s * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); }
  // Straight sides that follow a curve closely.
  function cutFlat(q) { var n = q.v.length, P = [], k, j, m; for (k = 0; k < n; k++) { var a = q.v[k], d = q.v[(k + 1) % n], o = q.o[k], i = q.i[(k + 1) % n], w = Math.sqrt(o[0] * o[0] + o[1] * o[1]) + Math.sqrt(i[0] * i[0] + i[1] * i[1]), z = w < 0.01 ? 1 : Math.max(2, Math.min(14, Math.ceil(Math.sqrt(w)))); for (j = 0; j < z; j++) { var t = j / z, u = 1 - t, x = u * u * u, y = 3 * u * u * t, h = 3 * u * t * t, e = t * t * t, p = []; for (m = 0; m < 2; m++) p.push(x * a[m] + y * (a[m] + o[m]) + h * (d[m] + i[m]) + e * d[m]); P.push(p); } } return P; }
  // What is left of a polygon on one side of a line: where (p - a) . n <= 0.
  function cutSide(P, a, n) { var out = [], i; for (i = 0; i < P.length; i++) { var p = P[i], q = P[(i + 1) % P.length], x = (p[0] - a[0]) * n[0] + (p[1] - a[1]) * n[1], y = (q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1]; if (x <= 0) out.push(p); if (x * y < 0) { var t = x / (x - y); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return out; }
  function cutClip(P, cell) { var s = cutArea(cell) > 0 ? 1 : -1, R = P, i; for (i = 0; i < cell.length; i++) { if (!R.length) break; var a = cell[i], b = cell[(i + 1) % cell.length]; R = cutSide(R, a, [(b[1] - a[1]) * s, (a[0] - b[0]) * s]); } return R; }
  function cutBox(a, b, c, d) { return [[a, b], [c, b], [c, d], [a, d]]; }
  // The cells that cover a box. style: number in the list. n: about how many.
  function cutCells(style, B, n, seed) {
    var x = B[0], y = B[1], w = Math.max(1e-6, B[2]), h = Math.max(1e-6, B[3]), out = [], i, j, k = 0; n = Math.max(1, Math.round(n)); if (style === 6 || n < 2) return [cutBox(x - 1, y - 1, x + w + 1, y + h + 1)];
    if (style === 3) { for (i = 0; i < n; i++) out.push(cutBox(x + w * i / n, y, x + w * (i + 1) / n, y + h)); return out; }
    var cols = Math.max(1, Math.round(Math.sqrt(n * w / h))), rows = Math.max(1, Math.round(n / cols));
    if (style === 2) { for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) out.push(cutBox(x + w * i / cols, y + h * j / rows, x + w * (i + 1) / cols, y + h * (j + 1) / rows)); return out; }
    if (style === 4) { cols = Math.max(1, Math.round(Math.sqrt(n / 2 * w / h))); rows = Math.max(1, Math.round(n / 2 / cols)); for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) { var a = spot(i, j), b = spot(i + 1, j), d = spot(i + 1, j + 1), e = spot(i, j + 1); if ((i + j) % 2) out.push([a, b, d], [a, d, e]); else out.push([a, b, e], [b, d, e]); } return out; }
    function spot(i, j) { var e = i > 0, f = j > 0; if (i >= cols) e = false; if (j >= rows) f = false; return [x + w * (i + (e ? (cutRnd(i * 73 + j * 917, seed) - 0.5) * 0.6 : 0)) / cols, y + h * (j + (f ? (cutRnd(i * 73 + j * 917, seed + 9) - 0.5) * 0.6 : 0)) / rows]; }
    if (style === 5) { // rays and broken rings around the middle
      var c = [x + w / 2 + (cutRnd(1, seed) - 0.5) * w * 0.15, y + h / 2 + (cutRnd(2, seed) - 0.5) * h * 0.15], rays = Math.max(5, Math.round(Math.sqrt(n * 3.2))), rings = Math.max(1, Math.round(n / rays)), far = Math.sqrt(w * w + h * h), A = [], D = []; for (i = 0; i < rays; i++) { A.push((i + (cutRnd(i + 5, seed) - 0.5) * 0.7) / rays * Math.PI * 2); D.push([]); for (j = 0; j < rings; j++) D[i].push(j === rings - 1 ? far * 1.5 : far * 0.5 * Math.pow((j + 1) / rings, 1.5) * (0.75 + cutRnd(i * 31 + j + 40, seed) * 0.5)); }
      for (i = 0; i < rays; i++) for (j = 0; j < rings; j++) out.push(j ? [ray(i, j - 1), ray(i, j), ray(i + 1, j), ray(i + 1, j - 1)] : [c, ray(i, 0), ray(i + 1, 0)]); return out;
    }
    function ray(i, j) { var k = i % rays; return [c[0] + Math.cos(A[k]) * D[k][j], c[1] + Math.sin(A[k]) * D[k][j]]; }
    var S = []; for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) { S.push([x + w * (i + 0.5 + (cutRnd(k, seed) - 0.5) * 0.95) / cols, y + h * (j + 0.5 + (cutRnd(k, seed + 3) - 0.5) * 0.95) / rows]); k++; }
    for (i = 0; i < S.length; i++) { var P = cutBox(x - 1, y - 1, x + w + 1, y + h + 1); for (j = 0; j < S.length; j++) { if (j === i || !P.length) continue; P = cutSide(P, [(S[i][0] + S[j][0]) / 2, (S[i][1] + S[j][1]) / 2], [S[j][0] - S[i][0], S[j][1] - S[i][1]]); } if (P.length > 2) out.push(P); } return out;
  }
  // paths: closed outlines that share a fill. Returns one list for each: the pieces it draws, or null for a hole, that others draw around.
  function cutPaths(paths, style, count, seed) {
    var F = [], D = [], out = [], i, j, k, m; for (i = 0; i < paths.length; i++) { F.push(cutFlat(paths[i])); out.push(null); }
    for (i = 0; i < F.length; i++) { D.push(0); for (j = 0; j < F.length; j++) if (j !== i) { if (cutHas(F[j], F[i][0])) D[i]++; } }
    for (i = 0; i < F.length; i++) {
      var P = F[i]; if (D[i] % 2 || Math.abs(cutArea(P)) < 0.5) continue; var s = cutArea(P) > 0 ? 1 : -1, H = [], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (j = 0; j < F.length; j++) if (j !== i && D[j] === D[i] + 1) { if (cutHas(P, F[j][0])) H.push(cutArea(F[j]) * s > 0 ? F[j].slice(0).reverse() : F[j]); }
      for (k = 0; k < P.length; k++) { x0 = Math.min(x0, P[k][0]); x1 = Math.max(x1, P[k][0]); y0 = Math.min(y0, P[k][1]); y1 = Math.max(y1, P[k][1]); } var big = Math.abs(cutArea(P)) / Math.max(1, (x1 - x0) * (y1 - y0)), C = cutCells(style, [x0, y0, x1 - x0, y1 - y0], style === 3 ? count : count / Math.max(0.35, big), seed + i * 17); out[i] = [];
      for (k = 0; k < C.length; k++) { var a = cutClip(P, C[k]), left, p; if (a.length < 3) continue; left = Math.abs(cutArea(a)); p = a.slice(0); for (j = 0; j < H.length; j++) { var b = cutClip(H[j], C[k]); if (b.length < 3) continue; left -= Math.abs(cutArea(b)); p.push(a[0]); for (m = 0; m < b.length; m++) p.push(b[m]); p.push(b[0]); } if (left > 0.3) { for (m = 0; m < p.length; m++) p[m] = [Math.round(p[m][0] * 100) / 100, Math.round(p[m][1] * 100) / 100]; out[i].push(p); } }
    } return out;
  }`;
const F = new Function(CUT + '\nreturn { cutPaths, cutCells, cutClip, cutArea, cutHas, cutFlat };')();
export const cut = (paths, { style = 'Shards', count = 12, seed = 1 } = {}) => F.cutPaths(paths, CUTS.indexOf(style) + 1, count, seed);
export const area = F.cutArea, cells = (s, b, n, seed) => F.cutCells(CUTS.indexOf(s) + 1, b, n, seed);

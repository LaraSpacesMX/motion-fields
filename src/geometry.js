// Geometry: outlines into the drawing, the convex pieces that collide and Bezier paths for After Effects.
import earcut from 'earcut';

const area = r => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a / 2; };
const inside = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

// M, L, Q, C and Z commands into closed Bezier outlines, [{v,i,o}], with relative tangents as in After Effects.
export function toBeziers(cmds) {
  const out = []; let c = null, last;
  const close = () => {
    if (!c) return;
    const n = c.v.length, a = c.v[0], b = c.v[n - 1];
    if (n > 1 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-3) { c.i[0] = c.i[n - 1]; c.v.pop(); c.i.pop(); c.o.pop(); }
    if (c.v.length > 1) out.push(c); c = null;
  };
  const add = (x, y, c1, c2) => {
    if (c1) { c.o[c.o.length - 1] = [c1[0] - last[0], c1[1] - last[1]]; }
    c.v.push([x, y]); c.i.push(c2 ? [c2[0] - x, c2[1] - y] : [0, 0]); c.o.push([0, 0]); last = [x, y];
  };
  for (const m of cmds) {
    if (m.type === 'M') { close(); c = { v: [[m.x, m.y]], i: [[0, 0]], o: [[0, 0]] }; last = [m.x, m.y]; }
    else if (m.type === 'L') { if (Math.hypot(m.x - last[0], m.y - last[1]) > 1e-3) add(m.x, m.y); }
    else if (m.type === 'C') add(m.x, m.y, [m.x1, m.y1], [m.x2, m.y2]);
    else if (m.type === 'Q') { const [a, b] = last; add(m.x, m.y, [a + 2 / 3 * (m.x1 - a), b + 2 / 3 * (m.y1 - b)], [m.x + 2 / 3 * (m.x1 - m.x), m.y + 2 / 3 * (m.y1 - m.y)]); }
    else if (m.type === 'Z') close();
  }
  close(); return out;
}

export function flatten(b, tol) {
  const r = [], n = b.v.length;
  for (let k = 0; k < n; k++) {
    const p = b.v[k], q = b.v[(k + 1) % n], o = b.o[k], i = b.i[(k + 1) % n]; r.push(p);
    const h = Math.hypot(...o) + Math.hypot(...i); if (h < 1e-6) continue;
    const s = Math.min(24, Math.max(2, Math.ceil(Math.sqrt(h / tol) * 0.6)));
    for (let j = 1; j < s; j++) { const t = j / s, u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, D = t * t * t; r.push([0, 1].map(d => A * p[d] + B * (p[d] + o[d]) + C * (q[d] + i[d]) + D * q[d])); }
  }
  return r;
}

// Fewer points on a closed outline, by distance (Douglas-Peucker).
export function simplify(r, tol) {
  if (r.length < 5) return r;
  let far = 0, d = 0; r.forEach((p, i) => { const h = Math.hypot(p[0] - r[0][0], p[1] - r[0][1]); if (h > d) { d = h; far = i; } });
  const rdp = a => {
    const [p, q] = [a[0], a[a.length - 1]], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let m = 0, k = 0;
    for (let i = 1; i < a.length - 1; i++) { const e = Math.abs((q[0] - p[0]) * (p[1] - a[i][1]) - (p[0] - a[i][0]) * (q[1] - p[1])) / L; if (e > m) { m = e; k = i; } }
    return m > tol ? [...rdp(a.slice(0, k + 1)).slice(0, -1), ...rdp(a.slice(k))] : [p, q];
  };
  const out = [...rdp(r.slice(0, far + 1)).slice(0, -1), ...rdp([...r.slice(far), r[0]]).slice(0, -1)];
  return out.length >= 3 ? out : r;
}

const convex = p => { const n = p.length; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], c = p[(i + 2) % n]; if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < -1e-6) return false; } return true; };

// Triangles that respect the holes, then neighbors joined into convex pieces of up to 8 points.
export function convexPieces(rings) {
  const depth = rings.map((r, i) => rings.reduce((n, s, j) => n + (i !== j && inside(r[0], s) ? 1 : 0), 0));
  const out = [];
  rings.forEach((r, i) => {
    if (depth[i] % 2) return;
    const holes = rings.filter((s, j) => depth[j] === depth[i] + 1 && inside(s[0], r));
    const pts = [...r], hi = []; for (const h of holes) { hi.push(pts.length); pts.push(...h); }
    const t = earcut(pts.flat(), hi); let P = [];
    for (let k = 0; k < t.length; k += 3) { const q = [t[k], t[k + 1], t[k + 2]]; if (area(q.map(x => pts[x])) < 0) q.reverse(); P.push(q); }
    for (let merged = true; merged;) {
      merged = false;
      outer: for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) {
        const A = P[a], B = P[b]; if (A.length + B.length - 2 > 8) continue;
        for (let x = 0; x < A.length; x++) {
          const y = B.indexOf(A[(x + 1) % A.length]); if (y < 0 || B[(y + 1) % B.length] !== A[x]) continue;
          const m = [];
          for (let s = 1; s <= A.length; s++) m.push(A[(x + s) % A.length]);
          for (let s = 2; s < B.length; s++) m.push(B[(y + s) % B.length]);
          if (convex(m.map(k => pts[k]))) { P[a] = m; P.splice(b, 1); merged = true; break outer; }
        }
      }
    }
    for (const q of P) { const g = q.map(k => pts[k]); if (area(g) > 6) out.push(g); }
  });
  return out;
}

// Construye un elemento centrado en su caja.
export const makeShape = (cmds, opt) => shapeFrom(toBeziers(cmds), opt);
export function shapeFrom(bez, opt = {}) {
  const all = bez.flatMap(b => flatten(b, 0.5));
  if (!all.length) return null;
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  bez = bez.map(b => ({ ...b, v: b.v.map(p => [p[0] - cx, p[1] - cy]) }));
  const w = x1 - x0, h = y1 - y0;
  const rings = bez.map(b => flatten(b, 0.5));
  const pieces = opt.box ? [[[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]] : opt.circle ? [] : convexPieces(rings.map(r => simplify(r, Math.min(2, Math.max(w, h) / 60))));
  return { cx, cy, w, h, bez, rings, pieces, circle: opt.circle ? w / 2 : 0 };
}

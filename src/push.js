// Moves clones apart until they no longer overlap. Round clones are circles, the rest are turned boxes, and in 3D everything is a sphere.
// items: [{ p: [x, y, z], w, h, r (degrees), round }] -> how far each one has to move.
export function pushApart(items, gap = 0, three = false, steps = 400) {
  const g = gap / 2, B = items.map((o, i) => { const a = (o.r || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), x = o.w / 2 + g, y = o.h / 2 + g, ball = three || o.round; return { i, x: o.p[0], y: o.p[1], z: o.p[2] || 0, ball, r: ball ? Math.max(o.w, o.h) / 2 + g : Math.hypot(x, y), hx: x, hy: y, u: [c, s], v: [-s, c] }; });
  const n = B.length, big = Math.max(1, ...B.map(b => b.r)) * 2, cell = b => [Math.floor(b.x / big), Math.floor(b.y / big), three ? Math.floor(b.z / big) : 0], half = (b, k) => b.ball ? b.r : Math.abs(k[0] * b.u[0] + k[1] * b.u[1]) * b.hx + Math.abs(k[0] * b.v[0] + k[1] * b.v[1]) * b.hy;
  // Two layers in the same place leave in a direction of their own.
  const out = (a, b) => { const t = (a.i * 2.399963 + b.i * 0.7) % 6.2831853; return [Math.cos(t), Math.sin(t), 0]; };
  function hit(a, b) { // shortest way out: [direction, distance]
    const d = [b.x - a.x, b.y - a.y, b.z - a.z], l = Math.hypot(...d); if (l >= a.r + b.r) return null; if (a.ball && b.ball) return [l > 1e-3 ? d.map(q => q / l) : out(a, b), a.r + b.r - l];
    const K = [...(a.ball ? [] : [a.u, a.v]), ...(b.ball ? [] : [b.u, b.v])]; if (a.ball !== b.ball) { const q = a.ball ? b : a, s = a.ball ? -1 : 1, x = s * (d[0] * q.u[0] + d[1] * q.u[1]), y = s * (d[0] * q.v[0] + d[1] * q.v[1]), ex = x - Math.max(-q.hx, Math.min(q.hx, x)), ey = y - Math.max(-q.hy, Math.min(q.hy, y)), e = Math.hypot(ex, ey); if (e > 1e-6) K.push([(ex * q.u[0] + ey * q.v[0]) / e, (ex * q.u[1] + ey * q.v[1]) / e]); }
    let best = null; for (const k of K) { const c = d[0] * k[0] + d[1] * k[1], over = half(a, k) + half(b, k) - Math.abs(c); if (over <= 0) return null; if (!best || over < best[1] - 1e-6) best = [c < 0 || (c === 0 && a.i > b.i) ? [-k[0], -k[1], 0] : [k[0], k[1], 0], over]; } return best;
  }
  let left = 0; for (let t = 0; t < steps; t++) {
    const M = new Map(); left = 0; for (const b of B) { const k = cell(b).join(); M.has(k) ? M.get(k).push(b) : M.set(k, [b]); }
    for (const a of B) { const [x, y, z] = cell(a); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = three ? -1 : 0; k < (three ? 2 : 1); k++) for (const b of M.get([x + i, y + j, z + k].join()) || []) { if (b.i <= a.i) continue; const h = hit(a, b); if (!h) continue; left = Math.max(left, h[1]); const m = h[1] / 2 + 0.01; a.x -= h[0][0] * m; a.y -= h[0][1] * m; a.z -= h[0][2] * m; b.x += h[0][0] * m; b.y += h[0][1] * m; b.z += h[0][2] * m; } }
    if (left < 0.1) break;
  }
  return { move: B.map((b, i) => [b.x - items[i].p[0], b.y - items[i].p[1], b.z - (items[i].p[2] || 0)]), left };
}

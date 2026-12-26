// Rotation as in After Effects: M = Rx, Ry, Rz, with the orientation at zero. Quaternions are [x, y, z, w].
const D = Math.PI / 180;
export const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qinv = q => [-q[0], -q[1], -q[2], q[3]];
export const qrot = (q, v) => { const [x, y, z, w] = q, a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; };
export const qaxis = (v, deg) => { const s = Math.sin(deg * D / 2); return [v[0] * s, v[1] * s, v[2] * s, Math.cos(deg * D / 2)]; };
export const fromEuler = (rx, ry, rz) => qmul(qmul(qaxis([1, 0, 0], rx), qaxis([0, 1, 0], ry)), qaxis([0, 0, 1], rz));
export const qangle = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) / D;
export function slerp(a, b, t) { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (d < 0) { b = b.map(v => -v); d = -d; } let p = 1 - t, q = t; if (d < .9995) { const o = Math.acos(d), s = Math.sin(o); p = Math.sin(p * o) / s; q = Math.sin(t * o) / s; } const r = a.map((v, i) => v * p + b[i] * q), l = Math.hypot(...r); return r.map(v => v / l); }
// The equal set of angles closest to the last one: it keeps full turns and avoids jumps.
export function toEuler(q, prev = [0, 0, 0]) {
  const [x, y, z, w] = q, m00 = 1 - 2 * (y * y + z * z), m01 = 2 * (x * y - w * z), m02 = 2 * (x * z + w * y), m10 = 2 * (x * y + w * z), m11 = 1 - 2 * (x * x + z * z), m12 = 2 * (y * z - w * x), m22 = 1 - 2 * (x * x + y * y);
  const near = e => e.map((v, i) => v + Math.round((prev[i] - v) / 360) * 360), far = e => e.reduce((s, v, i) => s + Math.abs(v - prev[i]), 0);
  if (Math.abs(m02) > .999999) { const s = Math.sign(m02), sum = Math.atan2(m10, m11) / D; return near([s > 0 ? sum - prev[2] : prev[2] - sum, 90 * s, prev[2]]); }
  const a = [Math.atan2(-m12, m22) / D, Math.asin(m02) / D, Math.atan2(-m01, m00) / D], A = near(a), B = near([a[0] + 180, 180 - a[1], a[2] + 180]); return far(A) <= far(B) ? A : B;
}

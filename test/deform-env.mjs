// A small imitation of the After Effects layers that Deformers read. 2D or 3D, with place, turn and size.
export const val = v => { const o = { value: v, valueAtTime: () => v }; if (Array.isArray(v)) { v.forEach((x, i) => { o[i] = x; }); Object.defineProperty(o, 'length', { value: v.length }); } o.valueOf = () => v; return o; };
export const curve = q => ({ points: () => q.v, inTangents: () => q.i, outTangents: () => q.o, isClosed: () => !!q.c });
export function layer({ pos = [0, 0], rot = 0, size = 100, fx = {}, paths = {}, index = 1, three = false, move, name = 'L' } = {}) {
  const c = Math.cos(rot * Math.PI / 180), s = Math.sin(rot * Math.PI / 180), k = size / 100, P = t => move ? move(t) : pos, z = p => p.length > 2 ? p[2] : 0;
  const L = { name, index, inPoint: 0, outPoint: 99, active: true, anchorPoint: val(three ? [0, 0, 0] : [0, 0]), hasParent: false, position: val(three && pos.length < 3 ? [...pos, 0] : pos),
    toWorld: (p, t) => { const q = P(t), o = [(p[0] * c - p[1] * s) * k + q[0], (p[0] * s + p[1] * c) * k + q[1]]; return three ? [...o, z(p) * k + z(q)] : o; },
    fromWorld: (p, t) => { const q = P(t), x = p[0] - q[0], y = p[1] - q[1], o = [(x * c + y * s) / k, (-x * s + y * c) / k]; return three ? [...o, (z(p) - z(q)) / k] : o; },
    effect: n => { if (!(n in fx)) throw Error('no ' + n); return () => fx[n] && fx[n].name !== undefined ? fx[n] : val(fx[n]); }, content: n => { if (!(n in paths)) throw Error('no path ' + n); return { content: () => ({ path: curve(paths[n]) }) }; }, sourceRectAtTime: () => ({ left: -50, top: -50, width: 100, height: 100 }) };
  return L;
}
// The engine for one layer with a stack of Deformers.
export function engine(make, types, D, self = layer({ index: 9 }), time = 0, limited = false, extra = {}) { const eff = n => { const m = /^Deformer (\d+)$/.exec(n); if (m) { const L = D[m[1] - 1]; if (!L) throw Error(); return () => L; } if (n in extra) return () => val(extra[n]); throw Error('no ' + n); }; return make(types, limited)(eff, time, self.index, { frameDuration: 1 / 30, numLayers: 9 }, self); }

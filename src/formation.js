// Formations: the same clones draw one form and then another. Each form is a pose, made with the layers of the user.
// A place is six numbers: [slot, path, u, path, u, t]. slot: the layer of the pose, from 1. 0 is the space of the Cloner.
// u: the point of the path and how far to the next one, in thousandths, so a change in one side does not move the others. Under 0, how much of the whole length, for paths with many points that an expression makes. Inside a container: two points of its outline, one on each side, and how far from the first to the second. If the outline moves, the inside goes with it.
// path 0: fixed place, [slot, 0, x, y, angle, 0]. A path under 0 is a mask. The others are the way through the groups of a shape layer, two digits each.
import { rng } from './points.js'; import { contours } from './contours.js'; import { simplify } from './geometry.js';
// The outline of a picture, from its transparency.
const seen = A => { const Z = [0, 0]; return contours(A).map(r => simplify(r, Math.max(A.W / A.w, A.H / A.h) * 0.45)).map(v => ({ v, i: v.map(() => Z), o: v.map(() => Z), c: true, way: 0, fill: 1, rule: 2 })); };
export const FROM = ['In order', 'Random', 'Left to right', 'Right to left', 'Top to bottom', 'Bottom to top', 'Center out', 'Edges in'];
export const HOW = ['Auto', 'Lines', 'Fill', 'Fill and outline'], MATCH = ['Closest', 'In order', 'Random'];
// ---------- Expressions ----------
// PROG tells which two poses a clone is between, and how far. It asks for its place only when the delay depends on it.
export const LAY = `
function CLK(){return time;}
function PROG(i,g,E,sd){var n=E.n,p=g("Pose"),D=C1(g("Stagger %")/100),W,a,b,f,r,k,q,B;if(n<2)return{a:0,b:0,f:0};
 if(g("Loop")==1){p=(p-1)%n;if(p<0)p+=n;a=Math.floor(p);f=p-a;a=a%n;b=(a+1)%n;}else{p=Math.max(1,Math.min(n,p))-1;a=Math.min(n-2,Math.floor(p));f=p-a;b=a+1;}
 if(f<1e-6||f>1-1e-6)f=Math.round(f);else if(D>0){W=Math.round(g("Stagger From"));if(W<2)r=NUM(g)>1?i/(NUM(g)-1):0;else if(W==2)r=H(i,sd+83);else{q=E.spot(a);B=E.box[a];r=W<5?(q[0]-B[0])/Math.max(1,B[2]-B[0]):W<7?(q[1]-B[1])/Math.max(1,B[3]-B[1]):Math.sqrt(Math.pow((q[0]*2-B[0]-B[2])/Math.max(1,B[2]-B[0]),2)+Math.pow((q[1]*2-B[1]-B[3])/Math.max(1,B[3]-B[1]),2));r=C1(r);if(W==4||W==6||W==8)r=1-r;}
  k=C1(f*(1+D)-D*r);f=X(k,k*k*(3-2*k),C1(D*2));}
 return{a:a,b:b,f:f};}
function LAY(i,g,s,sd,ev,E){var Z=PROG(i,g,E,sd),f=Z.f,A=f<1?E.spot(Z.a):null,B=f>0?E.spot(Z.b):null,q=(A||B).slice(0,5),d,l,h,k,m,a,b;
 if(A&&B){for(k=0;k<3;k++)q[k]=X(A[k],B[k],f);d=[B[0]-A[0],B[1]-A[1]];h=Math.sin(Math.PI*f);m=g("Arc %")/200*h;q[0]-=d[1]*m;q[1]+=d[0]*m;
  m=g("Burst")*h;if(m!=0){a=H(i,sd+71+Z.a)*6.2831853;m*=0.35+0.65*H(i,sd+72+Z.a);q[0]+=Math.cos(a)*m;q[1]+=Math.sin(a)*m;if(E.deep)q[2]+=(H(i,sd+73+Z.a)*2-1)*m;}
  if(E.dir){a=Math.atan2(A[4],A[3]);b=Math.atan2(B[4],B[3])-a;b=Math.atan2(Math.sin(b),Math.cos(b));a+=b*f;q[3]=Math.cos(a);q[4]=Math.sin(a);}}
 m=g("Drift");if(m!=0){k=CLK()*g("Drift Speed")*6.2831853;q[0]+=m*(Math.sin(k*(0.7+0.6*H(i,sd+61))+H(i,sd+62)*6.28)+0.5*Math.sin(k*(1.5+0.6*H(i,sd+63))+H(i,sd+64)*6.28))/1.5;q[1]+=m*(Math.sin(k*(0.7+0.6*H(i,sd+65))+H(i,sd+66)*6.28)+0.5*Math.sin(k*(1.5+0.6*H(i,sd+67))+H(i,sd+68)*6.28))/1.5;}
 return[q[0],q[1],q[2],q[3],q[4],0,q[4],-q[3],0,A&&B?360*g("Turns")*f:0];}`;
// @M@: what is the same for every clone. n: names of the layer controls, w: ways whose groups are moved, b: bounds and s: spacing of each pose.
export const ENV = `
var Q=@Q@,MM=@M@,LY={},E={n:Math.max(1,Math.floor((Q?Q.length:0)/6)),dir:@T@,deep:@3D@,box:MM.b,gap:MM.s};
function LR(s){if(LY[s]===undefined){LY[s]=null;try{var l=C.effect(MM.n[s-1])(1);if(l.name!==undefined)LY[s]=l;}catch(e){}}return LY[s];}
function TR(t,q){var a=t.anchorPoint.value,p=t.position.value,s=t.scale.value,r=t.rotation.value*Math.PI/180,c=Math.cos(r),n=Math.sin(r),x=(q[0]-a[0])*s[0]/100,y=(q[1]-a[1])*s[1]/100;return[p[0]+x*c-y*n,p[1]+x*n+y*c];}
function GO(L,s,w,u,dir){var a=[],T=[],P=L,k,q,d;if(w<0)P=L.mask(-w).maskPath;else{for(k=w;k>0;k=Math.floor(k/100))a.unshift(k%100);for(k=0;k<a.length;k++){P=P.content(a[k]);if(k<a.length-1&&MM.w[s+"/"+w])T.push(P.transform);}P=P.path;}
 if(u<0){u=-u-1;q=P.pointOnPath(u);q=[q[0],q[1]];if(dir){d=P.tangentOnPath(u);d=[q[0]+d[0],q[1]+d[1]];}}
 else{var v=P.points(),n=v.length,j=Math.floor(u+1e-7),t=Math.max(0,u-j),A=v[j%n],B=v[(j+1)%n];q=[A[0],A[1]];if(t>1e-7||dir){var O=P.outTangents()[j%n],I2=P.inTangents()[(j+1)%n],r=1-t,b=3*r*r*t,c=3*r*t*t,e=t*t*t,z=r*r*r;if(Math.abs(O[0])+Math.abs(O[1])+Math.abs(I2[0])+Math.abs(I2[1])<0.01){z=r;e=t;b=c=0;}if(dir&&j==n-1&&!P.isClosed()){B=A;A=v[n-2];O=P.outTangents()[n-2];I2=P.inTangents()[n-1];d=[B[0]-A[0]-O[0]*0.01,B[1]-A[1]-O[1]*0.01];if(Math.abs(I2[0])+Math.abs(I2[1])>0.01)d=[-I2[0],-I2[1]];}
  else{q=[z*A[0]+b*(A[0]+O[0])+c*(B[0]+I2[0])+e*B[0],z*A[1]+b*(A[1]+O[1])+c*(B[1]+I2[1])+e*B[1]];if(dir){d=[r*r*O[0]+2*r*t*(B[0]+I2[0]-A[0]-O[0])-t*t*I2[0],r*r*O[1]+2*r*t*(B[1]+I2[1]-A[1]-O[1])-t*t*I2[1]];if(Math.abs(d[0])+Math.abs(d[1])<0.001)d=[B[0]-A[0],B[1]-A[1]];}}
  if(d){z=Math.sqrt(d[0]*d[0]+d[1]*d[1])||1;d=[q[0]+d[0]/z,q[1]+d[1]/z];}}}
 for(k=T.length-1;k>=0;k--){q=TR(T[k],q);if(d)d=TR(T[k],d);}return d?[q[0],q[1],d[0],d[1]]:q;}
function IN(L,v){var w=L.toWorld(L.anchorPoint.value.length>2?[v[0],v[1],0]:v);w=C.fromWorld(C.anchorPoint.value.length>2?[w[0],w[1],w.length>2?w[2]:0]:[w[0],w[1]]);return[w[0],w[1],w.length>2?w[2]:0];}
E.spot=function(j){var o=j*6,s=Q[o],w=Q[o+1],L=s?LR(s):null,p,q,d,a;if(s&&!L)return[0,0,0,1,0];
 if(!w){a=Q[o+4]*Math.PI/180;p=[Q[o+2],Q[o+3]];d=[p[0]+Math.cos(a),p[1]+Math.sin(a)];if(!s)return[p[0],p[1],0,Math.cos(a),Math.sin(a)];}
 else{q=GO(L,s,w,Q[o+2]/1000,E.dir&&!Q[o+3]);p=[q[0],q[1]];d=q.length>2?[q[2],q[3]]:[q[0]+1,q[1]];if(Q[o+3]){q=GO(L,s,Q[o+3],Q[o+4]/1000,false);a=Q[o+5]/1000;p=[X(p[0],q[0],a),X(p[1],q[1],a)];d=[p[0]+1,p[1]];}}
 p=IN(L,p);if(!E.dir)return[p[0],p[1],p[2],1,0];d=IN(L,d);return[p[0],p[1],p[2],d[0]-p[0],d[1]-p[1]];};`;
export const SIZE = 'if(g("Fit Scale %")!=0){var Z=PROG(I,g,E,g("Seed")),z=E.gap[0]||1;k*=Math.max(0,X(1,X(E.gap[Z.a]/z,E.gap[Z.b]/z,Z.f),g("Fit Scale %")/100));}';
// Controls that a Formation does not have. Asking for them would be slow.
const NONE = { 'Scatter %': 0, 'Scatter Evenness %': 0, Delay: 0, 'Step Scale %': 100, 'Step Opacity %': 100, 'Step Rotation': 0, 'Step Rotation X': 0, 'Step Rotation Y': 0 };
export const lean = s => { for (const k in NONE) s = s.split(`g("${k}")`).join(NONE[k]); return s; };
// ---------- Places ----------
const at = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]], mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], ...at(m, [n[4], n[5]])], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), BENDS = 24;
// A path as points, with its length in its own space, which is how After Effects counts, and in the space of the Cloner.
function trace(p, slot, M) {
  const m = p.m ? mul(M, p.m) : M, n = p.v.length, S = p.c ? n : n - 1, V = [p.v[0]], K = [0], knots = [0]; for (let k = 0; k < S; k++) { const a = p.v[k], b = p.v[(k + 1) % n], o = p.o[k], i = p.i[(k + 1) % n], bend = Math.abs(o[0]) + Math.abs(o[1]) + Math.abs(i[0]) + Math.abs(i[1]) > 0.01, N = bend ? BENDS : 1; for (let j = 1; j <= N; j++) { const t = j / N, r = 1 - t, c = [r * r * r, 3 * r * r * t, 3 * r * t * t, t * t * t]; V.push([0, 1].map(d => c[0] * a[d] + c[1] * (a[d] + o[d]) + c[2] * (b[d] + i[d]) + c[3] * b[d])); K.push(k + t); } knots.push(V.length - 1); }
  const P = V.map(q => at(m, q)), s = [0], l = [0]; for (let k = 1; k < V.length; k++) { l.push(l[k - 1] + dist(V[k], V[k - 1])); s.push(s[k - 1] + dist(P[k], P[k - 1])); }
  // Corners cut a line into stretches, so there is always somebody on them.
  const turn = k => { const a = P[k === 0 ? P.length - 2 : k - 1], b = P[k], c = P[k === P.length - 1 ? 1 : k + 1], x = [b[0] - a[0], b[1] - a[1]], y = [c[0] - b[0], c[1] - b[1]]; return Math.abs(Math.atan2(x[0] * y[1] - x[1] * y[0], x[0] * y[0] + x[1] * y[1])); }, cuts = knots.slice(1, -1).filter(k => turn(k) > 0.5), ring = p.c && !cuts.length;
  return { slot, way: p.way || 0, V, P, K, many: p.many, l, s, L: l[l.length - 1] || 1, S: s[s.length - 1], closed: !!p.c, ring, cuts: [0, ...cuts, P.length - 1], own: p.m, fill: p.fill || 0, stroke: p.stroke, rule: p.rule };
}
const seek = (T, s) => { let a = 0, b = T.s.length - 1; while (a < b - 1) { const m = (a + b) >> 1; T.s[m] <= s ? a = m : b = m; } return [a, Math.max(0, Math.min(1, (s - T.s[a]) / (T.s[a + 1] - T.s[a] || 1)))]; };
const along = (T, k, f) => T.many ? -1 - (T.l[k] + (T.l[k + 1] - T.l[k]) * f) / T.L : T.K[k] + (T.K[k + 1] - T.K[k]) * f;
const spotOn = (T, k, f) => { const A = T.P[k], B = T.P[k + 1], p = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]; return { p, u: along(T, k, f), v: [T.V[k][0] + (T.V[k + 1][0] - T.V[k][0]) * f, T.V[k][1] + (T.V[k + 1][1] - T.V[k][1]) * f], a: Math.atan2(T.V[k + 1][1] - T.V[k][1], T.V[k + 1][0] - T.V[k][0]) }; };
const deg = 180 / Math.PI, own = (T, v) => T.own ? at(T.own, v) : v;
const lineSpot = (T, s) => { const q = spotOn(T, ...seek(T, s)); if (T.way) return { p: q.p, q: [T.slot, T.way, q.u * 1000, 0, 0, 0] }; const v = own(T, q.v), w = own(T, [q.v[0] + Math.cos(q.a), q.v[1] + Math.sin(q.a)]); return { p: q.p, q: [T.slot, 0, v[0], v[1], Math.atan2(w[1] - v[1], w[0] - v[0]) * deg, 0] }; };
const wind = (A, x, y) => { let w = 0; for (const T of A.lines) { const P = T.P, n = P.length; for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n]; if ((a[1] <= y) !== (b[1] <= y)) { const s = (b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1]); if (b[1] > a[1] ? s > 0 : s < 0) w += b[1] > a[1] ? 1 : -1; } } } return A.rule === 2 ? w % 2 !== 0 : w !== 0; };
// The nearest sides of a container above and below a point, or left and right if it is tall.
function areaSpot(A, p) {
  if (A.lines.some(T => !T.way)) { const T = A.lines[0], i = A.back || (A.back = inv(A.M)), v = at(i, p); return { p, q: [T.slot, 0, v[0], v[1], 0, 0], area: 1 }; }
  const d = A.tall ? 1 : 0, e = 1 - d; let lo = null, hi = null; for (const T of A.lines) for (let k = 0; k < T.P.length - 1; k++) { const a = T.P[k], b = T.P[k + 1]; if ((a[d] <= p[d]) === (b[d] <= p[d])) continue; const f = (p[d] - a[d]) / (b[d] - a[d]), y = a[e] + (b[e] - a[e]) * f; if (y <= p[e] && (!lo || y > lo.y)) lo = { y, T, k, f }; if (y >= p[e] && (!hi || y < hi.y)) hi = { y, T, k, f }; }
  if (!lo || !hi) return null; const u = c => along(c.T, c.k, c.f) * 1000; return { p, q: [lo.T.slot, lo.T.way, u(lo), hi.T.way, u(hi), hi.y - lo.y > 1e-6 ? (p[e] - lo.y) / (hi.y - lo.y) * 1000 : 0], area: 1 };
}
const inv = m => { const d = m[0] * m[3] - m[1] * m[2] || 1e-9, a = [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, 0, 0], t = at(a, [m[4], m[5]]); a[4] = -t[0]; a[5] = -t[1]; return a; };
const sizeOf = P => { const X = P.map(p => p[0]), Y = P.map(p => p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
// Lines and containers of a pose.
export function parts(pose) {
  const lines = [], areas = [], how = pose.how || 1; for (const G of pose.layers || []) { const by = {}; (G.alpha ? G.paths = seen(G.alpha) : G.paths).forEach((p, i) => { if (p.v.length < 2) return; const T = trace(p, G.slot, G.m); if (T.S < 0.01) return; const inside = T.closed && (how === 3 || how === 4 || how === 1 && (T.fill || !T.stroke)); if (!inside || how === 4) lines.push(T); if (inside) (by[T.fill ? 'f' + T.fill : how === 1 || !T.stroke ? 'u' + i : 's' + i] ||= []).push(T); }); for (const k in by) { const L = by[k], B = sizeOf(L.flatMap(T => T.P)), A = { lines: L, rule: L[0].rule, box: B, tall: B[2] - B[0] < (B[3] - B[1]) * 0.8 ? 1 : 0, M: G.m }; areas.push(A); } } return { lines, areas };
}
// Space between neighbors: the same on the lines and inside the containers.
function fillLines(lines, d, more = 0) {
  const seg = []; lines.forEach((T, t) => { for (let k = 1; k < T.cuts.length; k++) { const a = T.s[T.cuts[k - 1]], b = T.s[T.cuts[k]]; if (b - a > 0.01) seg.push({ T, t, a, len: b - a, n: Math.max(1, Math.round((b - a) / d)), last: k === T.cuts.length - 1 }); } });
  for (let i = 0; i < more && seg.length; i++) seg.reduce((x, y) => y.len / y.n > x.len / x.n ? y : x).n++;
  const out = [], near = new Map(), key = p => [Math.floor(p[0] / d), Math.floor(p[1] / d)], free = (p, r) => { const [x, y] = key(p); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const z of near.get((x + i) + ',' + (y + j)) || []) if (dist(z, p) < r) return false; return true; }, put = o => { out.push(o); const k = key(o.p).join(); near.has(k) ? near.get(k).push(o.p) : near.set(k, [o.p]); };
  for (const g of seg) { const own = g.T.ring || g.T.closed || !g.last ? g.n : g.n + 1; for (let i = 0; i < own; i++) { const o = lineSpot(g.T, g.a + g.len * i / g.n); if (free(o.p, Math.min(d, g.len / g.n) * 0.6)) put(o); } } return { out, free, put };
}
function fillAreas(areas, d, base, phase) {
  const out = []; const { free, put } = base; for (const A of areas) { const [x0, y0, x1, y1] = A.box, h = d * 0.8660254, rows = Math.floor((y1 - y0) / h + 1e-6), oy = (y1 - y0 - rows * h) / 2 + (phase[1] - (phase[1] > 0.5 ? 1 : 0)) * h, cols = Math.ceil((x1 - x0) / d) + 2, mine = [];
    for (let j = -1; j <= rows + 1; j++) for (let i = -cols; i <= cols; i++) { const x = (x0 + x1) / 2 + (i + (j & 1 ? 0.5 : 0) + phase[0]) * d, y = y0 + oy + j * h; if (x < x0 || x > x1 || y < y0 || y > y1 || !wind(A, x, y) || !free([x, y], d * 0.72)) continue; const o = areaSpot(A, [x, y]); if (o) mine.push(o); }
    mine.forEach(put); out.push(...mine); } return out;
}
// Exactly n places for one pose, as even as they can be.
export function places(pose, n) {
  if (pose.places) { const P = pose.places; return { list: Array.from({ length: n }, (_, i) => { const q = P[Math.floor(i * P.length / n) % P.length] , r = n > P.length ? P[i % P.length] : q; return { p: [r[0], r[1]], q: [0, 0, r[0], r[1], r[2] || 0, 0] }; }), d: gapOf(P.map(q => [q[0], q[1]])) }; }
  const { lines, areas } = parts(pose); if (!lines.length && !areas.length) return null; const all = [...lines.flatMap(T => T.P), ...areas.flatMap(A => A.lines.flatMap(T => T.P))], B = sizeOf(all), big = Math.max(B[2] - B[0], B[3] - B[1], 1), make = (d, phase = [0, 0], more = 0) => { const L = fillLines(lines, d, more), k = L.out.length; return { L: L.out.slice(0, k), A: areas.length ? fillAreas(areas, d, L, phase) : [], k, d }; }, size = r => r.L.length + r.A.length;
  if (n === 1) { const r = make(big * 2); return { list: [r.L[0] || r.A[0] || areaSpot(areas[0], [(B[0] + B[2]) / 2, (B[1] + B[3]) / 2]) || { p: [0, 0], q: [0, 0, 0, 0, 0, 0] }], d: big }; }
  let lo = big / 2000, hi = big * 2; for (let k = 0; k < 22; k++) { const m = Math.sqrt(lo * hi); if (big * big / (m * m) > 40000 && areas.length) { lo = m; continue; } size(make(m)) >= n ? lo = m : hi = m; }
  // Around that distance the count changes in steps. Look for one that gives n, first without moving the rows.
  let best = null; const see = r => { const e = size(r) - n, c = e === 0 ? 0 : e > 0 ? e : -e * 1.5; if (!best || c < best.c - 1e-9) best = { c, r }; return e === 0; }, d0 = Math.sqrt(lo * hi);
  if (areas.length) search: for (const ph of [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5], [0.25, 0.25], [0.25, 0]]) for (let k = 0; k < 15; k++) { const s = Math.ceil(k / 2) * (k % 2 ? 1 : -1) * 0.006; if (see(make(d0 * (1 + s), ph))) break search; }
  if (!best || best.c && !areas.length) { let r = null; for (let k = 0; k < 40 && (!r || size(r) > n); k++) r = make(hi * (1 + k * 0.01)); best = { c: 1, r }; for (let m = 1; size(best.r) < n && m < n * 3; m++) { const t = make(r.d, [0, 0], m); if (size(t) <= n) best.r = t; else break; } }
  let list = [...best.r.L, ...best.r.A]; const d = best.r.d;
  // The crowded ones leave. Whoever is missing goes to the widest gap.
  while (list.length > n) { let w = -1, m = 1e18; const pool = areas.length && best.r.A.length ? list.map((o, i) => o.area ? i : -1).filter(i => i >= 0) : list.map((_, i) => i), use = pool.length ? pool : list.map((_, i) => i); for (const i of use) { let a = 1e18, b = 1e18; for (let j = 0; j < list.length; j++) if (j !== i) { const t = dist(list[i].p, list[j].p); if (t < a) { b = a; a = t; } else if (t < b) b = t; } if (a + b * 0.5 < m) { m = a + b * 0.5; w = i; } } list.splice(w, 1); }
  if (list.length < n) { const R = rng(7), pool = []; for (const T of lines) for (let k = 0; k < 60; k++) pool.push(lineSpot(T, T.S * (k + 0.5) / 60)); for (const A of areas) for (let k = 0, h = 0; k < 4000 && h < 400; k++) { const p = [A.box[0] + R() * (A.box[2] - A.box[0]), A.box[1] + R() * (A.box[3] - A.box[1])]; if (wind(A, ...p)) { const o = areaSpot(A, p); if (o) { pool.push(o); h++; } } } while (list.length < n && pool.length) { let w = 0, m = -1; pool.forEach((o, i) => { let a = 1e18; for (const z of list) a = Math.min(a, dist(z.p, o.p)); if (a > m) { m = a; w = i; } }); list.push(pool.length > 1 ? pool.splice(w, 1)[0] : pool[0]); } }
  return list.length === n ? { list, d } : null;
}
const gapOf = P => { let s = 0; const N = Math.min(P.length, 200); for (let i = 0; i < N; i++) { let m = 1e18; P.forEach((q, j) => { if (j !== i) m = Math.min(m, dist(P[i], q)); }); s += m; } return P.length > 1 ? s / N : 100; };
// Who goes where, so that all together travel as little as possible. Shortest augmenting paths. Gives, for each row, its column.
export function closest(A, B) {
  const n = A.length, u = new Float64Array(n + 1), v = new Float64Array(n + 1), p = new Int32Array(n + 1), way = new Int32Array(n + 1), min = new Float64Array(n + 1), used = new Uint8Array(n + 1);
  for (let i = 1; i <= n; i++) { p[0] = i; let j0 = 0; min.fill(Infinity); used.fill(0); do { used[j0] = 1; const i0 = p[j0], a = A[i0 - 1]; let d = Infinity, j1 = 0; for (let j = 1; j <= n; j++) if (!used[j]) { const b = B[j - 1], x = a[0] - b[0], y = a[1] - b[1], c = x * x + y * y - u[i0] - v[j]; if (c < min[j]) { min[j] = c; way[j] = j0; } if (min[j] < d) { d = min[j]; j1 = j; } } for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += d; v[j] -= d; } else min[j] -= d; j0 = j1; } while (p[j0]); do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0); }
  const out = new Array(n); for (let j = 1; j <= n; j++) out[p[j] - 1] = j - 1; return out;
}
// A quiet cloud for a Formation that has no poses yet.
const waiting = (n, w, h) => { const d = Math.sqrt(w * h * 0.36 / n), c = Math.max(1, Math.round(w * 0.6 / d)), r = Math.ceil(n / c); return Array.from({ length: n }, (_, i) => [(i % c - (c - 1) / 2) * d, (Math.floor(i / c) - (r - 1) / 2) * d, 0]); };
// Everything for the host. F comes from formationRead. spots: the numbers of each clone. meta: what all of them share.
export function arrange(F) {
  const n = F.count, bad = [], names = [], moved = {}, L = [], N = []; for (const pose of F.poses.length ? F.poses : [{ places: waiting(n, F.w, F.h) }]) { const r = places(pose, n); if (!r) bad.push(pose.name); L.push(r ? r.list : null); N.push(r ? r.d : 100); for (const G of pose.layers || []) { names[G.slot - 1] = G.control; for (const p of G.paths) if (p.way && p.moved) moved[G.slot + '/' + p.way] = 1; } }
  if (bad.length) throw new Error(`${bad.join(', ')} has nothing to follow. Use a layer with paths, a mask or a text.`);
  for (let k = 1; k < L.length; k++) { const A = L[k - 1], B = L[k]; if (F.match === 2) continue; if (F.match === 3) { const R = rng((F.seed || 1) * 31 + k); for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [B[i], B[j]] = [B[j], B[i]]; } continue; } const W = closest(A.map(o => o.p), B.map(o => o.p)); L[k] = W.map(j => B[j]); }
  const r = v => Math.round(v * 100) / 100; return { spots: Array.from({ length: n }, (_, i) => L.flatMap(P => P[i].q.map(v => Math.round(v * 1000) / 1000))), meta: { n: names, w: moved, b: L.map(P => sizeOf(P.map(o => o.p)).map(r)), s: N.map(r) }, at: L.map(P => P.map(o => o.p)) };
}

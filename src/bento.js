// Bento: cells of different sizes that share their edges. A layout is a tree: { dir: 'row' | 'col', w: [sizes], kids: [cell number or another group], slide }.
export const leaves = t => typeof t === 'number' ? [t] : t.kids.flatMap(leaves);
const sum = a => a.reduce((x, y) => x + y, 0), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Sizes after something makes some cells bigger. grow(cell) is 1 for no change.
const sizes = (g, grow) => g.kids.map((k, i) => g.w[i] * (grow ? Math.max(...leaves(k).map(grow)) : 1));
// Every cell with its place. o: { gap, mx, my, grow }. A cell that leaves one end of a sliding line comes back through the other: it appears twice, cut by clip.
export function layout(tree, W, H, o = {}) {
  const gap = o.gap || 0, out = [], lines = [], mx = o.mx || 0, my = o.my || 0; const put = (n, x, y, w, h, clip) => out.push({ id: n, x: x + gap / 2, y: y + gap / 2, w: Math.max(0, w - gap), h: Math.max(0, h - gap), clip });
  const walk = (t, x, y, w, h, clip, main, path) => { if (typeof t === 'number') return put(t, x, y, w, h, clip); const row = t.dir === 'row', S = sizes(t, o.grow), T = sum(S), L = row ? w : h, E = [0]; for (const s of S) E.push(E[E.length - 1] + s / T * L); const n = t.kids.length, sl = ((t.slide || 0) % n + n) % n; if (main) lines.push({ group: t, path, x, y, w, h, edges: E });
    const edge = p => { const q = Math.floor(p), k = ((q % n) + n) % n; return Math.floor(p / n) * L + E[k] + (p - q) * (E[k + 1] - E[k]); };
    t.kids.forEach((k, i) => { for (const c of [0, -n]) { const a = edge(i + sl + c), b = edge(i + 1 + sl + c); if (b <= 0.001 || a >= L - 0.001) continue; const cut = sl % 1 && (a < -0.001 || b > L + 0.001) ? { x: x + gap / 2, y: y + gap / 2, w: w - gap, h: h - gap } : clip; row ? walk(k, x + a, y, b - a, h, cut, main && c === 0, [...path, i]) : walk(k, x, y + a, w, b - a, cut, main && c === 0, [...path, i]); } }); };
  walk(tree, mx - gap / 2, my - gap / 2, W - 2 * mx + gap, H - 2 * my + gap, null, true, []); return { cells: out, lines };
}
// Moves one edge of a line. free: only the two neighbors change. Otherwise everything on each side scales in proportion.
export function moveEdge(g, i, to, free = true, min = 0.05) { const T = sum(g.w), n = g.w.length, a = sum(g.w.slice(0, i)) / T, lo = free ? sum(g.w.slice(0, i - 1)) / T + min : min * i, hi = free ? sum(g.w.slice(0, i + 1)) / T - min : 1 - min * (n - i), p = clamp(to, lo, Math.max(lo, hi)); if (free) { const d = (p - a) * T; g.w[i - 1] += d; g.w[i] -= d; } else { g.w = g.w.map((v, k) => k < i ? v * p / a : v * (1 - p) / (1 - a)); const t = sum(g.w); g.w = g.w.map(v => Math.max(v, t * min * 0.4)); } return g; }
// After a slide: the order of the cells changes for good, the sizes of the line stay.
export function settle(g) { const n = g.kids.length, k = ((Math.round(g.slide || 0) % n) + n) % n; g.kids = g.kids.map((_, i) => g.kids[(i - k + n) % n]); g.slide = 0; return g; }
const find = (t, id, up = null, i = 0) => { if (t === id) return { up, i }; if (typeof t === 'number') return null; for (let k = 0; k < t.kids.length; k++) { const r = find(t.kids[k], id, t, k); if (r) return r; } return null; };
export function split(tree, id, dir, fresh) { const f = find(tree, id); if (!f) return tree; if (!f.up) return { dir, w: [1, 1], kids: [id, fresh] }; if (f.up.dir === dir) { const h = f.up.w[f.i] / 2; f.up.w.splice(f.i, 1, h, h); f.up.kids.splice(f.i, 1, id, fresh); } else f.up.kids[f.i] = { dir, w: [1, 1], kids: [id, fresh] }; return tree; }
// A cell goes away and its neighbors take the room.
export function remove(tree, id) { const f = find(tree, id); if (!f || !f.up) return tree; f.up.kids.splice(f.i, 1); f.up.w.splice(f.i, 1); const tidy = t => { if (typeof t === 'number') return t; t.kids = t.kids.map(tidy); if (t.kids.length === 1) return t.kids[0]; const K = [], w = []; t.kids.forEach((k, i) => { if (typeof k !== 'number' && k.dir === t.dir) { const T = sum(k.w); k.kids.forEach((q, j) => { K.push(q); w.push(t.w[i] * k.w[j] / T); }); } else { K.push(k); w.push(t.w[i]); } }); t.kids = K; t.w = w; return t; }; return tidy(tree); }
// ---------- From something that already exists ----------
const middle = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
// A layout from boxes: { x, y, w, h }. Cuts them again and again where nothing is crossed, or where the least is. Small boxes over a large one belong to it, and so does text (soft).
// Returns the tree, the gap, the frame around everything, which cell each box went to (0: the background) and whether some of them were crossed.
export function fromBoxes(list) {
  const B = list.map((b, i) => ({ ...b, i })).filter(b => b.w > 1 && b.h > 1), all = { x: Math.min(...B.map(b => b.x)), y: Math.min(...B.map(b => b.y)) }; all.w = Math.max(...B.map(b => b.x + b.w)) - all.x; all.h = Math.max(...B.map(b => b.y + b.h)) - all.y; const area = b => b.w * b.h, inside = (a, b) => { const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); return w > 0 && h > 0 && w * h > area(a) * 0.9; };
  const cell = list.map(() => 0), whole = B.filter(b => !b.soft && area(b) > area(all) * 0.97), rest = B.filter(b => !whole.includes(b)), back = rest.length > 1, use = back ? rest : B, host = new Map(); for (const b of use) { const over = use.filter(o => o !== b && area(o) > area(b) * 1.05 && inside(b, o)).sort((p, q) => area(q) - area(p))[0] || use.find(o => o.i < b.i && Math.abs(area(o) / area(b) - 1) <= 0.05 && inside(b, o)); if (over) host.set(b, over); }
  for (const b of use) if (b.soft) { let best = 0; host.delete(b); for (const o of use) { if (o.soft) continue; const w = Math.min(b.x + b.w, o.x + o.w) - Math.max(b.x, o.x), h = Math.min(b.y + b.h, o.y + o.h) - Math.max(b.y, o.y); if (w > 0 && h > 0 && !host.has(o) && w * h > best) { best = w * h; host.set(b, o); } } }
  const tops = use.filter(b => !host.has(b)), gaps = []; let n = 0, rough = false; const eps = Math.max(1, Math.min(all.w, all.h) * 0.004);
  const cuts = (S, a, l) => { const Q = [...S].sort((p, q) => p[a] - q[a]), out = []; let end = -Infinity, g = null; for (const b of Q) { if (b[a] >= end - eps && g) { out.push(g); gaps.push(Math.max(0, b[a] - end)); g = null; } if (!g) g = []; g.push(b); end = Math.max(end === -Infinity || !g.length ? b[a] + b[l] : end, b[a] + b[l]); } out.push(g); return out; };
  const nearest = S => { let best = null; for (const [a, l] of [['x', 'w'], ['y', 'h']]) for (const c of S) { const p = c[a] + c[l], L = S.filter(b => b[a] + b[l] / 2 < p), R = S.filter(b => b[a] + b[l] / 2 >= p); if (!L.length || !R.length) continue; let bad = 0; for (const b of S) { const over = Math.min(b[a] + b[l] - p, p - b[a]); if (over > eps) bad += over * (a === 'x' ? b.h : b.w); } if (!best || bad < best.bad) best = { bad, a, l, groups: [L, R] }; } return best; };
  const go = (S, F) => { if (S.length === 1) { n++; cell[S[0].i] = n; return n; } const k = gaps.length, X = cuts(S, 'x', 'w'), kx = gaps.splice(k), Y = cuts(S, 'y', 'h'), ky = gaps.splice(k); let row = X.length > 1 && !(Y.length > 1 && F && F === 'row'), G = row ? X : Y; if (G.length > 1) gaps.push(...(row ? kx : ky)); else { rough = true; const q = nearest(S); if (!q) { n++; for (const b of S) cell[b.i] = n; return n; } row = q.a === 'x'; G = q.groups; }
    const a = row ? 'x' : 'y', l = row ? 'w' : 'h', lo = G.map(g => Math.min(...g.map(b => b[a]))), hi = G.map(g => Math.max(...g.map(b => b[a] + b[l]))); return { dir: row ? 'row' : 'col', G, lo, hi, kids: G.map(g => go(g, row ? 'row' : 'col')) }; };
  const raw = go(tops, null), gap = middle(gaps), size = t => { if (typeof t === 'number') return t; const m = t.lo.map((v, i) => i ? (v + t.hi[i - 1]) / 2 : v - gap / 2); m.push(t.hi[t.hi.length - 1] + gap / 2); return { dir: t.dir, w: t.kids.map((_, i) => Math.max(1, Math.round((m[i + 1] - m[i]) * 100) / 100)), kids: t.kids.map(size) }; };
  for (const [b, o] of host) { let q = o; while (host.has(q)) q = host.get(q); cell[b.i] = cell[q.i]; } const box = { x: Math.min(...tops.map(b => b.x)), y: Math.min(...tops.map(b => b.y)) }; box.w = Math.max(...tops.map(b => b.x + b.w)) - box.x; box.h = Math.max(...tops.map(b => b.y + b.h)) - box.y;
  return { tree: size(raw), gap: Math.round(gap * 10) / 10, box, cell, count: n, first: tops.map(b => b.i), rough };
}
// Boxes from the guides of a composition: v and h are places. Narrow strips between guides are gutters and margins.
export function guideBoxes(v, h, W, H) { const strips = (a, L) => { const p = [...new Set([0, ...a.filter(x => x > 0.5 && x < L - 0.5), L])].sort((x, y) => x - y), s = p.slice(1).map((x, i) => [p[i], x - p[i]]), most = Math.max(...s.map(q => q[1])); return s.filter(q => q[1] > most * 0.25); }; return strips(h, H).flatMap(([y, b]) => strips(v, W).map(([x, a]) => ({ x, y, w: a, h: b }))); }
// The frame of a new Bento: the whole composition when the margins are even, otherwise only the place of the boxes.
export function frameOf(b, W, H) { const m = [b.x, b.y, W - b.x - b.w, H - b.y - b.h], a = (m[0] + m[1] + m[2] + m[3]) / 4; return m.every(q => Math.abs(q - a) < 2) && a > -1 ? { w: W, h: H, margin: Math.max(0, Math.round(a * 10) / 10), at: [W / 2, H / 2] } : { w: b.w, h: b.h, margin: 0, at: [b.x + b.w / 2, b.y + b.h / 2] }; }

// What a cell tells other properties.
export const values = c => ({ width: c.w, height: c.h, area: c.w * c.h, aspect: c.w / Math.max(0.001, c.h), angle: Math.atan2(c.h, c.w) * 180 / Math.PI });

// ---------- After Effects ----------
// Every edge has a handle: a guide layer parented to the Bento. Its Position is what the user drags. Its Anchor Point moves the drawing to where the edge really is.
// Every cell reads the handles of its lines, from the outside in. @E:key@ and @C:id@ become layer names in the host.
const CORE = `
function C1(v){return Math.max(0,Math.min(1,v));}
function B(n,d){try{return BL.effect(n)(1).value;}catch(e){return d;}}
function EDGES(f,r,G){var n=f.length+1,e=[0],i,k,m=0.004,S=[],T=0;if(B("Edges",1)==2){var q=r.slice();for(k=0;k<q.length;k++){var d=f[k]-r[k];if(Math.abs(d)<1e-7)continue;var a=q[k],b=Math.max(0.01,Math.min(0.99,a+d));for(i=0;i<q.length;i++)q[i]=i<k?q[i]*b/a:i>k?1-(1-q[i])*(1-b)/(1-a):b;}f=q;}
 for(i=0;i<f.length;i++)e.push(Math.max(e[i]+m,Math.min(1-m*(n-1-i),f[i])));e.push(1);for(i=0;i<n;i++){S.push((e[i+1]-e[i])*G[i]);T+=S[i];}e=[0];for(i=0;i<n;i++)e.push(i==n-1?1:e[i]+S[i]/T);return e;}
function SEG(E,i,s){var n=E.length-1,o=[],c,a,b;s=((s%n)+n)%n;function at(p){var q=Math.floor(p+1e-9),k=((q%n)+n)%n;return Math.floor(q/n)+E[k]+(p-q)*(E[k+1]-E[k]);}for(c=0;c>=-n;c-=n){a=Math.max(0,at(i+s+c));b=Math.min(1,at(i+s+1+c));if(b-a>1e-6)o.push([a,b]);}return o;}
// steps: [row, which kid, edges of the line when it takes a place, slide]. Gives one piece, or two while a cell leaves through one end and comes back through the other.
function BIG(a,b){return(b[2]-b[0])*(b[3]-b[1])-(a[2]-a[0])*(a[3]-a[1]);}
function PIECES(st,F){var R=[F],M=F,k,i,j,q,w;for(k=0;k<st.length;k++){q=SEG(st[k][2](M),st[k][1],st[k][3]);w=[];for(i=0;i<R.length;i++)for(j=0;j<q.length;j++){var r=R[i],a=q[j][0],b=q[j][1];w.push(st[k][0]?[r[0]+(r[2]-r[0])*a,r[1],r[0]+(r[2]-r[0])*b,r[3]]:[r[0],r[1]+(r[3]-r[1])*a,r[2],r[1]+(r[3]-r[1])*b]);}w.sort(BIG);R=w;M=R[0]||F;}return R;}
var RD=B("Shape",1)==2,GP=B("Gap",0),W=B("Width",100),H=B("Height",100),MG=B("Margin",0),FR=RD?[0,0,1,1]:[-W/2+MG+B("Margin Left",0)-GP/2,-H/2+MG+B("Margin Top",0)-GP/2,W/2-MG-B("Margin Right",0)+GP/2,H/2-MG-B("Margin Bottom",0)+GP/2];
function RR(){var R=Math.min(W,H)/2-MG+GP/2;return[R,Math.min(0.98,Math.max(0,B("Hole %",30)/100))*R];}
// Where a handle is along its line, 0 to 1. p: its place, P: the line now.
function READ(p,P,row){if(!RD)return row?(p[0]-P[0])/Math.max(0.001,P[2]-P[0]):(p[1]-P[1])/Math.max(0.001,P[3]-P[1]);if(row){var t=Math.atan2(p[0],-p[1])/(2*Math.PI)-P[0];t-=Math.floor(t);return t/Math.max(1e-5,P[2]-P[0]);}var q=RR();return((q[0]-Math.sqrt(p[0]*p[0]+p[1]*p[1]))/Math.max(0.001,q[0]-q[1])-P[1])/Math.max(1e-5,P[3]-P[1]);}
// A piece as center, turn and size in pixels. In a circle, x goes around and y goes from the outside in.
function PLACE(r){if(!RD)return[(r[0]+r[2])/2,(r[1]+r[3])/2,0,Math.max(0,r[2]-r[0]-GP),Math.max(0,r[3]-r[1]-GP)];var q=RR(),R=q[0],I=q[1],a=360*(r[0]+r[2])/2*Math.PI/180,o=R-(R-I)*r[1],n=R-(R-I)*r[3],m=(o+n)/2;return[Math.sin(a)*m,-Math.cos(a)*m,a*180/Math.PI,Math.max(0,(r[2]-r[0])*2*Math.PI*m-(r[2]-r[0]>0.9999?0:GP)),Math.max(0,o-n-GP)];}`;
const lit = v => String(Math.round(v * 1e5) / 1e5);
// The lines of a layout, with the names of their handles and their range when they were made.
export function compile(tree, W, H, keep = {}, round = false) {
  const lines = [], cells = {}, seen = leaves(tree).sort((a, b) => a - b), L = layout(typeof tree === 'number' ? { dir: 'row', w: [1], kids: [tree] } : tree, round ? 1 : W, round ? 1 : H, {}).lines;
  const walk = (t, path, st) => { if (typeof t === 'number') { cells[t] = st; return; } const q = L.find(l => l.path.join() === path.join()), T = sum(t.w), row = t.dir === 'row'; let a = 0; const line = { no: lines.length + 1, path, row, lo: row ? q.x - W / 2 : q.y - H / 2, span: row ? q.w : q.h, mid: row ? q.y + q.h / 2 - H / 2 : q.x + q.w / 2 - W / 2, q, rest: t.w.slice(0, -1).map(v => (a += v / T)), kids: t.kids.map(leaves), up: st }; line.keys = line.rest.map((_, k) => `0/${path.join('.')}/${k}`); lines.push(line); t.kids.forEach((k, i) => walk(k, [...path, i], [...st, [line, i]])); }; walk(tree, [], []);
  // The state of one line: edges after dragging and growing, and its slide.
  const state = l => `[${l.row ? 1 : 0},@I@,function(P){return EDGES([${l.keys.map(k => `READ(thisComp.layer("@E:${k}@").transform.position.value,P,${l.row ? 1 : 0})`).join(',')}],[${l.rest.map((r, i) => lit(keep[l.keys[i]] ? keep[l.keys[i]].rest : r)).join(',')}],[${l.kids.map(K => `Math.max(${K.map(c => `G${c}`).join(',')})`).join(',')}]);},${l.keys.length ? `thisComp.layer("@E:${l.keys[0]}@").effect("Slide")(1).value` : 0}]`;
  const growers = ids => [...new Set(ids)].map(c => `var G${c}=Math.max(1,thisComp.layer("@C:${c}@").effect("Grow %")(1).value)/100*(FC==${c}?Math.max(1,B("Focus %",100))/100:1);`).join('');
  const steps = st => `[${st.map(([l, i]) => state(l).replace('@I@', i)).join(',')}]`, head = '// Motion Fields Bento\nvar BL=parent;' + CORE + '\nvar FC=Math.round(B("Focus",0));';
  const out = { cells: {}, edges: [], count: seen.length };
  seen.forEach(id => { const st = cells[id], body = `${head}${growers(st.flatMap(([l]) => l.kids.flat()))}var R=PIECES(${steps(st)},FR);`;
    const get = (i, what) => `${body}var r=R[${i}],p=r?PLACE(r):[0,0,0,0,0];${what}`; out.cells[id] = { place: get(0, '[p[0],p[1],p[2]];'), size: get(0, '[p[3],p[4],100*p[3]*p[4]/Math.max(1,W*H)];'), place2: get(1, '[p[0],p[1],p[2]];'), size2: get(1, '[p[3],p[4],0];') }; });
  // What the user drags is the raw Position. Its expression keeps the handle on its line: along one axis, along an arc or along a radius.
  const R0 = Math.min(W, H) / 2, I0 = R0 * 0.3;
  lines.forEach(l => l.keys.forEach((key, k) => { const up = l.up.flatMap(([q]) => q.kids.flat()), rest = l.rest[k], q = l.q, e = { key, name: `Edge ${l.no}.${k + 1}`, row: l.row, first: k === 0, rest, kind: round ? l.row ? 1 : 2 : 0, a0: 0 };
    if (!round) Object.assign(e, { lo: l.lo, span: l.span, x: l.row ? l.lo + rest * l.span : l.mid, y: l.row ? l.mid : l.lo + rest * l.span });
    else { const a = l.row ? q.x + rest * q.w : q.x + q.w / 2, d = R0 - (R0 - I0) * (l.row ? q.y + q.h / 2 : q.y + rest * q.h); Object.assign(e, l.row ? { a0: a, lo: 0, span: q.w } : { lo: R0 - (R0 - I0) * q.y, span: -(R0 - I0) * q.h }, { x: Math.sin(a * 2 * Math.PI) * d, y: -Math.cos(a * 2 * Math.PI) * d }); }
    const z = keep[key] || e, line = `${head}${growers([...up, ...l.kids.flat()])}var P=PIECES(${steps(l.up)},FR)[0]||FR;`, at = v => l.row ? `[P[0]+(P[2]-P[0])*${v},(P[1]+P[3])/2]` : `[(P[0]+P[2])/2,P[1]+(P[3]-P[1])*${v}]`, real = `var E=${state(l).replace('@I@', 0)}[2](P)[${k + 1}],q=${at('E')},c=[q[0],q[1],0];if(RD)c=PLACE([q[0],q[1],q[0],q[1]]);`;
    e.position = `${line}var f=${e.kind === 1 ? `Math.atan2(value[0],-value[1])/(2*Math.PI)-${lit(z.a0)}` : `(${e.kind === 2 ? 'Math.sqrt(value[0]*value[0]+value[1]*value[1])' : `value[${l.row ? 0 : 1}]`}-(${lit(z.lo)}))/(${lit(z.span)})`};${e.kind === 1 ? `f=${lit(z.rest)}+(f-Math.round(f))/${lit(z.span)};` : ''}f=Math.max(0.002,Math.min(0.998,f));var q=${at('f')};if(RD)q=PLACE([q[0],q[1],q[0],q[1]]);[q[0],q[1]];`;
    e.turn = round ? `${line}${real}value+c[2];` : ''; e.anchor = `${line}${real}var v=position.value,x=v[0]-c[0],y=v[1]-c[1],t=-c[2]*Math.PI/180;[value[0]+x*Math.cos(t)-y*Math.sin(t),value[1]+x*Math.sin(t)+y*Math.cos(t)];`;
    out.edges.push(e); }));
  return out;
}
// Drawing of a cell from its Place and Size. In a circle, a slice with round corners.
export const cellPath = second => `// Motion Fields Bento
var BL=parent,P=effect("${second ? 'Second Place' : 'Place'}")(1).value,S=effect("${second ? 'Second Size' : 'Size'}")(1).value,O=effect("Place")(1).value,r=Math.max(0,BL.effect("Corner Radius")(1).value),G=BL.effect("Gap")(1).value,FM=BL.effect("Shape")(1).value,w=S[0]/2,h=S[1]/2,x=P[0]-O[0],y=P[1]-O[1],V=[],I=[],U=[],k=0.5523,Z=[0,0];if(FM==3)r=w;
// Without a gap the cells overlap a little, so no line shows between them.
if(G<0.5&&FM==1&&w>0.25&&h>0.25){w+=0.6;h+=0.6;}if(FM!=3&&G<4&&!thisLayer.enabled)r*=G/4;r=Math.min(r,w,h);
if(w<0.25||h<0.25)createPath([[x,y],[x,y],[x,y]],[],[],true);
else if(FM!=2){if(r<0.05)createPath([[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h]],[],[],true);else{var e=r*k;V=[[x-w+r,y-h],[x+w-r,y-h],[x+w,y-h+r],[x+w,y+h-r],[x+w-r,y+h],[x-w+r,y+h],[x-w,y+h-r],[x-w,y-h+r]];I=[[-e,0],Z,[0,-e],Z,[e,0],Z,[0,e],Z];U=[Z,[e,0],Z,[0,e],Z,[-e,0],Z,[0,-e]];createPath(V,I,U,true);}}
else{var m=Math.sqrt(P[0]*P[0]+P[1]*P[1]),a=P[2]*Math.PI/180,full=S[0]>2*Math.PI*m-0.5,sp=full?Math.PI:(S[0]+G)/2/Math.max(1,m),ro=m+h,ri=Math.max(0,m-h),g=full?0:G<0.5?-0.5:G/2;if(full)r=0;
function pt(R,t){return[Math.sin(a+t)*R-O[0],-Math.cos(a+t)*R-O[1]];}function half(R,d){return Math.max(0,sp-(R>0.5?Math.asin(Math.min(1,(g+d)/R)):0));}
// Sides stay parallel to the edge of the slice, so the gap is even from the center out.
function arc(R,t0,t1){var n=Math.max(1,Math.ceil(Math.abs(t1-t0)/0.8)),i,d=(t1-t0)/n,q=4/3*Math.tan(d/4)*R;for(i=0;i<=n;i++){var t=t0+d*i,p=pt(R,t),c=[Math.cos(a+t)*q,Math.sin(a+t)*q];V.push(p);I.push(i?[-c[0],-c[1]]:null);U.push(i<n?c:null);}}
var oo=half(ro-r,r),io=half(ri+r,r),os=half(ro-r,0),is=half(ri+r,0);function side(R,s){V.push(pt(R,s));I.push(null);U.push(null);}
var K=r*k;function rad(t,q){return[Math.sin(a+t)*q,-Math.cos(a+t)*q];}function tan(t,q){return[Math.cos(a+t)*q,Math.sin(a+t)*q];}
var c0=V.length;arc(ro,-oo,oo);var c1=V.length-1;if(r>0.05){I[c0]=tan(-oo,-K);U[c1]=tan(oo,K);V.push(pt(ro-r,os));I.push(rad(os,K));U.push(null);V.push(pt(ri+r,is));I.push(null);U.push(rad(is,-K));}
if(ri>1){c0=V.length;arc(ri,io,-io);c1=V.length-1;if(r>0.05){I[c0]=tan(io,K);U[c1]=tan(-io,-K);}}else side(ri,0);
if(r>0.05){V.push(pt(ri+r,-is));I.push(rad(-is,-K));U.push(null);V.push(pt(ro-r,-os));I.push(null);U.push(rad(-os,K));}
for(var i=0;i<V.length;i++){if(!U[i])U[i]=Z;if(!I[i])I[i]=Z;}
createPath(V,I,U,true);}`;
// Content of a cell. fit: 1 fill, 2 fit, 3 stretch, 4 own size. Window and Piece: one picture shared by all the cells, never stretched. Fixed Corners: each part stays at the corners of its cell, so it stretches with it. The controls named Picture in the Bento move it and change its scale in all of them. The Position, Scale and Rotation of the layer add to it, so it can be moved and resized by hand inside its cell.
const BOX = 'var CL=thisComp.layer("@C@"),BL=CL.parent,P=CL.effect("Place")(1).value,S=CL.effect("Size")(1).value,M=Math.round(effect("Content")(1).value),R=sourceRectAtTime(time,false),w=Math.max(1,R.width),h=Math.max(1,R.height),RT=@R@,E1=function(n,d){try{return effect(n)(1).value;}catch(e){return d;}},IM=E1("Inner Margin",0)*2,LM=Math.max(1,E1("Stretch Limit %",250)/100),B=function(n,d){try{return BL.effect(n)(1).value;}catch(e){return d;}},MG=B("Margin",0),L0=MG+B("Margin Left",0),T0=MG+B("Margin Top",0),R0=MG+B("Margin Right",0),B0=MG+B("Margin Bottom",0),FW=Math.max(1,B("Width",100)-L0-R0),FH=Math.max(1,B("Height",100)-T0-B0),X0=(L0-R0)/2,Y0=(T0-B0)/2,PS=Math.max(0,B("Picture Scale %",100)/100),PX=B("Picture X",0),PY=B("Picture Y",0),QX=M>5?S[0]/Math.max(1,RT[2]):1,QY=M>5?S[1]/Math.max(1,RT[3]):1;if(M==6)QX=QY=Math.max(QX,QY);';
export const content = {
  position: `// Motion Fields Bento\nfunction MFC(value){${BOX}var c=CL.position.value,p;if(M==5)p=[X0+PX,Y0+PY];else if(M>5)p=[P[0]+(X0-RT[0]-RT[2]/2)*QX*PS+PX,P[1]+(Y0-RT[1]-RT[3]/2)*QY*PS+PY];else p=[c[0],c[1]];return[p[0]+value[0],p[1]+value[1]];}\nvar cv=MFC(value);\n`,
  scale: `// Motion Fields Bento\nfunction MFC(value){${BOX}var x=Math.max(0,S[0]-IM)/w,y=Math.max(0,S[1]-IM)/h,k;if(M==1)k=[Math.max(x,y),Math.max(x,y)];else if(M==2)k=[Math.min(x,y),Math.min(x,y)];else if(M==3)k=[Math.min(x,y*LM),Math.min(y,x*LM)];else if(M==4)k=[1,1];else{k=Math.max(FW/w,FH/h);k=[k*QX*PS,k*QY*PS];}return[value[0]*Math.max(0,k[0]),value[1]*Math.max(0,k[1])];}\nvar cv=MFC(value);\n`,
  rotation: `// Motion Fields Bento\nfunction MFC(value){${BOX}var t=Math.round(effect("Turn")(1).value),a=0;if(t==2)a=Math.atan2(S[1],S[0])*180/Math.PI;else if(t==3)a=-Math.atan2(S[1],S[0])*180/Math.PI;return value+a+(M<5&&BL.effect("Shape")(1).value==2?P[2]:0);}\nvar cv=MFC(value);\n`,
};

// ---------- Circles in a container ----------
// h: where each circle wants to be. g: its share. They push each other away and stay inside. What still touches gets smaller, so nothing ever overlaps.
const PACK = `function PACK(h,g,W,H,gap,fill,round){var n=h.length,i,j,k,T=140,m=Math.min(W,H)/2,s=0,R=[],X=[],P=[],u,d,x,y,r,q,o;for(i=0;i<n;i++)s+=g[i];for(i=0;i<n;i++){R.push(Math.min(m,Math.sqrt(fill*(round?Math.PI*m*m:W*H)*g[i]/s/Math.PI)));X.push([h[i][0]+0.013*Math.cos(i*2.4),h[i][1]+0.013*Math.sin(i*2.4)]);}
for(k=0;k<T;k++){u=Math.min(1,(k+1)/T*1.1);for(i=0;i<n;i++)for(j=i+1;j<n;j++){x=X[j][0]-X[i][0];y=X[j][1]-X[i][1];r=(R[i]+R[j])*u+gap;d=x*x+y*y;if(d>=r*r)continue;d=Math.max(1e-4,Math.sqrt(d));o=(r-d)/d;q=R[j]/(R[i]+R[j]);X[i][0]-=x*o*q;X[i][1]-=y*o*q;X[j][0]+=x*o*(1-q);X[j][1]+=y*o*(1-q);}
 for(i=0;i<n;i++){r=R[i]*u;if(round){d=Math.sqrt(X[i][0]*X[i][0]+X[i][1]*X[i][1]);q=Math.max(0,m-r);if(d>q){X[i][0]*=q/d;X[i][1]*=q/d;}}else{x=Math.max(0,W/2-r);y=Math.max(0,H/2-r);X[i][0]=Math.max(-x,Math.min(x,X[i][0]));X[i][1]=Math.max(-y,Math.min(y,X[i][1]));}}}
for(i=0;i<n;i++){q=1;for(j=0;j<n;j++)if(j!=i){x=X[j][0]-X[i][0];y=X[j][1]-X[i][1];q=Math.min(q,(Math.sqrt(x*x+y*y)-gap)/(R[i]+R[j]));}q=round?Math.min(q,(m-Math.sqrt(X[i][0]*X[i][0]+X[i][1]*X[i][1]))/R[i]):Math.min(q,(W/2-Math.abs(X[i][0]))/R[i],(H/2-Math.abs(X[i][1]))/R[i]);P.push([X[i][0],X[i][1],R[i]*Math.max(0,q)]);}return P;}`;
export const pack = new Function(PACK + ';return PACK;')();
// One path in the Bento holds the answer: a point per circle, with its radius in the tangent. Every cell reads its own.
export const bubbles = ids => ({ solver: `// Motion Fields Bento\n${PACK}\nfunction B(n){return effect(n)(1).value;}var FC=Math.round(B("Focus")),M=B("Margin"),h=[${ids.map(i => `thisComp.layer("@H:${i}@").transform.position.value`).join(',')}],g=[${ids.map(i => `Math.max(0.0001,thisComp.layer("@C:${i}@").effect("Grow %")(1).value/100)*(FC==${i}?Math.max(1,B("Focus %"))/100:1)`).join(',')}],P=PACK(h,g,Math.max(1,B("Width")-2*M-B("Margin Left")-B("Margin Right")),Math.max(1,B("Height")-2*M-B("Margin Top")-B("Margin Bottom")),Math.max(0,B("Gap")),Math.max(0.01,Math.min(1,B("Density %")/100)),B("Container")==2),V=[],I=[],O=[],i,x=(B("Margin Left")-B("Margin Right"))/2,y=(B("Margin Top")-B("Margin Bottom"))/2;for(i=0;i<P.length;i++){V.push([P[i][0]+x,P[i][1]+y]);I.push([P[i][2],0]);O.push([0,0]);}while(V.length<3){V.push([0,0]);I.push([0,0]);O.push([0,0]);}createPath(V,I,O,true);`,
  cells: Object.fromEntries(ids.map((id, i) => { const L = 'var L=parent.content("Bubbles").content("Solver").path,'; return [id, { place: `// Motion Fields Bento\n${L}p=L.points()[${i}];[p[0],p[1],0];`, size: `// Motion Fields Bento\n${L}r=2*L.inTangents()[${i}][0];[r,r,100*r*r*Math.PI/4/Math.max(1,parent.effect("Width")(1).value*parent.effect("Height")(1).value)];`, position: '// Motion Fields Bento\nvar w=parent.effect("Width")(1).value/2,h=parent.effect("Height")(1).value/2;[Math.max(-w,Math.min(w,value[0])),Math.max(-h,Math.min(h,value[1]))];', anchor: `// Motion Fields Bento\n${L}p=L.points()[${i}],v=position.value;[value[0]+v[0]-p[0],value[1]+v[1]-p[1]];` }]; })) });
// ---------- Lines ----------
// The same layout as lines: one shape layer with the outline of every cell, in the middle of the gaps, and a circle where they meet. n: 0 the cell, 1 its other piece while it slides.
const PIECE = n => `// Motion Fields Bento\nvar L=thisComp.layer("@C@"),BL=parent,v=function(n){return L.effect(n)(1).value;},P=v("${n ? 'Second Place' : 'Place'}"),S=v("${n ? 'Second Size' : 'Size'}"),G=BL.effect("Gap")(1).value,F=BL.effect("Shape")(1).value;${n ? 'if(S[0]<0.25||S[1]<0.25){P=v("Place");S=v("Size");}' : ''}var w=(S[0]+G)/2,h=(S[1]+G)/2,k=0.5522847;`;
const RING = 'var m=Math.sqrt(P[0]*P[0]+P[1]*P[1]),a=P[2]*Math.PI/180,full=S[0]>2*Math.PI*m-0.5,sp=full?Math.PI:Math.min(Math.PI,w/Math.max(1,m)),ro=m+h,ri=Math.max(0,m-h);function pt(R,t){return[Math.sin(a+t)*R,-Math.cos(a+t)*R];}';
const outline = n => `${PIECE(n)}if(F==3){var r=S[0]/2,q=r*k,x=P[0],y=P[1];createPath([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],[[-q,0],[0,-q],[q,0],[0,q]],[[q,0],[0,q],[-q,0],[0,-q]],true);}
else if(F!=2)createPath([[P[0]-w,P[1]-h],[P[0]+w,P[1]-h],[P[0]+w,P[1]+h],[P[0]-w,P[1]+h]],[],[],true);
else{${RING}var V=[],I=[],U=[];function arc(R,s,e){var n=Math.max(1,Math.ceil(Math.abs(e-s)/0.8)),d=(e-s)/n,q=4/3*Math.tan(d/4)*R,i,t,c;for(i=0;i<=n;i++){t=s+d*i;c=[Math.cos(a+t)*q,Math.sin(a+t)*q];V.push(pt(R,t));I.push(i?[-c[0],-c[1]]:[0,0]);U.push(i<n?c:[0,0]);}}arc(ro,-sp,sp);arc(ri,sp,-sp);createPath(V,I,U,true);}`;
const corner = (n, i) => `${PIECE(n)}if(F==2){${RING}pt(${i < 2 ? 'ro' : 'ri'},${i % 3 ? 'sp' : '-sp'});}else[P[0]${i % 3 ? '+w' : '-w'},P[1]${i < 2 ? '-h' : '+h'}];`;
export const lines = { path: [0, 1].map(outline), dot: [0, 1].map(n => [0, 1, 2, 3].map(i => corner(n, i))) };
export const BENTO = { lines, path: cellPath(false), path2: cellPath(true), position: '// Motion Fields Bento\nfunction MFC(value){var P=effect("Place")(1).value;return[P[0]+value[0],P[1]+value[1]];}\nvar cv=MFC(value);\n', content };
// ---------- Preview of a ring ----------
// The same slice as cellPath, as an SVG path around 0,0. q: a cell of layout(tree, 1, 1), x goes around from the top and y goes from the outside in. o: { size, gap, margin, hole %, radius }.
export const ringOf = o => { const R = o.size / 2 - (o.margin || 0) + (o.gap || 0) / 2; return [R, Math.min(0.98, Math.max(0, (o.hole ?? 30) / 100)) * R]; };
export function slice(q, o) {
  const [R, I] = ringOf(o), G = o.gap || 0, x0 = clamp(q.x, 0, 1), x1 = clamp(q.x + q.w, 0, 1), a = (x0 + x1) * Math.PI, sp = (x1 - x0) * Math.PI, ro = R - (R - I) * q.y - G / 2, ri = Math.max(0, R - (R - I) * (q.y + q.h) + G / 2), m = (ro + ri) / 2, at = [Math.sin(a) * m, -Math.cos(a) * m], n = v => Math.round(v * 100) / 100;
  const pt = (r, t) => `${n(Math.sin(a + t) * r)} ${n(-Math.cos(a + t) * r)}`; if (ro - ri < 0.1) return { d: '', at, w: 0, h: 0 };
  if (x1 - x0 > 0.9999) { const c = r => `M${n(-r)} 0A${n(r)} ${n(r)} 0 1 1 ${n(r)} 0A${n(r)} ${n(r)} 0 1 1 ${n(-r)} 0Z`; return { d: c(ro) + (ri > 0.5 ? c(ri) : ''), at, w: ro, h: ro - ri }; }
  const w = 2 * sp * m - G, h = ro - ri, r = Math.max(0, Math.min(o.radius || 0, w / 2, h / 2)); if (w < 0.1) return { d: '', at, w: 0, h };
  const half = (Q, d) => Math.max(0, sp - (Q > 0.5 ? Math.asin(Math.min(1, (G / 2 + d) / Q)) : 0)), oo = half(ro - r, r), io = half(ri + r, r), os = half(ro - r, 0), is = half(ri + r, 0), big = t => t > Math.PI / 2 ? 1 : 0;
  return { d: `M${pt(ro, -oo)}A${n(ro)} ${n(ro)} 0 ${big(oo)} 1 ${pt(ro, oo)}Q${pt(ro, os)} ${pt(ro - r, os)}L${pt(ri + r, is)}` + (ri > 0.5 ? `Q${pt(ri, is)} ${pt(ri, io)}A${n(ri)} ${n(ri)} 0 ${big(io)} 0 ${pt(ri, -io)}Q${pt(ri, -is)} ${pt(ri + r, -is)}` : `L${pt(0, 0)}L${pt(ri + r, -is)}`) + `L${pt(ro - r, -os)}Q${pt(ro, -os)} ${pt(ro, -oo)}Z`, at, w, h };
}

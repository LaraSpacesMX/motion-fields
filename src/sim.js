// Physics for the Motion Fields window. 2D: Planck. 3D (flat cards): Rapier. 100 px = 1 m, Y down.
import { World, Polygon, Circle, Chain, Box, Vec2, Distance, RevoluteJoint, RopeJoint, WeldJoint } from 'planck';
import * as planck from 'planck';
import RAPIER from '@dimforge/rapier3d-compat';
import { FW } from './live.js';
import { SOFT, SoftBody, lattice, softStep, hardShape, hardInside, calm } from './soft.js';
import { fromEuler, toEuler, qmul, qinv, qrot, qaxis, slerp } from './math3.js';
const S = 100, D2R = Math.PI / 180, overlap = planck.testOverlap || Distance.testOverlap, lerp = (a, b, t) => a + (b - a) * t;
export const init3 = () => { const w = console.warn; console.warn = () => { }; return RAPIER.init().finally(() => { console.warn = w; }); };
export const WORLD = { gravity: 1500, dir: 90, pitch: 0, floor: true, walls: true, ceiling: false, room: 0, start: 0, stagger: 0, release: 'time', steps: 8, thickness: 8 };
export const BODY = { density: 1, friction: 0.4, bounce: 0.45, drag: 0, spinDrag: 0.3, gravity: 1, spin: 0, vx: 0, vy: 0, vz: 0, flash: null, ...SOFT };
// What flashes on impact: the bodies that move, and any other one the user asks for, like a bumper.
export const flashes = (type, m) => m.flash ?? (type === 'dynamic' || type === 'dormant');
export const FORCES = ['None', 'Attract / Repel', 'Wind', 'Vortex', 'Drag', 'Speed', 'Gravity', 'Release', 'Flow', 'Gravity Direction', 'Spin', 'Align'], DRIFT = 12;
export const FORCE_DEFAULT = [0, 3000, 2500, 2500, 5, 20, 0, 0, 600, 100, 720, 100];
const rnd = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7 + 7.3) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
// Tracks hold one pose per frame, or a single pose when nothing moves: [x, y, z, qx, qy, qz, qw, angle].
export const pose = (T, t) => { const n = T.length - 1, i = Math.max(0, Math.min(n, Math.floor(t))), j = Math.min(n, i + 1), u = Math.max(0, Math.min(1, t - i)), a = T[i], b = T[j]; if (!u || i === j) return a; const q = slerp(a.slice(3, 7), b.slice(3, 7), u); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u), ...q, lerp(a[7], b[7], u)]; };
const param = (P, t) => (n, d) => { const v = P[n]; if (v === undefined) return d; if (!Array.isArray(v)) return v; const i = Math.max(0, Math.min(v.length - 1, Math.floor(t))), j = Math.min(v.length - 1, i + 1); return lerp(v[i], v[j], Math.max(0, Math.min(1, t - i))); };
// What every Field does to a point at time t.
const unit = v => { const l = Math.hypot(...v); return l > 1e-7 ? v.map(c => c / l) : [0, 0, 0]; };
export function fieldForces(fields, t, fps, D) {
  const A = fields.filter(F => F.on && F.force > 0 && t >= F.in && t < F.out).map(F => { const g = param(F.params, t), p = pose(F.track, t), s = pose1(F.scale, t); return { F, g, p, s, q: p.slice(3, 7), qi: qinv(p.slice(3, 7)), amt: g('Force Amount', 0) }; }); if (!A.length) return null;
  return (id, x, y, z) => {
    const o = { a: [0, 0, 0], drag: 0, speed: 1, grav: 1, release: 0, flow: null, gdir: null, spin: 0, align: null }; let mask = 1; const list = [];
    for (const Z of A) { const { F, g, p, s, q, qi } = Z, d = [x - p[0], y - p[1], D ? z - p[2] : 0], l = qrot(qi, d).map((v, i) => v / s[i]);
      const E = { smp: (u, w) => sample(F.map, u, w, t), path: () => F.path && pose1(F.path, t), level: tm => { if (!F.level) return 0; const k = (tm - F.t0) * fps + F.pre - g('Offset', 0), i = Math.floor(k), n = F.level.length; if (i < 0 || i >= n - 1) return 0; return lerp(F.level[i], F.level[i + 1], k - i) / 100; }, move: () => { const P = pose(F.track, Math.max(0, t - 1)), S1 = pose1(F.scale, Math.max(0, t - 1)), r = qrot(P.slice(3, 7), l.map((v, i) => v * S1[i])); return [x - P[0] - r[0], y - P[1] - r[1], D ? z - P[2] - r[2] : 0].map(v => v * fps); } };
      const w = FW(g, l[0], l[1], l[2], D, id, t / fps + F.t0, E); if (F.mask) { mask *= w.v; continue; } const wd = v => qrot(q, v.map((c, i) => c * s[i])); w.dir = w.W ? unit(w.W) : unit(wd(w.d)); if (!D) w.dir[2] = 0; w.to = w.near ? wd([...w.near, 0]) : null; list.push([Z, w, d]); }
    for (const [{ F, g, amt, q }, w, d] of list) { const v = w.v * mask * w.mu, k = F.force, auto = g('Direction', 1) === 1; if (!v) continue;
      if (k === 1 || k === 3) { let n; const c = w.to && auto ? w.to : w.center && auto ? d.map(v => -v) : null; if (c) { const L = Math.hypot(...c); n = unit(c).map(v => v * Math.min(1, L / 40)); } else n = auto ? w.dir.map(v => -v) : w.dir; if (k === 3) { const ax = qrot(q, [0, 0, 1]); n = [ax[1] * -n[2] + ax[2] * n[1], ax[2] * -n[0] + ax[0] * n[2], ax[0] * -n[1] + ax[1] * n[0]]; } n.forEach((c, i) => { o.a[i] += c * amt * v; }); }
      else if (k === 2) { const n = auto && w.center && w.ty !== 11 ? qrot(q, [1, 0, 0]) : w.dir, m = w.ty === 5 && auto ? mask * w.mu * 1.4 : v; n.forEach((c, i) => { o.a[i] += c * amt * m; }); }
      else if (k === 4) o.drag += amt * v; else if (k === 5) o.speed *= Math.max(0.01, lerp(1, amt / 100, v)); else if (k === 6) o.grav *= lerp(1, amt / 100, v); else if (k === 7) o.release = Math.max(o.release, v);
      else if (k === 8) { const r = Math.max(0, Math.min(1, v)); o.flow = o.flow ? [o.flow[0].map((c, i) => c + w.dir[i] * amt * r), Math.max(o.flow[1], r)] : [w.dir.map(c => c * amt), r]; }
      else if (k === DRIFT) { w.dir.forEach((c, i) => { o.a[i] += c * g('Drift Speed', 0) * (w.ty === 5 && auto ? mask * w.mu * 1.4 * g('Strength %', 100) / 100 : v); }); o.back = Math.max(o.back || 0, g('Drift Return %', 0)); } else if (k === 9) o.gdir = [auto && w.center ? unit(d.map(v => -v)) : w.dir, Math.min(1, v * amt / 100)]; else if (k === 10) o.spin += amt * v; else if (k === 11) o.align = [Math.atan2(w.dir[1], w.dir[0]) + (auto && w.center ? Math.PI : 0), Math.max(0, v * amt / 100)]; }
    return o;
  };
}
const pose1 = (T, t) => T[Math.max(0, Math.min(T.length - 1, Math.floor(t)))];
const sample = (m, u, v, t) => { if (!m) return [0, 0, 0, 0]; const x = Math.max(0, Math.min(m.w - 1.001, (u + .5) * m.w - .5)), y = Math.max(0, Math.min(m.h - 1.001, (v + .5) * m.h - .5)), X = x | 0, Y = y | 0, a = x - X, b = y - Y, d = m.frames[Math.max(0, Math.min(m.frames.length - 1, Math.round(t / (m.step || 1))))], i = (Y * m.w + X) * 3, r = 3, w = m.w * 3; return [0, 1, 2].map(k => ((d[i + k] * (1 - a) + d[i + r + k] * a) * (1 - b) + (d[i + w + k] * (1 - a) + d[i + w + r + k] * a) * b) / 255).concat(1); };

function planar(sc) {
  const W = sc.world, w = new World({ gravity: new Vec2(0, 0), allowSleep: false }), all = new Map();
  const wall = (x, y, a, b) => { const f = w.createBody(); f.createFixture({ shape: new Box(a, b, new Vec2(x, y), 0), friction: .5, restitution: 0 }); }, X = sc.w / S, Y = sc.h / S, T = 4;
  if (W.floor) wall(X / 2, Y + T, X * 3, T); if (W.ceiling) wall(X / 2, -T, X * 3, T); if (W.walls) { wall(-T, Y / 2, T, Y * 6); wall(X + T, Y / 2, T, Y * 6); }
  const soft = [], room = [W.walls ? 0 : -1e9, W.ceiling ? 0 : -1e9, W.walls ? sc.w : 1e9, W.floor ? sc.h : 1e9];
  const E = { soft,
    add(b, p, type) { const m = b.m, B = w.createBody({ type, position: new Vec2(p[0] / S, p[1] / S), angle: p[7] * D2R, userData: b, bullet: b.small }), mat = { density: Math.max(.001, m.density), friction: m.friction, restitution: m.bounce }; b.B = B; const s = b.shape;
      if (b.hollow) for (const r of s.rings) B.createFixture({ shape: new Chain(r.map(q => new Vec2(q[0] / S, q[1] / S)), true), ...mat }); else { if (s.circle) B.createFixture({ shape: new Circle(s.circle / S), ...mat }); for (const q of s.pieces) B.createFixture({ shape: new Polygon(q.map(v => new Vec2(v[0] / S, v[1] / S))), ...mat }); } },
    get(b) { if (b.Q) { const q = b.Q.get(), a = q[2]; return [q[0], q[1], 0, 0, 0, Math.sin(a / 2), Math.cos(a / 2), a / D2R]; } const p = b.B.getPosition(), a = b.B.getAngle(); return [p.x * S, p.y * S, 0, 0, 0, Math.sin(a / 2), Math.cos(a / 2), a / D2R]; },
    vel: b => { if (b.Q) { const s = b.Q.speed(); return [s[0], s[1], 0]; } const v = b.B.getLinearVelocity(); return [v.x * S, v.y * S, 0]; }, ang: b => [0, 0, b.Q ? b.Q.speed()[2] : b.B.getAngularVelocity()], setVel(b, v, a) { if (b.Q) return b.Q.setSpeed(v, a[2]); b.B.setLinearVelocity(new Vec2(v[0] / S, v[1] / S)); b.B.setAngularVelocity(a[2]); }, mass: b => b.Q ? b.Q.M : b.B.getMass(),
    // A soft body is hard until it starts. Then its lattice takes over.
    free(b) { if (b.soft) { const p = E.get(b), v = E.vel(b), a = E.ang(b); b.L = b.L || lattice(b.shape.rings); b.Q = new SoftBody(b, b.L, b.m, [p[0], p[1], p[7]], v, a[2]); b.B.setActive(false); soft.push(b.Q); return; } b.B.setDynamic(); }, drive(b, p, dt) { const q = b.B.getPosition(); b.B.setLinearVelocity(new Vec2((p[0] / S - q.x) / dt, (p[1] / S - q.y) / dt)); b.B.setAngularVelocity((p[7] * D2R - b.B.getAngle()) / dt); },
    touching(a, b) { if (a.Q || b.Q) return softTouch(a, b); for (let f = a.B.getFixtureList(); f; f = f.getNext()) for (let g = b.B.getFixtureList(); g; g = g.getNext()) for (let i = 0; i < f.getShape().getChildCount(); i++) for (let j = 0; j < g.getShape().getChildCount(); j++) if (overlap(f.getShape(), i, g.getShape(), j, a.B.getTransform(), b.B.getTransform())) return true; return false; },
    link(a, b, pa, pb, len, weld) { const v = p => new Vec2(p[0] / S, p[1] / S), d = { collideConnected: false, localAnchorA: v(pa), localAnchorB: v(pb), referenceAngle: b.B.getAngle() - a.B.getAngle() }; return w.createJoint(weld ? new WeldJoint(d, a.B, b.B) : len > 0 ? new RopeJoint({ ...d, maxLength: len / S }, a.B, b.B) : new RevoluteJoint(d, a.B, b.B)); },
    pull: (j, dt) => j.getReactionForce(1 / dt).length(), cut: j => w.destroyJoint(j),
    step(dt, skip, hit) { E.skip = skip; E.hit = hit; w.setContinuousPhysics?.(true); w.step(dt, sc.links?.length || sc.ropes?.length ? 30 : 8, sc.links?.length || sc.ropes?.length ? 12 : 4); if (soft.length) { const hard = []; for (let B = w.getBodyList(); B; B = B.getNext()) { const b = B.getUserData(); if (!b || !b.shape || b.pin || !B.isActive()) continue; const p = B.getPosition(), v = B.getLinearVelocity(), c = B.getWorldCenter(), d = B.isDynamic() && b.live; b.H = b.H || hardShape(b.shape, b.hollow); hard.push({ b, B, H: b.H, x: p.x * S, y: p.y * S, a: B.getAngle(), vx: v.x * S, vy: v.y * S, w: B.getAngularVelocity(), cx: c.x * S, cy: c.y * S, im: d ? 1 / B.getMass() : 0, ii: d ? 1 / ((B.getInertia() - B.getMass() * Vec2.lengthSquared(B.getLocalCenter())) * S * S) : 0 }); }
      softStep(soft, hard, room, dt, skip, hit); for (const q of hard) if (q.kick) { q.B.setLinearVelocity(new Vec2(q.vx / S, q.vy / S)); q.B.setAngularVelocity(q.w); } } }, end() { } };
  // Do two outlines cross? Points of each one inside the other.
  const softTouch = (a, b) => { const pts = o => { if (o.Q) return o.Q.S.map(s => [s.x, s.y]); const p = E.get(o), c = Math.cos(p[7] * D2R), s = Math.sin(p[7] * D2R); o.H = o.H || hardShape(o.shape, o.hollow); return o.H.pts.map(q => [p[0] + q[0] * c - q[1] * s, p[1] + q[0] * s + q[1] * c]); }, has = (o, P) => { if (o.Q) return P.some(q => o.Q.inside(q[0], q[1])); const p = E.get(o), c = Math.cos(p[7] * D2R), s = Math.sin(p[7] * D2R); return P.some(q => { const x = q[0] - p[0], y = q[1] - p[1]; return hardInside(o.H, x * c + y * s, -x * s + y * c); }); }; const A = pts(a), B = pts(b); return has(a, B) || has(b, A); };
  w.on('pre-solve', c => { const a = c.getFixtureA().getBody().getUserData(), b = c.getFixtureB().getBody().getUserData(); if (a && b && E.skip(a, b)) c.setEnabled(false); });
  w.on('post-solve', (c, j) => { const n = Math.max(...j.normalImpulses.slice(0, 2)); if (n > 0) E.hit(c.getFixtureA().getBody().getUserData(), c.getFixtureB().getBody().getUserData(), n * S); });
  return E;
}
function spatial(sc) {
  const W = sc.world, w = new RAPIER.World({ x: 0, y: 0, z: 0 }), Q = new RAPIER.EventQueue(true), own = new Map(), H = Math.max(2, W.thickness) / 2 / S, V = a => ({ x: a[0], y: a[1], z: a[2] }), R = q => ({ x: q[0], y: q[1], z: q[2], w: q[3] });
  const slab = (x, y, z, a, b, c) => w.createCollider(RAPIER.ColliderDesc.cuboid(a, b, c).setTranslation(x, y, z).setFriction(.5).setRestitution(0)), X = sc.w / S, Y = sc.h / S, T = 4;
  if (W.floor) slab(X / 2, Y + T, 0, X * 4, T, 60); if (W.ceiling) slab(X / 2, -T, 0, X * 4, T, 60); if (W.walls) { slab(-T, Y / 2, 0, T, Y * 6, 60); slab(X + T, Y / 2, 0, T, Y * 6, 60); } if (W.room > 0) { const z = W.room / 2 / S; slab(X / 2, Y / 2, z + T, X * 4, Y * 6, T); slab(X / 2, Y / 2, -z - T, X * 4, Y * 6, T); }
  const E = {
    add(b, p, type) { const D = type === 'dynamic' ? RAPIER.RigidBodyDesc.dynamic() : type === 'static' ? RAPIER.RigidBodyDesc.fixed() : RAPIER.RigidBodyDesc.kinematicPositionBased(), B = w.createRigidBody(D.setTranslation(p[0] / S, p[1] / S, p[2] / S).setRotation(R(p.slice(3, 7))).setCanSleep(false).setCcdEnabled(type !== 'static')); b.B = B; b.cols = []; b.e = toEuler(p.slice(3, 7)); b.lv = [0, 0, 0]; b.av = [0, 0, 0];
      const add = c => { if (!c) return; const k = w.createCollider(c.setDensity(Math.max(.001, b.m.density)).setFriction(b.m.friction).setRestitution(b.m.bounce).setActiveHooks(RAPIER.ActiveHooks.FILTER_CONTACT_PAIRS).setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(0), B); b.cols.push(k); own.set(k.handle, b); }, s = b.shape;
      if (b.hollow) for (const r of s.rings) r.forEach((q, i) => { const n = r[(i + 1) % r.length], L = Math.hypot(n[0] - q[0], n[1] - q[1]); if (L > .5) add(RAPIER.ColliderDesc.cuboid(L / 2 / S, .04, Math.max(H, W.room / 2 / S || 3)).setTranslation((q[0] + n[0]) / 2 / S, (q[1] + n[1]) / 2 / S, 0).setRotation(R(qaxis([0, 0, 1], Math.atan2(n[1] - q[1], n[0] - q[0]) / D2R)))); });
      else { if (s.circle) add(RAPIER.ColliderDesc.cylinder(H, s.circle / S).setRotation(R(qaxis([1, 0, 0], 90)))); for (const q of s.pieces) add(RAPIER.ColliderDesc.convexHull(new Float32Array(q.flatMap(v => [v[0] / S, v[1] / S, -H, v[0] / S, v[1] / S, H])))); } },
    get(b) { const p = b.B.translation(), r = b.B.rotation(), q = [r.x, r.y, r.z, r.w]; return [p.x * S, p.y * S, p.z * S, ...q, 0]; },
    vel: b => { const v = b.B.linvel(); return [v.x * S, v.y * S, v.z * S]; }, ang: b => { const v = b.B.angvel(); return [v.x, v.y, v.z]; }, setVel(b, v, a) { b.B.setLinvel(V(v.map(x => x / S)), true); b.B.setAngvel(V(a), true); }, mass: b => b.B.mass(),
    free(b) { b.B.setBodyType(RAPIER.RigidBodyType.Dynamic, true); b.B.setLinvel(V(b.lv.map(x => x / S)), true); b.B.setAngvel(V(b.av), true); },
    drive(b, p, dt) { const c = E.get(b); let e = qmul(p.slice(3, 7), qinv(c.slice(3, 7))); if (e[3] < 0) e = e.map(v => -v); const n = Math.hypot(e[0], e[1], e[2]), g = 2 * Math.atan2(n, e[3]); b.lv = [0, 1, 2].map(i => (p[i] - c[i]) / dt); b.av = n > 1e-9 ? [0, 1, 2].map(i => e[i] / n * g / dt) : [0, 0, 0]; b.B.setNextKinematicTranslation(V([p[0] / S, p[1] / S, p[2] / S])); b.B.setNextKinematicRotation(R(p.slice(3, 7))); },
    touching: (a, b) => a.cols.some(c => b.cols.some(d => { const k = c.contactCollider(d, 0); return !!k && k.distance <= 0; })),
    link(a, b, pa, pb, len, weld) { const v = p => V([p[0] / S, p[1] / S, 0]), id = { x: 0, y: 0, z: 0, w: 1 }, J = RAPIER.JointData, rel = r => { const q = qmul(qinv(E.get(a).slice(3, 7)), E.get(b).slice(3, 7)); return R(q); }, j = w.createImpulseJoint(weld ? J.fixed(v(pa), rel(), v(pb), id) : len > 0 ? J.rope(len / S, v(pa), v(pb)) : J.spherical(v(pa), v(pb)), a.B, b.B, true); j.setContactsEnabled(false); return j; },
    pull: () => 0, cut: j => w.removeImpulseJoint(j, true),
    step(dt, skip, hit) { w.timestep = dt; w.step(Q, { filterContactPair: (c, d) => { const a = own.get(c), b = own.get(d); return a && b && skip(a, b) ? null : RAPIER.SolverFlags.COMPUTE_IMPULSE; }, filterIntersectionPair: () => true }); const m = new Map(); Q.drainContactForceEvents(e => { const a = own.get(e.collider1()), b = own.get(e.collider2()), k = (a ? a.i : -1) + ':' + (b ? b.i : -1), h = m.get(k) || { a, b, n: 0 }; h.n += e.totalForceMagnitude() * dt; m.set(k, h); }); for (const h of m.values()) hit(h.a, h.b, h.n * S); }, end() { Q.free(); w.free(); } };
  w.propagateModifiedBodyPositionsToColliders?.(); return E;
}

// sc: { w, h, fps, frames, three, world, bodies: [{ id, type, shape, track, mat }], fields }
// type: dynamic | dormant | kinematic | static | container | off
export function simulate(sc) {
  const W = { ...WORLD, ...sc.world }; sc = { ...sc, world: W }; const D = sc.three, E = D ? spatial(sc) : planar(sc), sub = W.steps, dt = 1 / sc.fps / sub, frames = [], hits = [];
  const cp = D ? Math.cos(W.pitch * D2R) : 1, G = [Math.cos(W.dir * D2R) * cp, Math.sin(W.dir * D2R) * cp, D ? Math.sin(W.pitch * D2R) : 0].map(v => v * W.gravity);
  const bs = sc.bodies.map((q, i) => ({ i, id: q.id, q, m: { ...BODY, ...q.mat }, shape: q.shape, hollow: q.type === 'container', type: q.type, live: false, soft: !D && !!(q.mat?.soft || (q.mat?.grow ?? 100) !== 100) && !q.tie && (q.type === 'dynamic' || q.type === 'dormant'), small: Math.min(q.shape.w, q.shape.h) < 60, from: null, t0: W.start + (q.type === 'dynamic' || q.type === 'dormant' ? i * W.stagger : 0) }));
  const on = bs.filter(b => b.type !== 'off'); for (const b of on) { b.still = b.type === 'dormant' && b.q.track.length === 1; E.add(b, pose(b.q.track, 0), b.type === 'static' ? 'static' : b.still ? 'dynamic' : 'kinematic'); }
  D && on.length && E.step(1e-6, () => true, () => { });
  const tied2 = (a, b) => a.seg && b.seg ? a.seg === b.seg : a.seg || b.seg ? (a.seg ? b : a).rope === (a.seg || b.seg) && !(a.seg ? b : a).live : !!(a.q && b.q && a.q.tie && b.q.tie && a.q.tie.key === b.q.tie.key && !a.q.tie.collide && !(a.rope && a.live && b.rope && b.live && a.q.tie.loose));
  const key = (a, b) => a.i < b.i ? a.i * 4096 + b.i : b.i * 4096 + a.i, skip = new Map(), last = new Map(), rad = b => Math.hypot(b.shape.w, b.shape.h) / 2 + W.thickness, near = (a, b) => { const p = E.get(a), q = E.get(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < rad(a) + rad(b); };
  const check = b => { for (const c of on) if (c !== b && !b.hollow && !c.hollow && near(b, c) && E.touching(b, c)) skip.set(key(b, c), [b, c]); };
  for (const b of on) if (b.still) check(b);
  const start = (b, t) => { if (b.live) return; if (b.from === null && !b.still) check(b); b.live = true; if (!b.ride) b.from = t; else if (!D) check(b); const p = E.get(b); if (!b.still || b.soft) E.free(b); const v = E.vel(b), a = E.ang(b), s = b.m.spin * D2R; E.setVel(b, [v[0] + b.m.vx, v[1] + b.m.vy, v[2] + b.m.vz], [a[0] + (D ? rnd(b.i, 1) * s : 0), a[1] + (D ? rnd(b.i, 2) * s : 0), a[2] + rnd(b.i, 3) * s]); return p; };
  // Threads. Points are given in world space at the frame physics starts, and turned into local points here.
  const none = { w: 1, h: 1, circle: 0, pieces: [], rings: [] }, pins = [], f0 = Math.min(W.start, 1e9), loc = (P, q) => qrot(qinv(P.slice(3, 7)), [q[0] - P[0], q[1] - P[1], (q[2] || 0) - (D ? P[2] : 0)]), joints = [];
  for (const l of sc.links || []) {
    const side = (i, q) => { if (i >= 0) return [bs[i], loc(pose(bs[i].q.track, f0), q)]; const T = l.pin && l.pin.length ? l.pin : [[q[0], q[1], q[2] || 0, 0, 0, 0, 1, 0]], z = { i: 5000 + pins.length, m: BODY, shape: none, type: 'kinematic', pin: T, live: false }; E.add(z, pose(T, 0), 'kinematic'); pins.push(z); return [z, l.pin && l.pin.length ? loc(pose(T, f0), q) : [0, 0, 0]]; };
    const [A, pa] = side(l.a, l.pa), [B, pb] = side(l.b, l.pb); if (!A.B || !B.B) continue; joints.push({ l, A, B, pa, pb, j: null, rest: pose(B.pin || B.q.track, f0)[7] - pose(A.pin || A.q.track, f0)[7], cut: null });
  }
  // Independent ropes: a chain of thin links, or a fixed rail. Letters ride on it and are placed by distance along it.
  const ropes = (sc.ropes || []).map(r => { const pts = r.pts, n = pts.length - 1, len = []; let L = 0; for (let k = 0; k < n; k++) { const l = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]); len.push(l); L += l; } const Z = { r, pts, n, len, L, segs: [], P0: r.pin ? pose(r.pin, f0) : null, now: pts, turn: 40, T: 0 }; Z.T = 2 * L + 2 * Z.turn; return Z; });
  const carried = (Z, t) => { if (!Z.P0) return Z.pts; const P = pose(Z.r.pin, t), qi = qinv(Z.P0.slice(3, 7)); return Z.pts.map(p => { const v = qrot(P.slice(3, 7), qrot(qi, [p[0] - Z.P0[0], p[1] - Z.P0[1], (p[2] || 0) - Z.P0[2]])); return [v[0] + P[0], v[1] + P[1], v[2] + P[2]]; }); };
  const shape = Z => { if (Z.r.rail || !Z.segs.length) return Z.now; const o = []; Z.segs.forEach((s, k) => { const p = E.get(s), h = qrot(p.slice(3, 7), [Z.len[k] / 2, 0, 0]); if (!k) o.push([p[0] - h[0], p[1] - h[1], p[2] - h[2]]); else { const a = o[o.length - 1]; a[0] = (a[0] + p[0] - h[0]) / 2; a[1] = (a[1] + p[1] - h[1]) / 2; } o.push([p[0] + h[0], p[1] + h[1], p[2] + h[2]]); }); return o; };
  const tang = (Z, k) => Math.atan2(Z.now[k + 1][1] - Z.now[k][1], Z.now[k + 1][0] - Z.now[k][0]), near0 = (a, r) => a + Math.round((r - a) / (2 * Math.PI)) * 2 * Math.PI;
  const spot = (Z, u) => { u = Math.max(0, Math.min(Z.L, u)); let k = 0, s = 0; while (k < Z.n - 1 && s + Z.len[k] < u) s += Z.len[k++]; const f = (u - s) / Z.len[k], a = Z.now[k], b = Z.now[k + 1], j = f < .5 ? k - 1 : k + 1, A = tang(Z, k); let g = A; if (j >= 0 && j < Z.n) g = lerp(A, near0(tang(Z, j), A), Math.abs(f - .5)); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2] || 0, b[2] || 0, f), g]; };
  // Going past the end turns the letter around it and continues along the underside.
  const ride = (Z, z, u) => { let turn = 0, s = u; if (Z.r.ends === 'Wrap under' && Z.r.mode === 'Slide') { const w = Math.floor(u / Z.T); s = u - w * Z.T; turn = w * 2 * Math.PI; if (s > Z.L) { if (s < Z.L + Z.turn) { turn += (s - Z.L) / Z.turn * Math.PI; s = Z.L; } else if (s < 2 * Z.L + Z.turn) { turn += Math.PI; s = 2 * Z.L + Z.turn - s; } else { turn += Math.PI + (s - 2 * Z.L - Z.turn) / Z.turn * Math.PI; s = 0; } } } const p = spot(Z, s), g = p[3] + turn, c = Math.cos(g), i = Math.sin(g), a = g + z.off; return [p[0] + z.dx * c - z.dy * i, p[1] + z.dx * i + z.dy * c, p[2], 0, 0, Math.sin(a / 2), Math.cos(a / 2), a / D2R]; };
  const loops = Z => Z.r.ends === 'Wrap under' && Z.r.mode === 'Slide';
  const launch = Z => { Z.now = carried(Z, f0); Z.riders = Z.r.riders.map((i, k) => { const b = bs[i], P = E.get(b); let u = 0, bd = 1e9, s = 0; for (let q = 0; q < Z.n; q++) { const A = Z.now[q], B = Z.now[q + 1], dx = B[0] - A[0], dy = B[1] - A[1], ax = Z.r.at[k], f = Math.max(0, Math.min(1, ((ax[0] - A[0]) * dx + (ax[1] - A[1]) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(ax[0] - A[0] - dx * f, ax[1] - A[1] - dy * f); if (d < bd) { bd = d; u = s + f * Z.len[q]; } s += Z.len[q]; } const p = spot(Z, u), X = P[0] - p[0], Y = P[1] - p[1], c = Math.cos(p[3]), n = Math.sin(p[3]), off = P[7] * D2R - p[3]; b.rope = Z.r.key; b.Z = Z; b.from = Math.floor(f0); return b.ride = { b, u, v: 0, dx: X * c + Y * n, dy: -X * n + Y * c, off: D ? 0 : off - Math.round(off / (2 * Math.PI)) * 0, hw: Z.r.hw[k], k }; }).sort((a, b) => a.u - b.u);
    if (Z.r.rail) return; for (let k = 0; k < Z.n; k++) { const A = Z.now[k], B = Z.now[k + 1], l = Z.len[k], a = tang(Z, k), s = { i: 6000 + k + Z.r.key * 100, id: 0, seg: Z.r.key, type: 'dynamic', live: true, m: { ...BODY, density: Math.max(.01, Z.r.mass / Z.n / (l * 4 / 1e4)), friction: .4, bounce: 0, drag: Z.r.drag, spinDrag: .6 }, shape: { w: l, h: 4, circle: 0, rings: [], pieces: [[[-l / 2, -2], [l / 2, -2], [l / 2, 2], [-l / 2, 2]]] }, t0: 0, q: { track: [[0, 0, 0, 0, 0, 0, 1, 0]] } }; E.add(s, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, A[2] || 0, 0, 0, Math.sin(a / 2), Math.cos(a / 2), a / D2R], 'dynamic'); Z.segs.push(s); on.push(s); if (k) joints.push({ l: { stiff: Z.r.stiff, breakAt: 0 }, A: Z.segs[k - 1], B: s, j: E.link(Z.segs[k - 1], s, [Z.len[k - 1] / 2, 0, 0], [-l / 2, 0, 0], 0), rest: (a - tang(Z, k - 1)) / D2R, cut: null }); }
    const hold = (s, x, w) => { const T = Z.r.pin && Z.r.pin.length ? Z.r.pin : [[w[0], w[1], w[2] || 0, 0, 0, 0, 1, 0]], z = { i: 5000 + pins.length, m: BODY, shape: none, type: 'kinematic', pin: T, live: false }; E.add(z, pose(T, f0), 'kinematic'); pins.push(z); E.link(z, s, Z.r.pin && Z.r.pin.length ? loc(pose(T, f0), w) : [0, 0, 0], [x, 0, 0], 0); };
    if (Z.r.pinA) hold(Z.segs[0], -Z.len[0] / 2, Z.now[0]); if (Z.r.pinB) hold(Z.segs[Z.n - 1], Z.len[Z.n - 1] / 2, Z.now[Z.n]); };
  const slide = (Z, FF, t1) => { const R = Z.riders.filter(z => !z.b.live); if (Z.r.mode !== 'Slide') return; for (const z of R) { const a = ride(Z, z, z.u - 1), b = ride(Z, z, z.u + 1), gx = (b[0] - a[0]) / 2, gy = (b[1] - a[1]) / 2, p = FF && FF(z.b.id, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]), g = z.b.m.gravity * (p ? p.grav : 1); z.v = (z.v + ((G[0] * g + (p ? p.a[0] : 0)) * gx + (G[1] * g + (p ? p.a[1] : 0)) * gy) / Math.max(.05, gx * gx + gy * gy) * dt) / (1 + (Z.r.friction + (p ? p.drag : 0)) * dt); z.u += z.v * dt; }
    R.sort((a, b) => a.u - b.u); for (let it = 0; it < 8; it++) { for (let k = 0; k < R.length - (loops(Z) && R.length > 2 ? 0 : 1); k++) { const a = R[k], b = R[(k + 1) % R.length], w = k + 1 >= R.length ? Z.T : 0, o = a.hw + b.hw - (b.u + w - a.u); if (o > 0) { a.u -= o / 2; b.u += o / 2; if (a.v > b.v) a.v = b.v = (a.v + b.v) / 2; } } if (Z.r.ends === 'Stop') { for (const z of R) { if (z.u < 0) { z.u = 0; z.v = Math.max(0, z.v); } if (z.u > Z.L) { z.u = Z.L; z.v = Math.min(0, z.v); } } } }
    if (Z.r.ends === 'Fall off') for (const z of R) if (z.u < 0 || z.u > Z.L) z.drop = true; };
  const letGo = (Z, z, F, t) => z.drop || Z.r.release === 'At frame' && t >= Z.r.frame + z.k * Z.r.stagger || Z.r.release === 'Release Field' && F && F.release > .5;
  let tied = false; const tie = () => { tied = true; ropes.forEach(launch); for (const J of joints) if (!J.j) J.j = E.link(J.A, J.B, J.pa, J.pb, J.l.len, J.l.weld); }, G0 = Math.hypot(...G) / S || 15;
  const angle = new Map(), rec = f => (frames.push(bs.map(b => { if (b.type === 'off' || !b.live && !b.ride) return pose(b.q.track, f); const p = E.get(b); if (D) { const e = toEuler(p.slice(3, 7), angle.get(b)); angle.set(b, e); p.e = e; } return p; })), ropes.forEach(Z => { Z.rec = Z.rec || []; Z.rec.push(tied && f > f0 ? Z.now.map(p => [...p]) : carried(Z, f)); }));
  const wake = new Set(), bend = bs.map(b => b.soft ? { L: b.L || (b.L = lattice(b.shape.rings)), from: null, frames: [], grow: [], rigid: !b.m.soft } : null); rec(0); if (f0 <= 0) tie();
  for (let f = 1; f < sc.frames; f++) {
    for (let s = 0; s < sub; s++) {
      if (!tied && f - 1 >= f0 && !s) tie(); const t = f - 1 + s / sub, t1 = f - 1 + (s + 1) / sub, FF = fieldForces(sc.fields || [], t1, sc.fps, D);
      if (tied) for (const Z of ropes) { Z.now = Z.r.rail ? carried(Z, t1) : shape(Z); slide(Z, FF, t1); }
      for (const z of pins) E.drive(z, pose(z.pin, t1), dt);
      for (const b of on) {
        if (b.type === 'static') continue; const p = E.get(b), can = b.type === 'dynamic' || b.type === 'dormant';
        const F = can && FF ? FF(b.id, p[0], p[1], p[2]) : null;
        if (can && !b.live && (b.ride ? letGo(b.Z, b.ride, F, t) : b.q.rides ? false : t >= b.t0 && (b.type === 'dynamic' && W.release === 'time' || b.type === 'dynamic' && W.release === 'field' && F && F.release > .5 || wake.has(b) || b.type === 'dormant' && F && F.release > .5))) start(b, f - 1);
        if (!b.live) { if (b.still) E.setVel(b, [0, 0, 0], [0, 0, 0]); else E.drive(b, b.ride ? ride(b.Z, b.ride, b.ride.u) : pose(b.q.track, t1), dt); continue; }
        const ts = F ? F.speed : 1, r = ts / (b.ts || 1), dr = 1 / (1 + (b.m.drag + (F ? F.drag : 0)) * dt * ts), g = b.m.gravity * (F ? F.grav : 1); b.ts = ts;
        const Gm = F && F.gdir ? G.map((v, i) => lerp(v, F.gdir[0][i] * W.gravity, F.gdir[1])) : G; let v = E.vel(b).map((v, i) => (v * r + (Gm[i] * g + (F ? F.a[i] : 0)) * dt * ts * ts) * dr), a = E.ang(b).map(v => v * r / (1 + (b.m.spinDrag + (F ? F.drag : 0)) * dt * ts));
        if (F && F.flow) { const c = 1 - Math.exp(-8 * F.flow[1] * dt); v = v.map((x, i) => x + (F.flow[0][i] - x) * c); } if (F && F.spin) a[2] += F.spin * D2R * dt; if (F && F.align && !D) { let e = F.align[0] - p[7] * D2R; e -= Math.round(e / (2 * Math.PI)) * 2 * Math.PI; a[2] += (e * 90 - a[2] * 14) * F.align[1] * dt; }
        E.setVel(b, v, a);
      }
      if (!D) for (const J of joints) if (J.j && J.l.stiff > 0 && !J.A.pin && !J.B.pin && !J.l.weld) { const e = (E.get(J.B)[7] - E.get(J.A)[7] - J.rest) * D2R, x = E.ang(J.A), y = E.ang(J.B), d = (e * J.l.stiff * 6 + (y[2] - x[2]) * J.l.stiff * .25) * dt; if (J.A.live) E.setVel(J.A, E.vel(J.A), [0, 0, x[2] + d]); if (J.B.live) E.setVel(J.B, E.vel(J.B), [0, 0, y[2] - d]); }
      wake.clear();
      E.step(dt, (a, b) => a.pin || b.pin || tied2(a, b) || skip.has(key(a, b)), (a, b, j) => { if (a && (a.pin || a.seg) || b && (b.pin || b.seg)) return;
        for (const [x, y] of [[a, b], [b, a]]) if (x && x.type === 'dormant' && !x.live && t1 >= x.t0 && y && y.live) wake.add(x);
        const m = Math.min(...[a, b].filter(z => z && z.live).map(E.mass), Infinity), v = j / m; if (!(v > 110)) return;
        for (const [x, y] of [[a, b], [b, a]]) { if (!x || !x.live && !x.m.flash) continue; const l = last.get(x) ?? -9; if (f - l < 2) { const h = hits.findLast?.(h => h.i === x.i) || hits.filter(h => h.i === x.i).pop(); if (h && v > h.v) h.v = v; continue; } last.set(x, f); hits.push({ f: t1, i: x.i, v, with: y ? y.id : 0 }); }
      });
      for (const J of joints) if (J.j && J.l.breakAt > 0 && !D && t1 > f0 + 2 && E.pull(J.j, dt) > J.l.breakAt * J.l.mass * G0) { E.cut(J.j); J.j = null; J.cut = t1; }
      for (const [k, [a, b]] of skip) if ((a.live || b.live) && !(near(a, b) && E.touching(a, b))) skip.delete(k);
    }
    rec(f); for (const b of bs) if (b.Q) { const z = bend[b.i]; if (z.from === null) z.from = f; z.frames.push(b.Q.local()); z.grow.push(b.Q.grow); }
  }
  bend.forEach((z, i) => { if (!z || z.from === null) return; const F = frames.slice(z.from).map(f => f[i]), big = Math.max(bs[i].shape.w, bs[i].shape.h), P = calm(F.map(p => [p[0], p[1], p[7]]), [1.5, 1.5, 1.5 / big * 2 / D2R]); P.forEach((q, k) => { const a = q[2] * D2R / 2; Object.assign(F[k], { 0: q[0], 1: q[1], 5: Math.sin(a), 6: Math.cos(a), 7: q[2] }); }); if (z.frames[0]) calm(z.frames, 2); });
  E.end(); return { bend, frames, hits, from: bs.map(b => b.from), cuts: joints.map(J => J.cut), ropes: ropes.map(Z => ({ key: Z.r.key, frames: Z.rec })) };
}

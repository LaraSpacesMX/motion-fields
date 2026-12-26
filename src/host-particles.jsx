  // ---------- Particles ----------
  // A Cloner in Emitter mode. "fill" in its data holds the settings of the simulation, and "solid" the layers in the way.
  function isEmitter(L) { return isCloner(L) && data(L).mode === "Emitter"; }
  function theEmitter(c, id) { var K = theCloner(c, id); if (data(K).mode !== "Emitter") fail("Select an emitter."); return K; }
  // The room each particle needs: its widest side, or its diagonal if it can turn.
  function emitSize(c, K, d) {
    var i, L, z, m = 1, t = val(K, "Angle From", 0) !== val(K, "Angle To", 0) || val(K, "Spin From", 0) !== 0 || val(K, "Spin To", 0) !== 0 || val(K, "Align", 1) === 2, k = Math.max(top(K, "Scale From %", 100), top(K, "Scale To %", 100)) * top(K, "Clone Scale %", 100) / 10000, o; for (i = 0; i < d.src.length; i++) { if (d.src[i].on === 0) continue; L = byId(c, d.src[i].id); if (!L) continue; z = sizeOf(c, L); o = { paths: [], ok: true, round: 0 }; if (L instanceof ShapeLayer && !isCloner(L)) walk(L.property("ADBE Root Vectors Group"), [1, 0, 0, 1, 0, 0], c.time, o); m = Math.max(m, t && !(o.round === 1 && o.paths.length === 1) ? Math.sqrt(z[0] * z[0] + z[1] * z[1]) : Math.max(z[0], z[1])); } return Math.round(m * k * 10) / 10;
  }
  function emitReady(c, K, d) { var P = curve(K), e; find(K, "Particle Size").property(1).setValue(emitSize(c, K, d)); e = find(K, "Path Length").property(1); if (P) expr(e, CL.length); else if (e.expression) e.expression = ""; expr(find(K, "Needed").property(1), CL.need); }
  function poseOf(K, x, y) { var p = tf(K, "Position"); p.setValue(K.threeDLayer ? [x, y, 0] : [x, y]); }
  // Four ways to begin. Every one of them is only a set of values.
  api.emitterStyle = function (d) {
    var c = comp(), K = theEmitter(c, d.id), W = c.width, H = c.height, s = val(K, "Particle Size", 50), S = { Fall: { "From": 1, "Width": W, "Direction": 180, "Speed": Math.round(H * 0.2), "Gravity": Math.round(H * 0.9), "Life": 2, "Rate": 20, "Spin From": -90, "Spin To": 90 }, Fountain: { "From": 5, "Direction": 0, "Spread": 34, "Speed": Math.round(H * 1.45), "Speed Random %": 18, "Gravity": Math.round(H * 1.4), "Life": 2.2, "Rate": 24, "Spin From": -180, "Spin To": 180 }, Outward: { "From": 3, "On": 2, "Aim": 2, "Width": Math.round(H * 0.32), "Height": Math.round(H * 0.32), "Speed": Math.round(H * 0.7), "Gravity": 0, "Life": 2.4, "Rate": 24, "Grow In": 0.3, "Spin From": -60, "Spin To": 60 }, Rise: { "From": 1, "Width": W, "Direction": 0, "Speed": Math.round(H * 0.24), "Speed Random %": 45, "Gravity": 0, "Sway": Math.round(W * 0.025), "Life": 6, "Rate": 10 } }[d.style], k;
    undo("emitter", function () { for (k in S) if (S.hasOwnProperty(k) && find(K, k)) find(K, k).property(1).setValue(S[k]); if (d.style === "Fall") poseOf(K, W / 2, -s); else if (d.style === "Fountain" || d.style === "Rise") poseOf(K, W / 2, H + s); else poseOf(K, W / 2, H / 2); }); return {};
  };
  api.emitterPath = function (d) { // the path of the selected layer
    var c = comp(), K = theEmitter(c, d.id), s = c.selectedLayers, i, L = null, R = K.property("ADBE Root Vectors Group"), x = ""; for (i = 0; i < s.length; i++) if (s[i].id !== K.id && !cloneOf(s[i]) && !isField(s[i])) L = s[i]; if (!L) fail("Select the layer that has the path."); return undo("emit from path", function () { for (i = 1; i <= R.numProperties; i++) if (R.property(i).name === "Points") x = R.property(i).property("ADBE Vectors Group").property(1).property("ADBE Vector Shape").expression; if (!curve(K)) drawing(K, "Path", x); find(K, "From").property(1).setValue(4); var r = pathInto(c, K, L); emitReady(c, K, data(K)); only(c, [K]); return r; });
  };
  function ranged(p, range) { if (!anim(p)) return p.value; var v = [], k; for (k = 0; k < range.frames; k++) v.push(p.valueAtTime(range.start + k / range.fps, false)); return v; }
  api.particleRead = function (d) {
    needJS(); var c = comp(), K = theEmitter(c, d.id), o = data(K), a = live(clonesOf(c, K)), range = { start: c.workAreaStart, fps: c.frameRate, frames: Math.max(2, Math.min(1800, Math.round(c.workAreaDuration * c.frameRate))) }, out = { comp: { id: c.id, w: c.width, h: c.height }, id: K.id, range: range, controls: {}, clones: [], shapes: {}, fields: [], curve: [], fill: o.fill || {} }, i, k, e, p, N = null, L, x, S = [], P;
    if (K.threeDLayer) fail("Fill works in 2D. Switch the emitter to 2D."); if (!a.length) fail("This emitter has no clones."); if (a.length > 400) fail("Fill works with up to 400 particles.");
    if (o.solid && o.solid.length) { for (i = 0; i < o.solid.length; i++) if (byId(c, o.solid[i])) S.push(o.solid[i]); if (S.length) { x = api.physRead({ ids: S }); out.phys = { bodies: x.bodies, fields: x.fields }; } }
    undo("read particles", function () { keepSelection(c, function () {
      try {
        N = probe(c); for (i = 1; i <= fxs(K).numProperties; i++) { e = fxs(K).property(i); p = e.property(1); if (e.matchName === "ADBE Layer Control" || !p) continue; try { if (typeof p.value !== "number") continue; } catch (q) { continue; } out.controls[e.name] = ranged(p, range); } out.track = track(c, N, K, [0, 0, 0], range);
        P = curve(K); if (P) { if (!anim(P)) out.curve.push(curveOf(P.value)); else for (k = 0; k < range.frames; k++) out.curve.push(curveOf(P.valueAtTime(range.start + k / range.fps, false))); }
        for (i = 0; i < a.length; i++) { L = a[i]; x = cloneOf(L); if (isCloner(L) || modelOf(L)) fail("Fill works with layers, not with Cloners or 3D models as sources."); if (!out.shapes[x.s]) out.shapes[x.s] = outline(c, L); e = tf(L, "Scale").valueAtTime(range.start, true); p = tf(L, "Anchor Point").valueAtTime(range.start, false); out.clones.push({ id: L.id, i: x.i, src: x.s, name: L.name, scale: [e[0], e[1]], anchor: vec3(p) }); }
        if (!out.phys) for (i = 1; i <= c.numLayers; i++) if (isField(c.layer(i))) out.fields.push(readField(c, N, c.layer(i), range, false));
      } finally { if (N) { x = N.source; N.remove(); try { if (x && !x.usedIn.length) x.remove(); } catch (z) { } } }
    }); }); return out;
  };
  function curveOf(s) { return { v: s.vertices, i: s.inTangents, o: s.outTangents, c: s.closed }; }
  // Takes away the keys of the simulation.
  function unfill(c, K) { var a = live(clonesOf(c, K)), i, n = 0; for (i = 0; i < a.length; i++) { if (find(a[i], "Physics Start")) { clear(a[i], c.frameRate); n++; } drop(a[i], "Birth"); } return n; }
  api.particleClear = function (d) { var c = comp(), K = theEmitter(c, d.id); return undo("clear fill", function () { return quiet(c, function () { var n = unfill(c, K); only(c, [K]); return { layers: n }; }); }); };
  // d: {id, layers, born: [[layer, seconds]]}
  api.particleWrite = function (d) {
    var c = comp(), K = theEmitter(c, d.id), i, L, r; return undo("fill", function () { return quiet(c, function () { r = api.physWrite({ comp: c.id, fps: c.frameRate, layers: d.layers, impact: false }); for (i = 0; i < d.born.length; i++) { L = byId(c, d.born[i][0]); if (L) slider(L, "Birth", d.born[i][1]); } only(c, [K]); return r; }); });
  };
  api.emitterSet = function (d) { var c = comp(), K = theEmitter(c, d.id), o = data(K), s = c.selectedLayers, i; return undo("emitter", function () { if (d.fill) o.fill = d.fill; if (d.solid) { o.solid = []; for (i = 0; i < s.length; i++) if (s[i].id !== K.id && !cloneOf(s[i]) && !isField(s[i]) && usable(s[i])) o.solid.push(s[i].id); if (!o.solid.length) fail("Select the layers that are in the way."); } if (d.free) delete o.solid; data(K, o); return { solid: (o.solid || []).length }; }); };
  api.emitterInfo = function () {
    var c = app.project ? app.project.activeItem : null, out = { comp: null, list: [], sel: [], three: false }, i, k, L, o, a, S, q, x, e; if (!(c instanceof CompItem)) return out; out.comp = c.name; S = c.selectedLayers;
    for (i = 1; i <= c.numLayers; i++) { L = c.layer(i); if (!isEmitter(L)) continue; o = data(L); a = live(clonesOf(c, L)); q = { id: L.id, name: L.name, three: L.threeDLayer, picked: L.selected, count: a.length, want: Math.min(MOST, Math.max(1, Math.round(val(L, "Needed", 1)))), src: [], still: 0, set: {}, keyed: [], fill: o.fill || {}, solid: [], path: !!curve(L) }; for (k = 0; k < a.length; k++) { if (a[k].selected) q.picked = true; if (mark(a[k])) q.still++; } for (k = 0; k < o.src.length; k++) { x = byId(c, o.src[k].id); if (x && o.src[k].on !== 0) q.src.push(x.name); } for (k = 0; k < (o.solid || []).length; k++) { x = byId(c, o.solid[k]); if (x) q.solid.push(x.name); }
      for (k = 1; k <= fxs(L).numProperties; k++) { e = fxs(L).property(k); if (e.matchName === "ADBE Layer Control") continue; try { x = e.property(1); if (typeof x.value === "number") { q.set[e.name] = x.value; if (x.numKeys) q.keyed.push(e.name); } } catch (z) { } } out.list.push(q); }
    for (i = 0; i < S.length; i++) if (!cloneOf(S[i]) && !isEmitter(S[i]) && (plain(S[i]) || isCloner(S[i]))) { out.sel.push({ id: S[i].id, name: S[i].name }); if (S[i].threeDLayer) out.three = true; } return out;
  };


  // ---------- Physics ----------
  function store(c, v) { var m = /MFP:(\{.*\})/.exec(c.comment); if (v === undefined) { if (!m) return null; try { m = eval("(" + m[1] + ")"); } catch (e) { return null; } if (ALIAS && m.bodies) { var o = {}, k; for (k in m.bodies) if (m.bodies.hasOwnProperty(k)) o[al(+k)] = m.bodies[k]; m.bodies = o; } return m; } c.comment = c.comment.replace(/\s*MFP:\{.*\}/, "") + (v ? " MFP:" + v : ""); return null; }
  function anim(p) { return p && (p.numKeys > 0 || p.expressionEnabled && p.expression !== ""); }
  function moves(L) { var n = ["Anchor Point", "Position", "Scale", "Rotate Z"], i; if (L.threeDLayer) n.push("Rotate X", "Rotate Y", "Orientation"); if (links(L).length) return true; for (i = 0; i < n.length; i++) { var p = tf(L, n[i]); if (n[i] === "Position" && p.dimensionsSeparated) { if (anim(tf(L, "Position_0")) || anim(tf(L, "Position_1")) || L.threeDLayer && anim(tf(L, "Position_2"))) return true; } else if (anim(p)) return true; } return L.parent ? moves(L.parent) : false; }
  function probe(c) { var N = c.layers.addNull(c.duration), i; N.name = "MF probe"; N.moveToEnd(); N.enabled = false; for (i = 0; i < 3; i++) { var e = fxs(N).addProperty("ADBE Point3D Control"); e.name = "P" + i; } return N; }
  // World position of three local points, frame by frame: origin, +X and +Y. Enough for any parenting, expression or separated position.
  function track(c, N, L, o, d) {
    var i, f, out = [], n = moves(L) ? d.frames : 1, P = [[o[0], o[1]], [o[0] + 100, o[1]], [o[0], o[1] + 100]], E = []; for (i = 0; i < 3; i++) { E.push(find(N, "P" + i).property(1)); E[i].expression = "var L=thisComp.layer(" + L.index + "),p=L.toWorld([" + P[i][0] + "," + P[i][1] + "," + (o[2] || 0) + "]);[p[0],p[1],p.length>2?p[2]:0];"; }
    for (f = 0; f < n; f++) { var t = d.start + f / d.fps, r = []; for (i = 0; i < 3; i++) { var v = E[i].valueAtTime(t, false); r.push(v[0], v[1], v[2]); } if (E[0].expressionError) fail("Could not read " + L.name + ": " + E[0].expressionError.substr(0, 120)); out.push(r); } return out;
  }
  function grid(c, L, n, mode, times) { // mode: alpha, luma or rgb. times: seconds, one picture each // reads a small picture of the layer: alpha for silhouettes, luminance for maps
    var X = c.layers.addText("0"), W = L.width, H = L.height, k = n / Math.max(W, H), w = Math.max(2, Math.round(W * k)), h = Math.max(2, Math.round(H * k)); X.moveToEnd(); X.enabled = false; var p = X.property("ADBE Text Properties").property("ADBE Text Document");
    p.expression = "var L=thisComp.layer(" + L.index + "),W=L.width,H=L.height,w=" + w + ",h=" + h + ",o='',x,y,c,k,q;for(y=0;y<h;y++)for(x=0;x<w;x++){c=L.sampleImage([(x+0.5)*W/w,(y+0.5)*H/h],[W/w/2,H/h/2]," + (mode === "alpha" ? "false" : "true") + ",time);" + (mode === "rgb" ? "for(q=0;q<3;q++){k=c[q]*c[3];" : "k=" + (mode === "alpha" ? "c[3]" : "(0.2126*c[0]+0.7152*c[1]+0.0722*c[2])*c[3]") + ";{") + "k=Math.round(255*Math.max(0,Math.min(1,k)));o+=(k<16?'0':'')+k.toString(16);}}o;";
    try { var A = [], z, T = times || [c.time]; for (z = 0; z < T.length; z++) { var s = p.valueAtTime(T[z], false).text; if (p.expressionError || s.length !== w * h * (mode === "rgb" ? 6 : 2)) return null; A.push(s); } return { w: w, h: h, W: W, H: H, d: A[0], all: A }; } finally { X.remove(); }
  }
  function outline(c, L) {
    var o = { paths: [], ok: true, round: 0, color: null, stroke: null }, t = c.time, r = L.sourceRectAtTime(t, false), k, i, g = null, ty = typeOf(L); if (ty === "model") { var M = modelOf(L), q = isMesh(M) ? meshRect(M) : M.sourceRectAtTime(t, false), h = tf(M, "Anchor Point").valueAtTime(t, false), u = tf(M, "Position").valueAtTime(t, false), z = tf(M, "Scale").valueAtTime(t, false); r = { left: u[0] + (q.left - h[0]) * z[0] / 100, top: u[1] + (q.top - h[1]) * z[1] / 100, width: q.width * z[0] / 100, height: q.height * z[1] / 100 }; }
    if (ty === "text") { var G = outlines(c, L); for (i = 0; i < G.length; i++) for (k = 0; k < G[i].paths.length; k++) o.paths.push(G[i].paths[k]); try { o.color = L.property("ADBE Text Properties").property("ADBE Text Document").valueAtTime(t, false).fillColor; } catch (e) { } }
    else if (ty === "shape") walk(L.property("ADBE Root Vectors Group"), [1, 0, 0, 1, 0, 0], t, o);
    else if (ty === "mask") { var mk = L.property("ADBE Mask Parade"); for (k = 1; k <= mk.numProperties; k++) { var M = mk.property(k); if (M.maskMode === MaskMode.ADD && !M.inverted) { var s = M.property("ADBE Mask Shape").valueAtTime(t, false); if (s.closed && s.vertices.length > 1) addPath(o, s.vertices, s.inTangents, s.outTangents, [1, 0, 0, 1, 0, 0]); } } }
    else if (ty === "solid") { try { o.color = L.source.mainSource.color; } catch (e2) { } }
    else if (ty !== "model") { try { g = grid(c, L, 40, "alpha"); if (g) g.all = null; } catch (e3) { } if (g && /^(ff)+$/.test(g.d)) g = null; }
    return { rect: [r.left, r.top, r.width, r.height], paths: o.ok && o.paths.length ? o.paths : null, open: o.ok && o.open ? o.open : null, width: o.width || 4, round: o.round === 1 && o.paths.length === 1, alpha: g, color: o.color || o.stroke, type: ty };
  }
  // The artist's own keys are kept in the layer comment, so clearing or re-rendering gives them back exactly.
  function backup(L) {
    var n = ["Position_0", "Position_1", "Position_2", "Rotate Z", "Rotate X", "Rotate Y"], o = {}, any = false, i, k, I = KeyframeInterpolationType; for (i = 0; i < n.length; i++) { if (!L.threeDLayer && /_2|Rotate [XY]/.test(n[i])) continue; var p = tf(L, n[i]), a = []; if (!p.numKeys) continue; for (k = 1; k <= p.numKeys; k++) { var x = p.keyInTemporalEase(k)[0], y = p.keyOutTemporalEase(k)[0], z = p.keyInInterpolationType(k), w = p.keyOutInterpolationType(k); a.push([p.keyTime(k), p.keyValue(k), z === I.LINEAR ? 1 : (z === I.HOLD ? 2 : 0), w === I.LINEAR ? 1 : (w === I.HOLD ? 2 : 0), x.speed, x.influence, y.speed, y.influence]); } o[n[i]] = a; any = true; }
    L.comment = L.comment.replace(/\s*MFK:\{.*\}/, "") + (any ? " MFK:" + str(o) : "");
  }
  function restore(L) {
    var m = /MFK:(\{.*\})/.exec(L.comment), n, i, I = [KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.HOLD]; if (!m) return {}; var o = eval("(" + m[1] + ")"); L.comment = L.comment.replace(/\s*MFK:\{.*\}/, "");
    for (n in o) if (o.hasOwnProperty(n)) { var p = tf(L, n), a = o[n], T = [], V = []; while (p.numKeys) p.removeKey(p.numKeys); for (i = 0; i < a.length; i++) { T.push(a[i][0]); V.push(a[i][1]); } p.setValuesAtTimes(T, V); for (i = 0; i < a.length; i++) { p.setTemporalEaseAtKey(i + 1, [new KeyframeEase(a[i][4], Math.max(0.1, Math.min(100, a[i][5])))], [new KeyframeEase(a[i][6], Math.max(0.1, Math.min(100, a[i][7])))]); p.setInterpolationTypeAtKey(i + 1, I[a[i][2]], I[a[i][3]]); } } return o;
  }
  // ----- Soft bodies: what bends is kept apart from the original -----
  function inverse(m) { var d = m[0] * m[3] - m[1] * m[2] || 1e-9; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; }
  function inside(R, way, n) { for (var i = 0; i < n; i++) { R = R.property(way[i]); if (i < way.length - 1) R = R.property("ADBE Vectors Group"); } return R; }
  function softMark(L) { return /\s*MFSO\[(\d*)\]/.exec(L.comment); }
  function hardAgain(L) { // the form comes back: soft paths go, and what they replaced is shown again
    var m = softMark(L), i; if (!m) return; L.comment = L.comment.replace(m[0], ""); drop(L, "Soft Warp"); var w = /\s*MFSC\[([^\]]*)\]/.exec(L.comment), p; if (w) { L.comment = L.comment.replace(w[0], ""); w = w[1].split(","); for (i = 0; i < w.length; i++) w[i] = parseFloat(w[i]); p = tf(L, "Scale"); while (p.numKeys) p.removeKey(p.numKeys); p.setValue(w); }
    function go(g) { for (var k = g.numProperties; k >= 1; k--) { var q = g.property(k); if (q.matchName === "ADBE Vector Group") go(q.property("ADBE Vectors Group")); else if (/^Soft Path/.test(q.name)) { q.remove(); if (k > 1) g.property(k - 1).enabled = true; } } } if (L instanceof ShapeLayer) go(L.property("ADBE Root Vectors Group"));
    if (L instanceof TextLayer) { var c = L.containingComp; for (i = c.numLayers; i >= 1; i--) { var S = c.layer(i); if (/MFST/.test(S.comment) && S.parent && S.parent.index === L.index) { S.parent = null; S.remove(); } } L.enabled = true; }
  }
  // The speeds of the keys are progress in a second, from 0 at one key to 1 at the next. After Effects wants pixels in a second for points (far: the distance), and progress in the whole segment for paths (far: its seconds).
  function ease(p, K, far) { var B = KeyframeInterpolationType.BEZIER, i, n = p.numKeys, one = p.keyInTemporalEase(1).length; for (i = 1; i <= n; i++) { p.setInterpolationTypeAtKey(i, B, B); var a = Math.max(0, K[i - 1]["in"]) * (far[i - 2] || 0), b = Math.max(0, K[i - 1].out) * (far[i - 1] || 0), x = [], y = [], j; for (j = 0; j < one; j++) { x.push(new KeyframeEase(a, 100 / 3)); y.push(new KeyframeEase(b, 100 / 3)); } p.setTemporalContinuousAtKey(i, false); p.setTemporalEaseAtKey(i, x, y); } }
  function softWrite(c, L, f) {
    var i, k, j, T = [], gaps = [], n = 0; for (k = 0; k < f.keys.length; k++) { T.push(f.keys[k].t); if (k) gaps.push(T[k] - T[k - 1]); } L.comment += " MFSO[]"; if (f.scale) n += grow(L, f.scale); if (f.kind === "scale") return n;
    if (f.kind === "warp") {
      var W = ensure(L, "Soft Warp", "ADBE BEZMESH"); W = find(L, "Soft Warp"); for (i = 0; i < 12; i++) { var p = W.property(i + 1), V = [], far = []; for (k = 0; k < T.length; k++) { V.push(f.forms[k][i]); if (k) far.push(Math.sqrt((V[k][0] - V[k - 1][0]) * (V[k][0] - V[k - 1][0]) + (V[k][1] - V[k - 1][1]) * (V[k][1] - V[k - 1][1]))); } if (T.length === 1) p.setValue(V[0]); else { p.setValuesAtTimes(T, V); for (k = 1; k <= p.numKeys; k++) { p.setSpatialAutoBezierAtKey(k, false); p.setSpatialContinuousAtKey(k, false); p.setSpatialTangentsAtKey(k, [0, 0], [0, 0]); } ease(p, f.keys, far); } n += T.length; } return n;
    }
    var S = L, d = [0, 0], o = { paths: [], items: [], ok: true, round: 0 }; if (L instanceof TextLayer) { S = textShape(c, L); d = S.off; S = S.L; }
    walk(S.property("ADBE Root Vectors Group"), [1, 0, 0, 1, 0, 0], T[0], o); if (o.items.length !== f.forms[0].length) fail(L.name + " changed since it was read. Reload and render again."); var I = o.items, A = [], B = []; for (i = 0; i < I.length; i++) (I[i].open ? B : A).push(i); A = A.concat(B); for (i = 0; i < A.length; i++) I[A[i]].form = i;
    var quiet = still(S), late = []; for (j = I.length - 1; j >= 0; j--) {
      var x = I[j], M = inverse(x.m), F = [], g = inside(S.property("ADBE Root Vectors Group"), x.way, x.way.length - 1); for (k = 0; k < T.length; k++) { var q = f.forms[k][x.form], s = new Shape(), v = [], a = [], b = [], z; for (z = 0; z < q.v.length; z++) { v.push(pt(M, [q.v[z][0] - d[0], q.v[z][1] - d[1]])); a.push(ve(M, q.i[z])); b.push(ve(M, q.o[z])); } s.vertices = v; s.inTangents = a; s.outTangents = b; s.closed = !x.open; F.push(s); }
      var at = x.way[x.way.length - 1]; g.addProperty("ADBE Vector Shape - Group"); var N = g.property(g.numProperties); var bn = /^Balloon Path( \d+)$/.exec(g.property(at).name), be = bn ? pinchOf(g.property(at).property("ADBE Vector Shape").expression, onPoints(L) && f.at ? f.at[x.form] : null) : ""; N.name = "Soft Path" + (bn ? bn[1] : ""); if (at + 1 < g.numProperties) N.moveTo(at + 1); N = g.property(at + 1); g.property(at).enabled = false; N = N.property("ADBE Vector Shape"); if (T.length === 1) N.setValue(F[0]); else { N.setValuesAtTimes(T, F); ease(N, f.keys, gaps); } if (be) late.push([N.parentProperty.name, be]); n += T.length;
    } for (j = 0; j < late.length; j++) expr(named(S.property("ADBE Root Vectors Group"), late[j][0]).property("ADBE Vector Shape"), late[j][1]); quiet(); return n;
  }
  // Scale keys of a body that grows. K: [time, percent, speed in, speed out]
  function grow(L, K) {
    var p = tf(L, "Scale"), b, i, j, T = [], V = [], B = KeyframeInterpolationType.BEZIER; if (p.numKeys) fail(L.name + " has keys in Scale, so it cannot grow. Precompose it first."); b = p.valueAtTime(K[0][0], true); L.comment += " MFSC[" + numbers(b) + "]"; function x(k) { var o = [], j; for (j = 0; j < b.length; j++) o.push(j < 2 ? b[j] * k / 100 : b[j]); return o; }
    for (i = 0; i < K.length; i++) { T.push(K[i][0]); V.push(x(K[i][1])); } p.setValuesAtTimes(T, V); for (i = 1; i <= p.numKeys; i++) { var n = p.keyInTemporalEase(i).length, y = [], z = []; for (j = 0; j < n; j++) { y.push(new KeyframeEase(b[j] * K[i - 1][2] / 100 * (j < 2 ? 1 : 0), 100 / 3)); z.push(new KeyframeEase(b[j] * K[i - 1][3] / 100 * (j < 2 ? 1 : 0), 100 / 3)); } p.setInterpolationTypeAtKey(i, B, B); p.setTemporalContinuousAtKey(i, false); p.setTemporalEaseAtKey(i, y, z); } return K.length;
  }
  // Text bends as a shape copy that follows it. The text stays there, hidden and editable.
  function textShape(c, L) {
    return keepSelection(c, function () {
      var d = L.duplicate(), i, S; d.enabled = true; for (i = fxs(d).numProperties; i >= 1; i--) fxs(d).property(i).remove(); textOff(d); c.openInViewer(); for (i = 1; i <= c.numLayers; i++) c.layer(i).selected = false; d.selected = true; app.executeCommand(3781); S = c.selectedLayers[0]; if (!S || !(S instanceof ShapeLayer)) { d.remove(); fail("After Effects could not read the text outlines of " + L.name + "."); }
      var a = tf(S, "Anchor Point").valueAtTime(c.time, false), b = tf(d, "Anchor Point").valueAtTime(c.time, false), off = [b[0] - a[0], b[1] - a[1]], P = ["Anchor Point", "Position", "Scale", "Rotate Z", "Opacity"]; d.remove(); S.name = L.name + " Soft"; S.comment = "MFST"; S.label = L.label; S.motionBlur = L.motionBlur; S.blendingMode = L.blendingMode;
      for (i = 0; i < P.length; i++) { var p = tf(S, P[i]); if (P[i] === "Position" && p.dimensionsSeparated) p.dimensionsSeparated = false; p = tf(S, P[i]); p.expression = ""; while (p.numKeys) p.removeKey(p.numKeys); } S.parent = L; tf(S, "Anchor Point").setValue([0, 0]); tf(S, "Position").setValue(off); tf(S, "Scale").setValue([100, 100]); tf(S, "Rotate Z").setValue(0); tf(S, "Opacity").expression = "thisLayer.parent.transform.opacity"; S.moveBefore(L); L.enabled = false; return { L: S, off: off };
    });
  }
  function clear(L, fps) { // removes physics keys; what was animated before the start stays
    var e = find(L, "Physics Start"); if (!e) return; var t0 = e.property(1).value, n = ["Position_0", "Position_1", "Position_2", "Position", "Rotate Z", "Rotate X", "Rotate Y"], i, k, sep = tf(L, "Position").dimensionsSeparated, own = restore(L);
    for (i = 0; i < n.length; i++) {
      if (/Position_/.test(n[i]) !== sep && /Position/.test(n[i]) || !L.threeDLayer && /_2|Rotate [XY]/.test(n[i])) continue; if (own[n[i]]) continue; var p = tf(L, n[i]); if (!p || !p.numKeys) continue; var had = null, H = KeyframeInterpolationType.HOLD;
      for (k = p.numKeys; k >= 1; k--) { var t = p.keyTime(k); if (t > t0 - 0.0005 || Math.abs(t - t0 + 1 / fps) < 0.0005 && p.keyOutInterpolationType(k) === H) { had = p.keyValue(k); p.removeKey(k); } } if (!p.numKeys && had !== null) p.setValue(had);
    }
    e.remove(); dim(L); hardAgain(L); thaw(L);
  }
  function dim(L) { var I = ["Impact Color", "Impact", "Impact Keys", "Impact Controls", "Impact Decay"], i; for (i = 0; i < I.length; i++) drop(L, I[i]); }
  // What a Field needs besides its sliders: map pixels, path or audio level, for the whole work area.
  function extra(c, N, F, f, range, size, most) {
    var ty = f.params["Field Type"], k, T = [], step = 1, m;
    if (ty === 7) { m = find(F, "Map Layer").property(1).value; if (!m) return; m = c.layer(m); var live = !(f.params["Map Time"] === 2); if (live) { try { live = !m.source.mainSource.isStill || fxs(m).numProperties > 0; } catch (e) { } } step = live ? Math.max(1, Math.ceil(range.frames / most)) : 1; if (live) for (k = 0; k < range.frames; k += step) T.push(range.start + k / range.fps); else T.push(f.params["Map Time"] === 2 ? m.inPoint : c.time); f.map = grid(c, m, size, "rgb", T); if (f.map) f.map.step = step; }
    if (ty === 10) { var p = null, R = F.property("ADBE Root Vectors Group"); for (k = 1; k <= R.numProperties; k++) if (R.property(k).name === "Path") p = R.property(k).property("ADBE Vectors Group").property("Curve").property("ADBE Vector Shape"); if (!p) return; f.path = []; var a = tf(F, "Anchor Point").valueAtTime(range.start, false); for (k = 0; k < (anim(p) ? range.frames : 1); k++) { var s = p.valueAtTime(range.start + k / range.fps, false), V = []; for (var j = 0; j < s.vertices.length; j++) V.push([s.vertices[j][0] - a[0], s.vertices[j][1] - a[1]]); f.path.push({ v: V, i: s.inTangents, o: s.outTangents, c: s.closed }); } }
    if (ty === 11) { m = find(F, "Audio Signal").property(1).value; if (!m) return; var q = find(c.layer(m), "Level"); if (!q) return; f.level = []; f.pre = Math.ceil(range.fps * 3); for (k = -f.pre; k < range.frames + Math.ceil(range.fps); k++) f.level.push(q.property(1).valueAtTime(range.start + k / range.fps, false)); }
  }
  function readField(c, N, F, range, all) {
          var j, k, P = {}, E = fxs(F), f = { id: F.id, name: F.name, three: F.threeDLayer, "in": Math.round((F.inPoint - range.start) * range.fps), out: Math.round((F.outPoint - range.start) * range.fps), map: null }, a = tf(F, "Anchor Point").valueAtTime(range.start, false);
          for (j = 1; j <= E.numProperties; j++) { var e = E.property(j), p = e.property(1), v; try { v = p.value; } catch (x) { continue; } if (typeof v !== "number" || e.matchName === "ADBE Layer Control") continue; if (anim(p)) { v = []; for (k = 0; k < range.frames; k++) v.push(p.valueAtTime(range.start + k / range.fps, false)); } P[e.name] = v; }
          f.params = P; f.track = track(c, N, F, vec3(a), range); if (P["Force"] > 1 || all) extra(c, N, F, f, range, all ? 48 : 32, all ? 130 : 60); return f;
  }
  api.physRead = function (d) {
    needJS(); var c = comp(), s = undo("control null", function () { return picked(c, true); }), pick = [], i, j, k, saved = store(c), range = { start: c.workAreaStart, fps: c.frameRate, frames: Math.max(2, Math.min(1800, Math.round(c.workAreaDuration * c.frameRate))) }, out, N = null, tmp = [];
    if (d && d.ids) { for (i = 0; i < d.ids.length; i++) { var q = byId(c, d.ids[i]); if (q) pick.push(q); } } if (!d || !d.ids || d.add) for (i = 0; i < s.length; i++) { if (/MFST/.test(s[i].comment) && s[i].parent) s[i] = s[i].parent; if (!usable(s[i]) || s[i].adjustmentLayer) continue; for (j = 0, k = 0; j < pick.length; j++) if (pick[j].id === s[i].id) k = 1; if (!k) pick.push(s[i]); }
    if (!pick.length && saved && saved.bodies) for (k in saved.bodies) if (saved.bodies.hasOwnProperty(k)) { q = byId(c, +k); if (q) pick.push(q); }
    if (!pick.length) fail("Select the layers that take part in the simulation."); if (pick.length > 200) fail("Select 200 layers or fewer.");
    out = { comp: { id: c.id, name: c.name, w: c.width, h: c.height, bg: c.bgColor, time: c.time }, range: range, saved: saved, bodies: [], fields: [], skipped: [], paths: {} };
    var flat = []; undo("read layers", function () { keepSelection(c, function () {
      try { for (i = 0; i < pick.length; i++) if (balloonMark(pick[i]) && (k = find(pick[i], onPoints(pick[i]) ? "Show Folds" : "Wrinkles %")) && k.enabled) { k.enabled = false; flat.push(k.name, pick[i]); }
        N = probe(c);
        for (i = 0; i < pick.length; i++) {
          var L = pick[i], Q = L, D = L.threeDLayer; if (find(L, "Physics Start")) { Q = L.duplicate(); Q.moveToEnd(); tmp.push(Q); clear(Q, range.fps); }
          var o = outline(c, softMark(L) && !(L instanceof TextLayer) ? Q : L); if (o.rect[2] < 1 || o.rect[3] < 1) { out.skipped.push(L.name); continue; } var cx = o.rect[0] + o.rect[2] / 2, cy = o.rect[1] + o.rect[3] / 2;
          o.id = L.id; o.index = L.index; o.name = L.name; o.three = D; o.c = [cx, cy]; o.track = track(c, N, Q, [cx, cy, 0], range); o.anchor = vec3(tf(Q, "Anchor Point").valueAtTime(range.start, true)); o.rot = [D ? preTurn(Q, "Rotate X", range.start) : 0, D ? preTurn(Q, "Rotate Y", range.start) : 0, preTurn(Q, "Rotate Z", range.start)]; o.ori = D ? vec3(tf(Q, "Orientation").valueAtTime(range.start, false)) : [0, 0, 0]; o.live = links(L).length;
          o.parent = L.parent ? track(c, N, L.parent, [0, 0, 0], range) : null; o.parentId = L.parent ? L.parent.id : 0; if (L.parent) { var mt = /MFT:(\{.*\})/.exec(L.parent.comment); if (mt && !out.paths[L.parent.id]) out.paths[L.parent.id] = eval("(" + mt[1] + ")"); } out.bodies.push(o);
        }
        for (i = 1; i <= c.numLayers; i++) if (isField(c.layer(i))) out.fields.push(readField(c, N, c.layer(i), range, false));
      } finally { for (i = 0; i < flat.length; i += 2) find(flat[i + 1], flat[i]).enabled = true; for (i = 0; i < tmp.length; i++) tmp[i].remove(); if (N) { var src = N.source; N.remove(); try { if (src && !src.usedIn.length) src.remove(); } catch (e9) { } } }
    }); });
    if (!out.bodies.length) fail("The selected layers are empty."); return out;
  };
  function write(p, K, d, jump) { // K: [time, value, speed in, speed out]
    var i, t0 = K[0][0], B = KeyframeInterpolationType.BEZIER, n0 = p.numKeys, H = KeyframeInterpolationType.HOLD; if (p.expressionEnabled && !/effect\("(Field|Deform) /.test(p.expression)) p.expressionEnabled = false;
    var before = p.valueAtTime(t0 - 1 / d.fps, true), inE = null, inT = B; if (n0) { var a = p.addKey(t0); inE = p.keyInTemporalEase(a); inT = p.keyInInterpolationType(a); for (i = p.numKeys; i > a; i--) p.removeKey(i); }
    if (K.length === 1 && !n0 && !jump) { p.setValue(K[0][1]); return 1; }
    if (jump) { a = p.addKey(t0 - 1 / d.fps); p.setValueAtKey(a, before); inE = null; }
    var T = [], V = []; for (i = 0; i < K.length; i++) { T.push(K[i][0]); V.push(K[i][1]); } p.setValuesAtTimes(T, V);
    for (i = 0; i < K.length; i++) { a = p.nearestKeyIndex(K[i][0]); p.setTemporalEaseAtKey(a, !i && inE ? inE : [new KeyframeEase(K[i][2], 100 / 3)], [new KeyframeEase(K[i][3], 100 / 3)]); if (p.keyInInterpolationType(a) !== B || p.keyOutInterpolationType(a) !== B) p.setInterpolationTypeAtKey(a, B, B); if (p.keyTemporalContinuous(a)) p.setTemporalContinuousAtKey(a, false); if (!i && inE && inT !== B) p.setInterpolationTypeAtKey(a, inT, B); }
    if (jump) { a = p.nearestKeyIndex(t0 - 1 / d.fps); p.setInterpolationTypeAtKey(a, p.keyInInterpolationType(a), H); } return K.length;
  }
  api.physWrite = function (d) {
    var c = null, i, n = 0, miss = []; for (i = 1; i <= app.project.numItems; i++) if (app.project.item(i).id === d.comp) c = app.project.item(i); if (!c) fail("The composition is no longer in the project.");
    return undo("render physics", function () { return quiet(c, function () {
      for (i = 0; i < d.layers.length; i++) {
        var x = d.layers[i], L = byId(c, x.id), k; if (!L) { miss.push(x.name); continue; } if (L.locked) L.locked = false; clear(L, d.fps); if (!x.keys) { dim(L); impact(c, L, d, x); continue; } freeze(L, x.keys.x[0][0]); var D = L.threeDLayer, P = tf(L, "Position"); if (P.expressionEnabled) P.expressionEnabled = false; if (!P.dimensionsSeparated) P.dimensionsSeparated = true; backup(L); hush(L);
        if (d.save) tag(L); n += write(tf(L, "Position_0"), x.keys.x, d, x.jump) + write(tf(L, "Position_1"), x.keys.y, d, x.jump) + write(tf(L, "Rotate Z"), x.keys.rz, d, x.jump); if (D) n += write(tf(L, "Position_2"), x.keys.z, d, x.jump) + write(tf(L, "Rotate X"), x.keys.rx, d, x.jump) + write(tf(L, "Rotate Y"), x.keys.ry, d, x.jump);
        slider(L, "Physics Start", x.keys.x[0][0]); if (x.form) n += softWrite(c, L, x.form);
        impact(c, L, d, x); hush(L);
      }
      if (d.threads) drawThreads(c, d.threads); if (d.save) store(c, d.save); return { keys: n, missing: miss };
    }); });
  };
  api.physClear = function (d) { var c = comp(), n = 0, i, s = c.selectedLayers, any = s.length > 0 && !(d && d.all), S = {}; for (i = 0; i < s.length; i++) S[s[i].id] = 1; return undo("clear physics", function () { return quiet(c, function () { var T = []; for (i = 1; i <= c.numLayers; i++) { var L = c.layer(i); if (/MFST/.test(L.comment) && L.parent && S[L.id] && any) L = L.parent; else if (any && !S[L.id]) continue; if (find(L, "Physics Start") || find(L, "Impact Keys")) T.push(L.id); } for (i = 0; i < T.length; i++) { L = byId(c, T[i]); if (L && (find(L, "Physics Start") || find(L, "Impact Keys"))) { clear(L, c.frameRate); dim(L); n++; } } if (!any) drawThreads(c, []); if (!n) fail("No physics keys to clear."); return { layers: n }; }); }); };
  api.physSave = function (d) { var c = comp(); undo("save physics settings", function () { store(c, d.save); }); return {}; };
  var FORCES = ["None", "Attract / Repel", "Wind", "Vortex", "Drag", "Speed", "Gravity", "Release", "Flow", "Gravity Direction", "Spin", "Align"];
  // The keys of the hits. A body that does not move can have them too, like a bumper.
  function impact(c, L, d, x) { var k; if (!d.impact || !x.hits || !x.hits.length) return; var J = impactLayer(c); ensure(L, "Impact Controls", "ADBE Layer Control").property(1).setValue(J.index); var I = slider(L, "Impact Keys", 0).property(1); for (k = 0; k < x.hits.length; k++) I.setValueAtTime(x.hits[k][0], x.hits[k][1]); for (k = 1; k <= I.numKeys; k++) I.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); expr(slider(L, "Impact").property(1), LIVE.impact.level); var Y = ensure(L, "Impact Color", "ADBE Tint"); expr(Y.property("ADBE Tint-0001"), LIVE.impact.color); expr(Y.property("ADBE Tint-0002"), LIVE.impact.color); expr(Y.property("ADBE Tint-0003"), LIVE.impact.amount); }
  function impactLayer(c) { var i, L; for (i = 1; i <= c.numLayers; i++) if (find(c.layer(i), "Impact Colors")) return c.layer(i); L = c.layers.addNull(c.duration); L.name = "Impact Controls"; L.guideLayer = true; L.label = 1; slider(L, "Impact Colors", 1); slider(L, "Attack", 0); slider(L, "Decay", 0.7); colors(L, 4); var S = [[1, 1, 1, 1], [1, 0.84, 0.3, 1], [1, 0.29, 0.18, 1], [0.6, 0.12, 0.45, 1], [0.2, 0.1, 0.4, 1]]; for (i = 0; i < 5; i++) find(L, "Color " + (i + 1)).property(1).setValue(S[i]); return L; }
  // A thread is a shape layer whose curve follows the layers it joins, so it can be styled and keeps following edits.
  function drawThreads(c, A) {
    var old = {}, i, k, j; for (i = c.numLayers; i >= 1; i--) { var m = /MFTH:(\d+)/.exec(c.layer(i).comment); if (m && c.layer(i) instanceof ShapeLayer) old[m[1]] = c.layer(i); }
    for (i = 0; i < A.length; i++) {
      var t = A[i], L = old[t.key], col = c.bgColor[0] * 0.3 + c.bgColor[1] * 0.59 + c.bgColor[2] * 0.11 < 0.4 ? [0.95, 0.93, 0.97, 1] : [0.09, 0.07, 0.12, 1], w = 3; if (L) { try { var g0 = L.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Graphic - Stroke"); col = g0.property("ADBE Vector Stroke Color").value; w = g0.property("ADBE Vector Stroke Width").value; } catch (e) { } L.remove(); delete old[t.key]; } if (!t.show) continue;
      L = c.layers.addShape(); L.name = "Thread"; L.comment = "MFTH:" + t.key; tf(L, "Position").setValue([0, 0]);
      if (t.path) { // a rope with a life of its own: one path, keyed only where its shape changes
        var par = t.parent ? byId(c, t.parent) : null; if (par) { L.parent = par; tf(L, "Position").setValue([0, 0]); tf(L, "Scale").setValue([100, 100]); tf(L, "Rotate Z").setValue(0); } var rg = L.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"); rg.name = "Rope"; var rv = L.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"); rv.addProperty("ADBE Vector Shape - Group"); var sp = rv.property(1).property("ADBE Vector Shape"), TT = [], SS = [];
        for (k = 0; k < t.path.length; k++) { var sh = new Shape(); sh.vertices = t.path[k][1]; sh.inTangents = t.path[k][2]; sh.outTangents = t.path[k][3]; sh.closed = false; TT.push(t.path[k][0]); SS.push(sh); } if (TT.length === 1) sp.setValue(SS[0]); else { sp.setValuesAtTimes(TT, SS); for (k = 1; k <= sp.numKeys; k++) sp.setInterpolationTypeAtKey(k, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR); }
        var rs = rv.addProperty("ADBE Vector Graphic - Stroke"); rs.property("ADBE Vector Stroke Color").setValue(col); rs.property("ADBE Vector Stroke Width").setValue(w); rs.property("ADBE Vector Stroke Line Cap").setValue(2); var lw = null; for (k = 0; k < t.under.length; k++) { var ub = byId(c, t.under[k]); if (ub && (lw === null || ub.index > lw.index)) lw = ub; } if (lw) L.moveAfter(lw); continue; } var R = L.property("ADBE Root Vectors Group"), P = [], low = null;
      for (k = 0; k < t.points.length; k++) { if (!t.points[k].id) { P.push([Math.round(t.points[k].p[0] * 100) / 100, Math.round(t.points[k].p[1] * 100) / 100, 1]); continue; } var B = byId(c, t.points[k].id); if (!B) { fail("A threaded layer is no longer in the composition."); } if (low === null || B.index > low.index) low = B; ensure(L, "Point " + (k + 1), "ADBE Layer Control"); P.push([Math.round(t.points[k].p[0] * 100) / 100, Math.round(t.points[k].p[1] * 100) / 100]); }
      for (k = 0; k < t.points.length; k++) if (t.points[k].id) find(L, "Point " + (k + 1)).property(1).setValue(byId(c, t.points[k].id).index);
      for (j = 0; j < t.lines.length; j++) { var g = R.addProperty("ADBE Vector Group"); g = R.property(R.numProperties); g.name = "Line " + (j + 1); var v = g.property("ADBE Vectors Group"); v.addProperty("ADBE Vector Shape - Group"); var ln = t.lines[j];
        v.property(1).property("ADBE Vector Shape").expression = "var Q=" + str(P) + ",n=Q.length;function P(i){if(Q[i].length>2)return[Q[i][0],Q[i][1]];var L=effect(\"Point \"+(i+1))(1),q=L.toComp(L.threeDLayer?[Q[i][0],Q[i][1],0]:Q[i]);return[q[0],q[1]];}var a=P(" + ln[0] + "),b=P(" + ln[1] + "),z=" + (ln[2] < 0 ? "a" : "P(" + ln[2] + ")") + ",y=" + (ln[3] < 0 ? "b" : "P(" + ln[3] + ")") + ";createPath([a,b],[[0,0],[-(y[0]-a[0])/6,-(y[1]-a[1])/6]],[[(b[0]-z[0])/6,(b[1]-z[1])/6],[0,0]],false);";
        var s = v.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Color").setValue(col); s.property("ADBE Vector Stroke Width").setValue(w); s.property("ADBE Vector Stroke Line Cap").setValue(2); if (ln[4] !== null) R.property(R.numProperties).property("ADBE Vector Transform Group").property("ADBE Vector Group Opacity").expression = "time<" + ln[4] + "?100:0;"; }
      if (low) L.moveAfter(low);
    }
    for (k in old) if (old.hasOwnProperty(k)) old[k].remove();
  }
  api.setForce = function (d) { var F = byId(comp(), d.field); if (!F) fail("That Field no longer exists."); undo("field force", function () { if (!find(F, "Force")) menu(F, "Force", FORCES, 1); else if (d.force > 7 && d.force + 1 > find(F, "Force").property(1).maxValue) { drop(F, "Force"); menu(F, "Force", FORCES, 1); } find(F, "Force").property(1).setValue(d.force + 1); if (d.force) slider(F, "Force Amount", d.amount); else drop(F, "Force Amount"); }); return {}; };
  api.time = function () { return { time: comp().time }; };

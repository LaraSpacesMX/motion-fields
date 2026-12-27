  // ---------- Signals ----------
  // Beat Grid: a guide null that knows which beat it is at any moment. Envelope: a guide null whose Level goes up and down with every trigger.
  // Everything lives in expressions, so a project works without the extension.
  var SG = /*SG*/null;
  function isGrid(L) { return L.nullLayer && !!find(L, "BPM") && !!find(L, "Beat"); }
  function isEnv(L) { return L.nullLayer && !!find(L, "Trigger") && !!find(L, "Level"); }
  function gridOf(c) { for (var i = 1; i <= c.numLayers; i++) if (isGrid(c.layer(i))) return c.layer(i); return null; }
  function needGrid(c) { var G = gridOf(c); if (!G) fail("Make a Beat Grid first."); return G; }
  function amount(L, n, d) { var e = find(L, n); return e ? e.property(1).value : d; }
  function guideNull(c, name) { var L = c.layers.addNull(c.duration); L.name = fresh(c, name); L.guideLayer = true; L.label = 1; L.enabled = false; return L; }
  // The same grid the expressions use, for this script: pos(t) in beats, at(b) in seconds.
  var core = null;
  function gridMath(G) {
    if (!core) core = eval("(function(){" + SG.grid + "return{FIX:FIX,MAP:MAP,PLACE:PLACE};})()"); var K = find(G, "Beat").property(1), n = K.numKeys, T = [], i; if (n < 3) return core.FIX(amount(G, "BPM", 120), amount(G, "First Beat", 0));
    for (i = 1; i <= n; i++) T.push(K.keyTime(i)); return core.MAP(function (k) { return T[k]; }, n, Math.round(K.keyValue(1)), function (t) { var a = 0, b = n - 1, m; while (a < b) { m = Math.ceil((a + b) / 2); if (T[m] <= t) a = m; else b = m - 1; } return a; });
  }
  // Seconds of every beat inside the composition: [time, number of the beat]. The numbers start at 0.
  function beatsIn(c, G) { var M = gridMath(G), o = [], b = Math.max(0, Math.ceil(M.pos(0) - 0.001)), t; while ((t = M.at(b)) < c.duration && o.length < 5000) { o.push([Math.max(0, t), b]); b++; } return o; }
  function onFrame(c, t) { return Math.round(t * c.frameRate) / c.frameRate; }
  function gridMarks(c, G, mode) {
    var M = G.property("ADBE Marker"), B, i, v, per = Math.max(1, Math.round(amount(G, "Beats per Bar", 4))), last = -1, t; while (M.numKeys) M.removeKey(M.numKeys); if (mode === 3) return 0; B = beatsIn(c, G);
    for (i = 0; i < B.length; i++) { var bar = B[i][1] % per === 0; if (!bar && mode === 2) continue; t = onFrame(c, B[i][0]); if (t <= last || t >= c.duration) continue; last = t; v = new MarkerValue(bar ? String(B[i][1] / per + 1) : ""); try { v.label = bar ? 1 : 0; } catch (e) { } M.setValueAtTime(t, v); } return M.numKeys;
  }
  function marksOf(G) { var M = G.property("ADBE Marker"), i; if (!M.numKeys) return 3; for (i = 1; i <= Math.min(M.numKeys, 40); i++) if (M.keyValue(i).comment === "") return 1; return 2; }
  function gridTempo(G, d) { // times: a song that breathes, one number per beat. Without them, one tempo for the whole song.
    var K = find(G, "Beat").property(1), T = [], V = [], i; if (d.times && d.times.length > 2) { K.expression = ""; while (K.numKeys) K.removeKey(K.numKeys); for (i = 0; i < d.times.length; i++) { T.push(d.times[i]); V.push(i + (d.from || 0)); } K.setValuesAtTimes(T, V); for (i = 1; i <= K.numKeys; i++) K.setInterpolationTypeAtKey(i, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR); }
    else if (d.times || d.fixed) { while (K.numKeys) K.removeKey(K.numKeys); expr(K, SG.beat); }
  }
  api.gridSet = function (d) {
    needJS(); var c = comp(), G = gridOf(c), made = !G, i, S; return undo("beat grid", function () { return quiet(c, function () {
      if (made) { G = guideNull(c, "Beat Grid"); slider(G, "BPM", 120); slider(G, "First Beat", 0); slider(G, "Beats per Bar", 4); slider(G, "Swing %", 0); expr(slider(G, "Beat", 0).property(1), SG.beat); ensure(G, "Sound", "ADBE Layer Control"); for (i = 1; i <= c.numLayers; i++) if (isEnv(c.layer(i)) && !find(c.layer(i), "Beat Grid").property(1).value) find(c.layer(i), "Beat Grid").property(1).setValue(G.index); }
      var had = made ? 1 : marksOf(G); if (d.bpm !== undefined) find(G, "BPM").property(1).setValue(d.bpm); if (d.first !== undefined) find(G, "First Beat").property(1).setValue(d.first); if (d.bar !== undefined) find(G, "Beats per Bar").property(1).setValue(d.bar); if (d.swing !== undefined) find(G, "Swing %").property(1).setValue(d.swing); if (d.sound) { S = byId(c, d.sound); if (S) find(G, "Sound").property(1).setValue(S.index); }
      gridTempo(G, d); return { id: G.id, name: G.name, made: made, marks: gridMarks(c, G, d.marks || had) };
    }); });
  };
  api.gridTimes = function () { var c = comp(), G = needGrid(c); return { beats: beatsIn(c, G), bar: Math.max(1, Math.round(amount(G, "Beats per Bar", 4))), time: c.time, duration: c.duration }; };
  // Everything a key knows, to put it back at another time.
  function keyData(p, k) {
    var o = { t: p.keyTime(k), v: p.keyValue(k), a: p.keyInInterpolationType(k), b: p.keyOutInterpolationType(k), on: p.keySelected(k) }, T = PropertyValueType, y = p.propertyValueType; try { o.ei = p.keyInTemporalEase(k); o.eo = p.keyOutTemporalEase(k); o.tc = p.keyTemporalContinuous(k); o.ta = p.keyTemporalAutoBezier(k); } catch (e) { }
    if (y === T.TwoD_SPATIAL || y === T.ThreeD_SPATIAL) { o.si = p.keyInSpatialTangent(k); o.so = p.keyOutSpatialTangent(k); o.sc = p.keySpatialContinuous(k); o.sa = p.keySpatialAutoBezier(k); o.rv = p.keyRoving(k); } try { o.lb = p.keyLabel(k); } catch (e2) { } return o;
  }
  function keyPut(p, o, t) {
    p.setValueAtTime(t, o.v); var k = p.nearestKeyIndex(t), B = KeyframeInterpolationType.BEZIER; if (o.si) { p.setSpatialTangentsAtKey(k, o.si, o.so); p.setSpatialContinuousAtKey(k, o.sc); p.setSpatialAutoBezierAtKey(k, o.sa); }
    if (o.ei && (o.a === B || o.b === B)) p.setTemporalEaseAtKey(k, o.ei, o.eo); p.setInterpolationTypeAtKey(k, o.a, o.b); if (o.ei && o.a === B && o.b === B) { p.setTemporalContinuousAtKey(k, o.tc); if (o.ta) p.setTemporalAutoBezierAtKey(k, true); } if (o.lb !== undefined) try { p.setLabelAtKey(k, o.lb); } catch (e) { }
  }
  // Moves the chosen keys. A key that would land on another one, or pass it, stays where it is.
  function moveKeys(p, to) { // to: {index: time}
    var n = p.numKeys, A = [], k, moved = 0, stay = 0, again = true, o; for (k = 1; k <= n; k++) A.push({ o: null, t: p.keyTime(k), n: to[k] === undefined ? p.keyTime(k) : to[k] });
    while (again) { again = false; for (k = 1; k < n; k++) if (A[k].n - A[k - 1].n < 0.0005) { var q = Math.abs(A[k].n - A[k].t) >= Math.abs(A[k - 1].n - A[k - 1].t) ? k : k - 1; if (A[q].n === A[q].t) q = q === k ? k - 1 : k; if (A[q].n === A[q].t) continue; A[q].n = A[q].t; stay++; again = true; } }
    for (k = n; k >= 1; k--) if (Math.abs(A[k - 1].n - A[k - 1].t) > 0.0001) { A[k - 1].o = keyData(p, k); p.removeKey(k); moved++; } for (k = 0; k < n; k++) if ((o = A[k].o)) keyPut(p, o, A[k].n); return { moved: moved, stay: stay, times: A };
  }
  // div: steps per beat. 0 is one step per bar.
  function nearStep(G, M, div, t) { var per = Math.max(1, Math.round(amount(G, "Beats per Bar", 4))), sw = div > 1 ? Math.max(0, Math.min(75, amount(G, "Swing %", 0))) / 100 : 0, i, k, x, best = null; if (!div) return M.at(Math.round(M.pos(t) / per) * per); i = Math.round(M.pos(t) * div); for (k = i - 1; k <= i + 1; k++) { x = core.PLACE(M, k, div, sw); if (best === null || Math.abs(x - t) < Math.abs(best - t)) best = x; } return best; }
  api.gridSnap = function (d) {
    var c = comp(), G = needGrid(c), M = gridMath(G), P = c.selectedProperties, i, j, out = { keys: 0, layers: 0, stay: 0 }, any = false; return undo("snap to the beat", function () {
      for (i = 0; i < P.length; i++) { if (P[i].propertyType !== PropertyType.PROPERTY || !P[i].numKeys || !P[i].selectedKeys.length) continue; any = true; var K = P[i].selectedKeys, to = {}; for (j = 0; j < K.length; j++) to[K[j]] = onFrame(c, nearStep(G, M, d.div, P[i].keyTime(K[j]))); var r = moveKeys(P[i], to); out.keys += r.moved; out.stay += r.stay; for (j = 0; j < K.length; j++) P[i].setSelectedAtKey(P[i].nearestKeyIndex(r.times[K[j] - 1].n), true); }
      if (!any) { var S = c.selectedLayers; for (i = 0; i < S.length; i++) if (!isGrid(S[i]) && !isEnv(S[i])) { var dx = onFrame(c, nearStep(G, M, d.div, S[i].inPoint)) - S[i].inPoint; if (Math.abs(dx) > 0.0001) { S[i].startTime += dx; out.layers++; } any = true; } if (!any) fail("Select keys, or layers, to move them to the beat."); } return out;
    });
  };
  // ---------- Envelopes ----------
  function envMark(L, v) { if (v !== undefined) { L.comment = L.comment.replace(/\s*MFEN:"[^"]*"/, "") + " MFEN:\"" + v + "\""; return v; } var m = /MFEN:"([^"]*)"/.exec(L.comment); return m ? m[1] : "x---"; }
  function envWire(L, list) { var i, n = [["Level", "level"], ["Count", "count"], ["Smooth Count", "smooth"]]; for (i = 0; i < 3; i++) expr(find(L, n[i][0]).property(1), SG.env[n[i][1]].replace("@P@", str(list))); }
  // range: only the hits between two moments change.
  function envHits(L, H, range) { var p = find(L, "Hits").property(1), T = [], V = [], i; for (i = p.numKeys; i >= 1; i--) if (!range || (p.keyTime(i) >= range[0] - 0.0005 && p.keyTime(i) < range[1])) p.removeKey(i); for (i = 0; i < H.length; i++) { T.push(H[i][0]); V.push(Math.round(H[i][1] * 1000) / 10); } if (T.length) p.setValuesAtTimes(T, V); for (i = 1; i <= p.numKeys; i++) p.setInterpolationTypeAtKey(i, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); }
  var ENVS = { every: "Every", steps: "Steps per Beat", units: "Units", offset: "Offset", a: "Attack", d: "Decay", s: "Sustain %", r: "Release", g: "Gate", c: "Curve", strength: "Strength %", from: "From", to: "To", trigger: "Trigger" };
  function envOf(c, id) { var L = byId(c, id); if (!L || !isEnv(L)) fail("That Envelope is not in this composition."); return L; }
  function envApply(c, L, d) { var k; for (k in ENVS) if (ENVS.hasOwnProperty(k) && d[k] !== undefined) find(L, ENVS[k]).property(1).setValue(d[k]); if (d.hits) envHits(L, d.hits, d.range); if (d.part) L.comment = L.comment.replace(/\s*MFEP:\w+/, "") + " MFEP:" + d.part; if (d.pattern !== undefined) { envMark(L, d.pattern); envWire(L, d.list); } }
  api.envMake = function (d) {
    needJS(); var c = comp(), G = gridOf(c), M = null, i, S = c.selectedLayers; for (i = 0; i < S.length; i++) if (!isGrid(S[i]) && !isEnv(S[i]) && S[i].property("ADBE Marker").numKeys) M = S[i]; return undo("envelope", function () { return quiet(c, function () {
      var L = guideNull(c, d.name); slider(L, "Level", 0); menu(L, "Trigger", SG.triggers, d.trigger); ensure(L, "Beat Grid", "ADBE Layer Control"); if (G) find(L, "Beat Grid").property(1).setValue(G.index); slider(L, "Every", 1); slider(L, "Steps per Beat", 4); ensure(L, "Marker Layer", "ADBE Layer Control"); if (d.trigger === 4 && M) find(L, "Marker Layer").property(1).setValue(M.index); slider(L, "Hits", 0); menu(L, "Units", ["Beats", "Seconds"], G ? 1 : 2); slider(L, "Offset", 0);
      slider(L, "Attack", 0); slider(L, "Decay", 0.5); slider(L, "Sustain %", 0); slider(L, "Release", 0); slider(L, "Gate", 0); slider(L, "Curve", 50); slider(L, "Strength %", 100); slider(L, "From", 0); slider(L, "To", 100); slider(L, "Count", 0); slider(L, "Smooth Count", 0);
      if (d.hits) envHits(L, d.hits); envMark(L, d.pattern); envWire(L, d.list); envApply(c, L, { d: d.d, trigger: d.trigger, part: d.part }); if (G) L.moveAfter(G); return { id: L.id, name: L.name, markers: M ? M.name : "", grid: !!G };
    }); });
  };
  api.envSet = function (d) { var c = comp(), L = envOf(c, d.id); undo("envelope", function () { envApply(c, L, d); }); return {}; };
  api.envSelect = function (d) { var c = comp(), L = envOf(c, d.id); undo("select", function () { only(c, [L]); }); return {}; };
  // ---------- What an Envelope moves ----------
  var LINK = "// Motion Fields Beat Link\n";
  function pathOf(p) { var a = [], d = p.propertyDepth, q = p; while (d > 0) { a.unshift(q.propertyIndex); q = q.parentProperty; d--; } return { layer: q.id, way: a }; }
  function follow(c, w) { var p = byId(c, w.layer), i; for (i = 0; i < w.way.length; i++) p = p.property(w.way[i]); return p; }
  function amountName(p) { var q = p.parentProperty; return "Beat - " + (q && q.isEffect && q.numProperties <= 3 ? q.name : p.name); }
  function linkOf(p) { if (p.expression.indexOf(LINK) !== 0) return null; var m = /var A=effect\("((?:[^"\\]|\\.)*)"\)/.exec(p.expression); return m ? m[1].replace(/\\(.)/g, "$1") : ""; }
  // How much a property moves by default. smooth: it goes on with every hit instead of coming back.
  function howMuch(p, v, go) { var m = p.matchName; if (/Scale$/.test(m)) return 20; if (/Rotat|Orientation|Angle/.test(m)) return go ? 90 : 15; if (/Opacity/.test(m)) return -Math.min(100, Math.max(50, v)); if (v instanceof Array) return Math.max(10, Math.round(Math.abs(v[0]) * 0.2)); if (p.hasMax && p.hasMin && p.maxValue - p.minValue <= 1000) return (p.maxValue - v > v - p.minValue ? 1 : -1) * Math.round((p.maxValue - p.minValue) * 0.3 * 100) / 100; return v ? Math.round(Math.abs(v) * 0.5 * 100) / 100 : 50; }
  api.beatLink = function (d) {
    needJS(); var c = comp(), E = envOf(c, d.id), P = c.selectedProperties, W = [], i, T = PropertyValueType, out = { count: 0, busy: 0, names: [] }, y; for (i = 0; i < P.length; i++) { if (P[i].propertyType !== PropertyType.PROPERTY || !P[i].canSetExpression) continue; y = P[i].propertyValueType; if (y !== T.OneD && y !== T.TwoD && y !== T.ThreeD && y !== T.TwoD_SPATIAL && y !== T.ThreeD_SPATIAL && y !== T.COLOR) continue; W.push(pathOf(P[i])); } if (!W.length) fail("Click the names of one or more properties in the timeline first, such as Scale.");
    return undo("link to the beat", function () {
      for (i = 0; i < W.length; i++) {
        var p = follow(c, W[i]), L = byId(c, W[i].layer), y = p.propertyValueType, col = y === T.COLOR, spot = y === T.TwoD_SPATIAL || y === T.ThreeD_SPATIAL, old = linkOf(p), v, n, A, h, z; if (col && d.go) { out.busy++; continue; } if (p.expression !== "" && old === null) { out.busy++; continue; } if (L.index === E.index) { out.busy++; continue; }
        v = p.valueAtTime(c.time, true); h = spot ? [0, -Math.round(c.height * 0.06)].concat(v.length > 2 ? [0] : []) : howMuch(p, v, d.go); n = old || amountName(p);
        if (!old && fxs(L)) { z = 1; while (find(L, z > 1 ? n + " " + z : n)) z++; if (z > 1) n += " " + z; } if (fxs(L)) { if (!find(L, n)) { control(L, n, col ? "ADBE Color Control" : spot ? (v.length > 2 ? "ADBE Point3D Control" : "ADBE Point Control") : "ADBE Slider Control", col ? [1, 1, 1, 1] : h); p = follow(c, W[i]); } A = 'effect("' + quote(n) + '")(1).value'; if (d.offset && !find(L, n + " Offset")) { slider(L, n + " Offset", d.offset); p = follow(c, W[i]); } } else A = str(h);
        var src = 'thisComp.layer("' + quote(E.name) + '").effect("' + (d.go ? "Smooth Count" : "Level") + '")(1)' + (fxs(L) && find(L, n + " Offset") ? '.valueAtTime(time-effect("' + quote(n) + ' Offset")(1).value*thisComp.frameDuration)' : ".value") + (d.go ? "" : "/100");
        expr(p, LINK + "var A=" + A + ",K=0,V=value,r=[],i;try{K=" + src + ";}catch(x){}" + (y === T.OneD ? "V+A*K;" : col ? "K=Math.max(0,Math.min(1,K));for(i=0;i<3;i++)r.push(V[i]+(A[i]-V[i])*K);r.push(V[3]);r;" : spot ? "for(i=0;i<V.length;i++)r.push(V[i]+(A[i]||0)*K);r;" : "for(i=0;i<V.length;i++)r.push(V[i]+A*K);r;")); out.count++; out.names.push(n);
      } return out;
    });
  };
  // ---------- Graph: a curve that gives values ----------
  function isGraph(L) { return L instanceof ShapeLayer && !!find(L, "Reads") && !!find(L, "Position %"); }
  function graphOf(c, id) { var L = byId(c, id); if (!L || !isGraph(L)) fail("That Graph is not in this composition."); return L; }
  function graphCurve(L, name) { var P = L.property("ADBE Root Vectors Group").property("Graph").property("ADBE Vectors Group").property("Curve").property("ADBE Vector Shape"), C = SG.graph.curves[name], W = amount(L, "Width", 600), H = amount(L, "Height", 300), s = new Shape(), v = [], a = [], b = [], i, q; for (i = 0; i < C.length; i++) { q = C[i]; v.push([(q[0] - 0.5) * W, (0.5 - q[1]) * H]); a.push([q[2] * W, -q[3] * H]); b.push([q[4] * W, -q[5] * H]); } s.vertices = v; s.inTangents = a; s.outTangents = b; s.closed = false; if (P.numKeys) P.setValueAtTime(L.containingComp.time, s); else P.setValue(s); }
  api.graphAdd = function (d) {
    needJS(); var c = comp(); return undo("graph", function () { return quiet(c, function () {
      var L = c.layers.addShape(), W = Math.round(c.width * 0.6), H = Math.round(c.height * 0.25), R, g; L.name = fresh(c, "Graph"); L.guideLayer = true; L.label = 1; tf(L, "Position").setValue([c.width / 2, c.height - H * 0.7]); menu(L, "Reads", SG.graph.reads, d.reads || 1); slider(L, "Width", W); slider(L, "Height", H); slider(L, "From", 0); slider(L, "To", 100); slider(L, "Shift %", 0); control(L, "Loop", "ADBE Checkbox Control", 0); slider(L, "Length", 2); slider(L, "Position %", 0); slider(L, "Value", 0);
      curveIn(L, "Graph", [[0, 0], [1, 0]], null, null, false, 1); graphCurve(L, d.curve || "Hill"); R = L.property("ADBE Root Vectors Group"); R.addProperty("ADBE Vector Group"); g = R.property(R.numProperties); g.name = "Box"; g = g.property("ADBE Vectors Group"); g.addProperty("ADBE Vector Shape - Rect"); g.property(1).property("ADBE Vector Rect Size").expression = '[Math.max(1,effect("Width")(1)),Math.max(1,effect("Height")(1))];'; line(g, 1.5, 55); g.addProperty("ADBE Vector Graphic - Fill"); g = g.property(g.numProperties); g.property("ADBE Vector Fill Color").setValue(BLUE); g.property("ADBE Vector Fill Opacity").setValue(4);
      expr(find(L, "Value").property(1), SG.graph.now); return { id: L.id, name: L.name };
    }); });
  };
  api.graphSet = function (d) { var c = comp(), L = graphOf(c, d.id); undo("graph", function () { if (d.curve) graphCurve(L, d.curve); if (d.name) setNow(c, find(L, d.name).property(1), d.value); }); return {}; };
  api.graphSelect = function (d) { var c = comp(), L = graphOf(c, d.id); undo("select", function () { only(c, [L]); }); return {}; };
  // what: a property of every selected layer, or nothing for the ones chosen in the timeline.
  var GRAPHS = { scale: "Scale", height: "Scale", rotation: "Rotate Z", opacity: "Opacity", y: "Position" };
  api.graphLink = function (d) {
    needJS(); var c = comp(), E = graphOf(c, d.id), P = [], W = [], i, T = PropertyValueType, out = { count: 0, busy: 0, names: [] }, S = c.selectedLayers, y, ids = [], at = {}; if (d.what) { for (i = 0; i < S.length; i++) if (!isGraph(S[i]) && tf(S[i], GRAPHS[d.what])) P.push(tf(S[i], GRAPHS[d.what])); if (!P.length) fail("Select the layers that will follow the Graph."); } else P = c.selectedProperties;
    for (i = 0; i < P.length; i++) { if (P[i].propertyType !== PropertyType.PROPERTY || !P[i].canSetExpression) continue; y = P[i].propertyValueType; if (y !== T.OneD && y !== T.TwoD && y !== T.ThreeD && y !== T.TwoD_SPATIAL && y !== T.ThreeD_SPATIAL && y !== T.COLOR) continue; W.push(pathOf(P[i])); } if (!W.length) fail("Click the names of one or more properties in the timeline first, such as Scale.");
    for (i = 0; i < W.length; i++) if (at[W[i].layer] === undefined) { at[W[i].layer] = 0; ids.push(byId(c, W[i].layer)); } ids.sort(function (a, b) { return a.index - b.index; }); for (i = 0; i < ids.length; i++) at[ids[i].id] = ids.length > 1 ? Math.round(i / (ids.length - 1) * 10000) / 100 : 50;
    return undo("link to the graph", function () { return quiet(c, function () {
      for (i = 0; i < W.length; i++) {
        var p = follow(c, W[i]), L = byId(c, W[i].layer), y = p.propertyValueType, col = y === T.COLOR, spot = y === T.TwoD_SPATIAL || y === T.ThreeD_SPATIAL, many = !col && y !== T.OneD, old = linkOf(p), v, n, h, z; if (isGraph(L) || !fxs(L) || (p.expression !== "" && old === null)) { out.busy++; continue; }
        v = p.valueAtTime(c.time, true); h = spot ? [0, -Math.round(c.height * 0.2)] : many ? [howMuch(p, v), howMuch(p, v)] : howMuch(p, v); if (/Scale$/.test(p.matchName)) h = [d.what === "height" ? 0 : 100, 100]; if (/Opacity/.test(p.matchName)) h = -100; if (/Rotate/.test(p.matchName)) h = 90; while (h instanceof Array && h.length < v.length) h.push(0); n = old || amountName(p).replace("Beat - ", "Graph - "); if (!old) { z = 1; while (find(L, z > 1 ? n + " " + z : n)) z++; if (z > 1) n += " " + z; }
        slider(L, "Graph Order %", at[L.id]); if (!find(L, n)) control(L, n, col ? "ADBE Color Control" : many ? (v.length > 2 ? "ADBE Point3D Control" : "ADBE Point Control") : "ADBE Slider Control", col ? [1, 1, 1, 1] : h); p = follow(c, W[i]);
        expr(p, LINK + 'var A=effect("' + quote(n) + '")(1).value,K=0,V=value,r=[],i;try{' + SG.graph.value.replace("@E@", quote(E.name)).replace("@Q@", /ADBE Position/.test(p.matchName) ? "value" : "position.value").replace("@I@", "Graph Order %") + "}catch(x){}" + (y === T.OneD ? "V+A*K;" : col ? "K=Math.max(0,Math.min(1,K));for(i=0;i<3;i++)r.push(V[i]+(A[i]-V[i])*K);r.push(V[3]);r;" : "for(i=0;i<V.length;i++)r.push(V[i]+(A[i]||0)*K);r;")); out.count++; out.names.push(n);
      } return out;
    }); });
  };
  api.graphText = function (d) { needJS(); var c = comp(), E = graphOf(c, d.id), S = c.selectedLayers, i, n = 0, busy = 0; return undo("letters on the graph", function () { for (i = 0; i < S.length; i++) if (S[i] instanceof TextLayer) { var p = S[i].property("ADBE Text Properties").property("ADBE Text Document"); if (p.expression !== "" && p.expression.indexOf("// Motion Fields Beat Letters") !== 0) { busy++; continue; } if (!find(S[i], "Graph - Letter Size %")) slider(S[i], "Graph - Letter Size %", 150); p = S[i].property("ADBE Text Properties").property("ADBE Text Document"); expr(p, SG.graph.letters.replace("@E@", quote(E.name))); n++; } if (!n) fail(busy ? "That text already has an expression." : "Select a text layer."); return { count: n }; }); };
  // ---------- Spring: from two keys to a wobble with a key at each peak ----------
  var springs = null;
  api.springKeys = function (d) { // size: how far it goes past, in %. turns: how many times. beats: when it stops, or 0 for the next key
    var c = comp(), P = c.selectedProperties, i, j, k, f = 1 / c.frameRate, G = d.beats ? needGrid(c) : null, M = G ? gridMath(G) : null, out = { count: 0, keys: 0, tight: 0 }, N = Math.max(1, Math.min(12, Math.round(d.turns))), S; if (!springs) springs = eval("(function(){" + SG.spring + "return SPRING;})()"); S = springs(d.size / 100, N);
    return undo("spring", function () {
      for (i = 0; i < P.length; i++) {
        var p = P[i], K, t = [], v = [], T, E, D, V, A, ease, y, dim, gone = 0, next, done = []; if (p.propertyType !== PropertyType.PROPERTY || !p.numKeys || p.selectedKeys.length < 2) continue; y = p.propertyValueType; if (y === PropertyValueType.CUSTOM_VALUE || y === PropertyValueType.SHAPE || y === PropertyValueType.TEXT_DOCUMENT || y === PropertyValueType.MARKER || y === PropertyValueType.NO_VALUE || y === PropertyValueType.COLOR) continue;
        K = p.selectedKeys; for (j = 0; j < K.length; j++) { t.push(p.keyTime(K[j])); v.push(p.keyValue(K[j])); } dim = y === PropertyValueType.TwoD || y === PropertyValueType.ThreeD ? v[0].length : 1; next = K[K.length - 1] < p.numKeys ? p.keyTime(K[K.length - 1] + 1) - f : c.duration; function eases(x) { var o = [], q; for (q = 0; q < dim; q++) o.push(new KeyframeEase(0, Math.max(0.1, Math.min(100, x)))); return o; }
        for (j = K.length - 2; j >= 0; j--) {
          T = t[j]; E = t[j + 1]; if (M) E = onFrame(c, M.at(M.pos(T) + d.beats)); if (j < K.length - 2) E = Math.min(E, t[j + 1]); else E = Math.min(E, next); D = E - T; if (D < f * 1.5) { out.tight++; continue; } var n = Math.max(1, Math.min(N, Math.floor(D / f / 1.5))), s = n === N ? S : springs(d.size / 100, n); if (n < N) out.tight++;
          if (j === K.length - 2 && Math.abs(E - t[j + 1]) > f / 2) p.removeKey(p.nearestKeyIndex(t[j + 1]));
          for (k = 1; k <= n; k++) { A = T + s.keys[k][0] * D; if (D / n >= f * 2.5) A = onFrame(c, A); if (v[j] instanceof Array) { V = []; for (var q = 0; q < v[j].length; q++) V.push(v[j][q] + (v[j + 1][q] - v[j][q]) * s.keys[k][1]); } else V = v[j] + (v[j + 1] - v[j]) * s.keys[k][1]; p.setValueAtTime(A, V); done.push(A); }
          for (k = 0; k <= n; k++) { A = p.nearestKeyIndex(k ? done[done.length - n + k - 1] : T); p.setInterpolationTypeAtKey(A, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER); p.setTemporalEaseAtKey(A, k ? eases(s.into) : p.keyInTemporalEase(A), k < n ? eases(s.out) : eases(33.33)); if (y === PropertyValueType.TwoD_SPATIAL || y === PropertyValueType.ThreeD_SPATIAL) { p.setSpatialAutoBezierAtKey(A, false); p.setSpatialContinuousAtKey(A, false); V = v[0].length > 2 ? [0, 0, 0] : [0, 0]; p.setSpatialTangentsAtKey(A, V, V); } } out.keys += n;
        } out.count++;
      } if (!out.count) fail("Select two or more keys of a property first."); return out;
    });
  };
  // Without properties chosen, everything that follows a beat in the selected layers goes back to normal.
  api.beatUnlink = function () {
    var c = comp(), P = c.selectedProperties, W = [], i, S = c.selectedLayers, n = 0; for (i = 0; i < P.length; i++) if (P[i].propertyType === PropertyType.PROPERTY && P[i].canSetExpression && P[i].expression.indexOf("// Motion Fields Beat") === 0) W.push(pathOf(P[i]));
    if (!W.length) for (i = 0; i < S.length; i++) if (!isGrid(S[i]) && !isEnv(S[i])) eachBeat(S[i], function (p) { W.push(pathOf(p)); }); if (!W.length) fail("Nothing here follows an Envelope.");
    return undo("unlink", function () { var gone = [], k; for (i = 0; i < W.length; i++) { var p = follow(c, W[i]), a = linkOf(p); if (p.expression.indexOf("// Motion Fields Beat Letters") === 0) a = "Graph - Letter Size %"; p.expression = ""; n++; if (a) gone.push([W[i].layer, a]); } for (k = 0; k < gone.length; k++) { drop(byId(c, gone[k][0]), gone[k][1]); drop(byId(c, gone[k][0]), gone[k][1] + " Offset"); if (find(byId(c, gone[k][0]), "Graph Order %")) { a = 0; eachBeat(byId(c, gone[k][0]), function (p) { if (/Graph Order/.test(p.expression)) a++; }); if (!a) drop(byId(c, gone[k][0]), "Graph Order %"); } } return { count: n }; });
  };
  function eachBeat(L, f) { function go(g) { for (var i = 1; i <= g.numProperties; i++) { var p = null; try { p = g.property(i); } catch (e) { continue; } if (!p) continue; if (p.propertyType === PropertyType.PROPERTY) { if (p.canSetExpression && p.expression.indexOf("// Motion Fields Beat") === 0) f(p); } else if (p.numProperties) go(p); } } go(L); }
  // Each line of a text, or each word when there is one line, takes its turn.
  api.beatWords = function (d) { needJS(); var c = comp(), E = envOf(c, d.id), S = c.selectedLayers, i, n = 0, busy = 0; return undo("words on the beat", function () { for (i = 0; i < S.length; i++) if (S[i] instanceof TextLayer) { var p = S[i].property("ADBE Text Properties").property("ADBE Text Document"); if (p.expression !== "" && p.expression.indexOf("// Motion Fields Beat") !== 0) { busy++; continue; } expr(p, SG.words.replace("@E@", quote(E.name))); n++; } if (!n) fail(busy ? "That text already has an expression." : "Select a text layer. Each line is one state."); return { count: n }; }); };
  // Selected layers, one at a time. d.stay: each hit adds the next one.
  api.beatTurns = function (d) { needJS(); var c = comp(), E = envOf(c, d.id), S = c.selectedLayers, A = [], i, busy = 0; for (i = 0; i < S.length; i++) { if (isGrid(S[i]) || isEnv(S[i])) continue; var p = tf(S[i], "Opacity"); if (!p) continue; if (p.expression !== "" && p.expression.indexOf("// Motion Fields Beat") !== 0) { busy++; continue; } A.push(S[i]); } if (A.length < 2) fail(busy ? "The Opacity of those layers already has an expression." : "Select two or more layers."); return undo("turns", function () { for (i = 0; i < A.length; i++) expr(tf(A[i], "Opacity"), (d.stay ? SG.stay : SG.turns).replace("@E@", quote(E.name)).replace("@N@", A.length).replace("@I@", i)); return { count: A.length }; }); };
  // Audio Fields read the Level of any signal.
  api.beatField = function (d) { var c = comp(), E = envOf(c, d.id), S = c.selectedLayers, i, n = 0; return undo("link field", function () { for (i = 0; i < S.length; i++) if (isField(S[i]) && find(S[i], "Audio Signal")) { find(S[i], "Audio Signal").property(1).setValue(E.index); n++; } if (!n) fail("Select an Audio Field."); return { count: n }; }); };
  // Delay and Time Offset of a Cloner, written in beats. 0 goes back to frames.
  api.beatUnits = function (d) { needJS(); var c = comp(), G = needGrid(c), K = byId(c, d.id), n = d.name + " in Beats", e = K && find(K, d.name); if (!e) fail("That Cloner does not have " + d.name + "."); return undo("beats", function () { if (!d.beats) { find(K, d.name).property(1).expression = ""; drop(K, n); return {}; } slider(K, n, d.beats); expr(find(K, d.name).property(1), SG.units.replace("@G@", quote(G.name)).replace("@N@", quote(n))); return {}; }); };
  api.signalInfo = function () {
    var c = app.project ? app.project.activeItem : null, o = { comp: null, grid: null, envs: [], graphs: [], sel: [], props: 0, keys: 0 }, i, L, P, k, q; if (!(c instanceof CompItem)) return o; o.comp = c.name; o.fps = c.frameRate; o.area = [c.workAreaStart, c.workAreaStart + c.workAreaDuration, c.duration]; P = c.selectedProperties; for (i = 0; i < P.length; i++) if (P[i].propertyType === PropertyType.PROPERTY) { o.props++; if (P[i].numKeys) o.keys += P[i].selectedKeys.length; }
    for (i = 1; i <= c.numLayers; i++) {
      L = c.layer(i); if (isGraph(L)) { o.graphs.push({ id: L.id, name: L.name, picked: L.selected, reads: amount(L, "Reads"), from: amount(L, "From"), to: amount(L, "To"), shift: amount(L, "Shift %"), loop: amount(L, "Loop"), length: amount(L, "Length"), at: amount(L, "Position %") }); continue; } if (!L.nullLayer) continue; if (isGrid(L) && !o.grid) { q = find(L, "Sound").property(1).value; o.grid = { id: L.id, name: L.name, bpm: amount(L, "BPM"), first: amount(L, "First Beat"), bar: amount(L, "Beats per Bar"), swing: amount(L, "Swing %"), beats: find(L, "Beat").property(1).numKeys, marks: marksOf(L), sound: q && q <= c.numLayers ? c.layer(q).id : 0, soundName: q && q <= c.numLayers ? c.layer(q).name : "" }; }
      if (isEnv(L)) { q = { id: L.id, name: L.name, picked: L.selected, pattern: envMark(L), part: (/MFEP:(\w+)/.exec(L.comment) || [0, ""])[1], hits: find(L, "Hits").property(1).numKeys }; for (k in ENVS) if (ENVS.hasOwnProperty(k)) q[k] = amount(L, ENVS[k]); o.envs.push(q); }
    }
    P = c.selectedLayers; for (i = 0; i < P.length; i++) { L = P[i]; if (isGrid(L) || isEnv(L) || isGraph(L)) continue; q = { id: L.id, name: L.name, audio: isAudio(L), text: L instanceof TextLayer, marks: L.property("ADBE Marker").numKeys, field: isField(L) && !!find(L, "Audio Signal") }; if (isCloner(L)) q.cloner = { "Delay": amount(L, "Delay in Beats", 0), "Time Offset": find(L, "Time Offset") ? amount(L, "Time Offset in Beats", 0) : null }; o.sel.push(q); } return o;
  };

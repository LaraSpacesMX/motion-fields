  // ---------- Formations ----------
  // A Cloner whose clones stand on the drawings of other layers. Its data has "poses": [{how, n: layers, name, places}] in order, and "match".
  // The layers of a pose are in layer controls of the Cloner: "Pose 1", or "Pose 1 A", "Pose 1 B"… when it has several.
  function isFormation(L) { return isCloner(L) && data(L).mode === "Formation"; }
  function theFormation(c, id) { var K = theCloner(c, id); if (data(K).mode !== "Formation") fail("Select a Formation."); return K; }
  function poseName(i, k, n) { return "Pose " + (i + 1) + (n > 1 ? " " + (k < 26 ? String.fromCharCode(65 + k) : k + 1) : ""); }
  // The layers of each pose, as its controls have them now.
  function poseLayers(c, K, d) { var P = d.poses || [], out = [], i, k, a, e, n; for (i = 0; i < P.length; i++) { a = []; for (k = 0; k < (P[i].n || 0); k++) { e = find(K, poseName(i, k, P[i].n)); n = e ? e.property(1).value : 0; if (n > 0 && n <= c.numLayers && c.layer(n).index !== K.index) a.push(c.layer(n)); } out.push(a); } return out; }
  // Writes the poses again: list has {how, name, places, layers}.
  function posePut(K, d, list) {
    var i, k, e, n; for (i = fxs(K).numProperties; i >= 1; i--) if (/^Pose \d/.test(fxs(K).property(i).name)) fxs(K).property(i).remove(); d.poses = [];
    for (i = 0; i < list.length; i++) { n = list[i].layers.length; e = { how: list[i].how || 1, n: n }; if (list[i].places) { e.places = list[i].places; e.name = list[i].name; } d.poses.push(e); for (k = 0; k < n; k++) control(K, poseName(i, k, n), "ADBE Layer Control", list[i].layers[k].index); } data(K, d);
  }
  function poseList(c, K, d) { var P = d.poses || [], A = poseLayers(c, K, d), out = [], i; for (i = 0; i < P.length; i++) if (A[i].length || P[i].places) out.push({ how: P[i].how, name: P[i].name, places: P[i].places, layers: A[i] }); return out; }
  function loosen(p) { return p.numKeys > 0 || (p.expressionEnabled && !!p.expression); }
  function groupMoves(g, m) { var t = has(g, "ADBE Vector Transform Group"), n = ["Anchor", "Position", "Scale", "Rotation"], i; if (Math.abs(m[0] - 1) + Math.abs(m[1]) + Math.abs(m[2]) + Math.abs(m[3] - 1) + Math.abs(m[4]) + Math.abs(m[5]) > 0.0001) return true; if (t) for (i = 0; i < 4; i++) if (loosen(t.property("ADBE Vector " + n[i]))) return true; return false; }
  // The paths of a shape layer, each in its own space, with the matrix of its groups, the way to it and how it is painted.
  function poseWalk(g, m, t, way, moved, out, st) {
    var from = out.length, k, q, n, o, i, x; for (k = 1; k <= g.numProperties; k++) {
      q = g.property(k); n = q.matchName; if (!q.enabled || q.name === "Balloon Folds" || q.name === "Balloon Points") continue;
      if (n === "ADBE Vector Group") { x = groupMatrix(q, t); o = has(q, "ADBE Vector Transform Group"); poseWalk(q.property("ADBE Vectors Group"), mul(m, x), t, way === null || k > 99 || (o && Math.abs(o.property("ADBE Vector Skew").valueAtTime(t, false)) > 0.001) ? null : way * 100 + k, moved || groupMoves(q, x), out, st); }
      else if (n === "ADBE Vector Shape - Group") { o = q.property("ADBE Vector Shape").valueAtTime(t, false); if (o.vertices.length > 1) { i = way === null || k > 99 || way > 999999999 ? 0 : way * 100 + k; out.push({ v: o.vertices, i: o.inTangents, o: o.outTangents, c: o.closed, way: i, m: m, moved: moved ? 1 : 0, many: o.vertices.length > 24 && loosen(q.property("ADBE Vector Shape")) ? 1 : 0 }); } }
      else if (/^ADBE Vector Shape - /.test(n)) { x = { paths: [], ok: true, round: 0 }; walk({ numProperties: 1, property: function () { return q; } }, [1, 0, 0, 1, 0, 0], t, x); for (i = 0; i < x.paths.length; i++) out.push({ v: x.paths[i].v, i: x.paths[i].i, o: x.paths[i].o, c: true, way: 0, m: m }); }
      else if (n === "ADBE Vector Graphic - Fill" || n === "ADBE Vector Graphic - G-Fill") { st.fill++; x = has(q, "ADBE Vector Fill Rule"); for (i = from; i < out.length; i++) if (!out[i].fill) { out[i].fill = st.fill; out[i].rule = x ? x.value : 1; } }
      else if (n === "ADBE Vector Graphic - Stroke" || n === "ADBE Vector Graphic - G-Stroke") for (i = from; i < out.length; i++) out[i].stroke = 1;
    } return out;
  }
  function posePaths(c, L) {
    var t = c.time, out = [], i, k, G, s, mk; if (L instanceof TextLayer) { G = outlines(c, L); for (i = 0; i < G.length; i++) for (k = 0; k < G[i].paths.length; k++) out.push({ v: G[i].paths[k].v, i: G[i].paths[k].i, o: G[i].paths[k].o, c: true, way: 0, fill: i + 1, rule: 1 }); return out; }
    mk = L.property("ADBE Mask Parade"); if (mk && mk.numProperties) { for (k = 1; k <= mk.numProperties; k++) { s = mk.property(k).property("ADBE Mask Shape").valueAtTime(t, false); if (s.vertices.length > 1) out.push({ v: s.vertices, i: s.inTangents, o: s.outTangents, c: s.closed, way: -k, fill: s.closed ? 1 : 0, rule: 2 }); } return out; }
    if (L instanceof ShapeLayer) return poseWalk(L.property("ADBE Root Vectors Group"), [1, 0, 0, 1, 0, 0], t, 0, false, out, { fill: 0 });
    // A picture or a composition is what can be seen of it. The panel turns its transparency into outlines.
    try { G = L.source && L.source.mainSource instanceof SolidSource ? null : grid(c, L, 80, "alpha"); } catch (e) { G = null; } if (G && !/^(ff)+$/.test(G.d) && !/^(00)+$/.test(G.d)) return { alpha: { w: G.w, h: G.h, W: G.W, H: G.H, d: G.d } }; s = L.sourceRectAtTime(t, false); var Z = [0, 0]; return [{ v: [[s.left, s.top], [s.left + s.width, s.top], [s.left + s.width, s.top + s.height], [s.left, s.top + s.height]], i: [Z, Z, Z, Z], o: [Z, Z, Z, Z], c: true, way: 0, fill: 1, rule: 1 }];
  }
  // From the space of each layer to the space of the Formation.
  function poseMatrices(c, K, a) {
    var N = probe(c), out = [], i, k, E, P; try { for (k = 0; k < a.length; k++) { E = []; for (i = 0; i < 3; i++) { P = find(N, "P" + i).property(1); P.expression = "var A=thisComp.layer(" + a[k].index + "),B=thisComp.layer(" + K.index + "),p=[" + (i === 1 ? "100,0" : i === 2 ? "0,100" : "0,0") + "],w=A.toWorld(A.anchorPoint.value.length>2?[p[0],p[1],0]:p);w=B.fromWorld(B.anchorPoint.value.length>2?[w[0],w[1],w.length>2?w[2]:0]:[w[0],w[1]]);[w[0],w[1],0];"; E[i] = P.valueAtTime(c.time, false); } out.push([(E[1][0] - E[0][0]) / 100, (E[1][1] - E[0][1]) / 100, (E[2][0] - E[0][0]) / 100, (E[2][1] - E[0][1]) / 100, E[0][0], E[0][1]]); } } finally { var src = N.source; N.remove(); try { if (src && !src.usedIn.length) src.remove(); } catch (e) { } } return out;
  }
  // What the panel needs to work out the places.
  api.formationRead = function (d) {
    var c = comp(), K = d && d.id ? theFormation(c, d.id) : null, o = K ? data(K) : { poses: [] }, out = { count: K ? Math.max(1, Math.round(top(K, "Count", 120))) : 120, seed: K ? val(K, "Seed", 1) : 1, match: o.match || 1, w: c.width, h: c.height, poses: [] }, P, A, i, k, m, slot = 0, G, x, q; if (out.count > MOST) fail("A Formation can have up to " + MOST + " clones."); if (!K) return out;
    return undo("read poses", function () { P = o.poses || []; A = poseLayers(c, K, o); for (i = 0; i < P.length; i++) { G = { name: "", how: P[i].how || 1, layers: [] }; if (P[i].places) { G.name = P[i].name; G.places = P[i].places; out.poses.push(G); continue; } if (!A[i].length) fail("Pose " + (i + 1) + " has lost its layer. Remove it, or choose another layer in Effect Controls."); m = poseMatrices(c, K, A[i]); for (k = 0; k < A[i].length; k++) { slot++; G.name += (k ? ", " : "") + A[i][k].name; x = posePaths(c, A[i][k]); q = { slot: slot, control: poseName(i, k, P[i].n), m: m[k], paths: x.alpha ? [] : x }; if (x.alpha) q.alpha = x.alpha; G.layers.push(q); } out.poses.push(G); } return out; });
  };
  function poseFits(c, K, L) { var a = data(K).src, i; if (L.id === K.id || cloneOf(L) || isField(L) || isThread(L)) return false; for (i = 0; i < a.length; i++) if (a[i].id === L.id) return false; return L instanceof AVLayer || L instanceof ShapeLayer || L instanceof TextLayer; }
  // The selected layers become poses, in order, or one pose together. A Cloner, a Bento or places gives the places of its pieces.
  api.poseAdd = function (d) {
    var c = comp(), K = theFormation(c, d.id), o = data(K), s = c.selectedLayers, a = [], i, list, names = []; for (i = 0; i < s.length; i++) if (poseFits(c, K, s[i]) && (isBento(s[i]) || !bentoPart(s[i]))) a.push(s[i]); if (!a.length) fail("Select the layers that have the forms.");
    return undo("add pose", function () { return quiet(c, function () {
      list = poseList(c, K, o); var at = d.at === undefined ? list.length : d.at, add = [], P; if (d.places) add.push({ how: 1, name: a.length > 1 ? a.length + " layers" : a[0].name, places: placesOf(c, K, a), layers: [] }); else if (d.together) add.push({ how: 1, layers: a }); else for (i = 0; i < a.length; i++) { if (isBento(a[i])) add.push({ how: 1, name: a[i].name, places: placesOf(c, K, [a[i]]), layers: [] }); else if (isCloner(a[i])) add.push({ how: 1, name: a[i].name, places: placesOf(c, K, live(clonesOf(c, a[i]))), layers: [] }); else add.push({ how: 1, layers: [a[i]] }); }
      for (i = 0; i < add.length; i++) { names.push(add[i].name || add[i].layers[0].name); list.splice(at + i, 0, add[i]); for (var k = 0; k < add[i].layers.length; k++) { P = add[i].layers[k]; if (!P.parent) P.parent = K; P.enabled = false; } } posePut(K, o, list); only(c, [K]); return { count: list.length, added: names };
    }); });
  };
  // list: [{k: which one it was, how}]
  api.poseSet = function (d) {
    var c = comp(), K = theFormation(c, d.id), o = data(K); return undo("poses", function () { var was = poseList(c, K, o), list = [], i, k, used = {}; if (d.list) { for (i = 0; i < d.list.length; i++) { k = was[d.list[i].k]; if (!k) continue; used[d.list[i].k] = 1; k.how = d.list[i].how || k.how; list.push(k); } for (i = 0; i < was.length; i++) if (!used[i]) for (k = 0; k < was[i].layers.length; k++) { was[i].layers[k].enabled = true; if (was[i].layers[k].parent && was[i].layers[k].parent.index === K.index) was[i].layers[k].parent = null; } posePut(K, o, list); } if (d.match) { o.match = d.match; data(K, o); } return { count: (o.poses || []).length }; });
  };
  api.poseSelect = function (d) { var c = comp(), K = theFormation(c, d.id), a = poseLayers(c, K, data(K))[d.k] || []; undo("select pose", function () { for (var i = 0; i < a.length; i++) if (c.hideShyLayers && a[i].shy) a[i].shy = false; if (a.length) only(c, a); }); return { count: a.length }; };
  // Keys that go through every pose from the current time. hold and move are seconds. Eased, so a stop is a stop.
  api.poseKeys = function (d) {
    var c = comp(), K = theFormation(c, d.id), o = data(K), n = (o.poses || []).length, p = find(K, "Pose").property(1), t = c.time, i, N, k, E, f = 1 / c.frameRate; if (n < 2) fail("Add two poses or more."); return undo("pose keys", function () {
      while (p.numKeys) p.removeKey(p.numKeys); if (p.expression) p.expression = ""; if (find(K, "Loop")) find(K, "Loop").property(1).setValue(d.back ? 1 : 0); N = d.back ? n + 1 : n; function put(v) { k = p.addKey(Math.round(t / f) * f); p.setValueAtKey(k, v); E = [new KeyframeEase(0, 65)]; p.setTemporalEaseAtKey(k, E, E); } for (i = 1; i <= N; i++) { put(i); if (d.hold > f && i < N + (d.back ? 0 : 1)) { t += d.hold; put(i); } t += d.move; } only(c, [K]); return { keys: p.numKeys, end: p.keyTime(p.numKeys) };
    });
  };
  // For presets: the poses as they are now, in the space of the Formation.
  function poseSave(c, K, d) {
    var P = d.poses || [], A = poseLayers(c, K, d), out = [], i, k, j, m, x, o, q; for (i = 0; i < P.length; i++) { o = { how: P[i].how || 1, name: P[i].name || "", paths: [] }; if (P[i].places) { o.places = P[i].places; out.push(o); continue; } if (!A[i].length) continue; o.name = A[i][0].name; m = poseMatrices(c, K, A[i]); for (k = 0; k < A[i].length; k++) { x = posePaths(c, A[i][k]); if (x.alpha) fail(A[i][k].name + " is a picture, and presets only keep paths. Trace it, or give it a mask."); for (j = 0; j < x.length; j++) { q = { paths: [] }; addPath(q, x[j].v, x[j].i, x[j].o, mul(m[k], x[j].m || [1, 0, 0, 1, 0, 0])); q = q.paths[0]; o.paths.push({ v: q.v, i: q.i, o: q.o, c: x[j].c ? 1 : 0, f: x[j].fill ? k * 1000 + x[j].fill : 0, s: x[j].stroke ? 1 : 0, r: x[j].rule || 1 }); } } out.push(o); } return out;
  }
  function poseLoad(c, K, o, g) {
    var list = [], i, j, k, L, R, v, q, S, P, done, ink = [1, 1, 1, 1]; function big(a) { var r = [], n; for (n = 0; n < a.length; n++) r.push([a[n][0] * g, a[n][1] * g]); return r; }
    quiet(c, function () { for (i = 0; i < o.poses.length; i++) { P = o.poses[i]; if (P.places) { S = []; for (j = 0; j < P.places.length; j++) S.push([P.places[j][0] * g, P.places[j][1] * g, P.places[j][2]]); list.push({ how: P.how, name: P.name, places: S, layers: [] }); continue; }
      L = c.layers.addShape(); L.name = fresh(c, P.name || "Pose"); L.moveAfter(K); R = L.property("ADBE Root Vectors Group"); done = {}; for (j = 0; j < P.paths.length; j++) { q = P.paths[j]; if (q.f && done[q.f]) continue; R.addProperty("ADBE Vector Group"); v = R.property(R.numProperties).property("ADBE Vectors Group"); for (k = j; k < P.paths.length; k++) { if (k !== j && (!q.f || P.paths[k].f !== q.f)) continue; v.addProperty("ADBE Vector Shape - Group"); S = new Shape(); S.vertices = big(P.paths[k].v); S.inTangents = big(P.paths[k].i); S.outTangents = big(P.paths[k].o); S.closed = !!P.paths[k].c; v.property(v.numProperties).property("ADBE Vector Shape").setValue(S); } if (q.s) { v.addProperty("ADBE Vector Graphic - Stroke"); v.property(v.numProperties).property("ADBE Vector Stroke Color").setValue(ink); } if (q.f) { done[q.f] = 1; v.addProperty("ADBE Vector Graphic - Fill"); k = v.property(v.numProperties); k.property("ADBE Vector Fill Color").setValue(ink); k.property("ADBE Vector Fill Rule").setValue(q.r); } }
      L.parent = K; if (K.threeDLayer) L.threeDLayer = true; tf(L, "Anchor Point").setValue([0, 0]); tf(L, "Position").setValue([0, 0]); tf(L, "Scale").setValue([100, 100]); tf(L, "Rotate Z").setValue(0); L.enabled = false; list.push({ how: P.how, layers: [L] }); } q = data(K); q.match = o.match || 1; posePut(K, q, list); });
  }
  api.formationInfo = function () {
    var c = app.project ? app.project.activeItem : null, out = { comp: null, list: [], sel: [], three: false }, i, k, L, o, A, S, q, a, x; if (!(c instanceof CompItem)) return out; out.comp = c.name; S = c.selectedLayers;
    for (i = 1; i <= c.numLayers; i++) { L = c.layer(i); if (!isFormation(L)) continue; o = data(L); A = poseLayers(c, L, o); a = live(clonesOf(c, L)); q = { id: L.id, name: L.name, three: L.threeDLayer, picked: L.selected, count: a.length, want: Math.max(1, Math.round(top(L, "Count", 1))), match: o.match || 1, src: [], poses: [], still: 0, keys: find(L, "Pose") ? find(L, "Pose").property(1).numKeys : 0, pose: val(L, "Pose", 1), loop: val(L, "Loop", 0) }; for (k = 0; k < a.length; k++) { if (a[k].selected) q.picked = true; if (mark(a[k])) q.still++; } for (k = 0; k < o.src.length; k++) { x = byId(c, o.src[k].id); if (x && o.src[k].on !== 0) q.src.push(x.name); }
      for (k = 0; k < (o.poses || []).length; k++) { x = []; for (var j = 0; j < A[k].length; j++) { x.push(A[k][j].name); if (A[k][j].selected) q.near = true; } q.poses.push({ name: o.poses[k].places ? o.poses[k].name : x.join(", "), how: o.poses[k].how || 1, places: o.poses[k].places ? o.poses[k].places.length : 0, lost: !o.poses[k].places && !A[k].length ? 1 : 0 }); } out.list.push(q); }
    for (i = 0; i < S.length; i++) if (!cloneOf(S[i]) && !isFormation(S[i]) && (plain(S[i]) || isCloner(S[i]) || isBento(S[i]))) { out.sel.push({ id: S[i].id, name: S[i].name, cloner: isCloner(S[i]) ? 1 : 0 }); if (S[i].threeDLayer) out.three = true; } return out;
  };

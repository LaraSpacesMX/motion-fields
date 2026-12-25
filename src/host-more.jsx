
  // ---------- Audio ----------
  function signals(c) { var a = [], i; for (i = 1; i <= c.numLayers; i++) if (find(c.layer(i), "Raw Level")) a.push(c.layer(i)); for (i = 1; i <= c.numLayers; i++) if (isEnv(c.layer(i))) a.push(c.layer(i)); return a; }
  function ampKeys(L) { var E = fxs(L), i, best = null; if (!E) return null; for (i = 1; i <= E.numProperties; i++) { var p = E.property(i); if (p.matchName === "ADBE Slider Control" && p.property(1).numKeys > 5) best = p.property(1); } return best; }
  // The panel builds paths with forward slashes, which Windows also accepts.
  function diskPath(f) { return /windows/i.test($.os) ? f.fsName.replace(/\\/g, "/") : f.fsName; }
  function isAudio(L) { try { return !find(L, "Raw Level") && !find(L, "Level") && !find(L, "BPM") && ((L instanceof AVLayer && L.hasAudio) || !!(L.nullLayer && ampKeys(L))); } catch (e) { return false; } }
  // An audio layer gives its file, to be analyzed in the panel. The null made by Convert Audio to Keyframes gives its values.
  api.audioRead = function (d) { // d.id: a layer that is not selected
    var c = comp(), s = d && d.id ? [byId(c, d.id)] : c.selectedLayers, L = null, i, k, F = []; for (i = 0; i < s.length; i++) { if (!s[i]) continue; if (isAudio(s[i])) L = s[i]; if (isField(s[i])) F.push(s[i].id); } if (!L) fail("Select a layer with audio, or the null that Convert Audio to Keyframes creates.");
    var o = { comp: c.id, name: L.name, fps: c.frameRate, frames: Math.round(c.duration * c.frameRate), fields: F }, p = L.nullLayer ? ampKeys(L) : null;
    if (p) { o.values = []; for (k = 0; k < o.frames; k++) o.values.push(p.valueAtTime(k / o.fps, false)); return o; }
    try { o.file = diskPath(L.source.mainSource.file); } catch (e) { fail("Use the audio file itself, or run Animation > Keyframe Assistant > Convert Audio to Keyframes and select the null."); }
    o.start = L.startTime; o.stretch = L.stretch / 100; o.from = L.inPoint; o.to = L.outPoint; return o;
  };
  api.audioWrite = function (d) {
    needJS(); var c = comp(), i, k; return undo("audio signal", function () {
      var L = c.layers.addNull(c.duration), T = [], V = []; L.name = fresh(c, "Audio Signal - " + d.name); L.guideLayer = true; L.label = 1; slider(L, "Level", 0); slider(L, "Peak", d.peak); slider(L, "Floor", d.floor); slider(L, "Mid %", 50); slider(L, "Attack", 0); slider(L, "Release", 0.25); var R = slider(L, "Raw Level", 0).property(1);
      for (i = 0; i < d.values.length; i++) if (i === 0 || i === d.values.length - 1 || Math.abs(d.values[i] - d.values[i - 1]) > 0.0005 || Math.abs(d.values[i + 1] - d.values[i]) > 0.0005) { T.push(i / d.fps); V.push(d.values[i]); } R.setValuesAtTimes(T, V);
      for (k = 1; k <= R.numKeys; k++) R.setInterpolationTypeAtKey(k, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR);
      expr(find(L, "Level").property(1), LIVE.audio); var n = 0; for (i = 1; i <= c.numLayers; i++) if (isField(c.layer(i)) && find(c.layer(i), "Audio Signal")) { var p = find(c.layer(i), "Audio Signal").property(1), pick = false; for (k = 0; k < d.fields.length; k++) if (d.fields[k] === c.layer(i).id) pick = true; if (pick || p.value === 0) { p.setValue(L.index); n++; } }
      for (i = 1; i <= c.numLayers; i++) c.layer(i).selected = c.layer(i) === L; L.selected = true; return { name: L.name, fields: n };
    });
  };

  // ---------- Bake ----------
  var CH = ["Baked X", "Baked Y", "Baked Z", "Baked Rotation X", "Baked Rotation Y", "Baked Rotation", "Baked Scale", "Baked Opacity", "Baked Value"];
  // Whether any Field of a layer changes a property at all. Skipping the rest makes baking much faster.
  function acts(c, L, A) { var l = links(L), i, j, p, v; for (i = 0; i < l.length; i++) for (j = 0; j < A.length; j += 2) { p = find(c.layer(l[i]), A[j]); if (!p) continue; p = p.property(1); if (anim(p)) return true; v = p.value; if (v instanceof Array ? (v[0] !== 0 || v[1] !== 0 || v[2] !== 0) : v !== A[j + 1]) return true; } return false; }
  api.bakeRead = function () {
    var c = comp(), s = picked(c), out = { comp: c.id, start: c.workAreaStart, fps: c.frameRate, frames: Math.max(1, Math.round(c.workAreaDuration * c.frameRate)), layers: [], text: 0 }, i, f; for (i = 0; i < s.length; i++) {
      var L = s[i]; if (!usable(L) || !links(L).length || isBaked(L)) continue; if (!find(L, "Field Offset")) { out.text++; continue; } var O = find(L, "Field Offset").property(1), R = find(L, "Field Rotation").property(1), U = find(L, "Field Output").property(1), K = find(L, "Field Color").property(1), Z = tf(L, "Rotate Z"), o = { id: L.id, v: [], c: [] }, mv = acts(c, L, ["Push / Pull", 0, "Position", 0]), rt = acts(c, L, ["Rotation", 0, "Rotation X", 0, "Rotation Y", 0]), oz = rt || acts(c, L, ["Orient %", 0]), sc = acts(c, L, ["Scale %", 100, "Opacity %", 100]), cl = acts(c, L, ["Color Mix %", 0]), no = [0, 0, 0];
      for (f = 0; f < out.frames; f++) { var t = out.start + f / out.fps, a = mv ? O.valueAtTime(t, false) : no, b = rt ? R.valueAtTime(t, false) : no, u = sc ? U.valueAtTime(t, false) : [100, 100, 0], k = cl ? K.valueAtTime(t, false) : [1, 1, 1, 0]; o.v.push([a[0], a[1], a[2], b[0], b[1], oz ? Z.valueAtTime(t, false) - Z.valueAtTime(t, true) : 0, u[0], u[1], u[2]]); o.c.push([k[0], k[1], k[2], k[3]]); } out.layers.push(o);
    }
    if (!out.layers.length) fail(out.text ? "Native text stays live, letter by letter. Use Split letters to bake it." : "Select live layers that use a Field."); return out;
  };
  // Drift needs the Fields themselves, to follow each layer wherever it is carried.
  api.driftRead = function () {
    needJS(); var o = api.bakeRead(), c = comp(), i, k, f, N = null, R = { start: o.start, fps: o.fps, frames: o.frames }, seen = {}; o.range = R; o.comp = { id: c.id, w: c.width, h: c.height }; o.fields = [];
    undo("read fields", function () { keepSelection(c, function () { try { N = probe(c); var P = find(N, "P0").property(1); for (i = 0; i < o.layers.length; i++) { var x = o.layers[i], L = byId(c, x.id), l = links(L), n = moves2(L) ? R.frames : 1; x.three = L.threeDLayer; x.links = []; x.track = []; for (k = 0; k < l.length; k++) { var F = c.layer(l[k]); upgrade(F); x.links.push(F.id); if (!seen[F.id]) { seen[F.id] = 1; o.fields.push(readField(c, N, F, R, true)); } }
        P.expression = "var L=thisComp.layer(" + L.index + "),p=L.transform.position.value;if(L.hasParent)p=L.parent.toWorld(p);[p[0],p[1],p.length>2?p[2]:0];"; for (f = 0; f < n; f++) { var v = P.valueAtTime(R.start + f / R.fps, false); x.track.push([v[0], v[1], v[2], v[0] + 100, v[1], v[2], v[0], v[1] + 100, v[2]]); } x.seed = find(L, "Seed").property(1).value; x.strength = find(L, "Field Strength").property(1).value / 100; x.rot = tf(L, "Rotate Z").valueAtTime(R.start, true); } } finally { if (N) { var src = N.source; N.remove(); try { if (src && !src.usedIn.length) src.remove(); } catch (e) { } } } }); });
    return o;
  };
  function moves2(L) { var p = tf(L, "Position"); if (p.dimensionsSeparated) { if (anim(tf(L, "Position_0")) || anim(tf(L, "Position_1")) || (L.threeDLayer && anim(tf(L, "Position_2")))) return true; } else if (anim(p)) return true; return L.parent ? moves(L.parent) : false; }
  function smart(p, K) { var i, B = KeyframeInterpolationType.BEZIER, T = [], V = []; if (K.length === 1) { p.setValue(K[0][1]); return 1; } for (i = 0; i < K.length; i++) { T.push(K[i][0]); V.push(K[i][1]); } p.setValuesAtTimes(T, V); for (i = 1; i <= p.numKeys; i++) { p.setInterpolationTypeAtKey(i, B, B); p.setTemporalContinuousAtKey(i, false); p.setTemporalEaseAtKey(i, [new KeyframeEase(K[i - 1][2], 100 / 3)], [new KeyframeEase(K[i - 1][3], 100 / 3)]); } return K.length; }
  var GATE = 'var ps=1e9;try{ps=effect("Physics Start")(1).value;}catch(e){}';
  api.bakeWrite = function (d) {
    var c = comp(), i, k, n = 0; return undo("bake", function () { return quiet(c, function () {
        for (i = 0; i < d.layers.length; i++) { var y = byId(c, d.layers[i].id); if (y) { var hv = ["Field Offset", "Field Rotation", "Field Orient", "Field Output", "Field Color"]; for (k = 0; k < 5; k++) if (find(y, hv[k])) find(y, hv[k]).property(1).expression = ""; k = 1; while (find(y, "Field Signal " + k)) { drop(y, "Field Signal " + k); k++; } } }
      for (i = 0; i < d.layers.length; i++) {
        var x = d.layers[i], L = byId(c, x.id), g = []; if (!L) continue; control(L, "Baked", "ADBE Checkbox Control", 1); for (k = 0; k < 9; k++) { if (typeof x.k[k] === "number") g.push(String(x.k[k])); else { n += smart(slider(L, CH[k], 0).property(1), x.k[k]); g.push('effect("' + CH[k] + '")(1).value'); } }
        find(L, "Field Offset").property(1).expression = GATE + "time>=ps-0.0005?[0,0,0]:[" + g.slice(0, 3).join(",") + "];"; find(L, "Field Rotation").property(1).expression = GATE + "time>=ps-0.0005?[0,0,0]:[" + g.slice(3, 6).join(",") + "];"; find(L, "Field Orient").property(1).expression = ""; find(L, "Field Orient").property(1).setValue([0, 0, 0]); find(L, "Field Output").property(1).expression = "[" + g.slice(6).join(",") + "];";
        var C = find(L, "Field Color").property(1); C.expression = ""; if (x.c[0].length === 1) C.setValue(x.c[1][0]); else { C.setValuesAtTimes(x.c[0], x.c[1]); for (k = 1; k <= C.numKeys; k++) C.setInterpolationTypeAtKey(k, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR); n += C.numKeys; }
        k = 1; while (find(L, "Field Signal " + k)) { drop(L, "Field Signal " + k); k++; } if (!/ \[Baked\]$/.test(L.name)) L.name += " [Baked]";
      }
      tagFields(c); return { layers: d.layers.length, keys: n };
    }); });
  };
  function unbake(c, L) { var k; for (k = 0; k < 9; k++) drop(L, CH[k]); drop(L, "Baked"); L.name = L.name.replace(/ \[Baked\]$/, ""); var C = find(L, "Field Color"); if (C) clean(C.property(1)); wire(c, L); }
  function tagFields(c) { var i, j, n = {}, b = {}; for (i = 1; i <= c.numLayers; i++) if (usable(c.layer(i))) { var l = links(c.layer(i)), k = isBaked(c.layer(i)); for (j = 0; j < l.length; j++) { n[l[j]] = (n[l[j]] || 0) + 1; if (k) b[l[j]] = (b[l[j]] || 0) + 1; } } for (i = 1; i <= c.numLayers; i++) if (isField(c.layer(i))) { var F = c.layer(i), m = F.name.replace(/ \[Baked\]$/, ""); if (n[i] && b[i] === n[i]) m += " [Baked]"; if (F.name !== m) F.name = m; } }
  api.unbake = function () { needJS(); var c = comp(), s = picked(c), i, n = 0; return undo("back to live", function () { return quiet(c, function () { for (i = 0; i < s.length; i++) if (usable(s[i]) && isBaked(s[i])) { unbake(c, s[i]); n++; } if (!n) fail("Select baked layers."); tagFields(c); return { layers: n }; }); }); };

  // ---------- Motion inside a video ----------
  api.flowInfo = function (d) { var c = comp(), F = byId(c, d.field), m = F && find(F, "Map Layer"); if (!m) fail("Select a Map Field."); m = m.property(1).value; if (!m) fail("Choose a Map Layer in the Field first."); if (!app.project.file) fail("Save the project first: the vectors are stored next to it."); var L = c.layer(m); return { name: L.name, start: c.workAreaStart, fps: c.frameRate, frames: Math.round(c.workAreaDuration * c.frameRate), folder: diskPath(app.project.file.parent) + "/Motion Fields Vectors" }; };
  api.flowRead = function (d) { var c = comp(), F = byId(c, d.field), L = c.layer(find(F, "Map Layer").property(1).value), T = [], i; for (i = d.from; i < d.to; i++) T.push(d.start + i / d.fps); var g = undo("read video", function () { return keepSelection(c, function () { return grid(c, L, 64, "luma", T); }); }); if (!g) fail("After Effects could not read that layer. If it is text or a shape, precompose it."); return { w: g.w, h: g.h, all: g.all }; };
  api.flowWrite = function (d) {
    var c = comp(), F = byId(c, d.field), io = new ImportOptions(new File(d.first)); io.sequence = true; return undo("vector map", function () { return quiet(c, function () { var it = app.project.importFile(io); it.mainSource.conformFrameRate = d.fps; it.name = "Vectors - " + d.name; var L = c.layers.add(it); L.name = "Vectors - " + d.name + " [Baked]"; L.startTime = d.start; L.enabled = false; L.guideLayer = true; L.moveToEnd(); find(F, "Map Layer").property(1).setValue(L.index); find(F, "Direction").property(1).setValue(7); upgrade(F); find(F, "Smooth").property(1).setValue(0); if (d.top) find(F, "Drift Speed").property(1).setValue(Math.round(d.top * d.fps * find(F, "Width").property(1).value / d.w * tf(F, "Scale").value[0]) / 100); var i; for (i = 1; i <= c.numLayers; i++) c.layer(i).selected = c.layer(i) === F; F.selected = true; return { name: L.name }; }); });
  };

(function () { for (var z = app.project.numItems; z >= 1; z--) if (/^_spike |^0\d+ (file ok|text|hermite|A!|B!)|^0\d+   [TE]\//.test(app.project.item(z).name)) app.project.item(z).remove(); // only my own test items: live fields on solids, separated position, parented layer, 3D, native text; smart key accuracy
  var out = [], c, i, F, L;
  function T(L, n) { return L.property("ADBE Transform Group").property("ADBE " + n); }
  function run(n, a) { return MF.api[n](a || {}); }
  function sel(c, a) { for (var i = 1; i <= c.numLayers; i++) c.layer(i).selected = false; for (i = 0; i < a.length; i++) a[i].selected = true; }
  function lay(c, n) { for (var i = 1; i <= c.numLayers; i++) if (c.layer(i).name === n) return c.layer(i); }
  function sv(v) { try { if (v instanceof Array) { var a = []; for (var i = 0; i < v.length; i++) a.push(sv(v[i])); return a.join(","); } return "" + Math.round(v * 100) / 100; } catch (e) { return "NaN"; } }
  function dump(L) { function go(g, n) { for (var i = 1; i <= g.numProperties; i++) { var p = g.property(i); if (p.propertyType !== PropertyType.PROPERTY) { go(p, n + "/" + p.name); continue; } if (!p.canSetExpression || !(p.expressionEnabled || /Field|Seed/.test(n))) continue; var v; try { v = sv(p.valueAtTime(0, false)); } catch (e) { v = "!!" + e.message + p.expressionError; } out.push("  " + n + "/" + p.name + " = " + v); } } go(L.property("ADBE Transform Group"), "T"); go(L.property("ADBE Effect Parade"), "E"); }
  function cen(L, t) { var N = L.containingComp.layers.addNull(), e = N.property("ADBE Effect Parade").addProperty("ADBE Point3D Control"); N.moveToEnd(); e.property(1).expression = "var L=thisComp.layer(" + L.index + "),r=L.sourceRectAtTime(),v=L.toWorld([r.left+r.width/2,r.top+r.height/2,0].slice(0," + (L.threeDLayer ? 3 : 2) + "));[v[0],v[1],v.length>2?v[2]:0]"; var v = N.property("ADBE Effect Parade").property(1).property(1).valueAtTime(t, false); N.remove(); return "[" + sv(v) + "]"; }
  function fset(F, n, v) { F.effect(n)(1).setValue(v); }
  try {
    c = app.project.items.addComp("_spike solids", 1000, 1000, 1, 4, 30); c.openInViewer();
    var N = c.layers.addNull(); T(N, "Position").setValue([300, 300]); T(N, "Rotate Z").setValue(30); T(N, "Scale").setValue([50, 50]);
    var A = c.layers.addSolid([1, 1, 1], "A", 80, 80, 1); T(A, "Position").setValue([600, 500]); T(A, "Rotate Z").setValue(20); T(A, "Scale").setValue([150, 60]);
    var B = c.layers.addSolid([1, 1, 1], "B", 80, 80, 1); T(B, "Position").dimensionsSeparated = true; T(B, "Position_0").setValue(500); T(B, "Position_1").setValue(400);
    var P = c.layers.addSolid([1, 1, 1], "P", 80, 80, 1); P.setParentWithJump(N); T(P, "Position").setValue([200, 200]);
    var p0 = [cen(A, 0), cen(B, 0), cen(P, 0)]; sel(c, [A, B, P]); var r = run("addField", { type: 1 }); F = lay(c, r.name); T(F, "Position").setValue([500, 500]); fset(F, "Radius", 400); fset(F, "Inner Radius", 300); fset(F, "Push / Pull", 100); fset(F, "Rotation", 45); fset(F, "Scale %", 50); fset(F, "Opacity %", 40);
    out.push("base " + p0.join(" ") + " push " + [cen(A, 0), cen(B, 0), cen(P, 0)].join(" ") + " rot " + sv(T(A, "Rotate Z").valueAtTime(0, false)) + " sc " + sv(T(A, "Scale").valueAtTime(0, false)) + " op " + sv(T(A, "Opacity").valueAtTime(0, false)));
    fset(F, "Push / Pull", -1000); fset(F, "Rotation", 0); out.push("pull " + [cen(A, 0), cen(B, 0), cen(P, 0)].join(" "));
    T(F, "Scale").setValue([10, 10]); out.push("scaled " + cen(A, 0)); T(F, "Scale").setValue([100, 100]);
    sel(c, [A]); run("detach", {}); out.push("detached " + cen(A, 0) + " fx " + A.property("ADBE Effect Parade").numProperties);
  } catch (x) { out.push("A! " + x.message + " l" + x.line); }
  try {
    c = app.project.items.addComp("_spike 3D", 1000, 1000, 1, 4, 30); c.openInViewer(); var D = c.layers.addSolid([1, 1, 1], "D", 80, 80, 1); D.threeDLayer = true; T(D, "Position").setValue([600, 500, 50]); T(D, "Orientation").setValue([20, 30, 0]); T(D, "Rotate Y").setValue(40); T(D, "Rotate Z").setValue(25); T(D, "Scale").setValue([120, 80, 100]); sel(c, [D]); r = run("addField", { type: 4 }); F = lay(c, r.name); fset(F, "Width", 100); T(F, "Position").setValue([400, 500, 0]); fset(F, "Position", [30, -70, 200]); out.push("3D " + cen(D, 0));
  } catch (x) { out.push("B! " + x.message + " l" + x.line); }
  try {
    c = app.project.items.addComp("_spike text", 1600, 900, 1, 4, 30); c.openInViewer(); c.bgColor = [.79, .71, 1]; L = c.layers.addText("NOCHE VIVA"); var tp = L.property("ADBE Text Properties").property("ADBE Text Document"), td = tp.value; td.resetCharStyle(); td.fontSize = 200; td.fillColor = [.1, .08, .12]; td.applyFill = true; td.applyStroke = false; td.justification = ParagraphJustification.CENTER_JUSTIFY; tp.setValue(td); T(L, "Position").setValue([800, 520]);
    sel(c, [L]); r = run("addField", { type: 1 }); F = lay(c, r.name); T(F, "Position").setValue([560, 450]); fset(F, "Radius", 350); fset(F, "Push / Pull", 220); fset(F, "Rotation", 60); fset(F, "Color Mix %", 100); var n = L.property("ADBE Text Properties").property("ADBE Text Animators").numProperties; out.push("text animators " + n + " layers " + c.numLayers); c.openInViewer();
  } catch (x) { out.push("C! " + x.message + " l" + x.line); }
  try { // hermite: y = 100 + 40t + 900t^2 from 2 keys, separated dimensions
    var h = app.project.items.addComp("_spike keys", 1000, 1000, 1, 2, 30), S = h.layers.addSolid([1, 0, 0], "S", 50, 50, 1); T(S, "Position").dimensionsSeparated = true; var Y = T(S, "Position_1"); Y.setValuesAtTimes([0, 1], [100, 1040]); Y.setInterpolationTypeAtKey(1, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER); Y.setInterpolationTypeAtKey(2, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER); Y.setTemporalEaseAtKey(1, [new KeyframeEase(0, 100 / 3)], [new KeyframeEase(40, 100 / 3)]); Y.setTemporalEaseAtKey(2, [new KeyframeEase(1840, 100 / 3)], [new KeyframeEase(0, 100 / 3)]); var e = 0; for (i = 0; i <= 30; i++) { var t = i / 30; e = Math.max(e, Math.abs(Y.valueAtTime(t, false) - (100 + 40 * t + 900 * t * t))); } Y.setTemporalEaseAtKey(2, [new KeyframeEase(-1840, 100 / 3)], [new KeyframeEase(0, 100 / 3)]); out.push("hermite err " + e.toFixed(4) + " neg " + Y.keyInTemporalEase(2)[0].speed);
  } catch (x) { out.push("D! " + x.message + " l" + x.line); }
  try {
    c = app.project.items.addComp("_spike physics", 1600, 900, 1, 5, 30); c.openInViewer(); c.bgColor = [.79, .71, 1];
    function solid(n, x, y, w, h, col) { var S = c.layers.addSolid(col, n, w, h, 1); T(S, "Position").setValue([x, y]); return S; }
    var fl = solid("ramp", 500, 640, 700, 30, [.1, .08, .12]); T(fl, "Rotate Z").setValue(15); var b1 = solid("box", 400, 100, 120, 120, [1, .3, .2]);
    var m1 = solid("masked", 700, 50, 160, 160, [.2, .5, 1]); var ms = m1.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), sh = new Shape(); sh.vertices = [[80, 0], [160, 160], [0, 160]]; sh.closed = true; ms.property("ADBE Mask Shape").setValue(sh);
    var pn = c.layers.addNull(); T(pn, "Position").setValue([1000, 200]); T(pn, "Rotate Z").setValue(25); T(pn, "Scale").setValue([80, 80]); var pr = solid("parented", 1000, 200, 140, 90, [0, .6, .3]); pr.setParentWithJump(pn);
    var an = solid("animated", 200, 300, 90, 90, [.9, .7, 0]); T(an, "Position").setValuesAtTimes([0, 2], [[200, 300], [900, 100]]);
    var sp = c.layers.addShape(); sp.name = "ball"; var g = sp.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"); g.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([130, 130]); g.addProperty("ADBE Vector Graphic - Fill"); T(sp, "Position").setValue([1300, 150]);
    L = c.layers.addText("SPLIT"); td = L.property("ADBE Text Properties").property("ADBE Text Document").value; td.resetCharStyle(); td.fontSize = 180; td.fillColor = [.1, .08, .12]; td.applyFill = true; td.applyStroke = false; L.property("ADBE Text Properties").property("ADBE Text Document").setValue(td); T(L, "Position").setValue([1000, 480]); sel(c, [b1]); var rf = run("addField", { type: 1 }), Fz = lay(c, rf.name); fset(Fz, "Radius", 300); fset(Fz, "Inner Radius", 200); fset(Fz, "Push / Pull", 0); fset(Fz, "Position", [60, 40, 0]); fset(Fz, "Rotation", 30); sel(c, [L]); out.push("split " + run("split").letters + " letters"); var all = c.selectedLayers.slice(0); sel(c, all.concat([fl, b1, m1, pr, an, sp]));
    var t1 = new Date().getTime(), J = MF.run("physRead", null); out.push("read ms " + (new Date().getTime() - t1) + " layers after " + c.numLayers); var jf = new File(File($.fileName).parent.fsName + "/read.json"); jf.open("w"); jf.write(J); jf.close();
  } catch (x) { out.push("E! " + x.message + " l" + x.line); }
  var f = new File(File($.fileName).parent.fsName + "/result.txt"), ok = false; try { ok = f.open("w"); if (ok) { f.write(out.join("\n")); f.close(); } } catch (x) { } 
})();

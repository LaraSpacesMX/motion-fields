// Motion Fields: After Effects side (ExtendScript, ES3).
var MF = (function () {
  var LIVE = /*LIVE*/null;
  function str(x) {
    if (x === null || x === undefined) return "null";
    if (typeof x === "number") return isFinite(x) ? String(Math.round(x * 100000) / 100000) : "0";
    if (typeof x === "boolean") return x ? "true" : "false";
    if (typeof x === "string") { var s = "", c; for (var i = 0; i < x.length; i++) { c = x.charCodeAt(i); s += c < 32 || c > 126 || c === 34 || c === 92 ? "\\u" + ("0000" + c.toString(16)).slice(-4) : x.charAt(i); } return '"' + s + '"'; }
    var o = [], k;
    if (x instanceof Array) { for (k = 0; k < x.length; k++) o.push(str(x[k])); return "[" + o.join(",") + "]"; }
    for (k in x) if (x.hasOwnProperty(k)) o.push(str(String(k)) + ":" + str(x[k]));
    return "{" + o.join(",") + "}";
  }
  function fail(m) { var e = new Error(m); e.mf = true; throw e; }
  // front: the composition that is being changed while another one is in front of it. See away.
  var front = null; function comp() {
    if (front) return front; var c = app.project ? app.project.activeItem : null;
    if (!(c instanceof CompItem) || !c.selectedLayers.length) { var v = app.activeViewer; if (v && v.type === ViewerType.VIEWER_COMPOSITION) { v.setActive(); if (app.project.activeItem instanceof CompItem) c = app.project.activeItem; } }
    if (!(c instanceof CompItem)) fail("Open a composition first."); return c;
  }
  function has(g, n) { try { return g.property(n); } catch (e) { return null; } }
  // 2D matrix [a,b,c,d,e,f] for shape layer groups.
  function mul(m, n) { return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]; }
  function pt(m, p) { return [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]]; }
  function ve(m, p) { return [m[0] * p[0] + m[2] * p[1], m[1] * p[0] + m[3] * p[1]]; }
  function groupMatrix(g, t) {
    var tr = has(g, "ADBE Vector Transform Group"); if (!tr) return [1, 0, 0, 1, 0, 0];
    var a = tr.property("ADBE Vector Anchor").valueAtTime(t, false), p = tr.property("ADBE Vector Position").valueAtTime(t, false), s = tr.property("ADBE Vector Scale").valueAtTime(t, false), r = tr.property("ADBE Vector Rotation").valueAtTime(t, false) * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), x = s[0] / 100, y = s[1] / 100;
    return mul([c * x, n * x, -n * y, c * y, p[0], p[1]], [1, 0, 0, 1, -a[0], -a[1]]);
  }
  function addPath(out, v, i, o, m) { var V = [], I = [], O = [], k; for (k = 0; k < v.length; k++) { V.push(pt(m, v[k])); I.push(ve(m, i[k])); O.push(ve(m, o[k])); } out.paths.push({ v: V, i: I, o: O }); }
  // out.items, when it exists, gets where each path is: the numbers that lead to it, and the matrix of its groups.
  function walk(g, m, t, out, way) {
    way = way || []; for (var k = 1; k <= g.numProperties; k++) {
      var q = g.property(k), n = q.matchName, had = out.paths.length, hadO = out.open ? out.open.length : 0; if (!q.enabled || q.name === "Balloon Folds" || q.name === "Balloon Points") continue;
      if (n === "ADBE Vector Group") walk(q.property("ADBE Vectors Group"), mul(m, groupMatrix(q, t)), t, out, way.concat([k]));
      else if (n === "ADBE Vector Shape - Group") { var sh = q.property("ADBE Vector Shape").valueAtTime(t, false); if (sh.closed && sh.vertices.length > 1) addPath(out, sh.vertices, sh.inTangents, sh.outTangents, m); else if (sh.vertices.length > 1) { var op = { paths: [] }; addPath(op, sh.vertices, sh.inTangents, sh.outTangents, m); if (!out.open) out.open = []; out.open.push(op.paths[0]); } }
      else if (n === "ADBE Vector Shape - Rect") {
        var z = q.property("ADBE Vector Rect Size").valueAtTime(t, false), p = q.property("ADBE Vector Rect Position").valueAtTime(t, false), w = z[0] / 2, h = z[1] / 2, r = Math.min(q.property("ADBE Vector Rect Roundness").valueAtTime(t, false), w, h), e = r * 0.5523, u = p[0], y = p[1], O = [0, 0];
        if (r < 0.5) addPath(out, [[u - w, y - h], [u + w, y - h], [u + w, y + h], [u - w, y + h]], [O, O, O, O], [O, O, O, O], m);
        else addPath(out, [[u - w + r, y - h], [u + w - r, y - h], [u + w, y - h + r], [u + w, y + h - r], [u + w - r, y + h], [u - w + r, y + h], [u - w, y + h - r], [u - w, y - h + r]], [[-e, 0], O, [0, -e], O, [e, 0], O, [0, e], O], [O, [e, 0], O, [0, e], O, [-e, 0], O, [0, -e]], m);
      } else if (n === "ADBE Vector Shape - Ellipse") {
        var s = q.property("ADBE Vector Ellipse Size").valueAtTime(t, false), c = q.property("ADBE Vector Ellipse Position").valueAtTime(t, false), a = s[0] / 2, b = s[1] / 2, f = 0.5523;
        addPath(out, [[c[0] + a, c[1]], [c[0], c[1] + b], [c[0] - a, c[1]], [c[0], c[1] - b]], [[0, -b * f], [a * f, 0], [0, b * f], [-a * f, 0]], [[0, b * f], [-a * f, 0], [0, -b * f], [a * f, 0]], m);
        if (Math.abs(a - b) < 0.01) out.round++;
      } else if (n === "ADBE Vector Graphic - Fill") { if (!out.color) out.color = q.property("ADBE Vector Fill Color").valueAtTime(t, false); }
      else if (n === "ADBE Vector Graphic - Stroke") { out.width = Math.max(out.width || 0, q.property("ADBE Vector Stroke Width").valueAtTime(t, false)); if (!out.stroke) out.stroke = q.property("ADBE Vector Stroke Color").valueAtTime(t, false); }
      else if (n === "ADBE Vector Shape - Star") star(q, m, t, out);
      else if (n === "ADBE Vector Filter - Repeater") out.ok = false;
      if (out.items && n !== "ADBE Vector Group") { if (out.paths.length > had) out.items.push({ way: way.concat([k]), m: m }); else if (out.open && out.open.length > hadO) out.items.push({ way: way.concat([k]), m: m, open: true }); }
    }
  }
  function star(q, m, t, out) {
    function g(n) { return q.property("ADBE Vector Star " + n).valueAtTime(t, false); } var kind = q.property("ADBE Vector Star Type").value, n = Math.round(g("Points")), p = g("Position"), R = g("Outer Radius"), a0 = (g("Rotation") - 90) * Math.PI / 180, N = kind === 1 ? n * 2 : n, V = [], I = [], O = [], k, r = kind === 1 ? g("Inner Radius") : R, f = kind === 1 ? g("Inner Roundess") / 100 : 0, F = g("Outer Roundess") / 100;
    for (k = 0; k < N; k++) { var odd = kind === 1 && k % 2, x = odd ? r : R, a = a0 + k * 2 * Math.PI / N, e = 2 * Math.PI * x / (N * (kind === 1 ? 2 : 4)) * (odd ? f : F), c = Math.cos(a), s = Math.sin(a); V.push([p[0] + c * x, p[1] + s * x]); I.push([s * e, -c * e]); O.push([-s * e, c * e]); } addPath(out, V, I, O, m);
  }
  function vec3(v) { return [v[0], v[1], v.length > 2 ? v[2] : 0]; }
  function tf(L, n) { return L.property("ADBE Transform Group").property("ADBE " + n); }
  function fxs(L) { return L.property("ADBE Effect Parade"); }
  function find(L, n) { var E = fxs(L), e = null; if (!E) return null; try { e = E.property(n); } catch (x) { } return e && e.name === n ? e : null; }
  function ensure(L, n, m) { var e = find(L, n); if (e) return e; fxs(L).addProperty(m); e = fxs(L).property(fxs(L).numProperties); e.name = n; hush(L); return find(L, n); }
  function drop(L, n) { var e = find(L, n); if (e) e.remove(); }
  function byId(c, id) { for (var i = 1; i <= c.numLayers; i++) if (c.layer(i).id === id) return c.layer(i); return null; }
  function isField(L) { return L instanceof ShapeLayer && !!find(L, "Field Type"); }
  // 3D models (After Effects 24.4 and later) and meshes (26.3) do not accept effects, so Fields and physics move the null they are parented to.
  function isModel(L) { return isMesh(L) || (typeof ThreeDModelLayer !== "undefined" && L instanceof ThreeDModelLayer); }
  function modelOf(L) { if (!L.nullLayer) return null; var c = L.containingComp; for (var i = 1; i <= c.numLayers; i++) if (isModel(c.layer(i)) && c.layer(i).parent && c.layer(i).parent.index === L.index) return c.layer(i); return null; }
  // The null is made the first time a Field or physics needs it, where the model is, so nothing moves.
  function rig(L) {
    var c = L.containingComp, N, P = tf(L, "Position"), v = P.dimensionsSeparated ? [tf(L, "Position_0").valueAtTime(c.time, false), tf(L, "Position_1").valueAtTime(c.time, false), tf(L, "Position_2").valueAtTime(c.time, false)] : P.valueAtTime(c.time, false), q = L.parent;
    if (cloneOf(L)) return rigClone(c, L); N = c.layers.addNull(); N.source.name = N.name = L.name + " Control"; N.threeDLayer = true; N.moveBefore(L); if (q) N.setParentWithJump(q); tf(N, "Anchor Point").setValue([50, 50, 0]); tf(N, "Position").setValue(v); L.parent = N; return N;
  }
  function target(L, make) { if (!isModel(L)) return L; if (L.parent && modelOf(L.parent)) return L.parent; return make ? rig(L) : L; }
  function usable(L) { return (L instanceof AVLayer || L instanceof ShapeLayer || L instanceof TextLayer) && (!L.nullLayer || !!modelOf(L)) && !isField(L) && !isThread(L) && !isGraph(L) && !isWeb(L) && !isTrail(L) && !isCloner(L) && !bentoPart(L) && !rigPart(L) && !isRelief(L) && !isDeformer(L); }
  function picked(c, make) { var o = [], i, L, S = [], seen = {}; for (i = 0; i < c.selectedLayers.length; i++) { L = c.selectedLayers[i]; if (isCloner(L)) S = S.concat(kids(L)); else S.push(L); } for (i = 0; i < S.length; i++) { L = target(S[i], make); if (!seen[L.id]) { seen[L.id] = 1; o.push(L); } } return o; }
  var checked = {};
  function expr(p, s) { if (p.expression !== s) p.expression = s; if (s && !checked[p.matchName + s.length]) { checked[p.matchName + s.length] = 1; var m = ""; try { p.valueAtTime(0, false); } catch (e) { m = e.message; } m = p.expressionError || m; if (m) fail("Expression error on " + p.name + ": " + m.substr(0, 200)); } }
  function clean(p) { if (p.canSetExpression && p.expressionEnabled) p.expression = ""; while (p.numKeys) p.removeKey(p.numKeys); }
  function isBaked(L) { return !!find(L, "Baked"); }
  function isThread(L) { return L instanceof ShapeLayer && /MFTH/.test(L.comment); }
  function typeOf(L) { if (isMesh(L) && !L.parent) return "mesh"; if (isModel(L) || (L.nullLayer && modelOf(L))) return "model"; if (L instanceof TextLayer) return "text"; if (L instanceof ShapeLayer) return "shape"; if (L.nullLayer) return "null"; var m = has(L, "ADBE Mask Parade"); if (m && m.numProperties) return "mask"; try { if (L.source instanceof CompItem) return "comp"; if (L.source.mainSource instanceof SolidSource) return "solid"; if (L.source.mainSource.isStill) return "image"; return "video"; } catch (e) { return "layer"; } }
  function needJS() { if (app.project.expressionEngine !== "javascript-1.0") fail("Fields need the JavaScript expressions engine. Set it in File > Project Settings > Expressions."); }
  function keepSelection(c, f) { var ids = [], i; for (i = 0; i < c.selectedLayers.length; i++) ids.push(c.selectedLayers[i].id); try { return f(); } finally { for (i = 1; i <= c.numLayers; i++) { var on = false; for (var j = 0; j < ids.length; j++) if (ids[j] === c.layer(i).id) on = true; if (c.layer(i).selected !== on) c.layer(i).selected = on; } } }
  // While layers are being rewired, live Map Fields rest and nothing is selected. After Effects can lock up if a panel or the viewer samples an image in the middle of a script.
  var HUSH = 0; function quiet(c, f) {
    var rest = [], ids = [], shut = [], i, L; for (i = 1; i <= c.numLayers; i++) { L = c.layer(i); if (L.locked) { shut.push(L.id); L.locked = false; } if (L.selected) ids.push(L.id); if (!(L instanceof ShapeLayer) || !find(L, "Map Layer") || !find(L, "Enabled")) continue; var p = find(L, "Enabled").property(1); if (p.value === 1 && !p.numKeys && !p.expressionEnabled) rest.push(L); }
    for (i = 0; i < rest.length; i++) find(rest[i], "Enabled").property(1).setValue(0); for (i = 1; i <= c.numLayers; i++) if (c.layer(i).selected) c.layer(i).selected = false;
    HUSH++; try { return f(); } finally { HUSH--; for (i = 0; i < rest.length; i++) try { find(rest[i], "Enabled").property(1).setValue(1); } catch (e) { } var any = false; for (i = 1; i <= c.numLayers; i++) if (c.layer(i).selected) any = true; if (!any) for (i = 0; i < ids.length; i++) { L = byId(c, ids[i]); if (L) L.selected = true; } for (i = 0; i < shut.length; i++) { L = byId(c, shut[i]); if (L) L.locked = true; } }
  }
  // A new or changed property leaves its layer selected, and with many layers selected After Effects takes 30 times longer for every key and control. Inside quiet, what is done with a layer ends here.
  function hush(L) { if (HUSH && L.selected) L.selected = false; return L; }
  // After Effects keeps working on the open composition while a script runs, and every change waits for it. While many layers change, the smallest of the other compositions is in front.
  // It has to be opened before the undo group begins and closed after it ends: Undo breaks when the viewer changes inside a group.
  function away(c, f) {
    var T = null, t = c.time, i, q; for (i = 1; i <= app.project.numItems; i++) { q = app.project.item(i); if (q instanceof CompItem && q.id !== c.id && (!T || q.numLayers < T.numLayers)) T = q; } if (front || !T || app.project.activeItem !== c) return f();
    T.openInViewer(); front = c; try { return f(); } finally { front = null; c.openInViewer(); if (c.time !== t) c.time = t; }
  }
  function undo(n, f) { app.beginUndoGroup("Motion Fields: " + n); try { return f(); } finally { app.endUndoGroup(); } }
  var api = {};

  // ---------- Fields ----------
  var TYPES = LIVE.types;
  function control(L, n, m, v) { var e = ensure(L, n, m); if (v !== undefined) e.property(1).setValue(v); return e; }
  function slider(L, n, v) { return control(L, n, "ADBE Slider Control", v); }
  function menu(L, n, items, v) { fxs(L).addProperty("ADBE Dropdown Control"); var e = fxs(L).property(fxs(L).numProperties), p = e.property(1).setPropertyParameters(items); e = p.propertyGroup(1); e.name = n; find(L, n).property(1).setValue(v || 1); hush(L); }
  var STOPS = [[0.11, 0.06, 0.19, 1], [1, 0.29, 0.18, 1], [1, 0.89, 0.36, 1], [1, 1, 1, 1], [0.77, 0.69, 1, 1]];
  function colors(L, mode) { menu(L, "Color Mode", ["Solid", "2 Colors", "3 Colors", "5 Colors"], mode); for (var i = 0; i < 5; i++) control(L, "Color " + (i + 1), "ADBE Color Control", STOPS[i]); }
  function guide(L, ty, H) {
    var R = L.property("ADBE Root Vectors Group"), red = [1, 0.29, 0.18, 1];
    function q(n) { return 'effect("' + n + '")(1)'; }
    function ink(v, thin, fill) { var k = v.addProperty("ADBE Vector Graphic - Stroke"); k.property("ADBE Vector Stroke Color").setValue(red); k.property("ADBE Vector Stroke Width").setValue(thin ? 1.5 : 3); if (thin) k.property("ADBE Vector Stroke Opacity").setValue(65); if (fill) { var f = v.addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue(red); f.property("ADBE Vector Fill Opacity").setValue(fill); } }
    function group(name) { var g = R.addProperty("ADBE Vector Group"); g.name = name; return R.property(R.numProperties); }
    function part(name, kind, size, thin, fill) { var g = group(name), v = g.property("ADBE Vectors Group"), s = v.addProperty(kind === "o" ? "ADBE Vector Shape - Ellipse" : "ADBE Vector Shape - Rect"); s.property(kind === "o" ? "ADBE Vector Ellipse Size" : "ADBE Vector Rect Size").expression = size; ink(v, thin, fill); return R.property(R.numProperties); }
    function pts(name, a, closed, tan) { var g = group(name), v = g.property("ADBE Vectors Group"), s = new Shape(); s.vertices = a; if (tan) { s.inTangents = tan[0]; s.outTangents = tan[1]; } s.closed = closed; var P = v.addProperty("ADBE Vector Shape - Group"); P.name = "Curve"; v.property(1).property("ADBE Vector Shape").setValue(s); ink(v, false); return R.property(R.numProperties); }
    function hide(g, e) { g.property("ADBE Vector Transform Group").property("ADBE Vector Group Opacity").expression = e; }
    if (ty === 1 || ty === 2) { part("Radius", "o", "var r=" + q("Radius") + ";[r*2,r*2];", false, ty === 1 ? 8 : 0); part("Inner Radius", "o", "var r=" + q("Inner Radius") + ";[r*2,r*2];", ty === 1, 0); }
    else if (ty === 3 || ty === 7) { part("Bounds", "r", "[" + q("Width") + "," + q("Height") + "];", false, ty === 3 ? 8 : 3); if (ty === 3) part("Inner", "r", "var k=" + q("Inner %") + "/100;[" + q("Width") + "*k," + q("Height") + "*k];", true); }
    else if (ty === 4) { part("Length", "r", "[" + q("Width") + "," + H + "];", false, 5); part("Axis", "r", "[" + q("Width") + ",0];", true); var a = pts("Direction", [[-22, -16], [0, 0], [-22, 16]], false); a.property("ADBE Vector Transform Group").property("ADBE Vector Position").expression = "[" + q("Width") + "/2,0];"; }
    else if (ty === 8) { var g = group("Star"), v = g.property("ADBE Vectors Group"), s = v.addProperty("ADBE Vector Shape - Star"); s.property("ADBE Vector Star Type").setValue(1); s.property("ADBE Vector Star Points").expression = "Math.max(2,Math.round(" + q("Points") + "));"; s.property("ADBE Vector Star Outer Radius").expression = q("Radius") + ";"; s.property("ADBE Vector Star Inner Radius").expression = "Math.min(" + q("Radius") + "," + q("Inner Radius") + ");"; ink(v, false, 8); }
    else if (ty === 9) { var sp = pts("Spiral", [[0, 0], [10, 0]], false); sp.property("ADBE Vectors Group").property(1).property("ADBE Vector Shape").expression = "var R=" + q("Radius") + ".value,T=Math.max(0.1," + q("Turns") + ".value),n=Math.ceil(T*12),p=[],i=[],o=[],k;for(k=0;k<=n;k++){var a=k/n*T*2*Math.PI,r=R*k/n,h=T*2*Math.PI/n/3,dx=(R/(T*2*Math.PI)*Math.cos(a)-r*Math.sin(a))*h,dy=(R/(T*2*Math.PI)*Math.sin(a)+r*Math.cos(a))*h;p.push([r*Math.cos(a),r*Math.sin(a)]);i.push([-dx,-dy]);o.push([dx,dy]);}createPath(p,i,o,false);"; part("Radius", "o", "var r=" + q("Radius") + ";[r*2,r*2];", true, 5); }
    else if (ty === 10) { pts("Path", [[-H / 6, 60], [0, -60], [H / 6, 60]], false, [[[0, 0], [-H / 14, 0], [-H / 18, 0]], [[H / 18, 0], [H / 14, 0], [0, 0]]]); var wide = pts("Reach", [[0, 0], [10, 0]], false), wv = wide.property("ADBE Vectors Group"); wv.property(1).property("ADBE Vector Shape").expression = 'content("Path").content("Curve").path;'; wv.property(2).property("ADBE Vector Stroke Width").expression = q("Radius") + "*2;"; wv.property(2).property("ADBE Vector Stroke Opacity").setValue(8); wv.property(2).property("ADBE Vector Stroke Line Cap").setValue(2); }
    else if (ty === 11) { hide(part("Radius", "o", "var r=" + q("Radius") + ";[r*2,r*2];", false, 6), q("Shape") + "==1?100:0;"); hide(part("Bounds", "r", "[" + q("Width") + "," + q("Height") + "];", false, 6), q("Shape") + "==2?100:0;"); for (var w = 0; w < 3; w++) { var z = part("Wave " + (w + 1), "o", "var R=" + q("Shape") + "==2?Math.max(" + q("Width") + "," + q("Height") + ")/2:" + q("Radius") + ".value,r=(time*" + q("Wave Speed") + "+R*" + w + "/3)%R;if(" + q("Emit From") + "==2)r=R-r;[r*2,r*2];", true); hide(z, 'var l=0;try{l=effect("Audio Signal")(1).effect("Level")(1).value;}catch(e){}15+l*0.85;'); } }
    else pts("Icon", ty === 12 ? [[-36, 24], [-12, 24], [-12, 0], [12, 0], [12, -24], [36, -24]] : ty === 5 ? [[-40, 0], [-24, -22], [-8, 14], [8, -14], [24, 22], [40, 0]] : [[-28, -28], [28, -28], [28, 28], [-28, 28]], ty === 6);
  }
  function fresh(c, base) { var n = 1, name = base, used = true, i; while (used) { used = false; for (i = 1; i <= c.numLayers; i++) if (c.layer(i).name === name) used = true; if (used) name = base + " " + (++n); } return name; }
  api.addField = function (d) {
    needJS(); var c = comp(), sel = undo("control null", function () { return picked(c, true); }), targets = [], i, ty = d.type; if (!TYPES[ty - 1]) fail("Unknown Field type.");
    for (i = 0; i < sel.length; i++) if (usable(sel[i])) { if (isBaked(sel[i])) fail(sel[i].name + " is baked. Use Back to live first."); targets.push(sel[i]); }
    return undo("add field", function () { return quiet(c, function () {
      var name = fresh(c, TYPES[ty - 1] + " Field"), L = c.layers.addShape();
      L.name = name; L.guideLayer = true; L.label = 1; var three = false; for (i = 0; i < targets.length; i++) if (targets[i].threeDLayer) three = true; if (three) L.threeDLayer = true;
      var P = tf(L, "Position"); P.setValue(three ? [c.width / 2, c.height / 2, 0] : [c.width / 2, c.height / 2]);
      var m = Math.min(c.width, c.height);
      control(L, "Enabled", "ADBE Checkbox Control", 1);
      if (ty === 11) { ensure(L, "Audio Signal", "ADBE Layer Control"); menu(L, "Shape", ["Circle", "Box"], 1); menu(L, "Emit From", ["Center", "Edge"], 1); slider(L, "Wave Speed", Math.round(m * 1.2)); slider(L, "Start Radius", 0); slider(L, "Offset", 0); slider(L, "Fade %", 100); slider(L, "Ripples", 0); }
      if (ty === 12) { slider(L, "Steps", Math.max(2, targets.length)); slider(L, "Offset", 0); control(L, "Repeat", "ADBE Checkbox Control", 0); }
      if (ty < 3 || (ty > 7 && ty < 12)) slider(L, "Radius", Math.round(m * (ty === 9 || ty === 11 ? 0.55 : ty === 10 ? 0.18 : 0.4)));
      if (ty < 3 || ty === 8) slider(L, "Inner Radius", ty === 1 ? 0 : Math.round(m * (ty === 8 ? 0.17 : 0.2)));
      if (ty === 8) { slider(L, "Points", 5); slider(L, "Core %", 0); }
      if (ty === 9) { slider(L, "Turns", 3); slider(L, "Arm Width %", 60); }
      if (ty === 10) { slider(L, "Reach Start %", 0); slider(L, "Reach End %", 100); slider(L, "Reach Softness %", 10); }
      if (ty === 3 || ty === 7 || ty === 11) { slider(L, "Width", ty === 7 ? c.width : Math.round(m * (ty === 11 ? 1.2 : 0.6))); slider(L, "Height", ty === 7 ? c.height : Math.round(m * (ty === 11 ? 0.8 : 0.6))); if (three && ty !== 7) slider(L, "Depth", Math.round(m * 0.6)); }
      if (ty === 3) slider(L, "Inner %", 0); if (ty === 4) slider(L, "Width", Math.round(m * 0.4));
      if (ty === 5) { slider(L, "Noise Scale", 300); slider(L, "Speed", 0.5); slider(L, "Evolution", 0); }
      if (ty === 7) { ensure(L, "Map Layer", "ADBE Layer Control"); menu(L, "Map Time", ["Live", "First Frame"], 1); }
      slider(L, "Strength %", 100); menu(L, "Blend", ["Add", "Mask"], d.mask ? 2 : 1); control(L, "Invert", "ADBE Checkbox Control", 0);
      slider(L, "Min %", 0); slider(L, "Mid %", 50); slider(L, "Max %", 100); slider(L, "Mid Position %", 50); control(L, "Smooth", "ADBE Checkbox Control", ty === 11 ? 0 : 1);
      menu(L, "Direction", ty === 7 ? LIVE.directions : LIVE.directions.slice(0, 5), 1);
      slider(L, "Push / Pull", d.mask ? 0 : (ty <= 2 || ty === 8 ? Math.round(m * 0.2) : (ty === 5 || (ty > 8 && ty < 12) ? 120 : 0))); control(L, "Position", "ADBE Point3D Control", [0, d.mask ? 0 : (ty === 3 || ty === 4 || ty === 6 || ty === 7 || ty === 12 ? -150 : 0), 0]);
      slider(L, "Rotation", 0); if (three) { slider(L, "Rotation X", 0); slider(L, "Rotation Y", 0); } slider(L, "Scale %", 100); slider(L, "Opacity %", 100);
      slider(L, "Orient %", 0); slider(L, "Orient Angle", 0); slider(L, "Random %", 0); slider(L, "Seed", ty);
      slider(L, "Color Mix %", 0); colors(L, 3);
      slider(L, "Drift Speed", 0); slider(L, "Drift Return %", 0);
      slider(L, "Field Type", ty); guide(L, ty, Math.max(c.width, c.height) * (ty === 10 ? 1 : 1.5));
      if (ty === 11) { var sg = signals(c); if (sg.length) find(L, "Audio Signal").property(1).setValue(sg[0].index); }
      targets = attachAll(c, targets, [L], d.text); if (ty === 12) for (i = 0; i < targets.length; i++) if (!cloneOf(targets[i]) && find(targets[i], "Seed")) find(targets[i], "Seed").property(1).setValue(i + 1);
      if (targets.length && !three) { var x = 0, y = 0; for (i = 0; i < targets.length; i++) { var w = center(targets[i], c.time); x += w[0]; y += w[1]; } P.setValue([x / targets.length, y / targets.length]); }
      for (i = 1; i <= c.numLayers; i++) c.layer(i).selected = c.layer(i) === L; L.selected = true; return { id: L.id, name: L.name, targets: targets.length };
    }); });
  };
  // Fields made with version 1.0 get the controls that were added later.
  function upgrade(F) { if (find(F, "Wave Speed") && !find(F, "Offset")) { slider(F, "Start Radius", 0); slider(F, "Offset", 0); } if (!find(F, "Drift Speed")) { slider(F, "Drift Speed", 0); slider(F, "Drift Return %", 0); } if (find(F, "Color 1")) return; var o = ["Color Min", "Color Mid", "Color Max"], i, e, ty = find(F, "Field Type").property(1).value, v = []; for (i = 0; i < 3; i++) { e = find(F, o[i]); v.push(e ? e.property(1).value : STOPS[i]); if (e) e.remove(); } colors(F, 3); for (i = 0; i < 3; i++) find(F, "Color " + (i + 1)).property(1).setValue(v[i]); if (!find(F, "Direction")) menu(F, "Direction", ty === 7 ? LIVE.directions : LIVE.directions.slice(0, 5), 1); if (ty === 7 && !find(F, "Map Time")) menu(F, "Map Time", ["Live", "First Frame"], 1); }
  function baseColor(L) { try { return L.property("ADBE3D Para Mat Parade").property(1).property("ADBE3D Base Color"); } catch (e) { return null; } }
  // The control null has the effects; the mesh takes color and opacity from it.
  function meshWire(M, on) {
    if (!isMesh(M)) return; var B = baseColor(M), O = tf(M, "Opacity"), h = clonePart(O.expression), v = 'parent.effect("Field Output")(1)[1]/100;'; if (B) { if (on) expr(B, 'var k=parent.effect("Field Color")(1).value;[value[0]+(k[0]-value[0])*k[3],value[1]+(k[1]-value[1])*k[3],value[2]+(k[2]-value[2])*k[3],value[3]];'); else if (/Field Color/.test(B.expression)) B.expression = ""; }
    if (on) expr(O, h ? h + "cv*" + v : "value*" + v); else if (/Field Output/.test(O.expression)) O.expression = h ? h + "cv;" : "";
  }
  function center(L, t) { if (isModel(L) || modelOf(L)) { var u = tf(L, "Position").valueAtTime(t, false); return [u[0], u[1]]; } var r = L.sourceRectAtTime(t, false), p = [r.left + r.width / 2, r.top + r.height / 2]; try { return L.sourcePointToComp(p); } catch (e) { var q = tf(L, "Position").valueAtTime(t, false); return [q[0], q[1]]; } }
  function links(L) { var a = [], i = 1, e; while ((e = find(L, "Field " + i))) { a.push(e.property(1).value); i++; } return a; }
  function setLinks(c, L, idx) { // idx: layer indexes. Names stay contiguous: Field 1, Field 2...
    var i = 1; while (find(L, "Field " + i)) i++; for (i = i - 1; i > idx.length; i--) drop(L, "Field " + i);
    for (i = 0; i < idx.length; i++) { var e = ensure(L, "Field " + (i + 1), "ADBE Layer Control"); if (e.property(1).value !== idx[i]) e.property(1).setValue(idx[i]); if (e.propertyIndex !== i + 1) e.moveTo(i + 1); }
  }
  function attach(c, L, F, mode) {
    if (isBaked(L)) fail(L.name + " is baked. Use Back to live first."); if (L.locked) L.locked = false; var ids = links(L), i, on = false; for (i = 0; i < ids.length; i++) if (ids[i] === F.index) on = true; if (!on) { ids.push(F.index); setLinks(c, L, ids); } if (F.threeDLayer !== L.threeDLayer && L.threeDLayer) F.threeDLayer = true; wire(c, L, mode); hush(L);
  }
  function fill(s, n, i) { return s.replace(/@N@/g, String(n)).replace(/@I@/g, String(i)); }
  function wire(c, L, mode) {
    if (isBaked(L)) return; var X = LIVE.layer, D = L.threeDLayer, i, n = links(L).length; for (i = 1; i <= n; i++) { var F = c.layer(find(L, "Field " + i).property(1).value); if (F && isField(F)) upgrade(F); }
    if (!find(L, "Field Strength")) slider(L, "Field Strength", 100); if (!find(L, "Seed")) slider(L, "Seed", cloneOf(L) ? cloneOf(L).i + 1 : L.index);
    var perChar = L instanceof TextLayer && !D && (mode ? mode !== "layer" : !find(L, "Field Offset") || !!animator(L, "MF Position"));
    if (perChar) { layerOff(L); wireText(c, L); return; } textOff(L);
    for (i = 1; i <= n; i++) expr(ensure(L, "Field Signal " + i, "ADBE Point3D Control").property(1), fill(X.signal, n, i)); while (find(L, "Field Signal " + i)) { drop(L, "Field Signal " + i); i++; }
    expr(ensure(L, "Field Offset", "ADBE Point3D Control").property(1), fill(X.offset, n)); expr(ensure(L, "Field Rotation", "ADBE Point3D Control").property(1), fill(X.rotation, n)); expr(ensure(L, "Field Orient", "ADBE Point3D Control").property(1), fill(X.orient, n)); expr(ensure(L, "Field Output", "ADBE Point3D Control").property(1), fill(X.output, n)); expr(ensure(L, "Field Color", "ADBE Color Control").property(1), fill(X.color, n));
    var Y = modelOf(L); if (Y && isMesh(Y)) { meshWire(Y, true); } else { var T = ensure(L, "Field Tint", "ADBE Tint"); for (i = 1; i <= 2; i++) expr(T.property("ADBE Tint-000" + i), X.tint); expr(T.property("ADBE Tint-0003"), X.tintAmount); }
    if (find(L, "Deform Place")) { var had = find(L, "Deform Place").property(1).expression.indexOf("f9=effect") >= 0; seatPut(L); if (!had && !dcached(L)) deformWire(c, L); } else { put(L, "Anchor Point", D ? X.anchor3 : X.anchor2); put(L, "Rotate Z", X.rz); if (D) { put(L, "Rotate X", X.rx); put(L, "Rotate Y", X.ry); } put(L, "Scale", modelOf(L) ? X.scale.replace("value[1]*k,value[2]]", "value[1]*k,value[2]*k]") : X.scale); } put(L, "Opacity", X.opacity);
  }
  function layerOff(L) { var a = ["Anchor Point", "Rotate Z", "Scale", "Opacity"], i; if (L.threeDLayer) a.push("Rotate X", "Rotate Y"); for (i = 0; i < a.length; i++) { var p = tf(L, a[i]); if (/effect\("Field /.test(p.expression)) p.expression = clonePart(p.expression) ? clonePart(p.expression) + "cv;" : ""; } if (modelOf(L)) meshWire(modelOf(L), false); a = ["Field Tint", "Field Color", "Field Output", "Field Orient", "Field Rotation", "Field Offset"]; for (i = 0; i < a.length; i++) drop(L, a[i]); i = 1; while (find(L, "Field Signal " + i)) { drop(L, "Field Signal " + i); i++; } if (find(L, "Deform Place") && !dcached(L)) deformWire(L.containingComp, L); }
  // Native text: animators with Expression Selectors, one evaluation per character.
  function animators(L) { return L.property("ADBE Text Properties").property("ADBE Text Animators"); }
  function animator(L, n) { var A = animators(L); for (var i = 1; i <= A.numProperties; i++) if (A.property(i).name === n) return A.property(i); return null; }
  function textOff(L) { if (!(L instanceof TextLayer)) return; var A = animators(L); for (var i = A.numProperties; i >= 1; i--) if (/^MF /.test(A.property(i).name)) A.property(i).remove(); }
  function outlines(c, L) { // glyph centers and outlines in layer space, from a temporary outline copy
    return keepSelection(c, function () {
      var d = L.duplicate(), i, S; d.enabled = true; for (i = fxs(d).numProperties; i >= 1; i--) fxs(d).property(i).remove(); textOff(d); c.openInViewer(); for (i = 1; i <= c.numLayers; i++) c.layer(i).selected = false; d.selected = true; app.executeCommand(3781); S = c.selectedLayers[0];
      if (!S || !(S instanceof ShapeLayer)) { d.remove(); fail("After Effects could not read the text outlines of " + L.name + "."); }
      var R = S.property("ADBE Root Vectors Group"), out = [];
      for (i = 1; i <= R.numProperties; i++) { var o = { paths: [], ok: true, round: 0, color: null, stroke: null }, g = R.property(i); walk(g.property("ADBE Vectors Group"), groupMatrix(g, c.time), c.time, o); if (!o.paths.length) continue; var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (var j = 0; j < o.paths.length; j++) for (var k = 0; k < o.paths[j].v.length; k++) { var v = o.paths[j].v[k]; x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]); } out.push({ name: g.name, c: [(x0 + x1) / 2, (y0 + y1) / 2], paths: o.paths }); }
      var a = tf(S, "Anchor Point").value, b = tf(d, "Anchor Point").value, dx = b[0] - a[0], dy = b[1] - a[1]; if (Math.abs(dx) + Math.abs(dy) > 0.01) for (i = 0; i < out.length; i++) { out[i].c[0] += dx; out[i].c[1] += dy; for (j = 0; j < out[i].paths.length; j++) for (k = 0; k < out[i].paths[j].v.length; k++) { out[i].paths[j].v[k][0] += dx; out[i].paths[j].v[k][1] += dy; } }
      S.remove(); d.remove(); return out;
    });
  }
  function wireText(c, L) {
    var G = outlines(c, L), pts = [], i; for (i = 0; i < G.length; i++) pts.push([Math.round(G[i].c[0] * 10) / 10, Math.round(G[i].c[1] * 10) / 10]); if (!pts.length) fail(L.name + " has no visible characters."); textOff(L);
    var P = [["Position", "ADBE Text Position 3D", [10000, 10000, 0]], ["Rotation", "ADBE Text Rotation", 360], ["Scale", "ADBE Text Scale 3D", [1000, 1000, 100]], ["Opacity", "ADBE Text Opacity", 0], ["Color 1", "ADBE Text Fill Color", [1, 1, 1, 1]], ["Color 2", "ADBE Text Fill Color", [1, 1, 1, 1]], ["Color 3", "ADBE Text Fill Color", [1, 1, 1, 1]], ["Color 4", "ADBE Text Fill Color", [1, 1, 1, 1]], ["Color 5", "ADBE Text Fill Color", [1, 1, 1, 1]]], N = links(L).length;
    for (i = 0; i < P.length; i++) {
      var a = animators(L).addProperty("ADBE Text Animator"); a.name = "MF " + P[i][0]; a = animator(L, "MF " + P[i][0]); a.property("ADBE Text Animator Properties").addProperty(P[i][1]); a.property("ADBE Text Animator Properties").property(P[i][1]).setValue(P[i][2]);
      a.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector"); var s = a.property("ADBE Text Selectors").property(1); s.property("ADBE Text Range Type2").setValue(2);
      expr(s.property("ADBE Text Expressible Amount"), fill(i < 4 ? LIVE.text[P[i][0].toLowerCase()] : LIVE.text.color.replace(/@J@/g, String(i - 4)), N).replace("@PTS@", str(pts)));
      if (i > 3) a.property("ADBE Text Animator Properties").property(P[i][1]).expression = fill(LIVE.textColor.replace(/@J@/g, String(i - 4)), N);
    }
    var M = L.property("ADBE Text Properties").property("ADBE Text More Options"); try { M.property("ADBE Text Anchor Point Align").setValue([0, -36]); } catch (e) { }
  }
  api.attach = function (d) {
    needJS(); var c = comp(), F = [], T = [], s = undo("control null", function () { return picked(c, true); }), i, j; if (d && d.field) { var f = byId(c, d.field); if (f) F.push(f); } for (i = 0; i < s.length; i++) if (isField(s[i])) { if (!F.length || F[0].id !== s[i].id) F.push(s[i]); } else if (usable(s[i])) T.push(s[i]);
    if (!F.length || !T.length) fail("Select the layers to affect" + (F.length ? "." : " together with a Field."));
    return undo("add to field", function () { return quiet(c, function () { attachAll(c, T, F, d && d.text); return { targets: T.length, fields: F.length }; }); });
  };
  api.detach = function (d) {
    var c = comp(), s = picked(c), n = 0, i, j; return undo("remove from field", function () { return quiet(c, function () {
      for (i = 0; i < s.length; i++) { var L = s[i]; if (!usable(L)) continue; if (isBaked(L)) unbake(c, L); var ids = links(L), out = [], F = d && d.field ? byId(c, d.field) : null; if (!ids.length) continue; if (F) for (j = 0; j < ids.length; j++) if (ids[j] !== F.index) out.push(ids[j]); setLinks(c, L, out); if (out.length) wire(c, L); else { layerOff(L); textOff(L); drop(L, "Field Strength"); drop(L, "Seed"); drop(L, "Physics Start"); } n++; }
      if (!n) fail("Select layers that use a Field."); return { targets: n };
    }); });
  };
  api.refresh = function (d) { needJS(); var c = comp(), n = 0; var pick = {}; for (var z = 0; z < c.selectedLayers.length; z++) pick[c.selectedLayers[z].id] = 1; return undo("refresh", function () { return quiet(c, function () { for (var i = 1; i <= c.numLayers; i++) if (usable(c.layer(i)) && links(c.layer(i)).length) { wire(c, c.layer(i), d && d.text && pick[c.layer(i).id] ? d.text : null); n++; } return { targets: n }; }); }); };
  api.info = function () {
    var c = app.project ? app.project.activeItem : null, out = { comp: null, fields: [], sel: [] }, i, j; if (!(c instanceof CompItem)) { var v = app.activeViewer; if (!v || v.type !== ViewerType.VIEWER_COMPOSITION) return out; return out; }
    out.comp = c.name; out.id = c.id; var F = {}; for (i = 1; i <= c.numLayers; i++) if (isField(c.layer(i))) { F[i] = out.fields.length; out.fields.push({ id: c.layer(i).id, name: c.layer(i).name, type: TYPES[find(c.layer(i), "Field Type").property(1).value - 1], mask: find(c.layer(i), "Blend") ? find(c.layer(i), "Blend").property(1).value === 2 : false, on: find(c.layer(i), "Enabled").property(1).value === 1, targets: 0, baked: 0, sel: false, picked: c.layer(i).selected }); }
    for (i = 1; i <= c.numLayers; i++) { if (!usable(c.layer(i))) continue; var l = links(c.layer(i)); for (j = 0; j < l.length; j++) if (F[l[j]] !== undefined) { out.fields[F[l[j]]].targets++; if (isBaked(c.layer(i))) out.fields[F[l[j]]].baked++; if (c.layer(i).selected || (c.layer(i).parent && c.layer(i).parent.selected && isCloner(c.layer(i).parent))) out.fields[F[l[j]]].sel = true; } }
    for (i = 0; i < c.selectedLayers.length; i++) { var s = c.selectedLayers[i]; if (isModel(s) && s.parent && modelOf(s.parent)) { s = s.parent; if (s.selected) continue; } if (isCloner(s)) { var kd = kids(s); if (kd.length) out.sel.push({ id: s.id, name: s.name, type: "cloner", fields: links(kd[0]).length, baked: isBaked(kd[0]), audio: false, chars: false }); continue; } out.sel.push({ id: s.id, name: s.name, type: isField(s) ? "field" : typeOf(s), balloon: balloonMark(s) ? (find(s, "Balloon Light") ? 2 : 1) : 0, fields: usable(s) ? links(s).length : 0, baked: usable(s) && isBaked(s), audio: isAudio(s), chars: s instanceof TextLayer && !!animator(s, "MF Position") }); }
    return out;
  };
  api.selectField = function (d) { var c = comp(), F = byId(c, d.field), i, j; if (!F) fail("That Field no longer exists."); undo("select", function () { for (i = 1; i <= c.numLayers; i++) c.layer(i).selected = false; if (d.targets) { for (i = 1; i <= c.numLayers; i++) if (usable(c.layer(i))) { var l = links(c.layer(i)); for (j = 0; j < l.length; j++) if (l[j] === F.index) c.layer(i).selected = true; } } else F.selected = true; }); return {}; };
  api.toggle = function (d) { var F = byId(comp(), d.field), p = find(F, "Enabled").property(1); undo("toggle field", function () { p.setValue(p.value ? 0 : 1); }); return {}; };

  // ---------- Prepare text ----------
  api.split = function (d) {
    var c = comp(), s = c.selectedLayers, T = [], n = 0, i, k; for (i = 0; i < s.length; i++) if (s[i] instanceof TextLayer) T.push(s[i]); if (!T.length) fail("Select one or more text layers.");
    return undo("split text", function () {
      var made = [], paths = 0; for (i = 0; i < T.length; i++) {
        for (k = 1; k <= c.numLayers; k++) c.layer(k).selected = false; c.openInViewer(); T[i].selected = true; app.executeCommand(3781); var S = c.selectedLayers[0]; if (!S || !(S instanceof ShapeLayer)) fail("After Effects could not convert " + T[i].name + " to shapes.");
        var R = S.property("ADBE Root Vectors Group"), N = c.layers.addNull(c.duration); N.name = T[i].name + " CTRL"; tf(N, "Anchor Point").setValue([50, 50]); N.moveBefore(S); var r = S.sourceRectAtTime(c.time, false); tf(N, "Position").setValue(center(S, c.time));
        for (k = R.numProperties; k >= 1; k--) { var L = S.duplicate(), q = L.property("ADBE Root Vectors Group"), nm = q.property(k).name; for (var j = q.numProperties; j >= 1; j--) if (j !== k) q.property(j).remove(); L.name = nm; r = L.sourceRectAtTime(c.time, false); if (r.width < 0.5) { L.remove(); continue; } recenter(L, [r.left + r.width / 2, r.top + r.height / 2]); L.parent = N; L.moveAfter(N); made.push(L); n++; }
        S.remove(); T[i].enabled = false; var tp = textPath(T[i], N, c.time); if (tp) { N.comment = "MFT:" + str(tp); paths++; }
      }
      for (k = 1; k <= c.numLayers; k++) c.layer(k).selected = false; for (k = 0; k < made.length; k++) made[k].selected = true; return { letters: n, paths: paths };
    });
  };
  // The mask a text follows, in the space of the control null. Used by Threads.
  function textPath(L, N, t) {
    try { var o = L.property("ADBE Text Properties").property("ADBE Text Path Options"), k = o.property("ADBE Text Path").value; if (!k) return null; var s = L.property("ADBE Mask Parade").property(k).property("ADBE Mask Shape").valueAtTime(t, false), V = [], I = [], O = [], i, n = tf(N, "Position").value, a = tf(N, "Anchor Point").value;
      function P(p) { var q = L.sourcePointToComp(p); return [q[0] - n[0] + a[0], q[1] - n[1] + a[1]]; }
      for (i = 0; i < s.vertices.length; i++) { var v = s.vertices[i], q = P(v), x = P([v[0] + s.inTangents[i][0], v[1] + s.inTangents[i][1]]), y = P([v[0] + s.outTangents[i][0], v[1] + s.outTangents[i][1]]); V.push(q); I.push([x[0] - q[0], x[1] - q[1]]); O.push([y[0] - q[0], y[1] - q[1]]); } return { v: V, i: I, o: O, c: s.closed };
    } catch (e) { return null; }
  }
  function recenter(L, a) { var A = tf(L, "Anchor Point"), P = tf(L, "Position"), o = A.value, p = P.value, s = tf(L, "Scale").value, r = tf(L, "Rotate Z").value * Math.PI / 180, x = (a[0] - o[0]) * s[0] / 100, y = (a[1] - o[1]) * s[1] / 100, v = [p[0] + x * Math.cos(r) - y * Math.sin(r), p[1] + x * Math.sin(r) + y * Math.cos(r)]; A.setValue(o.length > 2 ? [a[0], a[1], o[2]] : a); P.setValue(p.length > 2 ? [v[0], v[1], p[2]] : v); }
/*COPIES*/
/*CLONER*/
/*BENTO*/
/*RIG*/
/*SIGNAL*/
/*PALETTE*/
/*WEB*/
/*DEFORM*/
/*PHYS*/
/*BALLOON*/
/*MORE*/
/*PRESET*/
/*FORMATION*/
/*PARTICLES*/
/*FORMAT*/
/*LIVEANIMATION*/
  // These can change many layers at once.
  var BIG = { presetApply: 1, addField: 1, deformAdd: 1, attach: 1, detach: 1, refresh: 1, palettePaint: 1, paletteOff: 1, clonerRelease: 1, clonerBakeWrite: 1, clonerLive: 1, clonerPushWrite: 1, bakeWrite: 1, unbake: 1, deformBakeWrite: 1, deformLive: 1, clonerRemove: 1, physWrite: 1, physClear: 1, particleWrite: 1, particleClear: 1 };
  // Reading the letters of a text needs its composition in front.
  var LETTERS = { presetApply: 1, deformAdd: 1, deformAttach: 1, addField: 1, attach: 1, refresh: 1 };
  // A copy of a composition is put right with the first change, as a step of its own. What only reads sees it right, and changes nothing.
  var READS = /(Info|Read|Files|Open|Data)$|^(info|time|deformForms|deformBakeList|gridTimes)$/, SKIP = /^(paletteFiles|presetFiles|presetOpen|libraryShow|libraryTrash|time|formatOpen|deformInside)$/;
  function call(f, a) {
    var c = app.project ? app.project.activeItem : null, M; ALIAS = null; if (!(c instanceof CompItem) || SKIP.test(f)) return heavy(f, a); M = aliases(c); if (!M) return heavy(f, a);
    if (!READS.test(f)) { undo("copy", function () { quiet(c, function () { renumber(c, M); }); }); return heavy(f, a); } ALIAS = M; try { return heavy(f, a); } finally { ALIAS = null; }
  }
  function heavy(f, a) { var c = BIG[f] ? comp() : null, i; if (c && LETTERS[f]) for (i = 1; i <= c.numLayers; i++) if (c.layer(i) instanceof TextLayer) return api[f](a); if (!c || (f !== "presetApply" && c.numLayers < 30 && !(a && a.layers && a.layers.length > 9))) return api[f](a); return away(c, function () { return api[f](a); }); }
  return { api: api, run: function (f, a) { try { return str({ ok: call(f, a) }); } catch (e) { return str({ error: e.message + (e.line && !e.mf ? " (line " + e.line + ")" : "") }); } } };
})();

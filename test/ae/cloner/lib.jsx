// Helpers shared by the tests that run inside After Effects.
var OUT = [], C = null; function tf(L, n) { return L.property("ADBE Transform Group").property("ADBE " + n); } function fx(L, n) { var E = L.property("ADBE Effect Parade"); for (var i = 1; i <= E.numProperties; i++) if (E.property(i).name === n) return E.property(i).property(1); return null; }
function sel(a) { for (var i = 1; i <= C.numLayers; i++) if (C.layer(i).selected) C.layer(i).selected = false; for (i = 0; i < a.length; i++) a[i].selected = true; }
function run(n, a) { var s = MF.run(n, a || null), o = eval("(" + s + ")"); if (o.error) OUT.push("!! " + n + ": " + o.error); return o.ok || { error: o.error }; }
function kx(k, three) { return KX[k + (three ? 3 : 2)]; }
function byName(n) { for (var i = 1; i <= C.numLayers; i++) if (C.layer(i).name === n) return C.layer(i); return null; }
function byId(id) { for (var i = 1; i <= C.numLayers; i++) if (C.layer(i).id === id) return C.layer(i); return null; }
function clones(K) { var o = [], i, m; for (i = 1; i <= C.numLayers; i++) { m = /MFC\[(\d+),/.exec(C.layer(i).comment); if (m && C.layer(i).parent && C.layer(i).parent.index === K.index) o[+m[1]] = C.layer(i); } return o; }
function errors() { var n = 0; function go(g, s) { for (var i = 1; i <= g.numProperties; i++) { var p = g.property(i); if (p.propertyType !== PropertyType.PROPERTY) go(p, s); else if (p.canSetExpression && p.expressionEnabled && p.expression) { try { p.valueAtTime(0.4, false); } catch (e) { } if (p.expressionError && n++ < 4) OUT.push("EXPR " + s + "/" + p.name + ": " + p.expressionError.substr(0, 260)); } } } for (var i = 1; i <= C.numLayers; i++) go(C.layer(i), C.layer(i).name); return n; }
function add(mode, layers, three, extra) { sel(layers); var a = { mode: mode, three: !!three, x: kx(mode === "Matrix" ? extra.kind : mode, three), spots: mode === "Shape" ? SPOTS : null }; return run("clonerAdd", a); }
function R(a) { var o = [], i; if (!(a instanceof Array)) return Math.round(a * 10) / 10; for (i = 0; i < a.length; i++) o.push(Math.round(a[i] * 10) / 10); return o.join(","); }
function wipe() { app.purge(PurgeTarget.ALL_CACHES); for (var i = app.project.numItems; i >= 1; i--) if (app.project.item(i) instanceof CompItem) app.project.item(i).remove(); for (i = app.project.numItems; i >= 1; i--) app.project.item(i).remove(); }
function T(n, f) { var t = new Date().getTime(); try { OUT.push(n + ": " + f() + "  (" + (new Date().getTime() - t) + " ms)"); } catch (e) { OUT.push(n + " FAIL " + e.message + " line " + e.line); } }

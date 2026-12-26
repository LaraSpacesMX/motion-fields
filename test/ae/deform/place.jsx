function cm(n) { C = app.project.items.addComp(n, 1280, 720, 1, 4, 30); C.openInViewer(); }
cm("prof"); var s = shape("Dot", "r", 60, 60, "blue"), K = make("Grid", [s], false, { "Count X": 14, "Count Y": 7, "Spacing X": 80, "Spacing Y": 80 }), D, k; tf(K, "Position").setValue([640, 360]); sel([K]); D = byId(run("deformAdd", { type: 1 }).id); fx(D, "Angle").setValuesAtTimes([0, 4], [0, 180]); k = clones(K);
function T1(n, f) { var t = new Date().getTime(), i, j; for (j = 0; j < 6; j++) for (i = 0; i < k.length; i++) f(k[i]).valueAtTime(1 + j / 30, false); OUT.push(n + ": " + Math.round((new Date().getTime() - t) / 6) + " ms"); }
var names = ["Position", "Scale", "Opacity", "Rotate Z", "Anchor Point"], q; T1("Deform Place", function (L) { return fx(L, "Deform Place"); }); for (q = 0; q < names.length; q++) (function (n) { T1(n, function (L) { return tf(L, n); }); })(names[q]);
var g; for (g = 1; g <= C.numLayers; g++) if (C.layer(g).name === K.name || C.layer(g).name === D.name) OUT.push(C.layer(g).name); 
OUT.join("\n");

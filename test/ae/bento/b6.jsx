wipe(); C = app.project.items.addComp("b6", 1280, 720, 1, 4, 30); C.openInViewer(); function fresh() { while (C.numLayers) C.layer(1).remove(); }
function make(k, o) { var d = { gap: 14, margin: 24, radius: 16, w: BX[k].w, h: BX[k].h, layouts: BX[k].layouts, x: BX[k].x, round: BX[k].round, set: o || {} }, r = run("bentoMake", d); return byId(r.id); }
function has(q) { var n = 0, i; for (i = 1; i <= C.numLayers; i++) { var L = C.layer(i), a = [tf(L, "Anchor Point"), fx(L, "Place")]; for (var j = 0; j < 2; j++) if (a[j] && a[j].expression.indexOf(q) >= 0) n++; } return n; }
T("make", function () { fresh(); make("nine"); sel([byName("Bento Cell 5")]); return C.numLayers; });
OUT.join("\r\n");

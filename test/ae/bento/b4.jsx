wipe(); C = app.project.items.addComp("b4", 1280, 720, 1, 4, 30); C.openInViewer(); function fresh() { while (C.numLayers) C.layer(1).remove(); }
function make(k, o) { var d = { gap: 14, margin: 24, radius: 16, w: BX[k].w, h: BX[k].h, layouts: BX[k].layouts, x: BX[k].x, round: BX[k].round, set: o || {} }, r = run("bentoMake", d); return byId(r.id); }
function has(q) { var n = 0, i; for (i = 1; i <= C.numLayers; i++) { var L = C.layer(i), a = [tf(L, "Anchor Point"), fx(L, "Place")]; for (var j = 0; j < 2; j++) if (a[j] && a[j].expression.indexOf(q) >= 0) n++; } return n; }
T("edge renamed", function () { fresh(); make("nine"); byName("Bento Edge 1.1").name = "Side"; return "new " + has('"Side"') + " old " + has('"Bento Edge 1.1"') + " err " + errors(); });
T("edge with quotes", function () { fresh(); make("nine"); byName("Bento Edge 1.1").name = 'My "edge"'; return "old " + has('"Bento Edge 1.1"') + " esc " + has('My \\"edge') + " err " + errors(); });
T("cell renamed", function () { fresh(); make("nine"); byName("Bento Cell 5").name = "Star"; return "new " + has('"Star"') + " old " + has('"Bento Cell 5"') + " err " + errors(); });
T("both, plain", function () { fresh(); make("nine"); byName("Bento Edge 1.1").name = "Side"; byName("Bento Cell 5").name = "Star"; return "old " + has('"Bento Cell 5"') + " err " + errors(); });
OUT.join("\r\n");

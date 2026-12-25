for (var q = 1; q <= app.project.numItems; q++) if (app.project.item(q).name === "b6") C = app.project.item(q);
function has(q) { var n = 0, i; for (i = 1; i <= C.numLayers; i++) { var L = C.layer(i), a = [tf(L, "Anchor Point"), fx(L, "Place")]; for (var j = 0; j < 2; j++) if (a[j] && a[j].expression.indexOf(q) >= 0) n++; } return n; }
T("after the script", function () { return C.selectedLayers[0].name + " new " + has('"' + C.selectedLayers[0].name + '"') + " old " + has('"Bento Cell 5"') + " Side " + has('"Side"') + " err " + errors(); });
OUT.join("\r\n");

// Finding of December 2026: opening another composition INSIDE an undo group breaks Undo ("stream at index", then a crash). Outside the group it is fine. See away in host.jsx. Undo has to be tried with the keyboard: the menu command from a script is not the same.
// One Undo takes back what one click did, also when an empty composition was in front, and nothing is left behind. STEP: 0 to 5, each one in a run of its own, as clicks are.
(function () {
  var c = null, i, S, r = "", STEP = @STEP@; if (STEP === 0) { app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES); app.newProject(); app.project.expressionEngine = "javascript-1.0"; c = app.project.items.addComp("undo", 1280, 720, 1, 4, 30); c.openInViewer(); S = c.layers.addSolid([1, 1, 0], "Dot", 40, 40, 1); S.selected = true; } else c = app.project.activeItem;
  if (STEP === 1) r = $.global.MF.run("clonerAdd", { mode: "Grid", set: { "Count X": 9 }, x: XX }); if (STEP === 2 || STEP === 5) app.executeCommand(16); if (STEP === 3) app.executeCommand(2035);
  if (STEP === 4) { for (i = 1; i <= c.numLayers; i++) c.layer(i).selected = /Cloner/.test(c.layer(i).name); r = $.global.MF.run("addField", { type: 1, text: "layer" }); }
  var a = [], k; for (k = 1; k <= app.project.numItems; k++) if (app.project.item(k) instanceof CompItem) a.push(app.project.item(k).name + ":" + app.project.item(k).numLayers); return STEP + " " + a.join(",") + " in front: " + (app.project.activeItem ? app.project.activeItem.name : "nothing") + " " + String(r).substr(0, 70);
})();

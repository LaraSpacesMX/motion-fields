// What a repeated function name had broken in 1.9.0: the Balloon and "From layers" of the Bento.
app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES); app.newProject(); app.project.expressionEngine = "javascript-1.0"; app.project.save(new File(File($.fileName).parent.fsName + "/Fixed test.aep"));
C = app.project.items.addComp("fixed", 1920, 1080, 1, 4, 30); C.openInViewer(); C.layers.addSolid(hx("blue"), "Background", 1920, 1080, 1);
var a = word("NOCHE", 300, "yellow"); tf(a, "Position").setValue([960, 500]); sel([a]); var r = run("balloon", {}); OUT.push("balloon " + r.count + " errors " + errors()); sel([byName("Background")]);
var b = shape("Box", "r", 300, 200, "white"); tf(b, "Position").setValue([400, 900]); var d = shape("Box 2", "r", 300, 200, "red"); tf(d, "Position").setValue([800, 900]); sel([b, d]); r = run("bentoRead", { guides: false }); OUT.push("bento " + (r.boxes ? r.boxes.length : r.error) + " " + (r.boxes ? [r.boxes[0].x, r.boxes[0].y, r.boxes[0].w, r.boxes[0].h].join(",") : ""));
app.project.save(); OUT.join("\n");

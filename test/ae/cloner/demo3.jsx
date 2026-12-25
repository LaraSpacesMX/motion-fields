// Last part of the Cloner demo: physics keys.
var DROP = [[-26, 0], [-8, -13], [10, -13], [30, 0], [10, 13], [-8, 13]], PETAL = [[0, -34], [14, -10], [10, 26], [-10, 26], [-14, -10]], TRI = [[-22, 20], [0, -22], [22, 20]];
// Last part: physics keys.
function rd(n) { var f = new File(DIR + "/" + n); f.encoding = "UTF-8"; f.open("r"); var s = f.read(); f.close(); return eval("(" + s + ")"); }
EX("53", function () { for (var i = 1; i <= app.project.numItems; i++) if (app.project.item(i).name === "53 Physics on clones") C = app.project.item(i); C.openInViewer(); var w = run("physWrite", rd("physout.json")); OUT.push("keys " + w.keys); });
app.project.save(); OUT.join("\r\n");

(function () { var out = [], c = app.project.items.addComp("_spike prof", 1280, 720, 1, 4, 30), i, a = []; c.openInViewer();
  function T(L, n) { return L.property("ADBE Transform Group").property("ADBE " + n); } function tick(n, f) { $.hiresTimer; f(); out.push(n + " " + Math.round($.hiresTimer / 1000) + " ms"); }
  for (i = 0; i < 20; i++) { var s = c.layers.addShape(); s.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"); a.push(s); } var X = [];
  tick("20 x add slider", function () { for (i = 0; i < 20; i++) a[i].property("ADBE Effect Parade").addProperty("ADBE Slider Control"); });
  tick("20 x add tint", function () { for (i = 0; i < 20; i++) a[i].property("ADBE Effect Parade").addProperty("ADBE Tint"); });
  tick("20 x rename", function () { for (i = 0; i < 20; i++) a[i].property("ADBE Effect Parade").property(1).name = "Foo"; });
  tick("20 x add layer control", function () { for (i = 0; i < 20; i++) a[i].property("ADBE Effect Parade").addProperty("ADBE Layer Control"); });
  tick("20 x moveTo", function () { for (i = 0; i < 20; i++) a[i].property("ADBE Effect Parade").property(3).moveTo(1); });
  tick("20 x short expression", function () { for (i = 0; i < 20; i++) T(a[i], "Opacity").expression = "value*1"; });
  var big = "// x\n"; for (i = 0; i < 120; i++) big += "function f" + i + "(a){return a*" + i + "+1;}\n"; tick("20 x long expression", function () { for (i = 0; i < 20; i++) T(a[i], "Rotate Z").expression = big + "value+f1(0)"; });
  for (i = 1; i <= c.numLayers; i++) c.layer(i).selected = i <= 20; tick("addField 20 (all)", function () { out.push(MF.run("addField", { type: 1 })); }); for (i = 1; i <= c.numLayers; i++) c.layer(i).selected = false;
  c.remove(); var f = new File(File($.fileName).parent.fsName + "/result.txt"); f.open("w"); f.write(out.join("\n")); f.close(); })();

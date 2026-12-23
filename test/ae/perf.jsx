(function () { // where does expression time go? microseconds per evaluation
  try { for (var z = app.project.numItems; z >= 1; z--) if (/^_spike/.test(app.project.item(z).name)) app.project.item(z).remove();
  var out = [], c = app.project.items.addComp("_spike perf", 1280, 720, 1, 4, 30), i, F, m; app.beginSuppressDialogs();
  function E(L) { return L.property("ADBE Effect Parade"); } function add(L, n, k) { E(L).addProperty(k); var e = E(L).property(E(L).numProperties); e.name = n; return E(L).property(n); }
  F = c.layers.addShape(); F.name = "F"; for (i = 0; i < 30; i++) add(F, "C" + i, "ADBE Slider Control");
  m = c.layers.addSolid([.5, .5, .5], "_spike M", 1280, 720, 1); var L = c.layers.addSolid([1, 1, 1], "_spike L", 50, 50, 1), P, Q, J, R; add(L, "P", "ADBE Point3D Control"); add(L, "Q", "ADBE Point3D Control"); add(L, "F1", "ADBE Layer Control"); add(L, "R", "ADBE Point3D Control"); P = E(L).property("P").property(1); Q = E(L).property("Q").property(1); J = E(L).property("F1").property(1); R = E(L).property("R").property(1); J.setValue(F.index); P.setValue([1, 2, 3]);
  var LIB = LIBTEXT;
  function T(n, x) { Q.expression = x; var t, k, N = 400; Q.valueAtTime(0, false); $.hiresTimer; for (k = 0; k < N; k++) Q.valueAtTime(k * 0.00917, false); t = $.hiresTimer; out.push(n + ": " + Math.round(t / N) + " us " + (Q.expressionError || "")); }
  T("constant", "[1,2,3]"); T("time", "[time,2,3]"); T("lib parsed, unused", LIB + ";[time,2,3]");
  T("read 1 control", 'var F=effect("F1")(1);[time,F.effect("C1")(1).value,3]');
  T("read 15 controls", 'var F=effect("F1")(1),s=0;for(var i=0;i<15;i++)s+=F.effect("C"+i)(1).value;[time,s,3]');
  T("read 15 controls, no .value", 'var F=effect("F1")(1),s=0;for(var i=0;i<15;i++)s+=F.effect("C"+i)(1);[time,s,3]');
  T("read 15 controls, layer by name", 'var F=thisComp.layer("F"),s=0;for(var i=0;i<15;i++)s+=F.effect("C"+i)(1).value;[time,s,3]');
  T("15 missing controls in try", 'var F=effect("F1")(1),s=0;for(var i=0;i<15;i++)try{s+=F.effect("Z"+i)(1).value}catch(e){};[time,s,3]');
  T("fromWorld", 'var F=effect("F1")(1),q=F.fromWorld([time,2]);[q[0],q[1],3]'); T("toWorld", 'var F=effect("F1")(1),q=F.toWorld([time,2]);[q[0],q[1],3]');
  T("sampleImage post", 'var m=thisComp.layer("_spike M"),q=m.sampleImage([600+time,300],[6,6],true,time);[q[0],q[1],3]'); T("sampleImage at 0", 'var m=thisComp.layer("_spike M"),q=m.sampleImage([600+time,300],[6,6],true,0);[q[0],q[1],3]');
  T("math only: 4 noise", LIB + ';var a=N(time,1,2,3)+N(time,2,2,3)+N(time,3,2,3)+N(time,4,2,3);[a,2,3]');
  R.expression = "[time,1,2]"; T("read helper with expression", 'var r=effect("R")(1);[r[0],time,3]'); T("position", "var p=position.value;[p[0],time,3]");
  c.remove(); for (i = app.project.numItems; i >= 1; i--) if (/^_spike/.test(app.project.item(i).name)) app.project.item(i).remove();
  var f = new File(File($.fileName).parent.fsName + "/result.txt"); f.open("w"); f.write(out.join("\n")); f.close(); app.endSuppressDialogs(false); } catch (e) { var g = new File(File($.fileName).parent.fsName + "/result.txt"); g.open("w"); g.write("!! " + e.message + " l" + e.line); g.close(); } })();

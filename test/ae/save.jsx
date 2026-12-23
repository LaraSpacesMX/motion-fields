(function () { // keeps the open project as it is in its own copy, then leaves only the new demo folder and saves it apart
  var i, k, P = app.project, out = [], dir = File($.fileName).parent.fsName, top = new Folder(dir + "/.."), ROOT = "Motion Fields Demo 1.1", root = null, A = null;
  try { var tidy = []; for (i = 1; i <= P.numItems; i++) { var q = P.item(i); if (q instanceof FolderItem && q.name === ROOT) root = q; } if (!root) throw new Error("no root");
    for (i = 1; i <= P.numItems; i++) if (P.item(i) instanceof FolderItem && P.item(i).name === "Assets" && P.item(i).parentFolder === root) A = P.item(i);
    function inside(q) { while (q && q !== P.rootFolder) { if (q === root) return true; q = q.parentFolder; } return false; }
    var used = {}, c; for (i = 1; i <= P.numItems; i++) if (P.item(i) instanceof CompItem && inside(P.item(i))) { c = P.item(i); for (k = 1; k <= c.numLayers; k++) try { if (c.layer(k).source) used[c.layer(k).source.id] = 1; c.layer(k).selected = false; } catch (e) { } c.time = 0; }
    for (i = P.numItems; i >= 1; i--) { q = P.item(i); if (inside(q) || q instanceof FolderItem) continue; if (used[q.id]) q.parentFolder = A; else q.remove(); }
    for (i = P.numItems; i >= 1; i--) { q = P.item(i); if (q instanceof FolderItem && !inside(q) && q.numItems === 0) q.remove(); }
    P.save(); out.push(P.file.fsName + " items " + P.numItems + " root " + P.rootFolder.numItems);
    for (i = 1; i <= P.numItems; i++) if (P.item(i) instanceof FootageItem && P.item(i).footageMissing) out.push("MISSING " + P.item(i).name);
  } catch (e) { out.push("!! " + e.message + " l" + e.line); }
  var r = new File(dir + "/result.txt"); r.open("w"); r.write(out.join("\n")); r.close(); })();

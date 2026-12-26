  // ---------- Copies ----------
  // Comments point to layers by their id, and After Effects gives new ids to the layers of a copy: a duplicated composition, a paste, an imported project.
  // Every layer that something points to carries its own id, "MFID[id]", so a copy still knows who it was. Older projects do not have it: the original composition, or the names, say it.
  // ALIAS: old id -> new id, for the composition of the call that is running.
  var ALIAS = null, LOST = {};
  function al(id) { return ALIAS && ALIAS[id] !== undefined ? ALIAS[id] : id; }
  function tag(L) { var m = "MFID[" + L.id + "]"; if (L && L.comment.indexOf(m) < 0) L.comment = untagged(L.comment) + (L.comment ? " " : "") + m; }
  function untagged(s) { return s.replace(/\s*MFID\[\d+\]/, ""); }
  function aliases(c) {
    var has = {}, was = [], who = {}, need = [], M = {}, any = false, i, k, L, s, m, d, N; function want(id, by) { if (id && !has[id] && M[id] === undefined) need.push([id, by]); }
    for (i = 1; i <= c.numLayers; i++) { L = c.layer(i); has[L.id] = 1; s = L.comment; if (s.indexOf("MF") < 0) continue; m = /MFID\[(\d+)\]/.exec(s); if (m && s.indexOf("MFC[") < 0) was.push([+m[1], L.id]); m = /MFC\[\d+,(\d+)/.exec(s); if (m && !who[m[1]]) who[m[1]] = L.name; if (s.indexOf("MFCL:") >= 0) { d = eval("(" + /MFCL:(\{.*\})/.exec(s)[1] + ")"); for (k = 0; k < d.src.length; k++) want(d.src[k].id, 0); } }
    for (i = 0; i < was.length; i++) if (!has[was[i][0]] && M[was[i][0]] === undefined) { M[was[i][0]] = was[i][1]; any = true; }
    for (i = 0; i < need.length; i++) { k = need[i][0]; if (has[k] || M[k] !== undefined || LOST[c.id + "/" + k]) continue; N = origin(c, k); if (N) { for (d in N) if (N.hasOwnProperty(d) && !has[d] && M[d] === undefined) M[d] = N[d]; any = true; } if (M[k] === undefined) { L = who[k] ? namesake(c, who[k].replace(/ \d+$/, "")) : null; if (L) { M[k] = L.id; any = true; } else LOST[c.id + "/" + k] = 1; } }
    return any ? M : null;
  }
  // The composition this one was copied from, if it is still in the project and has the same layers.
  function origin(c, id) { var i, j, q, M; for (i = 1; i <= app.project.numItems; i++) { q = app.project.item(i); if (!(q instanceof CompItem) || q.id === c.id || q.numLayers !== c.numLayers || !byId(q, id)) continue; M = {}; for (j = 1; j <= q.numLayers; j++) { if (q.layer(j).name !== c.layer(j).name) return null; M[q.layer(j).id] = c.layer(j).id; } return M; } return null; }
  function namesake(c, n) { for (var i = 1; i <= c.numLayers; i++) if (c.layer(i).name === n && !c.layer(i).enabled && plain(c.layer(i))) return c.layer(i); return null; }
  // Writes the new ids. M: old id -> new id.
  function renumber(b, M) {
    var i, L, s, z, d, k, o; ALIAS = null; function to(id) { return M[id] !== undefined ? M[id] : id; }
    for (i = 1; i <= b.numLayers; i++) { L = b.layer(i); s = L.comment; if (s.indexOf("MF") < 0) continue; z = s.replace(/MFC\[(\d+),(\d+)/, function (x, n, id) { return "MFC[" + n + "," + to(+id); }).replace(/(MFBA|MFDT|MFDP|MFDQ|MFDI)\[(\d+)\]/g, function (x, n, id) { return n + "[" + to(+id) + "]"; }).replace(/MFID\[\d+\]/, "MFID[" + L.id + "]"); if (z !== s) L.comment = z;
      if (isCloner(L)) { d = data(L); for (k = 0; k < d.src.length; k++) d.src[k].id = to(d.src[k].id); for (k = 0; k < (d.solid || []).length; k++) d.solid[k] = to(d.solid[k]); data(L, d); } o = /MFDM:/.test(z) ? morphs(L) : null; if (o) { d = {}; for (k in o) if (o.hasOwnProperty(k)) d[to(+k)] = o[k]; setMorphs(L, d); } }
    s = store(b); if (s && s.bodies) { d = {}; for (k in s.bodies) if (s.bodies.hasOwnProperty(k)) d[to(+k)] = s.bodies[k]; s.bodies = d; store(b, str(s)); }
  }
  function reIds(a, b) { var M = {}, i; for (i = 1; i <= a.numLayers; i++) M[a.layer(i).id] = b.layer(i).id; renumber(b, M); }

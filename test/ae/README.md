# Checks inside After Effects

Run `bash test/ae/build.sh` from the repository root, then `node dist/run2.mjs test/ae/<script>.jsx <output>.jsx` to join a script with the host code. Run the output from File > Scripts.

- `ae1.jsx`, `drive.mjs`, `ae2.jsx`: read layers, simulate, write keys, compare every frame
- `ae3.jsx`: every function the panels call
- `demolib.jsx`: palette, type and helpers of every demo. `cloner/job.mjs` joins it to the script
- `demo.jsx`, `jobs.mjs`, `demo2.jsx`, `demo3.jsx`, `shots.jsx`: build the Fields and Physics demo and its frames
- `beat.jsx`: numbers of the Beat Grid and the Envelope, joined after the host code. `beat/`: `job.mjs` joins the demo with its hits, `e2e.mjs` runs the real tab against After Effects
- `web/`: Palette, Web, Trails and Presets. `job.mjs` joins the host, the expressions, the included presets and a script: `a1.jsx` and `a2.jsx` check numbers, `a3.jsx` uses every included preset in a vertical composition, `speed.jsx` measures, `presets.jsx` reads the included presets out of the demos. `e2e.mjs` runs the real tabs against After Effects
- `cloner/`: the Cloner. `job.mjs` joins the host, the expressions and a test (`a1.jsx` to `a8.jsx`), `keysjob.mjs` works out keys and places, `e2e.mjs` runs the real panel against After Effects, `same.jsx` compares two versions of the host, `demo*.jsx` and `shots.jsx` build the Cloner demo

`deform/jiggle.jsx` compares Jiggle with an exact spring, and its time with the one of 2.0.0.

`window/` runs the whole window against After Effects. `audit/` has odd cases: copied compositions, locked layers, names with quotes, deleted sources, 500 clones.

Measure with care. The first time an expression runs after opening a project it takes much longer, because After Effects reads its code. Compare only what has already run once. After hours of scripts After Effects also gets slower: compare the old and the new one after the other, in the same session.

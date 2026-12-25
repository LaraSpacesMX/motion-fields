# Checks inside After Effects

Run `bash test/ae/build.sh` from the repository root, then `node dist/run2.mjs test/ae/<script>.jsx <output>.jsx` to join a script with the host code. Run the output from File > Scripts.

- `ae1.jsx`, `drive.mjs`, `ae2.jsx`: read layers, simulate, write keys, compare every frame
- `ae3.jsx`: every function the panels call
- `demolib.jsx`: palette, type and helpers of every demo. `cloner/job.mjs` joins it to the script
- `demo.jsx`, `jobs.mjs`, `demo2.jsx`, `demo3.jsx`, `shots.jsx`: build the Fields and Physics demo and its frames
- `beat.jsx`: numbers of the Beat Grid and the Envelope, joined after the host code. `beat/`: `job.mjs` joins the demo with its hits, `e2e.mjs` runs the real tab against After Effects
- `cloner/`: the Cloner. `job.mjs` joins the host, the expressions and a test (`a1.jsx` to `a8.jsx`), `keysjob.mjs` works out keys and places, `e2e.mjs` runs the real panel against After Effects, `same.jsx` compares two versions of the host, `demo*.jsx` and `shots.jsx` build the Cloner demo

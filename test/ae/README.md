# Checks inside After Effects

Run `bash test/ae/build.sh` from the repository root, then `node dist/run2.mjs test/ae/<script>.jsx <output>.jsx` to join a script with the host code. Run the output from File > Scripts.

- `ae1.jsx`, `drive.mjs`, `ae2.jsx`: read layers, simulate, write keys, compare every frame
- `ae3.jsx`: every function the panels call
- `demo.jsx`, `jobs.mjs`, `demo2.jsx`, `shots.jsx`: build the demo project and its frames

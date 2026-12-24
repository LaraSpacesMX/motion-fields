// Joins the host code, the expressions of the kinds a test needs and the test itself: node dist/cljob.mjs <test.jsx> <out.jsx> Grid Path Matrix/Grid…
import fs from 'fs'; import { host } from '../../../src/hostbuild.mjs'; import { kindExpr, MODES } from '../../../src/cloner.js'; import { spots } from '../../../src/points.js';
const [, , body, out, ...kinds] = process.argv, X = {}; for (const k of kinds.length ? kinds : [...MODES.slice(0, 7), 'Matrix/Grid', 'Matrix/Radial']) for (const t of [2, 3]) X[k + t] = kindExpr(k, t === 3);
const b = 197, circle = { paths: [{ v: [[0, -356], [356, 0], [0, 356], [-356, 0]], i: [[-b, 0], [0, -b], [b, 0], [0, b]], o: [[b, 0], [0, b], [-b, 0], [0, -b]], c: true }], how: 2, count: 40 };
fs.writeFileSync(out, host() + '\nvar KX=' + JSON.stringify(X) + ',SPOTS=' + JSON.stringify(spots(circle)) + ';\n' + fs.readFileSync('test/ae/cloner/lib.jsx', 'utf8') + '\n' + fs.readFileSync(body, 'utf8')); console.log(out, fs.statSync(out).size);

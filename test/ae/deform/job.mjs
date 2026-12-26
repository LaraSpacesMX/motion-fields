// Joins the host code, the expressions and a script: node dist/deformjob.mjs <script.jsx[,script]> <out.jsx>
import fs from 'fs'; import { kindExpr } from '../../../src/cloner.js'; import { host } from '../../../src/hostbuild.mjs';
const X = {}; for (const m of ['Linear', 'Radial', 'Grid', 'Honeycomb', 'Path', 'Primitive']) { X[m + 2] = kindExpr(m, false); X[m + 3] = kindExpr(m, true); }
fs.writeFileSync(process.argv[3], host() + '\nvar KX=' + JSON.stringify(X) + ';\n' + ['test/ae/cloner/lib.jsx', 'test/ae/demolib.jsx', 'test/ae/web/lib.jsx', ...process.argv[2].split(',')].map(f => fs.readFileSync(f, 'utf8')).join('\n'));

import fs from 'fs'; import { host } from '../../src/hostbuild.mjs';
const [, , body, out] = process.argv; fs.writeFileSync(out, host() + '\n' + fs.readFileSync(body, 'utf8')); console.log(out, fs.statSync(out).size);

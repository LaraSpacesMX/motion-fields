// Builds the ExtendScript host. ExtendScript gives && and || the same precedence, so `a || b && c` breaks: parentheses are added here.
import fs from 'fs'; import { parse } from 'acorn'; import { LIVE } from './live.js'; import { CLONER } from './cloner.js';
export function host() {
  const src = fs.readFileSync('src/host.jsx', 'utf8').replace('/*PHYS*/', () => fs.readFileSync('src/host-physics.jsx', 'utf8')).replace('/*MORE*/', () => fs.readFileSync('src/host-more.jsx', 'utf8')).replace('/*CLONER*/', () => fs.readFileSync('src/host-cloner.jsx', 'utf8')).replace('/*LIVE*/null', () => JSON.stringify(LIVE)).replace('/*CL*/null', () => JSON.stringify(CLONER)), put = [];
  const go = n => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(go); if (n.type === 'LogicalExpression' && n.operator === '||') for (const k of [n.left, n.right]) if (k.type === 'LogicalExpression' && k.operator === '&&') put.push([k.start, '('], [k.end, ')']); if (n.type === 'ConditionalExpression' && n.alternate.type === 'ConditionalExpression') put.push([n.alternate.start, '('], [n.alternate.end, ')']); for (const k in n) if (k !== 'type') go(n[k]); };
  go(parse(src, { ecmaVersion: 3, allowReserved: true })); put.sort((a, b) => b[0] - a[0] || (a[1] === ')' ? 1 : -1)); let s = src; for (const [i, c] of put) s = s.slice(0, i) + c + s.slice(i); parse(s, { ecmaVersion: 3, allowReserved: true });
  return s.replace(/[\u007f-\uffff]/g, c => '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4));
}

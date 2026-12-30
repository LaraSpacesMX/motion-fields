import assert from 'node:assert/strict';
import { DOCKS } from '../src/v2/docks.js';

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
    const v = parseInt(pair, 16) / 255;
    return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
  });
  return .2126*r + .7152*g + .0722*b;
}
function check(foreground, background) {
  const [a, b] = [foreground, background].map(luminance).sort((x,y) => y-x);
  assert.ok((a+.05)/(b+.05) >= 4.5, foreground + ' on ' + background);
}
function colors(tokens, id) {
  const c = {};
  tokens({ style: { setProperty(key, value) { c[key] = value; } } }, id);
  check(c['--fg'], c['--tone']);
  check(c['--hover-ink'], c['--hover']);
  check(c['--light'], '#19191C');
  return c;
}
const { tokens } = await import('../src/v2/appearance.js');
const palette = DOCKS.map(d => colors(tokens,d.id)['--tone']);
assert.equal(new Set(palette).size, DOCKS.length);
for (const id of ['fields','cloner']) assert.equal(colors(tokens,id)['--fg'], '#000000');
globalThis.localStorage = { getItem: () => JSON.stringify({
  colors: { fields:'#000001', cloner:'#FFFFFF', rigs:'bad', bento:['#222222'] }, gap:80
}) };
const custom = await import('../src/v2/appearance.js?custom');
assert.equal(colors(custom.tokens,'fields')['--fg'], '#FFFFFF');
assert.equal(colors(custom.tokens,'cloner')['--fg'], '#000000');
for (const id of ['rigs','bento']) assert.deepEqual(colors(custom.tokens,id), colors(tokens,id));
delete globalThis.localStorage;
console.log('Dock colors OK for', DOCKS.length, 'docks, hover and active states, custom colors and malformed settings');

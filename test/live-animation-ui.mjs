// Live Animation panel end-to-end with a mock CEP host, not an AE runtime test.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const require = createRequire(import.meta.url);
let playwright; try { playwright = require('playwright'); } catch { playwright = require('/opt/npm-tools/node_modules/playwright'); }
const root = path.resolve(process.env.MF_DRAFT ? 'dist/MotionFieldsDraft' : 'dist/MotionFields'), srv = http.createServer((q, r) => {
  const f = path.resolve(root, '.' + q.url.split('?')[0]);
  if (!f.startsWith(root + path.sep)) { r.writeHead(400).end(); return; }
  try { r.setHeader('Content-Type', f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html'); r.end(fs.readFileSync(f)); } catch { r.writeHead(404).end(); }
});
await new Promise(resolve => srv.listen(0, '127.0.0.1', resolve));
const browser = await playwright.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage({ viewport: { width: 400, height: 780 } }); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.setItem('mf2', JSON.stringify([{ id: 'live-animation' }]));
    window.fetch = async () => ({ ok: false });
    const info = { compId: 1, session:3, available:150, fps: 30, start: 1, cti: 1, maxFrames: 150, width: 1080, height: 1920, layers: [{ id: 9, name: 'Null', position: [540, 960] }, { id: 10, name: 'Dot', position: [200, 400] }] };
    let takes = []; window.commands = [];
    window.MF_MOCK = async (fn, arg) => {
      window.commands.push({ fn, arg });
      if (fn === 'liveAnimationStartRead') return info;
      if (fn === 'liveAnimationCommit') {
        takes = arg.tracks.map((raw, i) => ({ raw, times:raw.map((_,k)=>k/30), targetId: info.layers[i].id, count:raw.length, originalCount:raw.length, stamp:100+i,kind:1, name: info.layers[i].name, fps: 30, amount: 0 }));
        return { frames: takes[0].raw.length, count: takes.length };
      }
      if (fn === 'liveAnimationTakesRead') return { compId: 1, takes };
      if (fn === 'liveAnimationSmoothWrite') { takes.forEach(t => t.amount = arg.amount); return { count:takes.length,keys:6,states:takes.map(t=>({count:3,stamp:t.stamp})) }; }
      if (fn === 'liveAnimationDeleteWrite') takes=[];
      if (fn === 'liveAnimationNewWrite') return {name:'Live Take 3'};
      return {};
    };
  });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.locator('#la-mode').selectOption('pad');
  await page.locator('#la-record').click();
  await page.waitForTimeout(130);
  const pad = await page.locator('#la-canvas').boundingBox(); assert.ok(pad.width > 100);
  await page.mouse.move(pad.x + pad.width * .45, pad.y + pad.height * .5); await page.mouse.down();
  for (const [x,y] of [[.6,.35],[.7,.7],[.43,.65],[.55,.4]]) { await page.mouse.move(pad.x + pad.width * x, pad.y + pad.height * y, { steps: 5 }); await page.waitForTimeout(100); }
  await page.mouse.up(); await page.waitForTimeout(180); await page.locator('#la-stop').click();
  await page.locator('#la-apply').waitFor(); await page.waitForFunction(() => !document.querySelector('.dock .room > div').shadowRoot.getElementById('la-apply').disabled);
  const args = await page.evaluate(() => window.commands.find(m => m.fn === 'liveAnimationCommit').arg);
  assert.equal(args.tracks.length, 2); assert.ok(args.tracks[0].length > 3); assert.equal(args.tracks[0].length, args.tracks[1].length);
  await page.locator('#la-smooth').evaluate(e => { e.value = 85; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.locator('#la-apply').click(); await page.waitForTimeout(150);
  await page.locator('#la-smooth').evaluate(e => { e.value = 0; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.locator('#la-apply').click(); await page.waitForTimeout(150);
  const sm = await page.evaluate(() => window.commands.filter(m => m.fn === 'liveAnimationSmoothWrite').map(m => m.arg));
  assert.equal(sm.length, 2); assert.equal(sm[0].amount, 85); assert.equal(sm[1].amount, 0);
  assert.equal(sm[0].takes[0].keys.at(-1)[0],args.tracks[0].length-1);
  assert.equal(sm[1].takes[1].previous,85);
  assert.equal(await page.locator('#status').textContent(), '6 Position key times verified · 0%');
  await page.locator('#la-clear').click();
  assert.ok(await page.locator('#la-empty').isVisible());
  assert.ok(await page.locator('#la-apply').isDisabled());
  await page.locator('#la-load').click();
  await page.locator('#la-delete').click();
  await page.locator('#la-keep').click();
  assert.ok(await page.locator('#la-apply').isEnabled());
  await page.locator('#la-delete').click();
  await page.locator('#la-remove').click();
  await page.locator('#la-new').click();
  assert.match(await page.locator('#la-time').textContent(), /Live Take 3/);
  for (const width of [320, 645, 840]) {
    await page.setViewportSize({width,height:780});
    await page.waitForFunction(() => {
      const c = document.querySelector('.dock .room > div').shadowRoot.getElementById('la-canvas');
      return c.width===Math.round(c.clientWidth*devicePixelRatio) && c.height===Math.round(c.clientHeight*devicePixelRatio);
    });
    assert.ok(await page.locator('.col').evaluate(e => e.scrollWidth <= e.clientWidth+1));
  }
  assert.deepEqual(errors, []); assert.ok(await page.locator('.col').evaluate(e => e.scrollWidth <= e.clientWidth + 1));
  await page.screenshot({ path: 'dist/live-animation-preview.png' });
  console.log('ok Live Animation UI: drawing pad, simultaneous 2-layer capture, stop, smoothing, exact reset, narrow layout');
} finally { await browser.close(); srv.close(); }

// Exercise both shipped bundles across a serialized evalScript boundary.
// Requires a panel build. No After Effects session or project is opened.
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { fixture } from "./live-animation-fixture.mjs";

const dir = process.env.MF_DRAFT ? 'dist/MotionFieldsDraft' : 'dist/MotionFields';
const engine = vm.createContext({});
vm.runInContext(fixture,engine);
vm.runInContext('target.outPoint=c.duration=1+82/30;',engine);
vm.runInContext(fs.readFileSync(dir+'/host/index.jsx','utf8'),engine);
const paths=[], contexts=[], calls=[];
let resize, clock=0, timed;
const ctx = {
  setTransform(...m){contexts.push(m);},clearRect(){paths.length=0;},strokeRect(){},
  beginPath(){},moveTo(x,y){paths.push([[x,y]]);},lineTo(x,y){paths.at(-1).push([x,y]);},arc(){},stroke(){},fill(){}
};
const canvas = {clientWidth:548,clientHeight:188,isConnected:true,dataset:{},
  getContext:()=>ctx, getBoundingClientRect(){return {width:this.clientWidth,height:this.clientHeight};},setPointerCapture(){}};
const win = {devicePixelRatio:2, __adobe_cep__:{evalScript(s,cb){calls.push(s);cb(vm.runInContext(s,engine));}}};
const browser=vm.createContext({window:win,MF2:win.MF2={},performance:{now:()=>clock},
  ResizeObserver:class {constructor(fn){resize=fn;} observe(){}}, setTimeout(fn){timed=fn;},clearTimeout(){timed=null;}});
vm.runInContext(fs.readFileSync(dir+'/live-animation.js','utf8'),browser);
const panel=win.MF2['live-animation'];
const ids=Object.fromEntries(Array.from(panel.html.matchAll(/id="([^"]+)"/g),m=>[m[1],{hidden:m[1]==='la-confirm'}]));
ids['la-canvas']=canvas;
panel.run({getElementById:id=>ids[id]},'live-animation',()=>{});
const ui=k=>ids['la-'+k];
async function click(k){
  assert.equal(ui(k).disabled,false,k+' disabled: '+ids.status.textContent);
  await ui(k).onclick();
  assert.notEqual(ids.status.className,'bad',ids.status.textContent);
}
function amount(x){ui('smooth').value=String(x);ui('smooth').oninput();}
const values=()=>JSON.parse(vm.runInContext('JSON.stringify(target.p.keys.map(k=>k.v))',engine));
assert.equal(ui('empty').hidden,false);
assert.match(panel.html,/>Motion preview<\/span>/);
assert.equal(canvas.width,1096);assert.equal(canvas.height,376);
ui('mode').value='pad';ui('mode').onchange();
await click('record');
const event=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,preventDefault(){}});
canvas.onpointerdown(event(200,100));
for (let i=1;i<181;i++) {
  clock=i*1000/30;
  canvas.onpointermove(event(200+i,100+Math.sin(i*.7)*50));
  await timed();
}
canvas.onpointerup(event(380,100+Math.sin(180*.7)*50));
await click('stop');
assert.equal(ui('prompt').hidden,false);
assert.match(ui('question').textContent,/Only 82 fit/);
assert.equal(values().length,0);
await click('accept');
const raw=values();assert.equal(raw.length,181);
assert.ok(calls.filter(s=>s.includes('ChunkRead')).length>=2);
vm.runInContext('MF={run(){throw Error("wrong extension")}}',engine);
amount(5);await click('apply');
assert.ok(values().length>96 && values().length<181);
amount(0);await click('apply');assert.deepEqual(values(),raw);
assert.equal(vm.runInContext('c.numLayers',engine),1);
assert.ok(vm.runInContext('target.outPoint>7 && c.duration>7',engine));
amount(100); assert.deepEqual(values(),raw);
const preview=JSON.stringify(paths.at(-1));
await click('apply');
assert.equal(JSON.stringify(paths.at(-1)),preview);
const filtered=values();
assert.ok(filtered.length<raw.length/2);
assert.match(ids.status.textContent,/verified/);
assert.deepEqual(filtered[0],raw[0]); assert.deepEqual(filtered.at(-1),raw.at(-1));
const positions=JSON.parse(vm.runInContext('JSON.stringify(Array.from({length:181},(_,i)=>target.p.valueAtTime(1+i/30)))',engine));
assert.ok(vm.runInContext('target.p.keys.every(k=>k.b===2 && k.eo.length===1)',engine));
for(const w of [216,340,548,820]){
  canvas.clientWidth=w;resize();
  assert.equal(canvas.width,w*2);assert.deepEqual(contexts.at(-1),[2,0,0,2,0,0]);
  const path=paths.at(-1);
  const sx=(path[1][0]-path[0][0])/(positions[1][0]-positions[0][0]);
  const sy=(path[1][1]-path[0][1])/(positions[1][1]-positions[0][1]);
  assert.ok(Math.abs(sx-sy)<0.00001);
}
await click('clear');assert.equal(ui('empty').hidden,false);assert.deepEqual(values(),filtered);
await click('load');assert.equal(+ui('smooth').value,100);
amount(0);await click('apply');assert.deepEqual(values(),raw);
await click('record');assert.match(ui('question').textContent,/Replace all/);await click('back');
await click('delete');await click('keep');assert.deepEqual(values(),raw);
await click('delete');await click('remove');assert.deepEqual(values(),[]);
assert.equal(vm.runInContext('c.numLayers',engine),1);
await click('record');await click('cancel');
await click('new');assert.equal(vm.runInContext('c.numLayers',engine),2);
assert.equal(vm.runInContext('target.selected',engine),false);
console.log('ok CEP bridge: 82 frames available, 181 recorded, '+filtered.length+' fitted, exact reset, 4 widths, delete, new null');

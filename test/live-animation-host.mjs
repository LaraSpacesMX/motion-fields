import assert from 'node:assert/strict';
import vm from 'node:vm';
import { fixture } from './live-animation-fixture.mjs';
import { host } from '../src/hostbuild.mjs';
import { planMotion } from '../src/live-animation.js';
const code=host();
function setup(initial=''){
  const context=vm.createContext({});
  const run=s=>vm.runInContext(s,context);
  run(fixture+initial);run(code);
  const call=(fn,data)=>{
    const r=JSON.parse(run('MF.run("liveAnimation'+fn+'",'+JSON.stringify(data||null)+')'));
    if(r.error)throw Error(r.error);
    return r.ok;
  };
  const read=()=>call('TakesRead').takes;
  const apply=(amount,tracks=read())=>call('SmoothWrite',{compId:7,amount,takes:tracks.map(t=>({
    targetId:t.targetId,previous:t.amount,kind:t.kind,stamp:t.stamp,keys:planMotion(t,amount).keys
  }))});
  const remove=()=>call('DeleteWrite',{compId:7,takes:read().map(t=>({...t,previous:t.amount}))});
  return {run,call,read,apply,remove};
}
{
  const {run,read,call,apply,remove}=setup('const second=c.add([1,2,3]);c.frameRate=30000/1001;c.frameDuration=1/c.frameRate;');
  const start=call('StartRead',{pad:true});
  const tracks=start.layers.map(l=>Array.from({length:180},(_,i)=>l.position.map((v,d)=>v+i+Math.sin(i*.22+d)*14)));
  call('Commit',{...start,tracks});
  assert.equal(run('c.numLayers'),2);
  const raw=run('JSON.stringify([target.p.keys,second.p.keys])');
  const old=read();
  const result=apply(100);
  assert.ok(result.keys<100);
  assert.ok(run('second.p.keyValue(1).length===3 && second.p.keyOutSpatialTangent(1).length===3'));
  assert.throws(()=>apply(0,old),/changed/);
  run(code); // project-persistent source survives a host reload
  assert.equal(read()[0].amount,100);
  apply(40); apply(0);
  assert.equal(run('JSON.stringify([target.p.keys,second.p.keys])'),raw);
  run('target.p.failOnce=true');
  assert.throws(()=>apply(100),/simulated/);
  assert.equal(run('JSON.stringify([target.p.keys,second.p.keys])'),raw);
  assert.ok(read().every(t=>t.amount===0));
  run('target.selected=false');
  assert.throws(()=>apply(100,old),/Selection changed/);
  run('target.selected=true');
  remove();
  assert.equal(run('target.p.numKeys+second.p.numKeys'),0);
  assert.equal(run('target.comment'),'keep my notes');
}
{
  const {run,read,apply,call,remove}=setup(`
    const p=target.p;
    p.setValuesAtTimes([.113,.72,2.711,3.23],[[1,2],[80,220],[240,100],[380,65]]);
    p.setInterpolationTypeAtKey(2,2,2);
    p.setTemporalEaseAtKey(2,[new KeyframeEase(305,25)],[new KeyframeEase(490,50)]);
    p.setSpatialTangentsAtKey(2,[-3,4],[13,7]);p.setSpatialContinuousAtKey(2,true);
    p.setTemporalContinuousAtKey(2,true);p.setLabelAtKey(2,4);p.setRovingAtKey(3,true);
    p.setInterpolationTypeAtKey(3,1,3);
  `);
  const before=run('JSON.stringify(p.keys)');
  const t=read()[0];
  assert.equal(t.originalCount,4);assert.ok(t.raw.length>90);
  assert.equal(run('target.comment'),'keep my notes');
  apply(80);assert.ok(run('p.numKeys')<=4);
  apply(0);
  assert.equal(run('JSON.stringify(p.keys)'),before);
  assert.equal(run('target.comment'),'keep my notes');
  const stale=read();
  run('p.keys[1].v[0]=120');
  assert.throws(()=>apply(100,stale),/changed/);
  const replacement=run('JSON.stringify(p.keys)');
  const start=call('StartRead',{pad:false});
  assert.ok(start.animated);
  const tracks=[[[0,1],[6,17],[7,20]]];
  assert.throws(()=>call('Commit',{...start,tracks}),/Confirm/);
  run('p.keys[1].v=[913,818]');
  call('CancelWrite',start);assert.equal(run('JSON.stringify(p.keys)'),replacement);
  const rec=call('StartRead',{pad:true});
  call('Commit',{...rec,tracks,replace:true});
  assert.equal(run('p.numKeys'),3);
  remove();assert.equal(run('JSON.stringify(p.keys)'),replacement);
}
{
  const {run,read,apply,call}=setup(`
    target.p.dimensionsSeparated=true;
    target.axes=[new Position(5),new Position(33)];
    target.axes[0].setValuesAtTimes([0,.25,1.65,2,3],[12,-40,120,17,200]);
  `);
  const original=run('JSON.stringify(target.axes)');
  assert.equal(read()[0].originalCount,5);
  apply(75);
  assert.ok(run('target.axes[0].keys.some(k=>k.eo[0].speed!==0)'));
  apply(0);assert.equal(run('JSON.stringify(target.axes)'),original);
  run('target.axes[1].expressionEnabled=true');
  assert.throws(()=>read(),/expression/);
  assert.throws(()=>call('StartRead',{pad:true}),/expression/);
}
{
  const {run,call,apply,remove}=setup('target.p.setValuesAtTimes([0,1/30,2/30,3/30,4/30],[[0,0],[0,0],[5,5],[8,2],[8,2]]);');
  assert.equal(call('ImportWrite').frames,3);
  apply(90);apply(0);assert.equal(run('target.p.numKeys'),3);
  remove();assert.equal(run('target.p.numKeys'),5);
}
{
  const {run,read,apply,remove}=setup(`
    const old=c.layers.addNull();old.comment='MF Live Animation Source';
    old.selected=false;old.locked=true;old.guideLayer=true;
    for(const [name,value] of [['Recorded Layer',2],['Motion Smooth %',0]])old.effects[name]={name,property:()=>({value})};
    for(const L of [old,target])L.p.setValuesAtTimes([0,1/30,2/30,3/30],[[0,0],[10,70],[17,2],[19,35]]);
  `);
  assert.equal(read()[0].kind,3);apply(100);apply(0);assert.equal(run('target.p.numKeys'),4);
  remove();assert.equal(run('c.numLayers'),1);
}
console.log('ok native paths, separated axes, legacy, arbitrary keys, 3D, original restore, stale edits, rollback, cancel, replacement, import');

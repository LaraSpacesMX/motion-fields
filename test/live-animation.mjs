import assert from 'node:assert/strict';
import { frameTake, motionSmooth, planMotion } from '../src/live-animation.js';
const sample = (t, ...positions) => ({ t, positions });
const A = frameTake([sample(0, [10, 20]), sample(.1, [10, 20]), sample(.2, [20, 30]), sample(.3, [20, 30]), sample(.4, [40, 35]), sample(.5, [40, 35])], 10);
assert.equal(A.frames, 4);
assert.deepEqual(A.tracks[0], [[10, 20], [20, 30], [20, 30], [40, 35]]);
assert.equal(frameTake([sample(0, [10, 20]), sample(1, [10, 20])], 24).frames, 0);
const B = frameTake([sample(0, [0, 0], [10, 20, 30]), sample(.2, [2, 4], [10, 20, 30]), sample(.4, [2, 4], [14, 24, 34])], 10);
assert.deepEqual(B.tracks[1], [[10, 20, 30], [10, 20, 30], [10, 20, 30], [12, 22, 32], [14, 24, 34]]);
const C = frameTake([sample(0, [0, 0]), sample(1, [100, 0])], 29.97);
assert.equal(C.frames, 31); assert.equal(C.tracks[0].at(-1)[0], 100); assert.ok(C.missed > 0);
const raw = [[0,0],[1,10],[2,-10],[3,10],[4,-10],[5,0]];
const original = JSON.stringify(raw), filtered = motionSmooth(raw, 100, 30);
assert.equal(JSON.stringify(raw), original);
assert.deepEqual(motionSmooth(raw, 0, 30), raw);
assert.deepEqual(filtered[0], raw[0]); assert.deepEqual(filtered.at(-1), raw.at(-1));
assert.ok(Math.abs(filtered[2][1]) < Math.abs(raw[2][1]));
const pause = [[0,0],[5,1],[5,1],[5,1],[20,2]]; assert.deepEqual(motionSmooth(pause,100,30).slice(1,4), pause.slice(1,4));
assert.deepEqual(motionSmooth(raw, 100, 30), filtered);
console.log('ok live animation: trim, FPS, shared multilayer timing, pauses, raw retention, missed frames, smoothing');

for (const point of [i=>[i*2+2*Math.sin(i*2),Math.sin(i*.12)*120+5*Math.cos(i*.7)],
    i=>[i*3,i%50],i=>[i,0],i=>[i,5*Math.cos(i*.5),3*Math.sin(i*.4)]]){
  const raw=Array.from({length:181},(_,i)=>point(i));
  const take={raw,times:raw.map((_,i)=>i/30),fps:30};
  let last=Infinity;
  const counts=[];
  for(let i=0;i<=100;i++){
    const plan=planMotion(take,i);
    assert.ok(plan.count<=last, i+'% grew from '+last+' to '+plan.count);
    last=plan.count;
    if(i%25===0)counts.push(last);
    assert.deepEqual(plan.points[0],raw[0]);
    assert.deepEqual(plan.points.at(-1),raw.at(-1));
  }
  assert.deepEqual(planMotion(take,0).points,raw);
  console.log('ok progressive budget (0,25,50,75,100%): '+counts.join(', '));
}
const rest={raw:pause,times:[0,.1,.2,.3,.4],fps:10};
assert.deepEqual(planMotion(rest,100).points.slice(1,4),pause.slice(1,4));

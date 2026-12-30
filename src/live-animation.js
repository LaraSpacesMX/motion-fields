import { lsq, herm } from './fit.js';
// Live Animation: fixed-frame capture, shared trimming and non-destructive smoothing.
// Samples are timestamped in seconds and carry one position per selected layer.
export const MAX_POINTS = 60000;
const same = (a, b) => a.every((p, i) => p.every((v, k) => Math.abs(v - b[i][k]) <= 0.0001));
export function frameTake(samples, fps, maxFrames = Infinity) {
  if (!(fps > 0) || samples.length < 2) return { tracks: [], frames: 0, missed: 0 };
  const last = samples[samples.length - 1].t;
  const n = Math.min(maxFrames, Math.max(1, Math.ceil(last * fps - 1e-7)) + 1);
  if (n * samples[0].positions.length > MAX_POINTS) throw Error('Recording is too long.');
  const frames = []; let j = 0, missed = 0;
  for (let i = 0; i < n; i++) {
    const t = i / fps;
    while (j + 1 < samples.length && samples[j + 1].t <= t) j++;
    const a = samples[j], b = samples[Math.min(j + 1, samples.length - 1)];
    const mix = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0;
    if (b.t - a.t > 2 / fps && t > a.t && t < b.t) missed++;
    frames.push(a.positions.map((p, k) => p.map((v, d) => v + (b.positions[k][d] - v) * mix)));
  }
  let first = 0, end = frames.length - 1;
  while (first < end && same(frames[first], frames[first + 1])) first++;
  while (end > first && same(frames[end], frames[end - 1])) end--;
  if (first === end) return { tracks: [], frames: 0, missed };
  const take = frames.slice(first, end + 1);
  return { tracks: take[0].map((_, i) => take.map(f => f[i])), frames: take.length, missed };
}
// Smooth in seconds. Stop the window at stationary sections and extrapolate
// across the ends so a straight, constant-speed stroke remains straight.
const equal = (a,b) => a.every((v,i) => Math.abs(v-b[i]) < .0001);
export function motionSmooth(raw, amount, fps, times = raw.map((_,i)=>i/fps)) {
  if (!amount || raw.length<3) return raw;
  const mix = Math.min(1,amount/100), radius = Math.max(1/fps,.25*mix), sigma = radius/2.5;
  const out = raw.slice();
  let first=0;
  while (first<raw.length-1) {
    let end=first+1;
    while (end<raw.length && !equal(raw[end-1],raw[end])) end++;
    end--;
    for(let i=first+1;i<end;i++){
      const acc=raw[i].map(()=>0);
      let weight=0;
      const add=(dt,p,mirror)=>{
        const w=Math.exp(-dt*dt/(2*sigma*sigma));
        weight+=w;
        p.forEach((x,d)=>{acc[d]+=w*(mirror ? 2*mirror[d]-x : x);});
      };
      for(let k=i;k>=first && times[i]-times[k]<=radius+1e-7;k--) add(times[k]-times[i],raw[k]);
      for(let k=i+1;k<=end && times[k]-times[i]<=radius+1e-7;k++) add(times[k]-times[i],raw[k]);
      for(let k=first+1;k<=end && times[i]+times[k]-2*times[first]<=radius;k++) add(times[i]+times[k]-2*times[first],raw[k],raw[first]);
      for(let k=end-1;k>=first && 2*times[end]-times[i]-times[k]<=radius;k--) add(2*times[end]-times[i]-times[k],raw[k],raw[end]);
      out[i]=acc.map((x,d)=>raw[i][d]+mix*(x/weight-raw[i][d]));
    }
    first=end+1;
  }
  return out;
}

// Fit one cubic per span across all axes. Shared knots preserve the editable
// spatial path on joined Position. Split the worst span first, inside a budget.
function fitMotion(take, amount, limit = 0) {
  const {raw,times:t,fps}=take, last=raw.length-1;
  if(!amount || last<1) return {points:raw, keys:[], count:take.originalCount ?? raw.length};
  const v=motionSmooth(raw,amount,fps,t), channels=v[0].map((_,d)=>v.map(p=>p[d]));
  const cuts=[0];
  for(let i=1;i<last;i++) if(equal(raw[i-1],raw[i])!==equal(raw[i],raw[i+1])) cuts.push(i);
  cuts.push(last);
  const tolerance=.03+5.97*(amount/100)**2;
  const span=(a,b)=>{
    const dt=t[b]-t[a];
    const still=equal(v[a],v[a+1]) && equal(v[a],v[b]) && equal(raw[a],raw[a+1]);
    const slopes=channels.map(c=>{
      if(still) return [0,0];
      if(b===a+2 && Math.abs(t[a+1]-(t[a]+t[b])/2)>1e-6) return [c[b]-c[a],c[b]-c[a]];
      return lsq(t,c,a,b,c[a],c[b]);
    });
    const at=u=>still ? v[a] : slopes.map(([m,n],d)=>herm(u,v[a][d],m,v[b][d],n));
    let err=0, split=0;
    for(let i=a+1;i<b;i++){
      const e=Math.hypot(...at((t[i]-t[a])/dt).map((x,d)=>x-v[i][d]));
      if(e>err){err=e; split=i;}
    }
    if(limit && b-a>1 && err<1e-8) {
      split=(a+b)>>1;
      err=1e-14*(b-a);
    }
    return {a,b,dt,at,slopes,err,split};
  };
  const heap=[], spans=[];
  function enqueue(s) {
    if(!s.split || (!limit && s.err<=tolerance)) {spans.push(s);return;}
    let k=heap.length;
    heap.push(s);
    while(k>0 && heap[(k-1)>>1].err<s.err){heap[k]=heap[(k-1)>>1]; k=(k-1)>>1;}
    heap[k]=s;
  }
  for(let i=1;i<cuts.length;i++) enqueue(span(cuts[i-1],cuts[i]));
  const budget=Math.max(cuts.length,limit || take.originalCount || raw.length);
  while(heap.length && heap.length+spans.length+1<budget){
    const s=heap[0], tail=heap.pop();
    if(heap.length){
      let i=0;
      while(i*2+1<heap.length){
        let k=i*2+1;
        if(k+1<heap.length && heap[k+1].err>heap[k].err) k++;
        if(heap[k].err<=tail.err) break;
        heap[i]=heap[k];i=k;
      }
      heap[i]=tail;
    }
    enqueue(span(s.a,s.split));enqueue(span(s.split,s.b));
  }
  for(const entry of heap) spans.push(entry);
  spans.sort((a,b)=>a.a-b.a);
  // Match velocities only if both neighboring spans still track the samples.
  // Deliberate stops and reversals keep their independent handles.
  const protectedCuts=new Set(cuts);
  const fits=s=>{
    for(let k=s.a+1;k<s.b;k++){
      const u=(t[k]-t[s.a])/s.dt;
      if(Math.hypot(...s.at(u).map((x,d)=>x-v[k][d]))>tolerance) return false;
    }
    return true;
  };
  for(let i=1;i<spans.length;i++){
    const left=spans[i-1],right=spans[i];
    if(protectedCuts.has(right.a)) continue;
    const x=left.slopes.map(m=>m[1]/left.dt), y=right.slopes.map(m=>m[0]/right.dt);
    if(Math.hypot(...x.map((v,d)=>v-y[d]))>=.25*Math.max(1,Math.hypot(...x),Math.hypot(...y))) continue;
    for(let d=0;d<x.length;d++){
      const mean=(x[d]+y[d])*.5;
      left.slopes[d][1]=mean*left.dt;
      right.slopes[d][0]=mean*right.dt;
    }
    if(!fits(left)||!fits(right)){
      for(let d=0;d<x.length;d++){
        left.slopes[d][1]=x[d]*left.dt;
        right.slopes[d][0]=y[d]*right.dt;
      }
    }
  }
  const points=v.slice(), zero=v[0].map(()=>0);
  // [sample index, value, incoming velocity, outgoing velocity]
  const keys=[[0,v[0],zero,zero]];
  for(const s of spans){
    keys[keys.length-1][3]=s.slopes.map(m=>m[0]/s.dt);
    keys.push([s.b,v[s.b],s.slopes.map(m=>m[1]/s.dt),zero]);
    for(let k=s.a+1;k<s.b;k++) points[k]=s.at((t[k]-t[s.a])/s.dt);
  }
  return {points,keys,count:keys.length};
}

// A stroke can become harder to fit at an intermediate blur radius. Measure
// this stroke at four levels, then use a non-increasing key budget between
// them. Cache only the counts, never a previously filtered trajectory.
const budgets=new WeakMap();
export function planMotion(take,amount) {
  if (!amount) return fitMotion(take,0);
  let b=budgets.get(take);
  if(!b){
    b=[take.originalCount??take.raw.length,...[25,50,75,100].map(n=>fitMotion(take,n).count)];
    for(let i=3;i>0;i--) b[i]=Math.max(b[i],b[i+1]);
    budgets.set(take,b);
  }
  const u=Math.min(4,Math.max(0,amount/25)), i=Math.min(3,Math.floor(u));
  const target=Math.round(b[i]+(b[i+1]-b[i])*(u-i));
  return fitMotion(take,amount,target);
}

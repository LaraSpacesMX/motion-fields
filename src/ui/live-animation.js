import { call, inAE } from '../host.js';
import { frameTake, planMotion } from '../live-animation.js';
const el = name => document.getElementById('la-' + name);
const mode = el('mode'), canvas = el('canvas'), ctx = canvas.getContext('2d');
const slider = el('smooth'), info = el('time'), status = document.getElementById('status');
const now = () => performance.now(), clone = points => points.map(p => p.slice());
let pending = null, plans = [], recording = null, loaded = null, busy = false, drag = null, timer, dirty = false;
// Use a dedicated host name so opening another panel cannot swap
// out the Live Animation adapter halfway through a capture.
function invoke(method,data) {
  if(window.MF_MOCK) return call(method,data);
  if(!inAE) throw Error('Open this panel inside After Effects.');
  return new Promise((resolve,reject)=>{
    const payload=JSON.stringify(data ?? null).replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
    const script='MF_LiveAnimation.run("'+method+'",'+payload+')';
    window.__adobe_cep__.evalScript(script,text=>{
      let r;
      try { r=JSON.parse(text); }
      catch { return reject(Error('Live Animation did not answer. Restart AE with the latest panel installed.')); }
      if(r.error) reject(Error(r.error)); else resolve(r.ok);
    });
  });
}
let sequence=0;
async function host(method,data) {
  const recording=method==='liveAnimationCommit';
  const fitting=method==='liveAnimationSmoothWrite' && data.amount;
  if((recording || fitting) && !window.MF_MOCK) {
    const tracks=recording ? data.tracks : data.takes.map(t=>t.keys);
    if(tracks.reduce((n,a)=>n+a.length,0)>96){
      const upload=++sequence;
      for(let layer=0;layer<tracks.length;layer++){
        const track=tracks[layer];
        for(let offset=0;offset<track.length;offset+=96) {
          const rows=track.slice(offset,offset+96);
          const sent=await invoke('liveAnimationChunkRead',{id:upload,start:!layer&&!offset,layer,offset,rows});
          if(sent!==offset+rows.length) throw Error('Position transfer interrupted.');
        }
      }
      data=recording ? {...data,tracks:undefined,upload} :
        {...data,takes:data.takes.map(t=>({...t,keys:undefined})),upload};
    }
  }
  return invoke(method,data);
}
function message(text, error = false) {
  status.textContent = text;
  status.className = error ? 'bad' : '';
}
function controls() {
  const active = !!recording, confirm = !el('confirm').hidden;
  const blocked = busy || active || confirm || !!pending;
  el('prompt').hidden = !pending;
  el('accept').disabled = el('back').disabled = busy;
  for (const id of ['record','mode','new','load','import']) el(id).disabled = blocked;
  for (const id of ['stop','cancel']) el(id).disabled = busy || !active;
  for (const id of ['smooth','apply','clear','delete']) el(id).disabled = blocked || !loaded;
  el('delete').disabled = blocked || !loaded || loaded.takes.some(t=>t.kind===2);
  el('keep').disabled = el('remove').disabled = busy;
  canvas.dataset.draw = String(active && recording.pad && !busy);
}
async function action(fn) {
  if (busy) return;
  busy = true;
  controls();
  message('');
  try { await fn(); }
  catch (err) { message(err.message, true); }
  finally { busy = false; controls(); draw(); }
}
function help() {
  el('help').textContent = mode.value === 'pad'
    ? 'Record on selected layers. Drag in the pad to move X/Y in layer space. Z stays fixed.'
    : 'Move selected layers in the viewer. Keep the playhead still. If AE pauses capture, use Drawing pad.';
}
mode.onchange = help;
function updatePlan() {
  plans=loaded ? loaded.takes.map(t=>planMotion(t,dirty ? +slider.value : t.amount)) : [];
  const total=dirty ? plans.reduce((sum,p)=>sum+p.count,0) : (loaded ? loaded.takes.reduce((sum,t)=>sum+t.count,0) : 0);
  el('count').textContent = loaded ? loaded.takes.reduce((sum,t)=>sum+t.originalCount,0) +
    ' original → ' + total + (dirty ? ' preview key times' : ' key times') : '';
}
function selection(data, label) {
  loaded = data && data.takes.length ? data : null;
  dirty = false;
  el('confirm').hidden = true;
  slider.value = loaded ? loaded.takes[0].amount : 0;
  const mixed = loaded && !loaded.takes.every(t => t.amount === +slider.value);
  el('amount').textContent = mixed ? 'Mixed' : slider.value + '%';
  el('state').textContent = loaded ? 'Applied · ' + el('amount').textContent : '';
  info.className = 'hint';
  info.textContent = loaded ? loaded.takes.map(t => t.name).join(', ') + ' · ' +
    loaded.takes.reduce((sum,t) => sum + t.count, 0) + ' Position key times' : label;
  updatePlan();
  controls();
  draw();
}
async function load() {
  const data = await host('liveAnimationTakesRead');
  selection(data, 'Select a layer with at least two Position key times.');
}
function request() {
  return {compId: loaded.compId, takes: loaded.takes.map(t => ({
    targetId:t.targetId,previous:t.amount,stamp:t.stamp,kind:t.kind
  }))};
}
el('load').onclick = () => action(load);
el('clear').onclick = () => { selection(null, 'Ready · composition FPS'); message('Preview cleared. AE keys are unchanged.'); };
el('new').onclick = () => action(async () => {
  const result = await host('liveAnimationNewWrite');
  selection(null, result.name + ' selected · Press Record');
});
el('delete').onclick = () => {
  el('warning').textContent = 'Delete the recording on ' +
    loaded.takes.map(t => t.name).join(', ') + '? Restore the Position from before recording.';
  el('confirm').hidden = false;
  message('');
  controls();
};
el('keep').onclick = () => { el('confirm').hidden = true; controls(); };
el('remove').onclick = () => action(async () => {
  el('confirm').hidden = true;
  await host('liveAnimationDeleteWrite', request());
  selection(null, 'Take deleted · Press Record to use the same layer');
  message('Use After Effects Undo to restore the take.');
});
el('import').onclick = () => action(async () => {
  const result = await host('liveAnimationImportWrite');
  await load();
  message(result.frames + ' frames imported, trimmed and preserved.');
});
slider.oninput = () => {
  dirty = true;
  el('amount').textContent = slider.value + '%';
  el('state').textContent = 'Preview only';
  updatePlan();
  message('');
  draw();
};
el('apply').onclick = () => action(async () => {
  if (!dirty && loaded.takes.some(t => t.amount !== +slider.value)) throw Error('Choose a smoothing amount for all layers.');
  const amount = +slider.value;
  const req = request();
  req.takes.forEach((q,i)=>{ if(amount) q.keys=plans[i].keys; });
  const result=await host('liveAnimationSmoothWrite',{...req,amount});
  if (!result || result.count!==loaded.takes.length || !result.states)
    throw Error('Restart After Effects to load the updated panel.');
  loaded.takes.forEach((t,i)=>Object.assign(t,result.states[i],{amount}));
  selection(loaded);
  message(result.keys+' Position key times verified · '+amount+'%');
});

// Use CSS coordinates for fitting, drawing and pointer movement. Retina only
// affects the backing store. Absolute positioning decouples it from grid sizing.
function draw() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const scale = window.devicePixelRatio || 1;
  const width = Math.round(w * scale), height = Math.round(h * scale);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width; canvas.height = height;
  }
  ctx.setTransform(width/w, 0, 0, height/h, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const rec = recording, pad = rec && rec.pad && rec.info;
  const paths = rec ? rec.info.layers.map((layer,i) => ({
    raw: rec.samples.map(s => s.positions[i]).concat(rec.pad ? [rec.positions[i]] : [])
  })) : loaded ? loaded.takes.map((t,i) => ({
    raw:t.raw, filtered:plans[i].points
  })) : [];
  el('empty').hidden = !!paths.length;
  if (!paths.length) return;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const path of paths) for (const [x,y] of path.raw) {
    x0 = Math.min(x0,x); y0 = Math.min(y0,y);
    x1 = Math.max(x1,x); y1 = Math.max(y1,y);
  }
  if (pad) { x0 = y0 = 0; x1 = pad.width; y1 = pad.height; }
  const dx = Math.max(1,x1-x0), dy = Math.max(1,y1-y0);
  const s = Math.min(Math.max(1,w-16)/dx, Math.max(1,h-16)/dy);
  const left = (w-dx*s)/2, top = (h-dy*s)/2;
  const xy = p => [left+(p[0]-x0)*s, top+(p[1]-y0)*s];
  if (pad) {
    rec.padScale = s;
    ctx.strokeStyle = '#303039'; ctx.lineWidth = 1;
    ctx.strokeRect(left,top,dx*s,dy*s);
  }
  for (const {raw,filtered} of paths) {
    const accent = window.getComputedStyle?.(canvas).getPropertyValue('--light').trim() || '#4F7AFF';
    for (const [points,color] of [[raw,'#8c8c93'],[filtered,accent]]) {
      if (!points) continue;
      ctx.strokeStyle = color; ctx.lineWidth = 1.5;
      ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath();
      points.forEach((p,i) => i ? ctx.lineTo(...xy(p)) : ctx.moveTo(...xy(p)));
      ctx.stroke();
    }
    ctx.fillStyle = '#fff'; ctx.beginPath();
    ctx.arc(...xy(raw[raw.length-1]),2.5,0,2*Math.PI); ctx.fill();
  }
}
new ResizeObserver(draw).observe(canvas);
addEventListener('resize', draw);
addEventListener('mf-dock-colors', draw);

function append(rec, t, positions) {
  t = Math.min(t, rec.duration);
  if (t <= rec.samples[rec.samples.length-1].t) return;
  rec.samples.push({t, positions:clone(positions)});
  if (rec.samples.length * positions.length > 120000) throw Error('Recording is too long.');
}
function reset(label) {
  clearTimeout(timer);
  recording = drag = null;
  selection(null, label);
}
async function tick(rec) {
  if (rec !== recording || rec.stopping) return;
  if (!canvas.isConnected) return reset('Recording interrupted');
  const started = now(), time = Math.min((started-rec.started)/1000,rec.duration);
  info.className = 'rec';
  info.textContent = '● ' + time.toFixed(2) + ' s · ' + rec.info.fps.toFixed(2).replace(/\.00$/,'') + ' fps · ' + (Math.floor(time*rec.info.fps)+1) + ' frames' +
    (time*rec.info.fps>=rec.info.available ? ' · extension needed' : '');
  try {
    if (rec.pad) append(rec, time, rec.positions);
    else {
      rec.pending = host('liveAnimationSampleRead', rec.info);
      const sample = await rec.pending;
      if (rec !== recording) return;
      append(rec,(now()-rec.started)/1000,sample.positions);
    }
    draw();
  } catch (err) {
    if (rec !== recording) return;
    rec.error = err;
    if (!rec.stopping) {
      reset('Recording interrupted');
      message(err.message + ' No keys written.', true);
    }
    return;
  } finally { rec.pending = null; }
  if (rec.stopping) return;
  if (now()-rec.started >= 1000*rec.duration) return stop();
  timer = setTimeout(() => tick(rec), Math.max(0,1000/rec.info.fps-(now()-started)));
}
function ask(text,button,accept,back) {
  pending={accept,back};
  el('question').textContent=text;
  el('accept').textContent=button;
  controls();
}
function answer(key) {
  if(!pending || busy) return;
  const fn=pending[key];
  pending=null;
  return fn();
}
el('accept').onclick=()=>answer('accept');
el('back').onclick=()=>answer('back');
function begin(data,pad) {
  const positions=data.layers.map(layer=>layer.position);
  selection(null,'Recording');
  recording={info:data,pad,started:now(),samples:[{t:0,positions:clone(positions)}],
    duration:(data.maxFrames-1)/data.fps,positions:clone(positions)};
  message(pad ? 'Drag inside the drawing pad.' : 'Move the selected layers in the composition viewer.');
  controls();draw();
  tick(recording);
}
el('record').onclick=async()=>{
  let data;
  const pad=mode.value==='pad';
  await action(async()=>{data=await host('liveAnimationStartRead',{pad});});
  if(!data) return;
  if(data.animated){
    ask('Replace all Position keys on '+data.layers.map(l=>l.name).join(', ')+
      ' when stopped? Delete take restores the prior animation.', 'Record over keys',
      ()=>begin(data,pad),()=>{ controls();message('Existing keys kept.'); });
  }else begin(data,pad);
};
async function discard(rec) {
  reset('Canceled · no recording written');
  await host('liveAnimationCancelWrite',rec.info);
  message('Previous Position restored.');
}
async function commit(rec,take,extend) {
  const {tracks,frames,missed}=take;
  const result=await host('liveAnimationCommit',{compId:rec.info.compId,session:rec.info.session,tracks,replace:rec.info.animated,extend});
  if(result.needsExtension) {
    reset(frames+' frames captured · waiting for confirmation');
    ask('This take needs '+frames+' frames. Only '+rec.info.available+' fit. Extend the composition or short layers to '+
      result.end.toFixed(2)+' s where needed?', 'Extend & write',
      ()=>action(async()=>{
        try {await commit(rec,take,true);}
        catch(err){ if(!loaded) await discard(rec); throw err; }
      }),()=>action(()=>discard(rec)));
    return;
  }
  reset('Keys written');
  try {await load();} catch(err){throw Error('Keys written. Reload failed. '+err.message);}
  message(frames+' frames written. '+(missed && !rec.pad ? missed+' interpolated across slow reads.' : 'Original motion saved on the layer.'));
}
function stop() {
  const rec=recording;
  if(!rec || rec.stopping) return;
  rec.stopping=true;
  clearTimeout(timer);
  const endTime=(now()-rec.started)/1000;
  return action(async()=>{
    try {
      if(rec.pending) await rec.pending;
      if(rec.error) throw rec.error;
      if(rec.pad) append(rec,endTime,rec.positions);
      else {
        const sample=await host('liveAnimationSampleRead',{compId:rec.info.compId,session:rec.info.session});
        append(rec,Math.max(endTime,rec.samples[rec.samples.length-1].t+.000001),sample.positions);
      }
      const take=frameTake(rec.samples,rec.info.fps,rec.info.maxFrames);
      if(!take.frames) throw Error('No movement was captured. If viewport reads are paused, try Drawing pad.');
      await commit(rec,take,false);
    }catch(err){
      if(recording===rec) {
        reset('Recording interrupted');
        try {await host('liveAnimationCancelWrite',rec.info);}catch(e){throw Error(err.message+' '+e.message);}
      }
      throw err;
    }
  });
}
el('stop').onclick=stop;
el('cancel').onclick=()=>action(()=>discard(recording));
canvas.onpointerdown = e => {
  const rec = recording;
  if (!rec || !rec.pad || rec.stopping || e.button !== 0) return;
  e.preventDefault();
  canvas.setPointerCapture(e.pointerId);
  const rect = canvas.getBoundingClientRect();
  drag = {x:e.clientX,y:e.clientY,sx:canvas.clientWidth/rect.width/rec.padScale,
    sy:canvas.clientHeight/rect.height/rec.padScale, positions:clone(rec.positions)};
};
canvas.onpointermove = e => {
  if (!drag || !recording || !recording.pad || recording.stopping) return;
  recording.positions = drag.positions.map(p => [p[0]+(e.clientX-drag.x)*drag.sx,p[1]+(e.clientY-drag.y)*drag.sy,...p.slice(2)]);
  draw();
};
canvas.onpointerup = e => { if (drag) canvas.onpointermove(e); drag = null; };
canvas.onpointercancel = () => { drag = null; };
help();
controls();
draw();

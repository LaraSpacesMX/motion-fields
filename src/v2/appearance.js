import { DOCKS } from './docks.js';
const palette = {
  fields:'#5684FF', physics:'#52C5FF', rigs:'#4EE9DB',
  cloner:'#FFDF36', deform:'#FF9B43', bento:'#FF6858',
  formations:'#FF83B9', particles:'#E49AFF', lines:'#AA9CFF',
  'live-animation':'#7237D9', palette:'#52E69B', signals:'#C2F64E',
  formats:'#91B1FF', presets:'#FFBE97'
};
const defaults=Object.fromEntries(DOCKS.map(d=>[d.id,palette[d.id] || palette.fields]));
const state={colors:{...defaults}, gap:3};
const storageKey='motion-fields:dock-colors:1';
const isHex=s=>typeof s==='string' && /^#[a-f\d]{6}$/i.test(s);
try {
  const existing=JSON.parse(localStorage.getItem(storageKey));
  for(const d of DOCKS) if(isHex(existing?.colors?.[d.id])) state.colors[d.id]=existing.colors[d.id];
  if(Number.isInteger(existing?.gap)&&existing.gap>=0&&existing.gap<=10) state.gap=existing.gap;
}catch{}
function persist(){
  try{localStorage.setItem(storageKey, JSON.stringify({colors:state.colors,gap:state.gap}));}catch{}
}
function luminance(hex){
  const linear=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return linear[0]*.2126+linear[1]*.7152+linear[2]*.0722;
}
function contrast(hex){
  const y=luminance(hex), black=(y+.05)/.05, white=1.05/(y+.05);
  return {ink:black>=white?'#000000':'#FFFFFF',ratio:Math.max(black,white)};
}
function tint(hex,pct){
  return '#'+hex.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*(1-pct)+255*pct).toString(16).padStart(2,'0')).join('');
}
function accessible(hex){
  let color=hex;
  for(let i=1;(luminance(color)+.05)/(luminance('#19191C')+.05)<4.5&&i<=20;i++)color=tint(hex,i/20);
  return color;
}
export function tokens(el,id){
  const h=state.colors[id] || palette.fields, hover=tint(h,.16);
  const map={tone:h,fg:contrast(h).ink,light:accessible(h),hover,'hover-ink':contrast(hover).ink};
  Object.entries(map).forEach(([name,value])=>el.style.setProperty('--'+name,value));
}
// Keep the selected docks and their running panels intact while editing.
function update(){
  document.documentElement.style.setProperty('--gap',state.gap+'px');
  document.querySelectorAll('#rail button,.dock,#hits button').forEach(b=>tokens(b,b.dataset.id));
  persist();
  window.dispatchEvent(new Event('mf-dock-colors'));
}
export function initAppearance(){
  const $=id=>document.getElementById(id);
  const make=tag=>document.createElement(tag);
  const editor=$('editor'),tune=$('tune');
  const setEditor=on=>{editor.hidden=!on;tune.setAttribute('aria-expanded',String(on));};
  editor.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation();});
  tune.onclick=()=>setEditor(editor.hidden);
  $('done').onclick=()=>setEditor(false);
  document.addEventListener('pointerdown',e=>{if(!editor.hidden&&!editor.contains(e.target)&&!tune.contains(e.target))setEditor(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!editor.hidden){setEditor(false);tune.focus();}});
  function showGap(){$('gap').value=state.gap;$('space').textContent=state.gap+' px';}
  $('gap').oninput=e=>{state.gap=Number(e.target.value);showGap();update();};
  function swatches(){
    $('swatches').replaceChildren();
    for(const d of DOCKS){
      const row=make('div'),label=make('label'),color=make('input'),text=make('input'),ratio=make('output');
      row.className='editRow';color.type='color';text.type='text';text.maxLength=7;text.spellcheck=false;
      text.setAttribute('aria-label',d.name+' hex');color.setAttribute('aria-label',d.name+' color');
      label.append(color,d.name);row.append(label,text,ratio);$('swatches').append(row);
      const refresh=()=>{
        const val=state.colors[d.id], c=contrast(val);
        color.value=text.value=val.toUpperCase();
        ratio.style.background=val;ratio.style.color=c.ink;
        ratio.textContent=c.ratio.toFixed(1)+':1';
        ratio.title=c.ink==='#000000'?'Black text':'White text';
      };
      const change=value=>{state.colors[d.id]=value.toUpperCase();refresh();update();};
      color.oninput=()=>change(color.value);
      text.onchange=()=>{const s='#'+text.value.trim().replace(/^#/,'');if(isHex(s))change(s);else refresh();};
      text.onfocus=()=>text.select();text.onkeydown=e=>{if(e.key==='Enter')text.blur();};refresh();
    }
  }
  $('reset').onclick=()=>{state.colors={...defaults};state.gap=3;showGap();swatches();update();};
  $('copy').onclick=async()=>{
    const content=DOCKS.map(d=>d.name+' '+state.colors[d.id]+' · '+contrast(state.colors[d.id]).ink).join('\n')+'\nSpacing '+state.gap+' px';
    try{await navigator.clipboard.writeText(content);$('copy').textContent='Copied';}
    catch{const t=make('textarea');t.value=content;editor.append(t);t.select();const copied=document.execCommand('copy');t.remove();if(!copied)window.prompt('Copy palette',content);else $('copy').textContent='Copied';}
    setTimeout(()=>{$('copy').textContent='Copy palette';},1600);
  };
  swatches();
  showGap();
  document.documentElement.style.setProperty('--gap',state.gap+'px');
}

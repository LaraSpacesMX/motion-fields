// Loaded inside a separate VM to exercise ExtendScript object boundaries.
export const fixture = `
const KeyframeInterpolationType={LINEAR:1, BEZIER:2, HOLD:3};
class KeyframeEase {constructor(speed,influence){this.speed=speed;this.influence=influence;}}
class Position {
 constructor(value=[540,960]){
  this.keys=[];this.static=value;this.isSpatial=Array.isArray(value);this.canVaryOverTime=true;
  this.dimensionsSeparated=false;
 }
 get value(){return this.valueAtTime(c.time);}
 valueAtTime(t){
  if(!this.numKeys)return this.static;
  const b=this.keys.findIndex(k=>k.time>=t);
  if(b===-1)return this.keys.at(-1).v;
  if(!b || Math.abs(this.keys[b].time-t)<1e-8)return this.keys[b].v;
  const a=this.keys[b-1],z=this.keys[b],dt=z.time-a.time,u=(t-a.time)/dt;
  if(a.b===3)return a.v;
  if(!this.isSpatial)return a.v+(z.v-a.v)*u;
  return a.v.map((x,i)=>x*(1-u)**3+3*(x+a.so[i])*u*(1-u)**2+3*(z.v[i]+z.si[i])*u*u*(1-u)+z.v[i]*u**3);
 }
 get numKeys(){return this.keys.length;}
 setValuesAtTimes(t,v){
  if(this.failOnce){this.failOnce=false;throw Error("simulated write error");}
  if(this.numKeys)throw Error("old keys still present");
  this.keys=t.map((time,i)=>({time,v:v[i],a:1,b:1,si:this.isSpatial?v[i].map(()=>0):0,so:this.isSpatial?v[i].map(()=>0):0,flags:0,label:0}));
 }
 setValue(v){this.static=v;}
 keyTime(i){return this.keys[i-1].time;}
 keyValue(i){return this.keys[i-1].v;}
 removeKey(i){this.keys.splice(i-1,1);}
 keyInSpatialTangent(i){return this.keys[i-1].si;}
 keyOutSpatialTangent(i){return this.keys[i-1].so;}
 keyInTemporalEase(i){return this.keys[i-1].ei;}
 keyOutTemporalEase(i){return this.keys[i-1].eo;}
 keyLabel(i){return this.keys[i-1].label;}
 setLabelAtKey(i,l){this.keys[i-1].label=l;}
 setTemporalEaseAtKey(i,ei,eo){this.keys[i-1].ei=ei;this.keys[i-1].eo=eo;}
 setInterpolationTypeAtKey(i,a,b){this.keys[i-1].a=a;this.keys[i-1].b=b;}
 setSpatialTangentsAtKey(i,si,so){this.keys[i-1].si=si;this.keys[i-1].so=so;}
 keyInInterpolationType(i){return new Number(this.keys[i-1].a);}
 keyOutInterpolationType(i){return new Number(this.keys[i-1].b);}
}
['SpatialContinuous','SpatialAutoBezier','Roving','TemporalContinuous','TemporalAutoBezier'].forEach((name,i)=>{
 Position.prototype['key'+name]=function(k){return !!(this.keys[k-1].flags&(1<<i));};
 Position.prototype['set'+name+'AtKey']=function(k,on){if(on)this.keys[k-1].flags|=1<<i;else this.keys[k-1].flags&=~(1<<i);};
});
let next=0;
class Layer {
 constructor(c,value){
  this.c=c;this.id=++next;this.name="Layer "+this.id;this.nullLayer=false;this.comment="keep my notes";
  this.inPoint=0;this.outPoint=c.duration;this.p=new Position(value);this.selected=true;this.effects={};
  this.threeDLayer=this.p.static.length===3;
 }
 get index(){return this.c.all.indexOf(this)+1;}
 property(n){
  if(n==="ADBE Effect Parade")return {property:name=>this.effects[name]};
  return {property:name=>name.includes("Position_")?this.axes[+name.slice(-1)]:this.p};
 }
 remove(){this.c.all.splice(this.index-1,1);}
}
class CompItem {
 constructor(){
  this.id=7;this.time=1;this.frameRate=30;this.frameDuration=1/30;this.duration=8;this.width=1080;this.height=1920;
  this.all=[];this.layers={addNull:()=>{const l=this.add();l.nullLayer=true;return l;}};
 }
 add(value){const l=new Layer(this,value);this.all.unshift(l);return l;}
 get numLayers(){return this.all.length;}
 layer(i){return this.all[i-1];}
 get selectedLayers(){return this.all.filter(l=>l.selected);}
}
const c=new CompItem(), app={project:{activeItem:c},beginUndoGroup(){},endUndoGroup(){}};
const target=c.add();
`;

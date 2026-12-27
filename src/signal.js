import { GRAPH, SPRING } from './graph.js';
// Envelope: a value that starts at every trigger and goes through Attack, Decay, Sustain and Release.
// The same text runs in the expression and in the tests. Triggers come from PREV(t): the last one at or before t, as [seconds, strength]. e is half a frame, so a trigger lands on the frame that is closest to it.
const CORE = `
function EASE(x,c){x=Math.max(0,Math.min(1,x));var k=Math.abs(c)/100*6;if(k<0.01)return x;return c>0?(1-Math.exp(-k*x))/(1-Math.exp(-k)):(Math.exp(k*x)-1)/(Math.exp(k)-1);}
function STAGE(p,from,v,d){var S=v*p.s;return d<p.a?from+(v-from)*EASE(d/p.a,p.c):d<p.a+p.d?v+(S-v)*EASE((d-p.a)/p.d,p.c):S;}
function SHAPE(p,from,v,d){var g=p.g>0?p.g:p.a+p.d,l;if(d<=g)return STAGE(p,from,v,d);l=STAGE(p,from,v,g);return d-g<p.r?l*(1-EASE((d-g)/p.r,p.c)):0;}
function LEVEL(p,PREV,t,e){var H=[],h=PREV(t),end=(p.g>0?p.g:p.a+p.d)+p.r,i,l=0;while(h&&H.length<12){H.push(h);if(H.length>1&&H[H.length-2][0]-h[0]>end)break;h=PREV(h[0]-e-0.0005);}for(i=H.length-1;i>=0;i--)l=SHAPE(p,l,H[i][1],Math.max(0,(i?H[i-1][0]:t)-H[i][0]));return l;}
`;
// A grid turns seconds into beats and back. FIX: one tempo. MAP: a song that breathes, from the time of each beat; T(i) is the time of beat i, from 0 to n-1, and z is the number of the first one.
const GRID = `
function FIX(B,F){var d=60/Math.max(1,B);return{pos:function(t){return(t-F)/d;},at:function(b){return F+b*d;}};}
function MAP(T,n,z,near){function at(b){var x=b-z,i=Math.max(0,Math.min(n-2,Math.floor(x))),a=T(i);return a+(x-i)*(T(i+1)-a);}return{at:at,pos:function(t){var i=Math.max(0,Math.min(n-2,near(t))),a=T(i);return z+i+(t-a)/(T(i+1)-a);}};}
function PLACE(G,i,div,sw){return G.at((i+(i%2?sw:0))/div);}
function BEATS(G,div,sw,P,e){var L=P.length;return function(t){var n=Math.floor(G.pos(t+e)*div)+1,i,x;for(i=n;i>=0&&i>n-L-3;i--){if(!(P[i%L]>0))continue;x=PLACE(G,i,div,sw);if(x<=t+e)return[x,P[i%L]];}return null;};}
function STEPS(G,div,sw,P,e){var L=P.length,all=0,i,q=[];for(i=0;i<L;i++){if(P[i]>0)all++;q.push(all);}return function(t){var n=Math.floor(G.pos(t+e)*div+1e-7);while(n>=0&&PLACE(G,n,div,sw)>t+e)n--;return n<0?0:Math.floor(n/L)*all+q[n%L];};}`;
// Triggers from a list in order: the markers of a layer or the hits of a sound. T(i) gives [seconds, strength] and n is how many there are.
const LIST = `
function LAST(T,n,t){var a=0,b=n-1,m,r=-1;while(a<=b){m=a+b>>1;if(T(m)[0]<=t){r=m;a=m+1;}else b=m-1;}return r;}
function TIMES(T,n,e){return function(t){var r=LAST(T,n,t+e);return r<0?null:T(r);};}`;
export const signalText = CORE + GRID + LIST;
// "x--x--x-": x full, o soft, 1 to 9 tenths, anything else is silence. Spaces and | are only there to read it better.
export function pattern(s) { const P = [...String(s).toLowerCase().replace(/[\s|]/g, '')].map(c => c === 'x' ? 1 : c === 'o' ? 0.5 : c >= '1' && c <= '9' ? +c / 10 : 0); return P.length ? P : [1]; }
export const makeSignal = () => new Function(signalText + '\nreturn{EASE:EASE,SHAPE:SHAPE,LEVEL:LEVEL,FIX:FIX,MAP:MAP,BEATS:BEATS,STEPS:STEPS,TIMES:TIMES,LAST:LAST};')();
// ---------- Expressions ----------
// Beat Grid. Its Beat control says which beat it is at any moment: 0 is the first one. With a song that breathes it has one key per beat, and without keys it comes from the tempo.
const HEAD = '// Motion Fields Beat\n';
const OPEN = 'function N(L,n,d){try{return L.effect(n)(1).value;}catch(e){return d;}}\nfunction OPEN(L){if(!L)return FIX(120,0);var K=L.effect("Beat")(1),n=K.numKeys;return n>2?MAP(function(i){return K.key(i+1).time;},n,Math.round(K.key(1).value),function(t){var i=K.nearestKey(t).index;return K.key(i).time>t?i-2:i-1;}):FIX(N(L,"BPM",120),N(L,"First Beat",0));}\n';
export const TRIGGERS = ['Beats', 'Bars', 'Pattern', 'Markers', 'Hits'];
const ENV = 'var L0=null;try{L0=effect("Beat Grid")(1);L0.effect("BPM")(1).value;}catch(x){L0=null;}var E=thisComp.frameDuration/2-0.0005,G=OPEN(L0),B0=N(L0,"BPM",120),U=N(thisLayer,"Units",1)==1?60/Math.max(1,B0):1,W=Math.round(N(thisLayer,"Trigger",1)),V=Math.max(1,Math.round(N(thisLayer,"Every",1))),BR=Math.max(1,Math.round(N(L0,"Beats per Bar",4))),SW=Math.max(0,Math.min(75,N(L0,"Swing %",0)))/100,TM=time-N(thisLayer,"Offset",0)*thisComp.frameDuration,PREV,CT,i;'
  + 'if(W<4){var Q=[1],DV=1;if(W==3){Q=PATTERN;DV=Math.max(1,Math.round(N(thisLayer,"Steps per Beat",4)));}else for(i=1;i<V*(W==2?BR:1);i++)Q.push(0);PREV=BEATS(G,DV,SW,Q,E);CT=STEPS(G,DV,SW,Q,E);}'
  + 'else{var T,NN;if(W==4){var ML=thisLayer;try{ML=effect("Marker Layer")(1);ML.marker.numKeys;}catch(x){ML=thisLayer;}var MK=ML.marker;NN=MK.numKeys;T=function(i){var k=MK.key(i+1),v=parseFloat(k.comment);return[k.time,v>0&&v<100?v/100:1];};}else{var HK=effect("Hits")(1);NN=HK.numKeys;T=function(i){var k=HK.key(i+1);return[k.time,k.value/100];};}PREV=TIMES(T,NN,E);CT=function(t){return LAST(T,NN,t+E)+1;};}';
const P_ = 'PATTERN=@P@;\n';
export const envelope = {
  level: HEAD + 'var ' + P_ + signalText + OPEN + ENV + 'var ST=N(thisLayer,"Strength %",100)/100,p={a:Math.max(0,N(thisLayer,"Attack",0))*U,d:Math.max(0,N(thisLayer,"Decay",0.5))*U,s:Math.max(0,Math.min(1,N(thisLayer,"Sustain %",0)/100)),r:Math.max(0,N(thisLayer,"Release",0))*U,g:Math.max(0,N(thisLayer,"Gate",0))*U,c:N(thisLayer,"Curve",50)},A0=N(thisLayer,"From",0),A1=N(thisLayer,"To",100);A0+(A1-A0)*LEVEL(p,function(t){var h=PREV(t);return h?[h[0],1+(h[1]-1)*ST]:null;},TM,E);',
  count: HEAD + 'var ' + P_ + signalText + OPEN + ENV + 'CT(TM);',
  // The count, moving from one number to the next during the Attack. Without Attack, during the Decay.
  smooth: HEAD + 'var ' + P_ + signalText + OPEN + ENV + 'var n=CT(TM),h=PREV(TM),a=Math.max(0,N(thisLayer,"Attack",0))*U,b=Math.max(0,N(thisLayer,"Decay",0.5))*U;if(a<=0)a=b;h&&a>0?n-1+EASE(Math.max(0,TM-h[0])/a,N(thisLayer,"Curve",50)):n;',
};
export const gridBeat = HEAD + '(time-effect("First Beat")(1).value)*Math.max(1,effect("BPM")(1).value)/60;';
const COUNT = 'n=0;try{n=Math.round(thisComp.layer("@E@").effect("Count")(1).value);}catch(x){}';
const words = `// Motion Fields Beat Text\nvar S=String(value),W=S.split(/[\\r\\n\\u0003]+/),i,A=[],${COUNT}if(W.length<2)W=S.split(/\\s+/);for(i=0;i<W.length;i++)if(W[i]!=="")A.push(W[i]);A.length?A[n<1?0:(n-1)%A.length]:S;`;
const turns = `// Motion Fields Beat Turn\nvar ${COUNT}(n<1?0:(n-1)%@N@)==@I@?value:0;`, stay = `// Motion Fields Beat Turn\nvar ${COUNT}n>@I@?value:0;`;
const units = '// Motion Fields Beat Units\nvar b=120;try{b=Math.max(1,thisComp.layer("@G@").effect("BPM")(1).value);}catch(x){}effect("@N@")(1).value*60/b/thisComp.frameDuration;';
export const SIGNAL = { grid: GRID, beat: gridBeat, env: envelope, triggers: TRIGGERS, words, turns, stay, units, graph: GRAPH, spring: SPRING };

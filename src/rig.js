// Rigs: a control that blends saved states. A guide layer holds the pad and its weights, one per state, up to 9. Every property it drives reads them.
export const KINDS = { slider: [2, 9], xy: [4, 5], xyz: [8, 8] };
// How much of each state, always adding up to 1. x, y, z: 0 to 1, y goes up. kind: 1 slider, 2 XY (4 corners and maybe a center), 3 XYZ (front, then back).
const WEIGHTS = `function WEIGHTS(kind,n,x,y,z,smooth){function C(v){v=Math.max(0,Math.min(1,v));return smooth?v*v*(3-2*v):v;}var w=[],i,k,u,b;if(kind==1){u=Math.max(0,Math.min(1,x))*(n-1);k=Math.min(n-2,Math.floor(u));for(i=0;i<n;i++)w.push(i==k?1-C(u-k):i==k+1?C(u-k):0);return w;}
x=C(x);y=C(y);z=C(z);w=[(1-x)*y,x*y,(1-x)*(1-y),x*(1-y)];if(kind==2){if(n>4){b=(1-Math.abs(2*x-1))*(1-Math.abs(2*y-1));for(i=0;i<4;i++)w[i]-=b/4;w.push(b);}return w;}for(i=0;i<4;i++){w.push(w[i]*z);w[i]*=1-z;}return w;}`;
export const weights = new Function(WEIGHTS + ';return WEIGHTS;')();
// Where each state is on the pad, 0 to 1, to draw it.
export const spots = (kind, n) => kind === 1 ? Array.from({ length: n }, (_, i) => [i / (n - 1), 0.5, 0]) : [[0, 1, 0], [1, 1, 0], [0, 0, 0], [1, 0, 0], ...(kind === 2 ? n > 4 ? [[0.5, 0.5, 0]] : [] : [[0, 1, 1], [1, 1, 1], [0, 0, 1], [1, 0, 1]])];
// ---------- After Effects ----------
// A property and its states. What was there before, if anything, goes on after it with cv instead of value. @S@: a value per state. A state is always written down in full.
const HEAD = '// Motion Fields Rig\nfunction MFC(value){var R=thisComp.layer("@R@"),S=@S@;\n';
const READ = 'var W=[],i,j,k,v,o,w;for(i=0;i<S.length;i++)W.push(R.effect("Weights "+(Math.floor(i/3)+1))(1).value[i%3]);\n';
const TOP = 'k=0;for(i=1;i<S.length;i++)if(W[i]>W[k])k=i;', TAIL = '}\nvar cv=MFC(value);\n';
export const RIG = {
  head: HEAD,
  number: READ + 'if(typeof S[0]=="number"){o=0;for(i=0;i<S.length;i++)o+=S[i]*W[i];return o;}o=[];for(j=0;j<value.length;j++){v=0;for(i=0;i<S.length;i++)v+=(S[i][j]||0)*W[i];o.push(v);}return o;' + TAIL,
  // Menus and checkboxes do not blend: the nearest state wins.
  step: READ + TOP + 'return S[k];' + TAIL,
  // Paths blend point by point. With another number of points, the nearest state wins.
  path: READ + TOP + 'var n=S[k].v.length,ok=true;for(i=0;i<S.length;i++)if(S[i].v.length!=n)ok=false;function M(a){var q=[],x,y;for(j=0;j<n;j++){x=y=0;for(i=0;i<S.length;i++){x+=S[i][a][j][0]*W[i];y+=S[i][a][j][1]*W[i];}q.push([x,y]);}return q;}return ok?createPath(M("v"),M("i"),M("o"),S[k].c):createPath(S[k].v,S[k].i,S[k].o,S[k].c);' + TAIL,
  weights: `// Motion Fields Rig\n${WEIGHTS}\nvar w=WEIGHTS(@K@,@N@,effect("X %")(1).value/100,@K@>1?effect("Y %")(1).value/100:0,@K@>2?effect("Z %")(1).value/100:0,effect("Blend")(1).value==2);[w[@I@]||0,w[@I@+1]||0,w[@I@+2]||0];`,
  // The handle only moves inside its pad. It is drawn where the value really is, also when keys or another signal drive the value.
  x: 'var H=thisComp.layer("@H@");Math.max(0,Math.min(100,(H.transform.position.value[0]/Math.max(1,effect("Pad Width")(1).value)+0.5)*100));',
  y: 'var H=thisComp.layer("@H@");Math.max(0,Math.min(100,(0.5-H.transform.position.value[1]/Math.max(1,effect("Pad Height")(1).value))*100));',
  move: { 1: 'var w=parent.effect("Pad Width")(1).value/2;[Math.max(-w,Math.min(w,value[0])),0];', 2: 'var w=parent.effect("Pad Width")(1).value/2,h=parent.effect("Pad Height")(1).value/2;[Math.max(-w,Math.min(w,value[0])),Math.max(-h,Math.min(h,value[1]))];', z: 'var w=parent.effect("Pad Width")(1).value/2,h=parent.effect("Pad Height")(1).value/2;[w+h*0.6,Math.max(-h,Math.min(h,value[1]))];' },
  shown: { 1: 'var p=position.value,w=parent.effect("Pad Width")(1).value;[value[0]+p[0]-(parent.effect("X %")(1).value/100-0.5)*w,value[1]];', 2: 'var p=position.value,w=parent.effect("Pad Width")(1).value,h=parent.effect("Pad Height")(1).value;[value[0]+p[0]-(parent.effect("X %")(1).value/100-0.5)*w,value[1]+p[1]-(0.5-parent.effect("Y %")(1).value/100)*h];', z: 'var p=position.value,h=parent.effect("Pad Height")(1).value;[value[0],value[1]+p[1]-(0.5-parent.effect("Z %")(1).value/100)*h];' },
};

// Palette: up to 10 colors on one null, and which one each clone or layer takes. The same text runs in the expressions and in the tests.
export const ASSIGN = ['In Order', 'Random', 'By Row', 'By Column', 'By Source', 'By Field', 'Gradient'];
const CORE = `
function MOD(a,n){return((a%n)+n)%n;}
// Color at x, counted from 0. Past the last one it starts again. smooth: it blends into the next one.
function PICK(A,x,smooth){var n=A.length,i,t,a,b;x=MOD(x+1e-6,n);i=Math.floor(x);a=A[i];if(!smooth)return[a[0],a[1],a[2],1];t=Math.max(0,x-i-1e-6);b=A[(i+1)%n];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,1];}
function HS(a,b){var h=Math.imul(a|0,374761393)^Math.imul((b|0)+1013,668265263);h=Math.imul(h^h>>>13,1274126177);return(h^h>>>16)>>>0;}
// Deals the numbers from 0 to n-1 again, each one once, so the amounts of a random palette are exact.
function DEAL(i,n,sd){if(n<2)return 0;var b=1,m,h,l,r,k,t;while(1<<2*b<n)b++;m=(1<<b)-1;h=0;do{l=i>>b;r=i&m;for(k=0;k<4;k++){t=r;r=l^HS(r+k*7919,sd)&m;l=t;}i=l<<b|r;}while(i>=n&&h++<200);return i%n;}
// Number of the color for a share of the total, with an amount for each color.
function SHARE(u,W){var t=0,k,a=0;for(k=0;k<W.length;k++)t+=W[k];if(t<=0)return Math.floor(u*W.length);for(k=0;k<W.length;k++){a+=W[k];if(u*t<a-1e-9)return k;}return W.length-1;}
// o: {how, i: number of the clone, n: how many, cols: clones per row, src: number of its source, step, field: 0-1, seed}
function PLACE(o,W){var n=W.length;if(o.how==2)return SHARE((DEAL(o.i,o.n,o.seed)+0.5)/o.n,W);if(o.how==3)return Math.floor(o.i/o.cols)*o.step;if(o.how==4)return o.i%o.cols*o.step;if(o.how==5)return o.src*o.step;if(o.how==6)return Math.max(0,Math.min(1,o.field))*(n-1);if(o.how==7)return o.i/Math.max(1,o.n-1)*(n-1);return o.i*o.step;}`;
export const makePalette = () => new Function(CORE + '\nreturn{PICK:PICK,DEAL:DEAL,SHARE:SHARE,PLACE:PLACE};')();
const HEAD = '// Motion Fields Palette\n', READ = 'function N(L,n,d){try{return L.effect(n)(1).value;}catch(e){return d;}}\nfunction COLORS(P,w){var n=Math.max(1,Math.min(10,Math.round(N(P,"Colors",1)))),A=[],k;for(k=1;k<=n;k++)A.push(w?Math.max(0,N(P,"Amount "+k,1)):N(P,"Color "+k,[1,1,1,1]));return A;}\n';
// A clone asks its Cloner. @I@ its number, @N@ how many there are, @S@ number of its source, @K@ which of the colors of the drawing this one was.
const clone = HEAD + CORE + READ + 'var C=thisLayer,P=null,k=0;while(k<4&&C.hasParent){C=C.parent;k++;if(N(C,"Palette Assign",0)>0)break;}try{P=C.effect("Palette")(1);P.effect("Colors")(1).value;}catch(e){P=null;}'
  + 'if(!P)value;else{var how=Math.round(N(C,"Palette Assign",1)),cols=N(C,"Count X",0)||(N(C,"Rings",0)>0?N(C,"Count",1):1e9),f=0;if(how==6){try{f=thisLayer.effect("Field Output")(1).value[2]/100;}catch(e){try{f=parent.effect("Field Output")(1).value[2]/100;}catch(x){f=0;}}}'
  + 'PICK(COLORS(P),PLACE({how:how,i:@I@,n:@N@,cols:Math.max(1,Math.round(cols)),src:@S@,step:N(C,"Palette Step",1),field:f,seed:Math.round(N(C,"Palette Seed",1))},COLORS(P,how==2))+@K@+N(C,"Palette Shift",0)+N(P,"Shift",0),N(C,"Palette Smooth",0)==1);}';
// Any other layer has its own number.
const layer = HEAD + CORE + READ + 'var P=null;try{P=thisLayer.effect("Palette")(1);P.effect("Colors")(1).value;}catch(e){P=null;}if(!P)value;else PICK(COLORS(P),N(thisLayer,"Palette Color",1)-1+@K@+N(P,"Shift",0),N(thisLayer,"Palette Smooth",0)==1);';
// The next color on every hit. With Smooth the change follows the shape of the Envelope.
const beat = '// Motion Fields Beat Shift\nvar n=0;try{n=thisComp.layer("@E@").effect("@C@")(1).value;}catch(x){}value+n;';
export const PALETTE = { assign: ASSIGN, clone, layer, beat, core: CORE };
// Hex codes out of any text: "#D62231, 1D8A53 #fc0"
export const hexes = s => [...String(s).matchAll(/#?\b([0-9a-f]{6}|[0-9a-f]{3})\b/gi)].map(m => (m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1]).toUpperCase());
export const toHex = c => c.slice(0, 3).map(v => ('0' + Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16)).slice(-2)).join('').toUpperCase();
export const fromHex = h => [0, 2, 4].map(i => Math.round(parseInt(h.substr(i, 2), 16) / 255 * 1e5) / 1e5);
export const BUILTIN = [
  { name: 'Solid', colors: ['D62231', 'FFE001', '1D8A53', 'A74ED1', '3ACFFF', 'F06F4D', '4F7AFF', 'ED58B9', 'FDC774', '803C11'] },
  { name: 'Light', colors: ['ECD2D3', 'F8ED91', 'C8E1CC', 'E3D7EB', 'BFEFFF', 'FFDFCC', 'CCD9FF', 'EBCFE1', 'FDE9CA', 'E3D1AA'] },
  { name: 'Red, yellow, pink', colors: ['D62231', 'FFE001', 'ED58B9'], amounts: [7, 2, 1] }, { name: 'Blue, white, orange', colors: ['4F7AFF', 'FFFFFF', 'F06F4D'], amounts: [7, 2, 1] }, { name: 'Purple, peach, yellow', colors: ['A74ED1', 'FDC774', 'FFE001'], amounts: [7, 2, 1] }, { name: 'Ink, cyan, green', colors: ['17121F', '3ACFFF', '1D8A53'], amounts: [7, 2, 1] }];

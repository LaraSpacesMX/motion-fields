// Graph: a curve drawn on a guide layer that gives a value to any property. Spring: how a wobble is written with one key at each of its peaks.
import { swift } from './swift.js';
export const READS = ['Where Each Layer Is', 'Order', 'Time', 'Position %'], SIZE = [600, 300];
// Height of a curve at u, 0 to 1 across. V, I, O: its points and handles, in the space of the layer. W, H: size of its box. The bottom is 0 and the top is 1.
export const graphText = `
function GV(V,I,O,W,H,u){var x=(u-0.5)*W,n=V.length,k,a,b,c,d,t,s,A,B,j;function y(v){return 0.5-v/H;}if(!n)return 0;if(V[0][0]>V[n-1][0]){V=V.slice(0).reverse();s=I;I=O.slice(0).reverse();O=s.slice(0).reverse();}if(x<=V[0][0])return y(V[0][1]);
 for(k=0;k<n-1;k++){A=V[k];B=V[k+1];if(x>B[0])continue;c=A[0]+O[k][0];d=B[0]+I[k+1][0];a=0;b=1;for(j=0;j<24;j++){t=(a+b)/2;s=1-t;if(s*s*s*A[0]+3*s*s*t*c+3*s*t*t*d+t*t*t*B[0]<x)a=t;else b=t;}t=(a+b)/2;s=1-t;return y(s*s*s*A[1]+3*s*s*t*(A[1]+O[k][1])+3*s*t*t*(B[1]+I[k+1][1])+t*t*t*B[1]);}return y(V[n-1][1]);}`;
export const graphRead = 'function N(n,d){try{return G.effect(n)(1).value;}catch(e){return d;}}var P=G.content("Graph").content("Curve").path,m=Math.round(N("Reads",1)),l=Math.max(0.001,N("Length",1)),a=N("From",0)/100,b=N("To",100)/100;if(m==3){U=(T-G.inPoint)/l;}else if(m==4)U=N("Position %",0)/100;U+=N("Shift %",0)/100;if(N("Loop",0)==1)U-=Math.floor(U);return a+(b-a)*GV(P.points(),P.inTangents(),P.outTangents(),N("Width",600),N("Height",300),U);';
// K, the value of the graph, for a property. @E@: name of the graph. @Q@: where the layer is. @I@: name of the control with its order.
export const graphValue = 'var G=thisComp.layer("@E@"),T=time,U=0;if(G.effect("Reads")(1).value==1){var Q=@Q@;Q=G.fromComp(hasParent?parent.toComp(Q):Q);U=Q[0]/Math.max(1,G.effect("Width")(1).value)+0.5;}else try{U=effect("@I@")(1).value/100;}catch(x){}K=' + swift('G,T,U', graphText + graphRead);
export const graphNow = '// Motion Fields Graph\nvar G=thisLayer,T=time,U=0;100*' + swift('G,T,U', graphText + graphRead);
// Each letter gets its own size, and the spaces between them follow.
export const graphLetters = '// Motion Fields Beat Letters\nvar G=thisComp.layer("@E@"),T=time,S=text.sourceText.style,s0=S.fontSize,A=0,n=value.length,i,r=S;try{A=effect("Graph - Letter Size %")(1).value/100;}catch(x){}for(i=0;i<n;i++){var U=n>1?i/(n-1):0.5,K=' + swift('G,T,U', graphText + graphRead).replace(/;$/, '') + ';r=r.setFontSize(Math.max(0.1,Math.min(1296,s0*(1+A*K))),i,1);}r.setText(value);';
// Where each curve starts from: points and handles in parts of the box, from the bottom left.
export const CURVES = { Hill: [[0, 0, 0, 0, .2, 0], [.5, 1, -.2, 0, .2, 0], [1, 0, -.2, 0, 0, 0]], Rise: [[0, 0, 0, 0, .4, 0], [1, 1, -.4, 0, 0, 0]], Fall: [[0, 1, 0, 0, .4, 0], [1, 0, -.4, 0, 0, 0]], Valley: [[0, 1, 0, 0, .2, 0], [.5, 0, -.2, 0, .2, 0], [1, 1, -.2, 0, 0, 0]], Wave: [[0, .5, 0, 0, .1, .4], [.25, 1, -.09, 0, .09, 0], [.75, 0, -.09, 0, .09, 0], [1, .5, -.1, -.4, 0, 0]] };
export const GRAPH = { reads: READS, size: SIZE, value: graphValue, now: graphNow, letters: graphLetters, curves: CURVES };
export const makeGraph = () => new Function(graphText + 'return GV;')();
// size: how far it goes past the end, 0 to 1. n: how many times it turns before it stops. Returns [part of the time, part of the way], and how the eases have to be to look like a real spring.
export const SPRING = `
function SPRING(size,n){var o=Math.max(0.01,Math.min(0.95,size)),l=Math.log(o),z=-l/Math.sqrt(Math.PI*Math.PI+l*l),K=[[0,0]],k;for(k=1;k<=n;k++)K.push([k/n,k==n?1:1-Math.pow(-1,k)*Math.pow(o,k)]);return{keys:K,out:Math.round((0.36-0.2*z)*1000)/10,into:Math.round((0.35+0.375*z)*1000)/10};}`;
export const spring = new Function(SPRING + 'return SPRING;')();

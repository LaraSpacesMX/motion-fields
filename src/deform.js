// Deformers. A Deformer is a guide layer with an area, like a Field. The layers it bends point to it through "Deformer 1", "Deformer 2"… and work out their own form, live.
// The area is in the space of the Deformer layer, so every layer sees the same bend and a group bends as one piece.
// The same text runs in the expressions, in the guide and in the tests.
import { BASE, WEIGHT } from './live.js'; import { swift as run, args } from './swift.js'; import { SLICE } from './paths.js';
export const DEFORMERS = ['Bend', 'Twist', 'Bulge', 'Shear', 'Taper', 'Squash & Stretch', 'Spherify', 'Wrap', 'Shrink Wrap', 'Melt', 'FFD', 'Mesh', 'Spline Wrap', 'Spline', 'Spline Rail', 'Displacer', 'Formula', 'Wind', 'Explosion', 'Explosion FX', 'Shatter', 'Smoothing', 'Bevel', 'Jiggle', 'Collision', 'Morph', 'Break', 'Branch', 'Catenary', 'Dash', 'Electric', 'Pulse', 'Cut', 'Flag', 'Window', 'Stretch by Speed'];
// point: moves points. piece: moves loose pieces. outline: redraws a path. stroke: works on the stroke of a line.
export const KIND = DEFORMERS.map((n, i) => i < 18 || ['Jiggle', 'Collision', 'Flag', 'Window', 'Stretch by Speed'].includes(n) ? 'point' : i < 21 ? 'piece' : n === 'Break' || n === 'Dash' || n === 'Pulse' ? 'stroke' : 'outline');
const CORE = `
function PAR(L){var c={};return function(n,d){if(!(n in c)){try{c[n]=L.effect(n)(1).value;}catch(e){c[n]=undefined;}}return c[n]===undefined?d:c[n];};}
function LEN(a){return Math.sqrt(a[0]*a[0]+a[1]*a[1]);}
function V3(p){return[p[0],p[1],p.length>2?p[2]:0];}
// The area seen from the axis of the Deformer: a goes along it, b is the side it bends to, c is what is left. l, h and z are its sizes.
function AX(g,D){var S=[Math.max(1,g("Width",400)),Math.max(1,g("Height",400)),Math.max(1,g("Depth",400))],x=g("Axis",1),d=D&&g("Toward",1)==2,M=x==2?(d?[1,2,0,1,1,1]:[1,0,2,1,-1,1]):x==3?(d?[2,1,0,1,1,-1]:[2,0,1,1,1,1]):(d?[0,2,1,1,1,-1]:[0,1,2,1,1,1]);
 return{l:S[M[0]],h:S[M[1]],z:S[M[2]],i:function(p){return[p[M[0]]*M[3],p[M[1]]*M[4],p[M[2]]*M[5]];},o:function(a,b,c){var r=[0,0,0];r[M[0]]=a*M[3];r[M[1]]=b*M[4];r[M[2]]=c*M[5];return r;}};}
// Depth in a flat composition: what is behind looks smaller.
function PV(p,g,D){if(D||p[2]==0)return p;var k=1/Math.max(0.05,1+p[2]*g("Perspective %",50)/100000);return[p[0]*k,p[1]*k,0];}
// Mode: 1 Limited, the rest follows the edge. 2 Within Area, the rest stays. 3 Unlimited.
function LIM(u,m){return m==3?u:C(u);}
function OUT(q,A,m){return m==2&&(Math.abs(q[0])>A.l/2+0.01||Math.abs(q[1])>A.h/2+0.01);}
function BZ(q,k,t){var n=q.v.length,A=q.v[k],B=q.v[(k+1)%n],o=q.o[k],i=q.i[(k+1)%n],r=1-t,a=r*r*r,b=3*r*r*t,c=3*r*t*t,d=t*t*t;return[a*A[0]+b*(A[0]+o[0])+c*(B[0]+i[0])+d*B[0],a*A[1]+b*(A[1]+o[1])+c*(B[1]+i[1])+d*B[1]];}
function ST(q,k){var n=q.v.length,o=q.o[k],i=q.i[(k+1)%n];return Math.abs(o[0])+Math.abs(o[1])+Math.abs(i[0])+Math.abs(i[1])<0.01;}
// A path by its length: points, how far along each one is, and its direction there, that turns little by little.
function POLY(q,m){var P=[],L=[0],n=q.v.length,e=q.c?n:n-1,k,j,z,p;for(k=0;k<e;k++){z=ST(q,k)?3:m;for(j=k?1:0;j<=z;j++){p=BZ(q,k,z==3&&j==1?0.12:z==3&&j==2?0.88:j/z);if(P.length)L.push(L[L.length-1]+LEN([p[0]-P[P.length-1][0],p[1]-P[P.length-1][1]]));P.push(p);}}if(!P.length)P.push(q.v[0]||[0,0]);n=P.length;var D=[];for(k=0;k<n;k++){p=P[k>0?k-1:q.c?n-2:0]||P[0];z=P[k<n-1?k+1:q.c?1:n-1]||P[k];j=[z[0]-p[0],z[1]-p[1]];e=LEN(j)||1;D.push([j[0]/e,j[1]/e]);}return{P:P,L:L,D:D,l:L[L.length-1],c:q.c};}
// Place and direction at a distance. An open path goes on straight past its ends, a closed one starts again.
function AT(T,d){var P=T.P,L=T.L,n=P.length,a=0,b=n-1,m,x,y,l,f;if(n<2)return[P[0][0]+d,P[0][1],1,0];if(T.c&&T.l>0)d=d-Math.floor(d/T.l)*T.l;while(b-a>1){m=a+b>>1;if(L[m]<=d)a=m;else b=m;}x=P[a+1][0]-P[a][0];y=P[a+1][1]-P[a][1];l=Math.sqrt(x*x+y*y);if(l<1e-6){l=1;x=1;y=0;}f=d-L[a];var A=T.D[a],B=T.D[a+1],t=C(f/l),u=X(A[0],B[0],t),v=X(A[1],B[1],t),w=Math.sqrt(u*u+v*v);if(w<1e-6){u=x;v=y;w=l;}return[P[a][0]+x/l*f,P[a][1]+y/l*f,u/w,v/w];}
// Distance along a path closest to a point: the closest corner first, then the sides next to it.
function CLOSE(T,x,y){var P=T.P,n=P.length,k,b=1e18,j=0,o=[0,0,0,0],U=T.X,V=T.Y,u,v;if(!U){U=T.X=[];V=T.Y=[];for(k=0;k<n;k++){U.push(P[k][0]);V.push(P[k][1]);}}for(k=0;k<n;k++){u=U[k]-x;v=V[k]-y;u=u*u+v*v;if(u<b){b=u;j=k;}}b=1e18;for(k=Math.max(0,j-1);k<Math.min(n-1,j+1);k++){var e=P[k],X1=P[k+1][0]-e[0],Y1=P[k+1][1]-e[1],l=X1*X1+Y1*Y1||1e-9,h=C(((x-e[0])*X1+(y-e[1])*Y1)/l),d;u=e[0]+X1*h;v=e[1]+Y1*h;d=(x-u)*(x-u)+(y-v)*(y-v);if(d<b){b=d;o=[T.L[k]+(T.L[k+1]-T.L[k])*h,u,v,0];}}o[3]=Math.sqrt(b);return o;}`;
// Each one: P<number>(g, E) reads the controls once and returns f(p, s, n): where a point goes with a strength s. n: the direction out of the outline, if there is one.
// E: {t: seconds, D: in 3D, path(name), smp(u, v), J: [x, y, angle] of a Jiggle, seat: a point of the layer, F: a formula}
// Where something was: place and turn at another moment, next to where it is now, in the space of the Deformer. own: the layer itself. Without it, what carries the Deformer. at: the point that is followed.
const PAST = `
function PAST(E,own,at){var L=E.L,a=L.anchorPoint.value,q=null,M=!own&&L.hasParent?L.parent:E.solid?(own||!hasParent?null:parent):thisLayer,z,w=L.toWorld(a.length>2?[a[0]+at[0],a[1]+at[1],a[2]]:[a[0]+at[0],a[1]+at[1]]);
 if(M){if(own)q=M.anchorPoint.value;else q=M.fromWorld(M.anchorPoint.value.length>2?V3(w):[w[0],w[1]]);z=q.length>2?[q[0]+100,q[1],q[2]]:[q[0]+100,q[1]];}
 function P(t){var u,v;if(M){u=M.toWorld(q,t);v=M.toWorld(z,t);}else{u=position.valueAtTime(t);try{v=effect("Field Offset")(1).valueAtTime(t);u=u.length>2?[u[0]+v[0],u[1]+v[1],u[2]]:[u[0]+v[0],u[1]+v[1]];}catch(e){}v=u.length>2?[u[0]+100,u[1],u[2]]:[u[0]+100,u[1]];if(hasParent){u=parent.toWorld(u,t);v=parent.toWorld(v,t);}}return[u[0],u[1],Math.atan2(v[1]-u[1],v[0]-u[0])];}
 var n=P(time);return function(d){var p=P(time-d),r=p[2]-n[2];r-=Math.round(r/6.283185307)*6.283185307;return JLOCAL(L,[p[0]-n[0],p[1]-n[1],r*57.29577951]);};}`;
const POINT = {
  Bend: `
function P1(g,E){var A=AX(g,E.D),a0=g("Angle",90)*Math.PI/180,m=g("Mode",1),w=g("Origin",1),O=w==2?-A.l/2:w==3?A.l/2:0,keep=g("Keep Length",1)==1,lo=-A.l/2-O,hi=A.l/2-O;
 return function(p,s){var an=a0*s,q=A.i(p),a,b,k,t,z=1,o,th,S,K,x,y;if(Math.abs(an)<1e-7||OUT(q,A,m))return p;a=q[0]-O;b=q[1];if(w==4&&a<0){z=-1;a=-a;b=-b;}k=an/A.l;if(!keep){o=Math.min(Math.abs(an)/2,3.05);k*=Math.sin(o)/o;}
  t=m==3?a:z<0||w==4?Math.min(a,hi):Math.max(lo,Math.min(hi,a));o=a-t;th=an/A.l*t;S=Math.sin(th);K=Math.cos(th);x=S/k-b*S+o*K;y=(1-K)/k+b*K+o*S;return A.o(z*x+O,z*y,q[2]);};}`,
  Twist: `
function P2(g,E){var A=AX(g,E.D),a0=g("Angle",180)*Math.PI/180,m=g("Mode",1),k=g("Twist Around",1),w=g("Origin",1),O=w==2?0:w==3?1:0.5,of=g("Offset",0)*Math.PI/180,W=Math.max(1,g("Width",400))/2,H=Math.max(1,g("Height",400))/2;
 if(k==1)return function(p,s){var r=Math.sqrt(p[0]*p[0]/W/W+p[1]*p[1]/H/H),f,c,d;if(m==2&&r>1)return p;f=w==3?S(r):1-r;if(w!=3)f=m==3?f:S(f);if(f==0&&of==0)return p;f=(a0*f+of*(r<1||m==3?1:0))*s;c=Math.cos(f);d=Math.sin(f);return[p[0]*c-p[1]*d,p[0]*d+p[1]*c,p[2]];};
 return function(p,s){var q=A.i(p),f,c,d;if(OUT(q,A,m))return p;f=(a0*(LIM(q[0]/A.l+0.5,m)-O)+of)*s;c=Math.cos(f);d=Math.sin(f);return A.o(q[0],q[1]*c-q[2]*d,q[1]*d+q[2]*c);};}`,
  Bulge: `
function P3(g,E){var A=AX(g,E.D),a=g("Amount %",60)/100,k=C(g("Curvature %",100)/100),fi=g("Fillet",0)==1,sd=g("Side",1),m=g("Mode",1);
 return function(p,s){var q=A.i(p),t=Math.abs(q[0])/A.l*2,f,z;if(OUT(q,A,m))return p;t=m==3?t:Math.min(1,t);f=X(1-t,1-t*t,k);if(fi)f=S(f);f*=a*s;if(sd==1){z=Math.max(0,1+f);return A.o(q[0],q[1]*z,q[2]*(E.D?z:1));}z=C(q[1]/A.h+0.5);return A.o(q[0],q[1]+(sd==2?-(1-z):z)*f*A.h/2,q[2]);};}`,
  Shear: `
function P4(g,E){var A=AX(g,E.D),a=Math.tan(Math.max(-85,Math.min(85,g("Angle",20)))*Math.PI/180),k=C(g("Curvature %",0)/100),m=g("Mode",1);
 return function(p,s){var q=A.i(p),t=q[1]/A.h*2;if(OUT(q,A,m))return p;if(m!=3)t=Math.max(-1,Math.min(1,t));t=X(t,t*Math.abs(t)*(1.5-0.5*Math.abs(t)),k);return A.o(q[0]-a*s*t*A.h/2,q[1],q[2]);};}`,
  Taper: `
function P5(g,E){var A=AX(g,E.D),a=g("Amount %",60)/100,k=C(g("Curvature %",0)/100),r=g("From",1)==2,m=g("Mode",1),sd=g("Side",1);
 return function(p,s){var q=A.i(p),t=q[0]/A.l+0.5,z,y;if(OUT(q,A,m))return p;if(r)t=1-t;t=m==3?Math.max(0,t):C(t);t=X(t,t*t*(3-2*t),k);z=Math.max(0,1-a*s*t);y=sd==2?-A.h/2:sd==3?A.h/2:0;return A.o(q[0],y+(q[1]-y)*z,q[2]*(E.D?z:1));};}`,
  'Squash & Stretch': `
function P6(g,E){var A=AX(g,E.D),a=Math.max(1,g("Factor %",150))/100,v=C(g("Volume %",100)/100),k=C(g("Curvature %",50)/100),w=g("Origin",1),O=w==2?-A.l/2:w==3?A.l/2:0,m=g("Mode",1);
 return function(p,s){var q=A.i(p),f=Math.max(0.01,X(1,a,s)),t,z,x;if(OUT(q,A,m))return p;t=Math.min(1,Math.abs(q[0])/A.l*2);z=1+(X(1,E.D?1/Math.sqrt(f):1/f,v)-1)*X(1,(1-t*t)*1.35,k);x=q[0]-O;if(m==1){t=Math.max(-A.l/2-O,Math.min(A.l/2-O,x));x=t*f+x-t;}else x*=f;return A.o(x+O,q[1]*Math.max(0.02,z),q[2]*(E.D?Math.max(0.02,z):1));};}`,
  Spherify: `
function P7(g,E){var W=Math.max(1,g("Width",400))/2,H=Math.max(1,g("Height",400))/2,k=g("Shape",1),a=g("Amount %",100)/100;
 return function(p,s){var u=p[0]/W,v=p[1]/H,r=Math.sqrt(u*u+v*v),f=a*s,x,y,z=p[2],o=0;if(k==1){x=Math.max(-1,Math.min(1,u));y=Math.max(-1,Math.min(1,v));o=[x*Math.sqrt(1-y*y/2),y*Math.sqrt(1-x*x/2)];x=o[0]+u-x;y=o[1]+v-y;}
  else if(k==2){if(E.D){var q=p[2]/Math.max(1,g("Depth",400))*2,l=Math.sqrt(r*r+q*q)||1;return[p[0]+(u/l*W-p[0])*f,p[1]+(v/l*H-p[1])*f,p[2]+(q/l*g("Depth",400)/2-p[2])*f];}if(r<1e-6)return p;x=u/r;y=v/r;}
  else if(k==4){if(r<1)z=p[2]-Math.sqrt(1-r*r)*Math.min(W,H)*f;return PV([p[0],p[1],z],g,E.D);}
  else{if(r>=1||r<1e-6)return p;o=f>=0?Math.pow(r,1/(1+f*1.5)):Math.pow(r,1-f*1.5);return[p[0]*o/r,p[1]*o/r,z];}
  return[p[0]+(x*W-p[0])*f,p[1]+(y*H-p[1])*f,z];};}`,
  Wrap: `
function P8(g,E){var A=AX(g,E.D&&g("Shape",1)==1),R=Math.max(1,g("Radius",200)),d=g("Angle",360)*Math.PI/180,of=g("Offset",0)*Math.PI/180,k=g("Shape",1),hide=g("Hide Back",1)==1,seat=k==2&&E.seat?A.i(E.seat)[0]:null;
 return function(p,s){var q=A.i(p),u=q[0]/A.l,D,r,f,m,z;if(s<0.002||Math.abs(d)<1e-4)return p;D=d*s;r=X(A.l,Math.abs(d)*R,Math.min(1,s))/Math.abs(D)*(D<0?-1:1);
  if(k==1){m=of*s;f=m+u*D;z=R*s-r;var b=r-q[1];return A.o(Math.sin(m)*z+Math.sin(f)*b,-Math.cos(m)*z-Math.cos(f)*b,q[2]);}
  f=u*D+of*s;if(seat!==null&&s>0.999){m=seat/A.l*D+of*s;f-=Math.round(m/6.283185307)*6.283185307;}if(hide&&!E.D)f=Math.max(-1.5707963,Math.min(1.5707963,f));z=r-q[2];return PV(A.o(Math.sin(f)*z,q[1],r-Math.cos(f)*z),g,E.D);};}`,
  'Shrink Wrap': `
function P9(g,E){var T=E.path("Path"),k=g("Toward Path",1);if(!T)return function(p){return p;};T=POLY(T,10);
 return function(p,s){var q,r,x,y,i,b=-1,P=T.P;if(k==1){q=CLOSE(T,p[0],p[1]);return[p[0]+(q[1]-p[0])*s,p[1]+(q[2]-p[1])*s,p[2]];}r=LEN(p);if(r<1e-6)return p;x=p[0]/r;y=p[1]/r;for(i=0;i<P.length-1;i++){var e=P[i],X1=P[i+1][0]-e[0],Y1=P[i+1][1]-e[1],d=x*Y1-y*X1;if(Math.abs(d)<1e-9)continue;var t=(e[0]*Y1-e[1]*X1)/d,u=(e[0]*y-e[1]*x)/d;if(t>0&&u>=-1e-6&&u<=1.000001&&t>b)b=t;}if(b<0)return p;return[p[0]+(x*b-p[0])*s,p[1]+(y*b-p[1])*s,p[2]];};}`,
  Melt: `
function P10(g,E){var W=Math.max(1,g("Width",400)),H=Math.max(1,g("Height",400)),a=g("Amount %",50)/100,sp=g("Spread %",60)/100,dr=C(g("Drips %",60)/100),sc=Math.max(4,g("Drip Size",60)),sd=g("Seed",0),th=C(g("Thickness %",6)/100);
 return function(p,s){var h=(H/2-p[1])/H,n,f,m=a*s;if(h<=0||m<=0)return p;n=N(p[0]/sc,0.5,0.5,sd);f=S((m*(1+dr)-dr*n)*(1.15-0.15*C(h)));return[p[0]*(1+sp*f*(1-0.6*C(h))),p[1]+(H/2-p[1])*f*(1-th),p[2]];};}`,
  FFD: `
function P11(g,E){var W=Math.max(1,g("Width",400)),H=Math.max(1,g("Height",400)),n=Math.max(2,Math.round(g("Points X",3))),m=Math.max(2,Math.round(g("Points Y",3))),q=E.path("Path"),md=g("Mode",1),V,i;if(!q||q.v.length<n*m)return function(p){return p;};V=[];for(i=0;i<n*m;i++)V.push([q.v[i][0]-(i%n/(n-1)-0.5)*W,q.v[i][1]-(Math.floor(i/n)/(m-1)-0.5)*H]);
 function w(t,k){var x=t*(k-1),a=Math.max(0,Math.min(k-2,Math.floor(x))),f=x-a,r=[],z=[-f*(1-f)*(1-f)/2,1+f*f*(1.5*f-2.5),f*(0.5+f*(2-1.5*f)),-f*f*(1-f)/2],j;for(j=-1;j<3;j++)r.push([a+j,z[j+1]]);if(a==0){r[1][1]+=2*z[0];r[2][1]-=z[0];r[0][1]=0;}if(a==k-2){r[2][1]+=2*z[3];r[1][1]-=z[3];r[3][1]=0;}return r;}
 return function(p,s){var u=p[0]/W+0.5,v=p[1]/H+0.5,A,B,x=0,y=0,i,j,k;if(md==2&&(u<0||u>1||v<0||v>1))return p;A=w(C(u),n);B=w(C(v),m);for(j=0;j<4;j++){if(B[j][1]==0)continue;for(i=0;i<4;i++){if(A[i][1]==0)continue;k=V[B[j][0]*n+A[i][0]];x+=k[0]*A[i][1]*B[j][1];y+=k[1]*A[i][1]*B[j][1];}}return[p[0]+x*s,p[1]+y*s,p[2]];};}`,
  Mesh: `
function P12(g,E){var a=E.path("Path at Rest"),b=E.path("Path"),R=[],Q=[],n,k,j;if(!a||!b||a.v.length!=b.v.length)return function(p){return p;};n=a.v.length;for(k=0;k<n;k++){var z=ST(a,k)&&ST(b,k)?1:5;for(j=0;j<z;j++){R.push(BZ(a,k,j/z));Q.push(BZ(b,k,j/z));}}n=R.length;
 return function(p,s){var i,w=0,x=0,y=0,A=[],l=[],T=[];for(i=0;i<n;i++){var e=[R[i][0]-p[0],R[i][1]-p[1]],d=LEN(e);if(d<1e-4)return[p[0]+(Q[i][0]-R[i][0])*s,p[1]+(Q[i][1]-R[i][1])*s,p[2]];A.push(e);l.push(d);}
  for(i=0;i<n;i++){var c=(i+1)%n,cr=A[i][0]*A[c][1]-A[i][1]*A[c][0],dt=A[i][0]*A[c][0]+A[i][1]*A[c][1];if(Math.abs(cr)<1e-6*l[i]*l[c]&&dt<0){cr=l[i]/(l[i]+l[c]);return[p[0]+(X(Q[i][0]-R[i][0],Q[c][0]-R[c][0],cr))*s,p[1]+(X(Q[i][1]-R[i][1],Q[c][1]-R[c][1],cr))*s,p[2]];}T.push(cr/(l[i]*l[c]+dt||1e-9));}
  for(i=0;i<n;i++){var u=(T[(i+n-1)%n]+T[i])/l[i];w+=u;x+=u*(Q[i][0]-R[i][0]);y+=u*(Q[i][1]-R[i][1]);}if(Math.abs(w)<1e-12)return p;return[p[0]+x/w*s,p[1]+y/w*s,p[2]];};}`,
  'Spline Wrap': `
function P13(g,E){var A=AX(g,false),T=E.path("Path"),f=g("Start %",0)/100,t=g("End %",100)/100,of=g("Offset %",0)/100,keep=g("Fit",1)==2,z0=g("Size Start %",100)/100,z1=g("Size End %",100)/100,sh=g("Side Offset",0),dp=E.D&&g("Path Plane",1)==2,on=g("Sits",2),down=g("Upside Down",0)==1?-1:1,back=g("Reverse",0)==1;if(!T)return function(p){return p;};T=POLY(T,16);
 return function(p,s){var q=A.i(p),u,d,o,z,b,r;q=[q[0]*down,q[1]*down,q[2]];u=q[0]/A.l+0.5;d=(keep?f*T.l+q[0]+A.l/2:X(f,t,u)*T.l)+of*T.l;o=AT(T,back?T.l-d:d);if(back)o=[o[0],o[1],-o[2],-o[3]];z=X(z0,z1,C(u));b=q[1]*z+(on==1?-A.h/2*z-sh:on==3?A.h/2*z+sh:sh);if(dp)r=[o[0]-o[3]*q[2],b,o[1]+o[2]*q[2]];else r=[o[0]-o[3]*b,o[1]+o[2]*b,q[2]];return[p[0]+(r[0]-p[0])*s,p[1]+(r[1]-p[1])*s,p[2]+(r[2]-p[2])*s];};}`,
  Spline: `
function P14(g,E){var a=E.path("Path at Rest"),b=E.path("Path"),R=Math.max(1,g("Radius",200)),sm=g("Softness %",100)/100;if(!a||!b)return function(p){return p;};a=POLY(a,10);b=POLY(b,10);
 return function(p,s){var c=CLOSE(a,p[0],p[1]),w=C((1-c[3]/R)/Math.max(0.001,sm)),o;if(w<=0)return p;w=S(w)*s;o=AT(b,Math.min(0.999999,c[0]/(a.l||1))*b.l);return[p[0]+(o[0]-c[1])*w,p[1]+(o[1]-c[2])*w,p[2]];};}`,
  'Spline Rail': `
function P15(g,E){var W=Math.max(1,g("Width",400)),H=Math.max(1,g("Height",400)),a=E.path("Path"),b=E.path("Second Path"),v0=g("Between",1)==2;if(!a||!b)return function(p){return p;};a=POLY(a,16);b=POLY(b,16);
 return function(p,s){var u=p[0]/W+0.5,v=p[1]/H+0.5,q,A,B;if(v0){q=u;u=v;v=q;}A=AT(a,Math.min(a.c?0.999999:9,u)*a.l);B=AT(b,Math.min(b.c?0.999999:9,u)*b.l);return[p[0]+(X(A[0],B[0],v)-p[0])*s,p[1]+(X(A[1],B[1],v)-p[1])*s,p[2]];};}`,
  Displacer: `
function P16(g,E){var h=g("Height Amount",40),sc=Math.max(2,g("Noise Scale",150)),ev=g("Evolution",0)+E.t*g("Speed",0.5),sd=g("Seed",0),k=g("Direction",1),src=g("Source",1),ct=g("Centered",1)==1,W=Math.max(1,g("Width",400)),H=Math.max(1,g("Height",400)),f=k==1&&E.D?5:k;
 function V(p,z){if(src==2){var c=E.smp(p[0]/W,p[1]/H),v=(0.2126*c[0]+0.7152*c[1]+0.0722*c[2])*c[3];return ct?v*2-1:v;}var n=N(p[0]/sc+z*17.3,p[1]/sc+z*5.1,p[2]/sc+ev,sd+z);return ct?n*2-1:n;}
 return function(p,s,n){var d=h*s,v,r;if(d==0)return p;if(f==5||(f==1&&!n))return[p[0]+V(p,1)*d,p[1]+V(p,2)*d,p[2]+(E.D?V(p,3)*d:0)];v=V(p,0)*d;if(f==1)return[p[0]+n[0]*v,p[1]+n[1]*v,p[2]];if(f==2)return[p[0]+v,p[1],p[2]];if(f==3)return[p[0],p[1]+v,p[2]];if(f==6)return[p[0],p[1],p[2]+v];r=LEN(p)||1;return[p[0]+p[0]/r*v,p[1]+p[1]/r*v,p[2]];};}`,
  Formula: `
function P17(g,E){var A=AX(g,E.D),h=g("Amplitude",40),w=g("Waves",2),ph=g("Phase",0)/360-E.t*g("Speed",0.5),k=g("Wave",1),to=g("Move",1),F=k==6?E.F:null,m=g("Mode",3),far=E.D&&g("Toward",1)==2;
 function V(u,v,r,q){var x=(k==5?r:u)*w+ph,f=x-Math.floor(x);if(F){try{return F(u,v,q[0],q[1],r,E.t)||0;}catch(e){return 0;}}return k==2?1-4*Math.abs(f-0.5):k==3?(f<0.5?1:-1)*Math.min(1,Math.min(Math.abs(f-0.5),f,1-f)*25):k==4?f*2-1:Math.sin(6.283185307*x);}
 return function(p,s){var q=A.i(p),r,z;if(OUT(q,A,m))return p;r=far?LEN([q[0],q[2]]):LEN(q);z=h*s*V(q[0]/A.l+0.5,q[1]/A.h+0.5,r/A.l*2,q);if(k==5&&to==1&&!far){r=r||1;return A.o(q[0]+q[0]/r*z,q[1]+q[1]/r*z,q[2]);}return to==2?A.o(q[0]+z,q[1],q[2]):to==3?A.o(q[0],q[1],q[2]+z):A.o(q[0],q[1]+z,q[2]);};}`,
  Wind: `
function P18(g,E){var A=AX(g,E.D),h=g("Amplitude",40),w=g("Waves",1.5),v=E.t*g("Speed",1),tb=g("Turbulence %",40)/100,hd=g("Hold",1),sd=g("Seed",0);
 return function(p,s){var q=A.i(p),u=q[0]/A.l+0.5,e,z,y;if(hd==2)u=1-u;e=hd==3?1:S(C(u))*0.6+C(u)*0.4;z=Math.sin(6.283185307*(u*w-v))+tb*(N(u*w*2.3-v*2,q[1]/A.h*1.5,v*0.7,sd)*3-1.5);y=Math.cos(6.283185307*(u*w-v));z*=h*e*s;return A.o(q[0]-(hd==2?-1:1)*Math.abs(h)*e*s*0.12*(1+y),q[1]+z,q[2]);};}`,
  Jiggle: `
function P24(g,E){var W=Math.max(1,g("Width",400)),H=Math.max(1,g("Height",400)),h=g("Hold",1),J=E.J||[0,0,0],c=h==2?[0,-H/2]:h==3?[0,H/2]:h==4?[-W/2,0]:h==5?[W/2,0]:[0,0];
 return function(p,s){var w=h==1?1:h==6?Math.sqrt(p[0]*p[0]/W/W+p[1]*p[1]/H/H)*2:h<4?Math.abs(p[1]-c[1])/H:Math.abs(p[0]-c[0])/W,a,k,d,x,y;w=(h==1?1:Math.min(1.5,w)*Math.min(1.5,Math.sqrt(w)))*s;a=J[2]*w;k=Math.cos(a);d=Math.sin(a);x=p[0]-c[0];y=p[1]-c[1];return[c[0]+x*k-y*d+J[0]*w,c[1]+x*d+y*k+J[1]*w,p[2]];};}`,
  Collision: `
// Force: over 0 it pushes the outline away, under 0 it pulls it in, up to its own edge.
function P25(g,E){var L=E.hits(),k=g("Shape",1),f=Math.max(0.02,g("Falloff %",60)/100),n=1+1/f,F=Math.max(-1,Math.min(1,g("Force %",100)/100));if(F==0)return function(p){return p;};
 return function(p,s){var i,x=p[0],y=p[1],z=p[2];for(i=0;i<L.length;i++){var c=L[i],a=x-c[0],b=y-c[1],u=(a*c[4]+b*c[5])/c[2],v=(-a*c[5]+b*c[4])/c[3],d=E.D?(z-c[6])/Math.max(c[2],c[3]):0,r=k==1?Math.sqrt(u*u+v*v+d*d):Math.pow(Math.pow(Math.abs(u),8)+Math.pow(Math.abs(v),8)+Math.pow(Math.abs(d),8),0.125),q;if(r>=1+f)continue;if(r<1e-4){u=0;v=-1e-4;r=1e-4;}if(F>0)q=X(1,(1+f*Math.pow(r/(1+f),n))/r,Math.min(1,s*F));else{if(r<1)continue;q=(r-1)/f;q=(1+f*q*(1+Math.min(1,s)*F*0.96*(1-q)*(1-q)))/r;}u*=q;v*=q;x=c[0]+(u*c[2]*c[4]-v*c[3]*c[5]);y=c[1]+(u*c[2]*c[5]+v*c[3]*c[4]);if(E.D)z=c[6]+(z-c[6])*q;}return[x,y,z];};}`,
};
// Pieces: Q<number>(g, E) returns f(c, i, s): how much piece i, with its middle in c, moves [x, y, z], turns [x, y, z] in degrees, and its size.
POINT.Flag = PAST + `
// Every part of it does what the part before it did a moment ago, from the side that is held.
function P34(g,E){var W=Math.max(1,g("Width",400)),H=Math.max(1,g("Height",400)),h=g("Hold",1),e=h==1?[1,0]:h==2?[-1,0]:h==3?[0,1]:[0,-1],l=h<3?W:H,c=[-e[0]*l/2,-e[1]*l/2],w=g("Delay",12)*thisComp.frameDuration,f=g("Follow",3),keep=g("Keep Length",1)==1,F=PAST(E,false,c),n=28,P=[],L=[0],k,q,a,o=0,x=c[0],y=c[1],z;
 if(w<=0)return function(p){return p;};for(k=0;k<=n;k++){q=F(w*k/n);a=f==1?0:q[2];if(k){z=(o+a)/2;x+=(e[0]*Math.cos(z)-e[1]*Math.sin(z))*l/n;y+=(e[0]*Math.sin(z)+e[1]*Math.cos(z))*l/n;}o=a;P.push([x+(f==2?0:q[0]),y+(f==2?0:q[1])]);if(k)L.push(L[k-1]+LEN([P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]]));}
 var D=P.map(function(p,k){var a=P[Math.max(0,k-1)],b=P[Math.min(n,k+1)],x=b[0]-a[0],y=b[1]-a[1],l=LEN([x,y]);return l>1e-6?[x/l,y/l]:e;});
 return function(p,s){var x=p[0]-c[0],y=p[1]-c[1],a=x*e[0]+y*e[1],b=-x*e[1]+y*e[0],d=keep?Math.max(0,Math.min(L[n],a)):Math.max(0,Math.min(l,a)),i=0,t,u,v,m,X1,Y1;if(keep){var j=n;while(j-i>1){m=i+j>>1;if(L[m]<=d)i=m;else j=m;}t=(d-L[i])/(L[i+1]-L[i]||1);}else{t=d/l*n;i=Math.min(n-1,Math.floor(t));t-=i;}
  u=X(D[i][0],D[i+1][0],t);v=X(D[i][1],D[i+1][1],t);m=LEN([u,v])||1;u/=m;v/=m;X1=X(P[i][0],P[i+1][0],t)+u*(a-d)-v*b;Y1=X(P[i][1],P[i+1][1],t)+v*(a-d)+u*b;return[p[0]+(X1-p[0])*s,p[1]+(Y1-p[1])*s,p[2]];};}`;
POINT.Window = `
// Full size in the middle, then smaller and smaller toward the edge of a box with round corners, which nothing passes.
function P35(g,E){var w=Math.max(1,g("Width",400))/2,h=Math.max(1,g("Height",400))/2,r=Math.min(w,h)*C(g("Corner %",40)/100),e=Math.max(0,Math.min(0.98,g("Full Size %",45)/100));
 function EDGE(x,y,l){var a=w-r,b=h-r,c,t;x=Math.abs(x)/l;y=Math.abs(y)/l;t=Math.min(x>1e-9?w/x:1e9,y>1e-9?h/y:1e9);if(x*t>a&&y*t>b){c=x*a+y*b;t=c+Math.sqrt(Math.max(0,c*c-(a*a+b*b-r*r)));}return t;}
 return function(p,s){var d=LEN(p),l,a,b,k,q;E.size=1;if(d<1e-6)return p;l=EDGE(p[0],p[1],d);a=l*e;b=l-a;if(d<=a)return p;k=Math.exp((a-d)/b);E.size=X(1,k,s);q=X(1,(a+b*(1-k))/d,s);return[p[0]*q,p[1]*q,p[2]];};}`;
POINT['Stretch by Speed'] = PAST + `
function P36(g,E){var m=g("Amount %",100)/100,mx=1+Math.max(0,g("Limit %",120))/100,ln=g("Lean %",30)/100,vo=g("Volume %",100)/100,sm=Math.max(1,g("Smooth",2))*thisComp.frameDuration/2,fw=E.solid&&g("Point Forward",0)==1,c=[0,0],F,a,b,x,y,v,u,k,n,A,B,t;
 if(E.solid)c=E.seat||c;F=PAST(E,true,[0,0]);a=F(sm);b=F(-sm);x=(b[0]-a[0])/sm/2;y=(b[1]-a[1])/sm/2;v=LEN([x,y]);if(!E.solid&&(!E.L.hasParent||E.L.parent.index!=index)){t=thisLayer.toWorld(thisLayer.anchorPoint.value);t=E.L.fromWorld(E.L.anchorPoint.value.length>2?V3(t):[t[0],t[1]]);c=[t[0]-E.L.anchorPoint.value[0],t[1]-E.L.anchorPoint.value[1]];}
 if(v<1)return function(p){return p;};u=[x/v,y/v];x/=1500;y/=1500;
 return function(p,s){var k=1+(mx-1)*(1-Math.exp(-v/1500*m/(mx-1||1)))*s,q=Math.pow(k,-vo),i=p[0]-c[0],j=p[1]-c[1],a,b,t;if(fw){t=Math.min(1,v/200)*s;a=Math.atan2(u[1],u[0])*t;return[c[0]+i*k*Math.cos(a)-j*q*Math.sin(a),c[1]+i*k*Math.sin(a)+j*q*Math.cos(a),p[2]];}a=(i*u[0]+j*u[1])*k;b=(-i*u[1]+j*u[0])*q;return[c[0]+u[0]*a-u[1]*b+j*Math.max(-1,Math.min(1,x))*ln*m*s,c[1]+u[1]*a+u[0]*b,p[2]];};}`;
const PIECE = {
  Explosion: `
function Q19(g,E){var a=g("Amount %",35)/100,d=g("Distance",300),sp=g("Spin",120),z=g("End Size %",100)/100,r=C(g("Random %",60)/100),sd=g("Seed",0),tb=g("Tumble",0),R=Math.max(1,Math.min(g("Width",400),g("Height",400))/2);
 return function(c,i,s){var k=a*s,l=Math.sqrt(c[0]*c[0]+c[1]*c[1]+c[2]*c[2]),n=[c[0],c[1],c[2]],m,q=H(i,sd)*6.283185;if(l<1)n=[Math.cos(q),Math.sin(q),0];else n=[n[0]/l,n[1]/l,n[2]/l];m=k*d*X(1,H(i,sd+1)*1.6+0.2,r)*(0.35+0.65*Math.min(1.6,l/R));q=(H(i,sd+2)-0.5)*1.2*r;return{o:[(n[0]*Math.cos(q)-n[1]*Math.sin(q))*m,(n[0]*Math.sin(q)+n[1]*Math.cos(q))*m,n[2]*m+(E.D?(H(i,sd+5)-0.5)*r*m:0)],r:[tb*k*(H(i,sd+3)*2-1),tb*k*(H(i,sd+4)*2-1),sp*k*(H(i,sd+6)*2-1)],k:Math.max(0,X(1,z,C(k)))};};}`,
  'Explosion FX': `
function Q20(g,E){var t=g("Time %",30)/100*Math.max(0.05,g("Duration",2)),b=Math.max(10,g("Blast Speed",1500)),v=g("Force",700),G1=g("Gravity",600),dc=Math.max(0.01,g("Decay",1.5)),sp=g("Spin",240),tb=g("Tumble",180),r=C(g("Random %",60)/100),z=g("End Size %",100)/100,sd=g("Seed",0),all=Math.max(0.05,g("Duration",2));
 return function(c,i,s){var l=Math.sqrt(c[0]*c[0]+c[1]*c[1]+c[2]*c[2]),q=H(i,sd)*6.283185,n=l<1?[Math.cos(q),Math.sin(q),0]:[c[0]/l,c[1]/l,c[2]/l],u=Math.max(0,t-l/b),m,w;if(u<=0)return{o:[0,0,0],r:[0,0,0],k:1};m=v*s*X(1,H(i,sd+1)*1.6+0.2,r)*(1-Math.exp(-dc*u))/dc;q=(H(i,sd+2)-0.5)*1.2*r;w=(1-Math.exp(-dc*u))/dc*s;return{o:[(n[0]*Math.cos(q)-n[1]*Math.sin(q))*m,(n[0]*Math.sin(q)+n[1]*Math.cos(q))*m+G1*s*u*u/2,n[2]*m+(E.D?(H(i,sd+5)-0.5)*r*m:0)],r:[tb*w*(H(i,sd+3)*2-1),tb*w*(H(i,sd+4)*2-1),sp*w*(H(i,sd+6)*2-1)],k:Math.max(0,X(1,z,C(u/all)))};};}`,
  Shatter: `
function Q21(g,E){var a=g("Amount %",45)/100,Y=Math.max(1,g("Height",400))/2,sp=g("Spin",90),w=g("Spread",120),r=C(g("Random %",70)/100),z=g("End Size %",100)/100,sd=g("Seed",0),tb=g("Tumble",0);
 return function(c,i,s){var f=C(a*s*(1+r)-r*H(i,sd)),q=f*f,d=Math.max(0,Y-c[1]);return{o:[(H(i,sd+1)*2-1)*w*f,d*q,E.D?(H(i,sd+5)*2-1)*w*f:0],r:[tb*q*(H(i,sd+3)*2-1),tb*q*(H(i,sd+4)*2-1),sp*q*(H(i,sd+2)*2-1)],k:Math.max(0,X(1,z,q))};};}`,
};
// Outlines: O<number>(g, E, q, W) takes a path {v, i, o, c} and returns another. W(p): strength at a point, 0 to 1.
const TIED = `
// A smooth path through points.
function TIE(P,c){var n=P.length,I=[],O=[],k,a,b;for(k=0;k<n;k++){a=P[c?(k+n-1)%n:Math.max(0,k-1)];b=P[c?(k+1)%n:Math.min(n-1,k+1)];I.push([(a[0]-b[0])/6,(a[1]-b[1])/6]);O.push([(b[0]-a[0])/6,(b[1]-a[1])/6]);}if(!c&&n){I[0]=[0,0];O[n-1]=[0,0];}return{v:P,i:I,o:O,c:c};}
function EVEN(T,n){var P=[],k,p;for(k=0;k<n;k++){p=AT(T,Math.min(T.l*(T.c?k/n:k/(n-1)),T.l*0.9999999));P.push([p[0],p[1]]);}return P;}`;
const OUTLINE = {
  Smoothing: `
function O22(g,E,q,W){var a=C(g("Amount %",60)/100),T,n,P,k,j,w=[],K=[],m,z,S1;if(a<=0)return q;T=POLY(q,8);if(T.l<1)return q;n=Math.max(24,Math.min(96,Math.round(T.l/11)));P=EVEN(T,n);z=Math.max(0.6,a*n*0.05);m=Math.ceil(z*2.2);for(k=-m;k<=m;k++)K.push(Math.exp(-k*k/2/z/z));
 function SOFT(A){var B=[],i,x,y,t,c,e;for(k=0;k<n;k++){x=0;y=0;t=0;e=q.c?m:Math.min(m,k,n-1-k);for(j=-e;j<=e;j++){i=k+j;if(i<0)i+=n;else if(i>=n)i-=n;c=K[j+m];x+=A[i][0]*c;y+=A[i][1]*c;t+=c;}B.push([x/t,y/t]);}return B;}
 // Twice, and the second time gives back the size that the first one took.
 S1=SOFT(P);T=SOFT(S1);for(k=0;k<n;k++){z=C(W(P[k]));w.push([X(P[k][0],2*S1[k][0]-T[k][0],z),X(P[k][1],2*S1[k][1]-T[k][1],z)]);}return TIE(w,q.c);}`,
  Bevel: `
function O23(g,E,q,W){var z=Math.max(0,g("Size",20)),sh=g("Shape",1),lim=g("Smallest Angle",20)*Math.PI/180,n=q.v.length,V=[],I=[],O=[],k,e=q.c?n:n-1,Q=[],a,b;if(z<=0||n<2)return q;
 function U(x,y,d){var l=Math.sqrt(x*x+y*y);return l>1e-6?[x/l,y/l]:d;}function LN(k){var P=BZ(q,k,0),l=0,j,p;for(j=1;j<=12;j++){p=BZ(q,k,j/12);l+=LEN([p[0]-P[0],p[1]-P[1]]);P=p;}return l;}
 function CUT(k,d,back){var j,l=0,P=BZ(q,k,back?1:0),p,s;for(j=1;j<=24;j++){p=BZ(q,k,back?1-j/24:j/24);s=LEN([p[0]-P[0],p[1]-P[1]]);if(l+s>=d){s=(j-1+(d-l)/s)/24;return back?1-s:s;}l+=s;P=p;}return back?0:1;}
 for(k=0;k<n;k++){a=q.v[(k+n-1)%n];b=q.v[(k+1)%n];var A=q.v[k],i=U(-q.i[k][0],-q.i[k][1],U(A[0]-a[0]-q.o[(k+n-1)%n][0],A[1]-a[1]-q.o[(k+n-1)%n][1],[1,0])),o=U(q.o[k][0],q.o[k][1],U(b[0]+q.i[(k+1)%n][0]-A[0],b[1]+q.i[(k+1)%n][1]-A[1],[1,0])),t=Math.acos(Math.max(-1,Math.min(1,i[0]*o[0]+i[1]*o[1])));Q.push({t:(!q.c&&(k==0||k==n-1))||t<lim?0:t,d:0});}
 var L=[];for(k=0;k<e;k++)L.push(LN(k));for(k=0;k<n;k++)if(Q[k].t){var x=Math.min(L[(k+n-1)%n],L[k])*0.499;if(!Q[(k+1)%n].t)x=Math.min(L[(k+n-1)%n]*(Q[(k+n-1)%n].t?0.499:0.98),L[k]*0.98);Q[k].d=Math.min(z*C(W(q.v[k])),x);if(Q[k].d<0.01)Q[k].t=0;}
 // Every side, cut at both ends.
 var SG=[];for(k=0;k<e;k++){var j=(k+1)%n,t0=Q[k].t?CUT(k,Q[k].d,false):0,t1=Q[j].t?CUT(k,Q[j].d,true):1,p0=BZ(q,k,t0),p1=BZ(q,k,t1),h=1e-3,d=0,d0=BZ(q,k,Math.min(1,t0+h)),d1=BZ(q,k,Math.max(0,t1-h)),f=(t1-t0)/3/h;if(ST(q,k)){f=0;var A0=q.v[k],B0=q.v[j],l=L[k]||1;d=Q[k].t?Q[k].d/l:0;h=Q[j].t?Q[j].d/l:0;p0=[X(A0[0],B0[0],d),X(A0[1],B0[1],d)];p1=[X(B0[0],A0[0],h),X(B0[1],A0[1],h)];}SG.push([p0,[(d0[0]-p0[0])*f,(d0[1]-p0[1])*f],[(d1[0]-p1[0])*f,(d1[1]-p1[1])*f],p1]);}
 for(k=0;k<n;k++){var pr=q.c||k>0?SG[(k+n-1)%n]:null,nx=k<e?SG[k]:null;if(!Q[k].t){V.push(q.v[k]);I.push(pr?pr[2]:[0,0]);O.push(nx?nx[1]:[0,0]);continue;}var c=q.v[k],P=pr[3],R=nx[0],u=U(c[0]-P[0],c[1]-P[1],[1,0]),v=U(c[0]-R[0],c[1]-R[1],[1,0]),d=Q[k].d,t=Q[k].t,hh=sh==1?4/3*Math.tan(t/4)*d/Math.tan(t/2):sh==3?4/3*Math.tan((Math.PI-t)/4)*d:0,m0=sh==3?U(-v[0]+u[0]*(v[0]*u[0]+v[1]*u[1]),-v[1]+u[1]*(v[0]*u[0]+v[1]*u[1]),u):u,m1=sh==3?U(-u[0]+v[0]*(v[0]*u[0]+v[1]*u[1]),-u[1]+v[1]*(v[0]*u[0]+v[1]*u[1]),v):v;V.push(P,R);I.push(pr[2],[m1[0]*hh,m1[1]*hh]);O.push([m0[0]*hh,m0[1]*hh],nx[1]);}
 return{v:V,i:I,o:O,c:q.c};}`,
  // The path itself is cut, with the handles it needs. E.copy: which part this is.
  Cut: SLICE + `
function O33(g,E,q,W){var s=W(q.v[0]),a=X(0,g("Start %",0)/100,s),b=X(1,g("End %",100)/100,s),n=Math.max(1,Math.round(g("Parts",1))),gp=Math.max(0,g("Gap",0))*s,of=g("Offset %",0)/100*s,none={v:[q.v[0],q.v[0]],i:[[0,0],[0,0]],o:[[0,0],[0,0]],c:false},A,p,t;if(E.copy>=n)return none;if(b<a){t=a;a=b;b=t;}if(q.v.length<2||(n==1&&a<=0&&b>=1&&(q.c||of==0)))return E.copy?none:q;if(b-a<1e-5)return none;A=PA(q);if(A.l<0.5)return none;p=EQ(A,n,gp,a,b)[E.copy];if(p[1]-p[0]<0.01)return none;p=[p[0]+of*A.l,p[1]+of*A.l];if(!q.c&&(p[1]<=0||p[0]>=A.l))return none;return SL(A,p[0],p[1]);}`,
  // A and B: the same points in both forms, around their middles. @A@ and @B@ come with the expression.
  Morph: `
function O26(g,E,q,W){var M=E.M,m=g("Morph %",50)/100,A,B,n,V=[],I=[],O=[],k,tn=Math.round(g("Turns",0))*6.283185307,dl=C(g("Letter Delay %",0)/100),pa,pb;if(!M||!M.a)return q;A=M.a;B=M.b;n=A.v.length/2;pa=A.p||A.c;pb=B.p||B.c;if(dl>0&&A.n!==undefined)m=C(m*(1+dl*2)-A.n*dl*2);function T(p,a){var c=Math.cos(a),s=Math.sin(a);return[p[0]*c-p[1]*s,p[0]*s+p[1]*c];}
 for(k=0;k<n;k++){var w=m*W([A.v[2*k]+A.c[0],A.v[2*k+1]+A.c[1]]),a=w*B.g,t=tn*w,ca=T([A.c[0]-pa[0],A.c[1]-pa[1]],a),cb=T([B.c[0]-pb[0],B.c[1]-pb[1]],a-B.g),cx=X(pa[0],pb[0],w),cy=X(pa[1],pb[1],w),R=function(L,Z){var x=T([L[2*k],L[2*k+1]],a),y=T([Z[2*k],Z[2*k+1]],a-B.g);return[X(x[0],y[0],w),X(x[1],y[1],w)];},p=R(A.v,B.v);p=T([p[0]+X(ca[0],cb[0],w),p[1]+X(ca[1],cb[1],w)],t);V.push([p[0]+cx,p[1]+cy]);I.push(T(R(A.i,B.i),t));O.push(T(R(A.o,B.o),t));}return{v:V,i:I,o:O,c:true};}`,
  Catenary: `
function O29(g,E,q,W){var s=g("Sag %",30)/100,sw=g("Sway",0)*Math.sin(E.t*g("Speed",1)*6.283185307),n=q.v.length,e=q.c?n:n-1,V=q.v.slice(0),I=[],O=[],k,d=E.down;for(k=0;k<n;k++){I.push([0,0]);O.push([0,0]);}
 for(k=0;k<e;k++){var a=q.v[k],b=q.v[(k+1)%n],x=b[0]-a[0],y=b[1]-a[1],l=Math.abs(x*d[1]-y*d[0])/(LEN(d)||1),h=l*s*W([(a[0]+b[0])/2,(a[1]+b[1])/2])*4/3,z=LEN(d)||1,X1=d[0]/z*h-d[1]/z*sw*l/200,Y1=d[1]/z*h+d[0]/z*sw*l/200;O[k]=[x/3+X1,y/3+Y1];I[(k+1)%n]=[-x/3+X1,-y/3+Y1];}return{v:V,i:I,o:O,c:q.c};}`,
  Electric: `
function O31(g,E,q,W){var a=g("Amount",40),dt=Math.max(3,g("Detail",18)),f=Math.max(0,g("Changes per Second",12)),sd=g("Seed",0)+E.copy*37,ends=g("Hold Ends",1)==1,sm=g("Smooth",0)==1,T=POLY(q,12),n=Math.max(3,Math.min(220,Math.round(T.l/dt))),z=f>0?Math.floor(E.t*f+1e-6):0,P=[],k,o;if(T.l<1)return q;
 function R(u,s){var x=Math.floor(u),t=u-x;return X(H(x,s),H(x+1,s),t)*2-1;}
 for(k=0;k<(q.c?n:n+1);k++){var u=k/n,p=AT(T,Math.min(u,0.9999999)*T.l),v=0,h=1,w=0;for(o=0;o<4;o++){var c=q.c?Math.pow(2,o+2):Math.pow(2,o+1)*Math.max(1,T.l/500),r=q.c?X(H(Math.floor(u*c),sd+z*131+o*17),H((Math.floor(u*c)+1)%c,sd+z*131+o*17),u*c-Math.floor(u*c))*2-1:R(u*c,sd+z*131+o*17);v+=r*h;w+=h;h*=0.6;}v=v/w*1.6*a*W([p[0],p[1]]);if(!q.c&&ends)v*=Math.min(1,Math.sin(Math.PI*u)*2.2);P.push([p[0]-p[3]*v,p[1]+p[2]*v]);}
 if(sm)return TIE(P,q.c);var Z=[];for(k=0;k<P.length;k++)Z.push([0,0]);return{v:P,i:Z,o:Z,c:q.c};}`,
  // One branch of the tree. E.copy: its number.
  Branch: `
function O28(g,E,q,W){var n=Math.max(1,Math.round(g("Count",8))),m=Math.max(0,Math.round(g("Branches Each",2))),L=Math.max(0,g("Length %",35))/100,an=g("Angle",45)*Math.PI/180,cv=g("Curl",20)*Math.PI/180,r=C(g("Random %",40)/100),sd=g("Seed",0),gr=g("Grow %",100)/100,sway=g("Sway",0)*Math.PI/180,i=E.copy,T=POLY(q,12),none={v:[q.v[0],q.v[0]],i:[[0,0],[0,0]],o:[[0,0],[0,0]],c:false};
 function ARM(o,l,b,j){var P=[],k,x=o[0],y=o[1],a=Math.atan2(o[3],o[2])+b,z=6;P.push([x,y]);for(k=0;k<z;k++){a+=(cv*(b<0?-1:1)+sway*Math.sin(E.t*2+j*1.7+k*0.5))/z;x+=Math.cos(a)*l/z;y+=Math.sin(a)*l/z;P.push([x,y]);}return TIE(P,false);}
 function ONE(j,Q,l0,k0,cnt,seed){var u=(j+0.6+(H(j,seed)-0.5)*0.8*r)/cnt,sd2=(j%2?1:-1)*(H(j,seed+3)<r*0.3?-1:1),t=C((gr*2-u*0.9-k0)/0.7),l=l0*X(1,0.35+H(j,seed+1)*1.1,r)*(1-u*0.45)*S(t),o=AT(Q,Math.min(0.9999,u)*Q.l);l*=W([o[0],o[1]]);return l<0.5?null:ARM(o,l,sd2*an*X(1,0.5+H(j,seed+2),r),j+seed);}
 var p,j;if(i<n){p=ONE(i,T,T.l*L,0,n,sd);return p||none;}i-=n;j=Math.floor(i/Math.max(1,m));if(m<1||j>=n)return none;p=ONE(j,T,T.l*L,0,n,sd);if(!p)return none;p=POLY(p,3);p=ONE(i%m,p,p.l*0.55,0.5,m,sd+11+j*7);return p||none;}`,
};
const NOISY = new Set(['Displacer', 'Melt', 'Wind']);
const textOf = n => POINT[n] || PIECE[n] || OUTLINE[n] || '';
// How far apart the points of a path need to be, as a part of the area.
const STEP = `
function STEP(ty,g){var w=Math.max(1,g("Width",400)),h=Math.max(1,g("Height",400)),m=Math.max(w,h),d=ty==16?g("Noise Scale",150)/2.5:ty==17?m/Math.max(0.5,Math.abs(g("Waves",2)))/7:ty==18?m/Math.max(0.5,Math.abs(g("Waves",1.5)))/8:ty==10?g("Drip Size",60)/1.6:ty==4||ty==5?m/6:ty==24||ty==36?m/4:ty==34?m/18:ty==35?m/16:ty==25?m/12:ty==2?(g("Twist Around",1)==1?Math.min(w,h)/Math.max(18,Math.abs(g("Angle",180))/8):m/Math.max(12,Math.abs(g("Angle",180))/14)):ty==1||ty==8?m/Math.max(8,Math.abs(g("Angle",90))/18):m/11;return Math.max(2,d*100/Math.max(10,g("Detail %",100)));}`;
// Reads the Deformers of a layer and joins them. B: four points of a space in the world, 1000 px apart: its origin and its three axes. Everything comes and goes from that space.
const JOINT = `
function MAT(L,B){var a=V3(L.anchorPoint.value),d=L.anchorPoint.value.length>2,R=[],k,q;for(k=0;k<B.length;k++){q=V3(L.fromWorld(d?B[k]:[B[k][0],B[k][1]]));R.push([q[0]-a[0],q[1]-a[1],d?q[2]-a[2]:0]);}for(k=1;k<R.length;k++)R[k]=[(R[k][0]-R[0][0])/1000,(R[k][1]-R[0][1])/1000,(R[k][2]-R[0][2])/1000];return R;}
function INTO(M){var o=M[0],x=M[1],y=M[2],z=M[3];return z?function(p){return[o[0]+x[0]*p[0]+y[0]*p[1]+z[0]*p[2],o[1]+x[1]*p[0]+y[1]*p[1]+z[1]*p[2],o[2]+x[2]*p[0]+y[2]*p[1]+z[2]*p[2]];}:function(p){return[o[0]+x[0]*p[0]+y[0]*p[1],o[1]+x[1]*p[0]+y[1]*p[1],o[2]+x[2]*p[0]+y[2]*p[1]];};}
// The way back. On a flat path, what leaves its plane is dropped.
function BACK(M){var o=M[0],x=M[1],y=M[2],z=M[3];function D(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}if(!z){var a=D(x,x),b=D(x,y),c=D(y,y),d=a*c-b*b||1e-12;return function(p){var q=[p[0]-o[0],p[1]-o[1],p[2]-o[2]],u=D(q,x),v=D(q,y);return[(u*c-v*b)/d,(v*a-u*b)/d,0];};}
 function K(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}var A=K(y,z),B=K(z,x),C2=K(x,y),t=D(x,A)||1e-12;return function(p){var q=[p[0]-o[0],p[1]-o[1],p[2]-o[2]];return[D(q,A)/t,D(q,B)/t,D(q,C2)/t];};}
function XY(a){return[a[0],a[1]];}
function PATHOF(L,n){try{var p=L.content(n).content("Curve").path,a=L.anchorPoint.value,v=p.points(),o=[],k;for(k=0;k<v.length;k++)o.push([v[k][0]-a[0],v[k][1]-a[1]]);return o.length?{v:o,i:p.inTangents().map(XY),o:p.outTangents().map(XY),c:p.isClosed()}:null;}catch(e){return null;}}
function LAYER(L,n){try{var q=L.effect(n)(1);return q&&q.name!==undefined&&q.index!=L.index&&q.index!=index?q:null;}catch(e){return null;}}
// k: which one of this layer. Returns null when it does nothing now.
function DEF(k,ty,B){var L,g,s,M,E,a,s2;try{L=effect("Deformer "+k)(1);if(L.name===undefined)return null;}catch(e){return null;}if(time<L.inPoint||time>=L.outPoint)return null;g=PAR(L);if(g("Enabled",1)==0)return null;s=g("Strength %",100)/100;if(s==0)return null;M=MAT(L,B);a=L.anchorPoint.value;
 E={L:L,t:time-L.inPoint,D:a.length>2,copy:0,F:FORM[k],M:MORF[k],down:[0,1],seat:null,path:function(n){return PATHOF(L,n);},smp:function(u,v){try{var m=L.effect("Map Layer")(1);if(!m||m.width===undefined||m.index==index||Math.abs(u)>0.5||Math.abs(v)>0.5)return[0,0,0,0];return m.sampleImage([(u+0.5)*m.width,(v+0.5)*m.height],[Math.max(0.5,m.width/200),Math.max(0.5,m.height/200)],true,time);}catch(e){return[0,0,0,0];}},
  hits:function(){var o=[],i,q,r,A,X0,Y0;for(i=1;i<=4;i++){q=LAYER(L,"Collider "+i);if(!q)continue;try{r=q.sourceRectAtTime(time,false);}catch(e){r={left:0,top:0,width:q.width,height:q.height};}
   var mx=r.left+r.width/2,my=r.top+r.height/2,T=[[mx,my,0],[mx+r.width/2,my,0],[mx,my+r.height/2,0]].map(function(p){p=q.toWorld(q.anchorPoint.value.length>2?p:[p[0],p[1]]);p=V3(L.fromWorld(a.length>2?V3(p):[p[0],p[1]]));return[p[0]-a[0],p[1]-a[1],a.length>2?p[2]-a[2]:0];});X0=[T[1][0]-T[0][0],T[1][1]-T[0][1]];Y0=[T[2][0]-T[0][0],T[2][1]-T[0][1]];A=LEN(X0)||1;var gr=1+g("Margin %",0)/100;o.push([T[0][0],T[0][1],Math.max(1,A)*gr,Math.max(1,LEN(Y0))*gr,X0[0]/A,X0[1]/A,T[0][2]]);}
   if(!o.length)o.push([0,0,Math.max(1,g("Width",400))/2,Math.max(1,g("Height",400))/2,1,0,0]);return o;}};
 s2=g("Slide %",0)/100;if(s2){a=g("Axis",1);M=M.slice(0);M[0]=[M[0][0]-(a==1?s2*g("Width",400):0),M[0][1]-(a==2?s2*g("Height",400):0),M[0][2]-(a==3?s2*g("Depth",400):0)];}
 if(ty==24)try{a=effect("Deform Jiggle "+k)(1).value;s*=1;E.J=JLOCAL(L,a);}catch(e){}
 return{L:L,g:g,s:s,M:M,E:E,ty:ty,W:LIMIT(L,g,B)};}
function JLOCAL(L,a){var A=L.anchorPoint.value,D=A.length>2,o=V3(L.toWorld(A)),p=V3(L.fromWorld(D?[o[0]+a[0],o[1]+a[1],o[2]]:[o[0]+a[0],o[1]+a[1]]));return[p[0]-A[0],p[1]-A[1],a[2]*Math.PI/180];}`;
// Fields in "Limit 1"… of a Deformer: it only acts where they are strong. Their masks multiply.
const LIMITED = `
function LIMIT(L,g,B){var F=[],i,q;for(i=1;i<=4;i++){q=LAYER(L,"Limit "+i);if(!q)continue;if(!PAR(q)("Field Type",0)||time<q.inPoint||time>=q.outPoint)continue;var G=PAR(q);if(G("Enabled",1)==0)continue;F.push(ONEF(q,G,INTO(MAT(q,B))));}if(!F.length)return null;
 return function(p){var v=0,m=1,any=false,k,x;for(k=0;k<F.length;k++){x=F[k](p);if(F[k].mask)m*=x;else{any=true;if(x>v)v=x;}}return(any?v:1)*m;};}
function ONEF(q,G,T){var D=q.anchorPoint.value.length>2,P=null,E={ord:undefined,smp:function(u,w){try{var m=q.effect("Map Layer")(1);if(!m||m.width===undefined||m.index==index)return[0,0,0,0];return m.sampleImage([(u+0.5)*m.width,(w+0.5)*m.height],[Math.max(0.5,m.width/200),Math.max(0.5,m.height/200)],true,G("Map Time",1)==2?m.inPoint:time);}catch(e){return[0,0,0,0];}},path:function(){if(P===null)P=PATHOF(q,"Path")||false;return P;},level:function(t){try{return q.effect("Audio Signal")(1).effect("Level")(1).valueAtTime(t-G("Offset",0)*thisComp.frameDuration)/100;}catch(e){return 0;}},move:function(){return[0,0,0];}},f=function(p){var l=T(p);return FW(G,l[0],l[1],l[2],D,index,time,E).v;};f.mask=G("Blend",1)==2;return f;}`;
const FREE = `
function LIMIT(){return null;}`;
// Everything a stack of Deformers does to a path. TY: their types, in order. q: the path. B: its space in the world.
const RUN = `
function CHAIN(A){var n=A.length;if(n==1)return A[0];return function(p,d){var k;for(k=0;k<n;k++)p=A[k](p,d);return p;};}
// A Deformer that moves points, as a map of the space of the path to itself.
function MOVER(D,seat){var I=INTO(D.M),B=BACK(D.M),f,s=D.s,W=D.W;if(seat)D.E.seat=I(seat);f=FNS[D.ty](D.g,D.E);var x=D.M[1],y=D.M[2],q=null;return function(p,n){var l=I(p),w=W?s*W(p):s,m=null,z;if(w==0)return p;if(n){m=[x[0]*n[0]+y[0]*n[1],x[1]*n[0]+y[1]*n[1]];z=LEN(m)||1;m=[m[0]/z,m[1]/z];}l=f(l,w,m);if(!D.E.D&&l[2]!=0)l=PV(l,D.g,false);return B(l);};}
`, BENT = `
var MOST=420;
// Moves a path with more points where it needs them. A tangent goes where the space around its point takes it, so two points of the map are enough for each one. Where the map jumps there is no tangent. nr: whether the way out of the outline matters. Where it changes, at a corner, both sides meet halfway.
function WARP(q,f,step,nr){var n=q.v.length,e=q.c?n:n-1,V=[],I=[],O=[],k,j,A=0,z,sg=1,tot=0,Z=[],K=[];if(n<2)return q;for(k=0;k<n;k++){j=(k+1)%n;A+=q.v[k][0]*q.v[j][1]-q.v[j][0]*q.v[k][1];}sg=A>=0?1:-1;
 for(k=0;k<e;k++){var a=q.v[k],b=q.v[(k+1)%n],o=q.o[k],i=q.i[(k+1)%n],l=LEN([b[0]-a[0],b[1]-a[1]]);if(!ST(q,k))l=(l+LEN(o)+LEN(i)+LEN([b[0]+i[0]-a[0]-o[0],b[1]+i[1]-a[1]-o[1]]))/2;Z.push(l);tot+=l;}step=Math.max(step,tot/MOST);
 // The points: place, tangent that comes in, tangent that goes out.
 for(k=0;k<e;k++){a=q.v[k];b=q.v[(k+1)%n];o=q.o[k];i=q.i[(k+1)%n];z=Math.max(1,Math.min(40,Math.ceil(Z[k]/step-0.2)));var s=ST(q,k),x1=a[0]+o[0],y1=a[1]+o[1],x2=b[0]+i[0],y2=b[1]+i[1],dx=(b[0]-a[0])/z/3,dy=(b[1]-a[1])/z/3;if(k==0)K.push([a[0],a[1],0,0,0,0]);j=K[K.length-1];if(s){j[4]=dx;j[5]=dy;}else{j[4]=o[0]/z;j[5]=o[1]/z;if(Math.abs(o[0])+Math.abs(o[1])<1e-3){j[4]=(x2-a[0])/z*1e-2;j[5]=(y2-a[1])/z*1e-2;}}
  for(j=1;j<=z;j++){var t=j/z,r=1-t;if(s)K.push([a[0]+dx*3*j,a[1]+dy*3*j,-dx,-dy,dx,dy]);else{var u=r*r,v=2*r*t,w=t*t,c=r*u,d=3*u*t,g=3*r*w,h=t*w,X1=(u*o[0]+v*(x2-x1)-w*i[0])/z,Y1=(u*o[1]+v*(y2-y1)-w*i[1])/z;if(j==z&&Math.abs(X1)+Math.abs(Y1)<1e-3){X1=(b[0]-x1)/z*1e-2;Y1=(b[1]-y1)/z*1e-2;}K.push([c*a[0]+d*x1+g*x2+h*b[0],c*a[1]+d*y1+g*y2+h*b[1],-X1,-Y1,X1,Y1]);}}}
 n=K.length;if(q.c){K[0][2]=K[n-1][2];K[0][3]=K[n-1][3];n--;}else{K[0][2]=K[0][3]=0;K[n-1][4]=K[n-1][5]=0;}
 for(k=0;k<n;k++){o=K[k];var li=Math.sqrt(o[2]*o[2]+o[3]*o[3]),lo=Math.sqrt(o[4]*o[4]+o[5]*o[5]),ix=li?-o[2]/li:0,iy=li?-o[3]/li:0,ox=lo?o[4]/lo:0,oy=lo?o[5]/lo:0,sm=li&&lo&&ix*ox+iy*oy>0.99995,P,Q,H1=0.02;if(!li){ix=ox;iy=oy;}if(!lo){ox=ix;oy=iy;}
  var N0=nr?[oy*sg,-ox*sg]:null;P=f([o[0],o[1],0],N0);if(!li&&!lo){V.push([P[0],P[1]]);I.push([0,0]);O.push([0,0]);continue;}Q=f([o[0]+ox*H1,o[1]+oy*H1,0],N0);var qx=(Q[0]-P[0])/H1,qy=(Q[1]-P[1])/H1;if(qx*qx+qy*qy>144)qx=qy=0;O.push([qx*lo,qy*lo]);
  if(!sm&&li&&lo){var N1=nr?[iy*sg,-ix*sg]:null,R=nr?f([o[0],o[1],0],N1):P;Q=f([o[0]-ix*H1,o[1]-iy*H1,0],N1);qx=(R[0]-Q[0])/H1;qy=(R[1]-Q[1])/H1;if(qx*qx+qy*qy>144)qx=qy=0;if(nr)P=[(P[0]+R[0])/2,(P[1]+R[1])/2];}I.push([-qx*li,-qy*li]);V.push([P[0],P[1]]);}
 return{v:V,i:I,o:O,c:q.c};}
`, WHOLE = `
// Loose pieces drawn by one pen that never lifts: each one goes around, and the way between them is walked twice, so it does not show.
function PIECES(L){var V=[],Z=[],k,j,a;if(L.length==1&&L[0].length>2)return{v:L[0],i:[],o:[],c:true};for(k=0;k<L.length;k++){a=L[k];if(a.length<3)continue;for(j=0;j<a.length;j++)V.push(a[j]);V.push(a[0]);Z.push(a[0]);}for(k=Z.length-2;k>=0;k--)V.push(Z[k]);if(V.length<3)V=[[0,0],[0,0],[0,0]];return{v:V,i:[],o:[],c:true};}
function MID(P){var a=0,x=0,y=0,i,n=P.length,j=n-1,c;for(i=0;i<n;j=i++){c=(P[j][0]-P[0][0])*(P[i][1]-P[0][1])-(P[i][0]-P[0][0])*(P[j][1]-P[0][1]);a+=c;x+=(P[j][0]+P[i][0]-2*P[0][0])*c;y+=(P[j][1]+P[i][1]-2*P[0][1])*c;}return Math.abs(a)>1e-6?[P[0][0]+x/a/3,P[0][1]+y/a/3]:P[0];}
function SPIN(p,r,k){var x=p[0]*k,y=p[1]*k,a=r[0]*Math.PI/180,b=r[1]*Math.PI/180,c=r[2]*Math.PI/180,C1=Math.cos(c),S1=Math.sin(c),u=x*Math.cos(b),v=y*Math.cos(a);return[u*C1-v*S1,u*S1+v*C1];}
// More points where a path goes close to the middle of something that pushes: there, a short piece of it goes all the way around.
function NEAR(q,H,I){var n=q.v.length,e=q.c?n:n-1,A=[-1.45,-1.25,-0.95,-0.5,0,0.5,0.95,1.25,1.45],V=[],N=[],O=[],k,j,h,i;
 for(k=0;k<n;k++){V.push(q.v[k]);N.push(q.i[k]);O.push(q.o[k]);if(k>=e)continue;var a=q.v[k],d=q.v[(k+1)%n],b=[a[0]+q.o[k][0],a[1]+q.o[k][1]],c=[d[0]+q.i[(k+1)%n][0],d[1]+q.i[(k+1)%n][1]],T=[],P=function(t,m){var u=1-t;return u*u*u*a[m]+3*u*u*t*b[m]+3*u*t*t*c[m]+t*t*t*d[m];};
  if(ST(q,k)){b=[a[0]+(d[0]-a[0])/3,a[1]+(d[1]-a[1])/3];c=[a[0]+(d[0]-a[0])*2/3,a[1]+(d[1]-a[1])*2/3];}
  for(h=0;h<H.length;h++){var g=H[h],F=function(t){var z=I([P(t,0),P(t,1),0]),x=z[0]-g[0],y=z[1]-g[1];return[(x*g[4]+y*g[5])/g[2],(-x*g[5]+y*g[4])/g[3]];},R=function(t){var z=F(t);return z[0]*z[0]+z[1]*z[1];},m=0,w=1e9,z,l=1/24;for(j=0;j<=24;j++){z=R(j/24);if(z<w){w=z;m=j/24;}}for(j=0;j<14;j++){if(m-l>=0&&R(m-l)<w){m-=l;w=R(m);}else if(m+l<=1&&R(m+l)<w){m+=l;w=R(m);}else l/=2;}if(w>0.64)continue;w=Math.max(0.015,Math.sqrt(w));z=F(Math.min(1,m+0.001));j=F(Math.max(0,m-0.001));l=Math.sqrt((z[0]-j[0])*(z[0]-j[0])+(z[1]-j[1])*(z[1]-j[1]))/(Math.min(1,m+0.001)-Math.max(0,m-0.001));if(l<1e-6)continue;for(j=0;j<9;j++){z=m+w*Math.tan(A[j])/l;if(z>0.001&&z<0.999)T.push(z);}}
  if(!T.length)continue;T.sort(function(x,y){return x-y;});var t0=0;for(i=0;i<T.length;i++){if(T[i]-t0<1e-4)continue;var t=(T[i]-t0)/(1-t0),M=function(x,y){return[x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t];},ab=M(a,b),bc=M(b,c),cd=M(c,d),x1=M(ab,bc),x2=M(bc,cd),x=M(x1,x2);O[O.length-1]=[ab[0]-a[0],ab[1]-a[1]];V.push(x);N.push([x1[0]-x[0],x1[1]-x[1]]);O.push([x2[0]-x[0],x2[1]-x[1]]);a=x;b=x2;c=cd;t0=T[i];}
  if(k+1<n)q.i=q.i.map(function(x,y){return y==k+1?[c[0]-d[0],c[1]-d[1]]:x;});else N[0]=[c[0]-d[0],c[1]-d[1]];}
 return{v:V,i:N,o:O,c:q.c};}
// F: the pieces of this path, cut beforehand. main: whether this path draws them, or only gets out of the way.
// opt.mid: the middles of all the pieces, when every piece has a path of its own. opt.first: which one this is. The first one also draws the whole.
function BEND(q,TY,B,F,main,opt){var k,ch=[],step=1e9,D,st=q,cut=null,mid=null,nr=false,o=opt||{},seat=null,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,i;for(k=0;k<q.v.length;k++){x0=Math.min(x0,q.v[k][0]);x1=Math.max(x1,q.v[k][0]);y0=Math.min(y0,q.v[k][1]);y1=Math.max(y1,q.v[k][1]);}seat=o.seat||[(x0+x1)/2,(y0+y1)/2,0];
 function flush(){if(!ch.length)return;var f=CHAIN(ch);if(cut)cut=cut.map(function(P){return P.map(function(p){p=f([p[0],p[1],0]);return[p[0],p[1]];});});if(cut&&mid)mid=mid.map(function(p){p=f([p[0],p[1],0]);return[p[0],p[1]];});if(!cut)st=WARP(st,f,step,nr);ch=[];step=1e9;nr=false;}
 for(k=0;k<TY.length;k++){var ty=TY[k];if(!ty)continue;D=DEF(k+1,ty,B);if(!D)continue;D.E.copy=o.copy||0;var sc=LEN([LEN(D.M[1]),LEN(D.M[2])])/1.41421356||1;
  if(K1[ty]==1){if(ty==25&&D.g("Force %",100)>0){flush();if(!cut)st=NEAR(st,D.E.hits(),INTO(D.M));}ch.push(MOVER(D,seat));if(ty==16)nr=true;step=Math.min(step,STEP(ty,D.g)/sc);}
  else if(K1[ty]==2){flush();if(!F)continue;var I=INTO(D.M),fn=FNS[ty](D.g,D.E),z=false,T=[],s=D.s,W=D.W;if(!cut)cut=F;if(o.mid){if(!mid)mid=o.mid;}else mid=cut.map(MID);for(i=0;i<mid.length;i++){var cx=mid[i][0],cy=mid[i][1];var r=fn(I([cx,cy,0]),(o.id||0)*97+i+1,W?s*W([cx,cy,0]):s);if(Math.abs(r.o[0])+Math.abs(r.o[1])>0.005||r.k!=1||r.r[2]!=0||r.r[0]!=0)z=true;T.push([cx,cy,r]);}
   if(!z){if(cut===F)cut=null;continue;}if(!main)return PIECES([]);var x=D.M[1],y=D.M[2],bk=BACK(D.M);if(o.mid)mid=T.map(function(t){var c=I([t[0],t[1],0]),m=bk(PV([c[0]+t[2].o[0],c[1]+t[2].o[1],c[2]+t[2].o[2]],D.g,false));return[m[0],m[1]];});cut=cut.map(function(P,i){var t=T[i+(o.first||0)],c=I([t[0],t[1],0]),e=PV([c[0]+t[2].o[0],c[1]+t[2].o[1],c[2]+t[2].o[2]],D.g,false),m=bk(e);return P.map(function(p){var v=SPIN([p[0]-t[0],p[1]-t[1]],t[2].r,t[2].k);return[m[0]+v[0],m[1]+v[1]];});});}
  else if(K1[ty]==3){flush();if(cut)continue;D.E.down=[D.M[1][1],D.M[2][1]];var s1=D.s,W1=D.W;st=FNS[ty](D.g,D.E,st,W1?function(p){return s1*W1([p[0],p[1],0]);}:function(){return s1;});}}
 flush();return cut?PIECES(cut):o.first>0?PIECES([]):st;}
`, PLACED = `
// Where a whole layer goes: its middle h in the world, how much it turns and grows.
function SEAT(h,TY,B,D3,id){var k,D,p=h.slice(0),e=1,x=D3?[h[0]+e,h[1],h[2]]:[h[0]+e,h[1],0],y=D3?[h[0],h[1]+e,h[2]]:[h[0],h[1]+e,0],rot=[0,0,0],sc=1,turn=1,size=1;if(!D3)p=[h[0],h[1],0];
 for(k=0;k<TY.length;k++){var ty=TY[k];if(!ty||K1[ty]==3)continue;D=DEF(k+1,ty,B);if(!D)continue;D.E.solid=true;if(K1[ty]==1){var f=MOVER(D,p),a=f(p),z9=D.E.size,b=f(x),c=f(y),t=D.g("Turn Layers %",100)/100,z=D.g("Scale Layers %",100)/100;if(z9!==undefined){z9=X(1,z9,z);b=[a[0]+(x[0]-p[0])*z9,a[1]+(x[1]-p[1])*z9,a[2]+(x[2]-p[2])*z9];c=[a[0]+(y[0]-p[0])*z9,a[1]+(y[1]-p[1])*z9,a[2]+(y[2]-p[2])*z9];}else if(t!=1||z!=1){b=HALF(p,x,a,b,t,z);c=HALF(p,y,a,c,t,z);}p=a;x=b;y=c;}
  else{var I=INTO(D.M),G=BACK(D.M),q=I(p),r=FNS[ty](D.g,D.E)(q,id,D.W?D.s*D.W(p):D.s),v=G(D3?[q[0]+r.o[0],q[1]+r.o[1],q[2]+r.o[2]]:PV([q[0]+r.o[0],q[1]+r.o[1],q[2]+r.o[2]],D.g,false)),d=[v[0]-p[0],v[1]-p[1],v[2]-p[2]];p=v;x=[x[0]+d[0],x[1]+d[1],x[2]+d[2]];y=[y[0]+d[0],y[1]+d[1],y[2]+d[2]];rot=[rot[0]+r.r[0],rot[1]+r.r[1],rot[2]+r.r[2]];sc*=r.k;}}
 return{p:p,x:[(x[0]-p[0])/e,(x[1]-p[1])/e,(x[2]-p[2])/e],y:[(y[0]-p[0])/e,(y[1]-p[1])/e,(y[2]-p[2])/e],r:rot,k:sc};}
// Less turn, or less size, for one of the two directions.
function HALF(p,x,a,b,t,z){var u=[x[0]-p[0],x[1]-p[1],x[2]-p[2]],v=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.sqrt(u[0]*u[0]+u[1]*u[1]+u[2]*u[2])||1e-9,m=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])||1e-9,k=X(l,m,z),w=[0,1,2].map(function(i){return X(u[i]/l,v[i]/m,t);}),n=Math.sqrt(w[0]*w[0]+w[1]*w[1]+w[2]*w[2])||1;return[a[0]+w[0]/n*k,a[1]+w[1]/n*k,a[2]+w[2]/n*k];}`;
// The text for a stack: only the Deformers it has.
export function lib(types, limited, data = {}) {
  const T = [...new Set(types.filter(Boolean))], names = T.map(t => DEFORMERS[t - 1]), noisy = names.some(n => NOISY.has(n));
  const fns = T.map(t => { const n = DEFORMERS[t - 1], k = KIND[t - 1]; return k === 'stroke' ? '' : `${t}:${POINT[n] ? 'P' : PIECE[n] ? 'Q' : 'O'}${t}`; }).filter(Boolean), kinds = T.map(t => `${t}:${{ point: 1, piece: 2, outline: 3, stroke: 0 }[KIND[t - 1]]}`);
  return BASE + (limited || noisy ? WEIGHT : '') + CORE + STEP + (names.some(n => OUTLINE[n]) ? TIED : '') + names.map(textOf).join('') + JOINT + (limited ? LIMITED : FREE) + RUN + BENT + WHOLE + PLACED + `\nvar FORM=${data.form || '{}'},MORF=${data.morph || '{}'},FNS={${fns.join(',')}},K1={${kinds.join(',')}};`;
}
const HEAD = '// Motion Fields Deform\n';
const NEEDS = 'effect,time,index,inPoint,thisComp,thisLayer,thisProperty,createPath,hasParent,parent,position';
export const SWIFT = [NEEDS, args(NEEDS)], swift = body => run(NEEDS, body, HEAD);
// ----- Expressions. TY, M, F and the rest are filled in by After Effects. -----
// A path of a layer. @S@: how to read the path it starts from. @M@: the matrix of its groups.
export const parts = {
  core: [BASE, CORE, JOINT, RUN], step: STEP, bent: BENT, whole: WHOLE, placed: PLACED, weight: WEIGHT, tied: TIED, free: FREE, limited: LIMITED, text: DEFORMERS.map(textOf), kind: KIND.map(k => ({ point: 1, piece: 2, outline: 3, stroke: 0 })[k]), noisy: DEFORMERS.map(n => NOISY.has(n) ? 1 : 0),
};
const SPACE = `
var M9=[@M@];function PW(x,y){var p=[M9[0]*x+M9[2]*y+M9[4],M9[1]*x+M9[3]*y+M9[5],0];return V3(thisLayer.toWorld(thisLayer.anchorPoint.value.length>2?p:[p[0],p[1]]));}`;
export const EXPR = {
  path: SPACE + `
var SP=@S@,q9={v:SP.points().map(function(a){return[a[0],a[1]];}),i:SP.inTangents().map(function(a){return[a[0],a[1]];}),o:SP.outTangents().map(function(a){return[a[0],a[1]];}),c:SP.isClosed()},r9=BEND(q9,[@T@],[PW(0,0),PW(1000,0),PW(0,1000)],@P@,@X@,{copy:@C@,id:@I@@Z@});return createPath(r9.v,r9.i,r9.o,r9.c);`,
  // Place in x and y, and turn and size packed in the third number.
  seat2: `
if(time>=G9("Physics Start",1e9)-0.0005)return[0,0,1];var h=hasParent?parent.toWorld(position.value):position.value,d9=[0,0,0];@O@var r9=SEAT([h[0]+d9[0],h[1]+d9[1],0],[@T@],[[0,0,0],[1000,0,0],[0,1000,0]],false,G9("Seed",index)),a9=Math.atan2(r9.x[1]-r9.y[0],r9.x[0]+r9.y[1])*57.29577951+r9.r[2],s9=Math.sqrt(Math.abs(r9.x[0]*r9.y[1]-r9.x[1]*r9.y[0]))*r9.k;function G9(n,d){try{return effect(n)(1).value;}catch(e){return d;}}return[r9.p[0]-h[0]-d9[0],r9.p[1]-h[1]-d9[1],Math.round(a9*1000)*100+Math.min(99.99,s9)];`,
  // A flat layer that is only placed and stretches: how much along each of its sides.
  size2: `
function G9(n,d){try{return effect(n)(1).value;}catch(e){return d;}}if(time>=G9("Physics Start",1e9)-0.0005)return[100,100];var h=hasParent?parent.toWorld(position.value):position.value,d9=[0,0,0];@O@var r9=SEAT([h[0]+d9[0],h[1]+d9[1],0],[@T@],[[0,0,0],[1000,0,0],[0,1000,0]],false,G9("Seed",index));function LN(a){return Math.sqrt(a[0]*a[0]+a[1]*a[1])*r9.k*100;}return[Math.min(2000,LN(r9.x)),Math.min(2000,LN(r9.y))];`,
  // In 3D: place, and in another control the turn as three numbers of a quaternion, with the size in the first one.
  seat3: `
function G9(n,d){try{return effect(n)(1).value;}catch(e){return d;}}if(time>=G9("Physics Start",1e9)-0.0005)return[0,0,0];var h=V3(hasParent?parent.toWorld(position.value):position.value),d9=[0,0,0];@O@var r9=SEAT([h[0]+d9[0],h[1]+d9[1],h[2]+d9[2]],[@T@],[[0,0,0],[1000,0,0],[0,1000,0],[0,0,1000]],true,G9("Seed",index));return[r9.p[0]-h[0]-d9[0],r9.p[1]-h[1]-d9[1],r9.p[2]-h[2]-d9[2]];`,
  // How much a slice stretches along its two sides, so it meets the ones next to it.
  size3: `
function G9(n,d){try{return effect(n)(1).value;}catch(e){return d;}}if(time>=G9("Physics Start",1e9)-0.0005)return[100,100];var h=V3(hasParent?parent.toWorld(position.value):position.value),d9=[0,0,0];@O@var r9=SEAT([h[0]+d9[0],h[1]+d9[1],h[2]+d9[2]],[@T@],[[0,0,0],[1000,0,0],[0,1000,0],[0,0,1000]],true,G9("Seed",index));function LN(a){return Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])*r9.k*100;}return[Math.min(2000,LN(r9.x)),Math.min(2000,LN(r9.y))];`,
  turn3: `
function G9(n,d){try{return effect(n)(1).value;}catch(e){return d;}}if(time>=G9("Physics Start",1e9)-0.0005)return[1,0,0];var h=V3(hasParent?parent.toWorld(position.value):position.value),d9=[0,0,0];@O@var r9=SEAT([h[0]+d9[0],h[1]+d9[1],h[2]+d9[2]],[@T@],[[0,0,0],[1000,0,0],[0,1000,0],[0,0,1000]],true,G9("Seed",index));
function QM(a,b){return[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];}
function CR(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}function NO(a){var l=Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];}
var sx=Math.sqrt(r9.x[0]*r9.x[0]+r9.x[1]*r9.x[1]+r9.x[2]*r9.x[2]),sy=Math.sqrt(r9.y[0]*r9.y[0]+r9.y[1]*r9.y[1]+r9.y[2]*r9.y[2]),X9=NO(r9.x),Y9=NO(r9.y),A9=NO([X9[0]+Y9[0],X9[1]+Y9[1],X9[2]+Y9[2]]),B9=NO([Y9[0]-X9[0],Y9[1]-X9[1],Y9[2]-X9[2]]),k9=Math.SQRT1_2;X9=NO([(A9[0]-B9[0])*k9,(A9[1]-B9[1])*k9,(A9[2]-B9[2])*k9]);Y9=NO([(A9[0]+B9[0])*k9,(A9[1]+B9[1])*k9,(A9[2]+B9[2])*k9]);var Z9=CR(X9,Y9);
function QF(X,Y,Z){var t=X[0]+Y[1]+Z[2],s;if(t>0){s=Math.sqrt(t+1)*2;return[(Y[2]-Z[1])/s,(Z[0]-X[2])/s,(X[1]-Y[0])/s,s/4];}if(X[0]>Y[1]&&X[0]>Z[2]){s=Math.sqrt(1+X[0]-Y[1]-Z[2])*2;return[s/4,(Y[0]+X[1])/s,(Z[0]+X[2])/s,(Y[2]-Z[1])/s];}if(Y[1]>Z[2]){s=Math.sqrt(1+Y[1]-X[0]-Z[2])*2;return[(Y[0]+X[1])/s,s/4,(Z[1]+Y[2])/s,(Z[0]-X[2])/s];}s=Math.sqrt(1+Z[2]-X[0]-Y[1])*2;return[(Z[0]+X[2])/s,(Z[1]+Y[2])/s,s/4,(X[1]-Y[0])/s];}
function QA(i,a){a=a*Math.PI/360;var q=[0,0,0,Math.cos(a)];q[i]=Math.sin(a);return q;}
var q9=QM(QF(X9,Y9,Z9),QM(QM(QA(0,r9.r[0]),QA(1,r9.r[1])),QA(2,r9.r[2]))),s9=Math.sqrt(sx*sy)*r9.k;if(q9[3]<0)q9=[-q9[0],-q9[1],-q9[2],-q9[3]];return[Math.round(q9[0]*1e5)*100+Math.min(99.99,s9),q9[1],q9[2]];`,
  // The twelve points of a picture: @K@ 0-11, around it from the top left, each corner followed by its two handles. @R@: its rectangle.
  warp: `
var R9=[@R@],B9=[[0,0,0],[1000,0,0],[0,1000,0]].map(function(p){return V3(thisLayer.toWorld(thisLayer.anchorPoint.value.length>2?p:[p[0],p[1]]));}),T9=[@T@],k9,ch=[],mid=[R9[0]+R9[2]/2,R9[1]+R9[3]/2,0];for(k9=0;k9<T9.length;k9++){if(K1[T9[k9]]!=1)continue;var D9=DEF(k9+1,T9[k9],B9);if(D9)ch.push(MOVER(D9,mid));}
if(!ch.length)return[@V@];else{var f9=CHAIN(ch),Q9=[[R9[0],R9[1]],[R9[0]+R9[2],R9[1]],[R9[0]+R9[2],R9[1]+R9[3]],[R9[0],R9[1]+R9[3]]],i9=Math.floor(@K@/3),j9=@K@%3,p9=Q9[i9],n9=Q9[(i9+1)%4],at=function(u){return f9([p9[0]+(n9[0]-p9[0])*u,p9[1]+(n9[1]-p9[1])*u,0]);},o9;if(j9==0){o9=at(0);return[o9[0],o9[1]];}else{var A9=at(0),b9=at(1/3),c9=at(2/3),d9=at(1);return j9==1?[(-5*A9[0]+18*b9[0]-9*c9[0]+2*d9[0])/6,(-5*A9[1]+18*b9[1]-9*c9[1]+2*d9[1])/6]:[(2*A9[0]-9*b9[0]+18*c9[0]-5*d9[0])/6,(2*A9[1]-9*b9[1]+18*c9[1]-5*d9[1])/6];}}`,
  // How far behind the movement a layer is: x, y and turn. A spring that answers to where the layer was. @J@: 1 for a layer that is only placed, which cannot read its own place.
  // The weights are exact: S is how a spring answers to one step, B and Q its integrals, so each stretch of the movement counts whole, however slow the spring is.
  // The past is read in blocks on a fixed grid. A block where nothing moved costs three readings, and one with little left to give is read with less detail. M: the longest wobble, in seconds.
  jiggle: `var o=[0,0,0];try{var L=effect("Deformer @K@")(1),g=function(n,d){try{return L.effect(n)(1).value;}catch(e){return d;}},M=10,w=Math.max(0.2,g("Frequency",2.5))*6.283185307,z=Math.max(0.02,Math.min(0.98,g("Damping %",18)/100)),wd=w*Math.sqrt(1-z*z),a=Math.max(z*w,5.3/M),m=a*a+wd*wd,f=thisComp.frameDuration,d=f*Math.max(1,Math.round(1/30/f)),A=thisLayer.anchorPoint.value,ps=@J@&&position.valueAtTime(time).length<3;
function PS(t){var a,b;if(@J@){a=position.valueAtTime(t);b=ps?[a[0]+100,a[1]]:[a[0]+100,a[1],a[2]];if(hasParent){a=parent.toWorld(a,t);b=parent.toWorld(b,t);}}else{a=thisLayer.toWorld(A,t);b=thisLayer.toWorld(A.length>2?[A[0]+100,A[1],A[2]]:[A[0]+100,A[1]],t);}return[a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])];}
if(g("Enabled",1)!=0){var P=PS(time),T=5.3/a,s0=0,u=time-Math.floor(time/(4*d)+1e-6)*4*d,p0=P,x=[0,0,0],p1,p2,p3,p4,k,h,e,R=a/wd,W=function(s){var E=Math.exp(-a*s),c=Math.cos(wd*s),n=Math.sin(wd*s),p=(a*c-wd*n)/m,q=(a*n+wd*c)/m,b=p+R*q,v=(a*p-wd*q)/m,r=(a*q+wd*p)/m;return[E*b,E*(v+R*r)];},w0=W(0),w1,w2,
N=function(p,q){var r=p[2]-q[2];p[2]-=Math.round(r/6.283185307)*6.283185307;return p;},
Q=function(p,q,r,v0,v1,l){for(var k=0;k<3;k++){var b=(4*q[k]-3*p[k]-r[k])/l,c=2*(p[k]-2*q[k]+r[k])/(l*l);x[k]+=b*(v0[0]-v1[0])+2*c*(v0[1]-v1[1]-l*v1[0]);}};
if(u<1e-6)u=4*d;while(s0<T){h=u/4;p2=N(PS(time-s0-2*h),p0);p4=N(PS(time-s0-u),p2);e=0;for(k=0;k<3;k++)e=Math.max(e,(Math.abs(p2[k]-p0[k])+Math.abs(p4[k]-p2[k]))*(k==2?200:1));w2=W(s0+u);if(e>1e-3){if(e*Math.exp(-a*s0)>8){p1=N(PS(time-s0-h),p0);p2=N(p2,p1);p3=N(PS(time-s0-3*h),p2);p4=N(p4,p3);w1=W(s0+2*h);Q(p0,p1,p2,w0,w1,2*h);Q(p2,p3,p4,w1,w2,2*h);}else Q(p0,p2,p4,w0,w2,u);}p0=p4;w0=w2;s0+=u;u=4*d;}
var q=g("Amount %",100)/100;o=[x[0]*q,x[1]*q,x[2]*57.29577951*q];}}catch(e){}return o;`,
  // The guide: the edge of the area and its axis, bent as the layers will be.
  guide: `
var T9=@T@,g9=PAR(thisLayer),W9=Math.max(1,g9("Width",400)),H9=Math.max(1,g9("Height",400)),A9=thisLayer.anchorPoint.value,D9=A9.length>2,E9={L:thisLayer,t:time-inPoint,D:D9,copy:0,seat:null,J:null,F:FORM[1],path:function(n){return PATHOF(thisLayer,n);},smp:function(){return[0.5,0.5,0.5,1];},hits:function(){return[];}},s9=g9("Enabled",1)==0?0:g9("Strength %",100)/100,f9=FNS[T9](g9,E9),c9={v:[[-W9/2,-H9/2],[W9/2,-H9/2],[W9/2,H9/2],[-W9/2,H9/2]],i:[[0,0],[0,0],[0,0],[0,0]],o:[[0,0],[0,0],[0,0],[0,0]],c:true};if(@L@)c9=g9("Axis",1)==2?{v:[[0,-H9/2],[0,H9/2]],i:[[0,0],[0,0]],o:[[0,0],[0,0]],c:false}:{v:[[-W9/2,0],[W9/2,0]],i:[[0,0],[0,0]],o:[[0,0],[0,0]],c:false};
var z9=g9("Slide %",0)/100,x9=g9("Axis",1),d9=[x9==1?z9*W9:0,x9==2?z9*H9:0];if(z9)c9.v=c9.v.map(function(p){return[p[0]+d9[0],p[1]+d9[1]];});
if(s9!=0)c9=WARP(c9,function(p){p=[p[0]-d9[0],p[1]-d9[1],p[2]||0];p=f9(p,s9,null);if(p[2]!=0)p=PV(p,g9,false);return[p[0]+d9[0],p[1]+d9[1],p[2]];},Math.max(W9,H9)/14,false);return createPath(c9.v,c9.i,c9.o,c9.c);`,
};
// For the tests, and for what the window works out.
export const make = (types, limited, data) => new Function('effect', 'time', 'index', 'thisComp', 'thisLayer', lib(types, limited, data) + '\nreturn{BEND:BEND,SEAT:SEAT,FNS:FNS,PAR:PAR,WARP:WARP,POLY:POLY,AT:AT,PIECES:PIECES,DEF:DEF,MOVER:MOVER};');
// Strokes: the dashes of a stroke. @K@: which Deformer. @W@: 1-6 the three dashes and gaps, 7 the offset.
const DASH = `${CORE.replace(/\n\/\/[^\n]*/g, '')}
function C(v){return Math.max(0,Math.min(1,v));}function X(a,b,t){return a+(b-a)*t;}
function H(a,b){var h=Math.imul(a|0,374761393)^Math.imul((b|0)+1013,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;}
// The length of the first path this stroke draws.
function FIRST(q){var i,p,r=null;for(i=1;i<=q.numProperties;i++){try{p=q(i).path;if(p.points().length){if(q(i).name.indexOf("Deform Path")==0)return p;if(!r)r=p;}}catch(e){try{p=FIRST(q(i).content);if(p&&!r)r=p;}catch(x){}}}return r;}
var D9=null,W9=@W@,L9=1000,g9;try{D9=effect("Deformer @K@")(1);g9=PAR(D9);}catch(e){}var P9=FIRST(thisProperty.propertyGroup(@N@));if(P9){P9=POLY({v:P9.points(),i:P9.inTangents(),o:P9.outTangents(),c:P9.isClosed()},8);L9=Math.max(1,P9.l);}
var o9=W9==7?0:W9%2?1e5:0,on=D9&&g9("Enabled",1)!=0&&time>=D9.inPoint&&time<D9.outPoint,s9=on?g9("Strength %",100)/100:0,t9=on?time-D9.inPoint:0,i9=Math.floor((W9-1)/2),dash=W9%2==1;`;
export const STROKE = {
  27: DASH + `if(on){var n9=Math.max(1,Math.round(g9("Segments",8))),gp=C(g9("Gap %",30)/100*s9),r9=C(g9("Random %",0)/100)*0.9,sd=g9("Seed",0),w=[0,1,2].map(function(i){return 1+(H(i,sd)*2-1)*r9;}),q=3/(w[0]+w[1]+w[2]),z=L9/n9;o9=W9==7?-(g9("Offset %",0)/100+t9*g9("Speed",0))*L9-z*w[0]*q*gp/2:Math.max(0.01,z*w[i9]*q*(dash?1-gp:gp));}return o9;`,
  30: DASH + `if(on){var d=Math.max(0.01,g9("Dash Length",40)),g=Math.max(0,g9("Gap Length",24))*s9,k=g9("Dots",1)-1,z=Math.max(0,g9("Dot Length",1)),A=k==0?[d,g,d,g,d,g]:k==1?[d,g,z,g,0,0]:[d,g,z,g,z,g],t=A[0]+A[1]+A[2]+A[3]+A[4]+A[5],f=1;if(k==0)t/=3;if(g9("Fit",1)==1)f=L9/(Math.max(1,Math.round(L9/t))*t);o9=W9==7?-(g9("Offset",0)+t9*g9("Speed",0)):A[W9-1]*f;}return o9;`,
  32: DASH + `if(on){var n9=Math.max(1,Math.round(g9("Count",3))),ln=C(g9("Length %",12)/100)*s9,r9=C(g9("Random %",0)/100)*0.9,sd=g9("Seed",0),z=L9/n9,w=H(i9,sd)*2-1,v=(H(i9,sd+5)*2-1)*r9*0.35,u=[0,1,2].map(function(i){return(H(i,sd+5)*2-1)*r9*0.35;}),m=(u[0]+u[1]+u[2])/3,b=Math.min(z*0.98,L9*ln*(1+w*r9)),a=z*(1+u[i9%3]-m);if(W9==7)o9=-(t9*g9("Speed",0.4)+g9("Offset %",0)/100)*L9;else o9=Math.max(0.01,dash?Math.min(b,a*0.95):a-Math.min(b,a*0.95));}else o9=W9==7?0:dash?0.01:1e5;return o9;`,
};
// The turn of a bend in 3D, before every other turn of the layer: a rotation in the world, taken to the space of its parent.
export const orient = `var z9=effect("Deform Turn")(1).value,n9=Math.floor(z9[0]/100),q9=[n9/1e5,z9[1],z9[2],0],o9=value,M9=[],i9;q9[3]=Math.sqrt(Math.max(0,1-q9[0]*q9[0]-q9[1]*q9[1]-q9[2]*q9[2]));
function QV(v){var x=q9[0],y=q9[1],z=q9[2],w=q9[3],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return[v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a];}
function NV(v){var l=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];}
function OV(v){var d=Math.PI/180,c=Math.cos(o9[2]*d),s=Math.sin(o9[2]*d),p=[v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]];c=Math.cos(o9[1]*d);s=Math.sin(o9[1]*d);p=[p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c];c=Math.cos(o9[0]*d);s=Math.sin(o9[0]*d);return[p[0],p[1]*c-p[2]*s,p[1]*s+p[2]*c];}
if(q9[0]==0&&q9[1]==0&&q9[2]==0)value;else{var a9=hasParent?parent.toWorld([0,0,0]):null,b9=hasParent?parent.fromWorld([0,0,0]):null;for(i9=0;i9<3;i9++){var v9=OV([i9==0?1:0,i9==1?1:0,i9==2?1:0]),u9;if(hasParent){u9=parent.toWorld(v9);v9=NV([u9[0]-a9[0],u9[1]-a9[1],u9[2]-a9[2]]);}v9=QV(v9);if(hasParent){u9=parent.fromWorld(v9);v9=NV([u9[0]-b9[0],u9[1]-b9[1],u9[2]-b9[2]]);}M9.push(v9);}
var m9=M9[2][0],e9;if(Math.abs(m9)>0.999999)e9=[Math.atan2(M9[0][1],M9[1][1])*57.29577951*(m9>0?1:-1)*(m9>0?1:1),90*(m9>0?1:-1),0];else e9=[Math.atan2(-M9[2][1],M9[2][2])*57.29577951,Math.asin(m9)*57.29577951,Math.atan2(-M9[1][0],M9[0][0])*57.29577951];[((e9[0]%360)+360)%360,((e9[1]%360)+360)%360,((e9[2]%360)+360)%360];}`;
export const DEFORM = { swift: SWIFT, orient: run(NEEDS + ',value', orient.replace('0)value;else', '0)return value;else').replace(';[((e9', ';return[((e9'), HEAD), types: DEFORMERS, parts, expr: EXPR, head: HEAD, stroke: STROKE };

// Live Cloner. Every clone is parented to its Cloner layer and works out its own place from the Cloner's controls.
// The same code runs in expressions, in the guide points and in the tests.
import { emitExpr, prune, needExpr, guideExpr as emitGuide, EMIT, FROM as EFROM, AIM as EAIM, ON as EON, WAYS } from './emitter.js';
import { SLICE, WAYS as PWAYS } from './paths.js'; import { graphText, graphRead } from './graph.js'; import { swift } from './swift.js';
import { LAY as FLAY, ENV as FENV, SIZE as FSIZE, FROM, lean } from './formation.js';
export const MODES = ['Linear', 'Radial', 'Grid', 'Honeycomb', 'Path', 'Shape', 'Primitive', 'Matrix', 'Formation', 'Emitter'];
export const ALIGN = ['None', 'Along', 'Outward', 'Inward', 'Target', 'Camera'];
export const PRIMITIVES = ['Sphere', 'Cube', 'Cylinder', 'Cone', 'Torus', 'Plane'];
export const SPREAD = ['Surface', 'Volume', 'Rows', 'Edges'];
const BASE = `
function C1(v){return Math.max(0,Math.min(1,v));}
function X(a,b,t){return a+(b-a)*t;}
function FR(x){return x-Math.floor(x);}
function H(a,b){var h=Math.imul(a|0,374761393)^Math.imul((b|0)+1013,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;}`;
// k-th coordinate, out of D, of the random place of clone i. Evenness 1 spreads the points without clumps, 0 is pure chance.
const RANDOM = `
var R3=[[0.6180339887],[0.7548776662,0.5698402910],[0.8191725134,0.6710436067,0.5497004779]];
function U(i,k,D,sd,ev){return FR(FR(H(k+101,sd)+(i+1)*R3[D-1][k])+(H(i,sd*7+31+k)-0.5)*(1-ev)+1);}`;
// Each mode: LAY(i,g,s,sd,ev,E) -> [x,y,z, along x,y,z, outward x,y,z]. g(name) reads a control, s is the amount of scatter.
const LAY = {
  Linear: `
function LAY(i,g,s,sd,ev){var n=NUM(g),d=g("Step Position"),k=1,b=g("Bend")*Math.PI/180,q=Math.max(0.01,g("Spacing Growth %")/100);if(g("Spacing")==2)k=1/Math.max(1,n-1);
 function P(j){var a,c,w,z=j;if(Math.abs(q-1)>1e-6)z=(1-Math.pow(q,j))/(1-q);if(Math.abs(b)<1e-6)return[d[0]*z*k,d[1]*z*k,d[2]*z*k];
  var m=Math.pow(q,j),r=1-m*Math.cos(b*j),e=-m*Math.sin(b*j),u=1-q*Math.cos(b),v=-q*Math.sin(b),o=u*u+v*v;a=(r*u+e*v)/o;c=(e*u-r*v)/o;return[(d[0]*a-d[1]*c)*k,(d[0]*c+d[1]*a)*k,d[2]*z*k];}
 var j=s>0?X(i,U(i,0,1,sd,ev)*(n-1),s):i,p=P(j),o=g("Centered")==1?P((n-1)/2):[0,0,0],l=Math.sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])||1,a=b*j,c=Math.cos(a),e=Math.sin(a),t=[(d[0]*c-d[1]*e)/l,(d[0]*e+d[1]*c)/l,d[2]/l];
 return[p[0]-o[0],p[1]-o[1],p[2]-o[2],t[0],t[1],t[2],t[1],-t[0],0];}`,
  Radial: `
function LAY(i,g,s,sd,ev){var n=Math.max(1,Math.round(g("Count"))),m=Math.max(1,Math.round(g("Rings"))),j=i%n,r=Math.floor(i/n),A=g("Start Angle"),B=g("End Angle"),K=g("End Radius %")/100,sp=B-A,f=Math.abs(sp/360-Math.round(sp/360))<1e-6&&Math.abs(K-1)<1e-6&&sp!=0,u=j/(f?n:Math.max(1,n-1)),R=g("Radius"),rs=g("Ring Spacing"),q=(R+r*rs)*X(1,K,u);
 if(s>0){u=X(u,U(i,0,2,sd,ev),s);q=X(q,(R+(m-1)*rs)*Math.sqrt(U(i,1,2,sd,ev)),s);}
 var a=(A+sp*u+g("Offset Angle"))*Math.PI/180,x=Math.sin(a),y=-Math.cos(a),P=g("Plane");
 if(P==2)return[x*q,0,y*q,-y,0,x,x,0,y];if(P==3)return[0,y*q,x*q,0,x,-y,0,y,x];return[x*q,y*q,0,-y,x,0,x,y,0];}`,
  Grid: `
function LAY(i,g,s,sd,ev){var G=GR(g),x=G.n[0],y=G.n[1],c=[i%x,Math.floor(i/x)%y,Math.floor(i/(x*y))],p=CELL(G,c),k,f,u,v,w;
 if(s>0){f=g("Form");u=U(i,0,3,sd,ev);v=U(i,1,3,sd,ev);w=G.n[2]>1?U(i,2,3,sd,ev):0.5;k=[u*2-1,v*2-1,w*2-1];
  if(f==2){var a=u*6.2831853,r;if(G.n[2]>1){var z=v*2-1,e=Math.sqrt(1-z*z);r=Math.pow(w,1/3);k=[Math.cos(a)*e*r,Math.sin(a)*e*r,z*r];}else{r=Math.sqrt(v);k=[Math.cos(a)*r,Math.sin(a)*r,0];}}
  else if(f==3){a=u*6.2831853;r=Math.sqrt(v);k=[Math.cos(a)*r,w*2-1,Math.sin(a)*r];}
  for(f=0;f<3;f++)p[f]=X(p[f],k[f]*G.n[f]*G.d[f]/2,s);}
 var l=Math.sqrt(p[0]*p[0]+p[1]*p[1]+p[2]*p[2])||1;return[p[0],p[1],p[2],1,0,0,p[0]/l,l==1&&p[0]==0&&p[1]==0?-1:p[1]/l,p[2]/l];}`,
  Path: `
function LAY(i,g,s,sd,ev,E){var n=NUM(g),m=g("Distribute"),u,p,t,A=g("Start %")/100,B=g("End %")/100,c=E.closed(),o=g("Offset %")/100;
 if(m==4){p=E.touch(i)||[0,0,1,0];t=[p[2],p[3]];p=[p[0],p[1]];}
 else if(m==3&&s==0){p=E.vertex(i);if(!p)return[0,0,0,1,0,0,0,-1,0];t=[p[2],p[3]];p=[p[0],p[1]];}
 else{u=m==2?A+i*g("Distance")/Math.max(1,g("Path Length")):A+(B-A)*i/(c&&Math.abs(B-A-1)<1e-6?n:Math.max(1,n-1));if(s>0)u=X(u,X(A,B,U(i,0,2,sd,ev)),s);u+=o;u=g("Loop")==1?(u>=0&&u<=1?u:FR(u)):C1(u);p=E.point(u);t=[1,0];if(E.dir||g("Path Spread")!=0)t=E.tangent(u);}
 var w=g("Path Spread");if(w!=0){w*=U(i,1,2,sd,ev)*2-1;p=[p[0]+t[1]*w,p[1]-t[0]*w];}return[p[0],p[1],0,t[0],t[1],0,t[1],-t[0],0];}`,
  Shape: `
function LAY(i,g,s,sd,ev,E){var q=E.spot(i),k=g("Size %")/100,a;if(!q)return[0,0,0,1,0,0,0,-1,0];a=(s>0.5?q[5]:q[2])*Math.PI/180;return[X(q[0],q[3],s)*k,X(q[1],q[4],s)*k,0,Math.cos(a),Math.sin(a),0,Math.sin(a),-Math.cos(a),0];}`,
  Primitive: `
function LAY(i,g,s,sd,ev){var n=NUM(g),T=Math.round(g("Primitive")),W=Math.round(g("Distribute")),R=g("Radius"),h=g("Height"),x=g("Width"),z=g("Depth"),r=T==5?g("Pipe Radius"):g("Top Radius"),m=Math.max(1,Math.round(g("Rows"))),u=(i+0.5)/n,v=FR((i+0.5)*0.6180339887),w=FR((i+0.5)*0.7548776662),PI2=6.2831853,a,b,c,d,e,q,k;
 if(T==2||T==6){v=FR((i+0.5)*0.7548776662);w=FR((i+0.5)*0.5698402910);}
 if(W==3){k=Math.ceil(n/m);u=(Math.floor(i/k)+0.5)/m;v=(i%k)/k;w=1;}
 if(s>0){u=X(u,U(i,0,3,sd,ev),s);v=X(v,U(i,1,3,sd,ev),s);if(W!=3)w=X(w,U(i,2,3,sd,ev),s);}
 function out(x,y,z,nx,ny,nz){var l=Math.sqrt(nx*nx+nz*nz);return[x,y,z,l<1e-6?1:-nz/l,0,l<1e-6?0:nx/l,nx,ny,nz];}
 a=v*PI2;c=Math.cos(a);d=Math.sin(a);
 if(T==1){if(W==4){q=Math.floor(i%3);a=(Math.floor(i/3)+(s>0?v*s:0))/Math.ceil(n/3)*PI2;b=[Math.cos(a),Math.sin(a)];b=q==0?[b[0],b[1],0]:q==1?[b[0],0,b[1]]:[0,b[0],b[1]];return out(b[0]*R,b[1]*R,b[2]*R,b[0],b[1],b[2]);}
  b=W==3?-Math.cos(u*Math.PI):u*2-1;e=Math.sqrt(Math.max(0,1-b*b));q=W==2?R*Math.pow(w,1/3):R;return out(c*e*q,b*q,d*e*q,c*e,b,d*e);}
 if(T==3||T==4){var r1=T==3?R:r,H1=h,sl=Math.sqrt(H1*H1+(R-r1)*(R-r1))||1;
  if(W==4){k=r1>0.01?2:1;q=i%k;a=(Math.floor(i/k)+(s>0?v*s:0))/Math.ceil(n/k)*PI2;b=q==0?R:r1;return out(Math.cos(a)*b,q==0?H1/2:-H1/2,Math.sin(a)*b,Math.cos(a),0,Math.sin(a));}
  if(W==2){e=Math.abs(R-r1)<1e-6?u:(Math.pow(X(r1*r1*r1,R*R*R,u),1/3)-r1)/(R-r1);b=X(r1,R,e)*Math.sqrt(w);return out(c*b,(e-0.5)*H1,d*b,c,0,d);}
  b=r1*r1;e=(r1+R)*sl;q=R*R;if(W==3){k=0;}else{k=u*(b+e+q);if(k<b)return out(c*Math.sqrt(k),-H1/2,d*Math.sqrt(k),0,-1,0);if(k>=b+e){k=Math.sqrt(k-b-e);return out(c*k,H1/2,d*k,0,1,0);}u=(k-b)/e;u=Math.abs(R-r1)<1e-6?u:(Math.sqrt(X(r1*r1,R*R,u))-r1)/(R-r1);}
  b=X(r1,R,u);return out(c*b,(u-0.5)*H1,d*b,c*H1/sl,(r1-R)/sl,d*H1/sl);}
 if(T==5){if(W==4){k=i%2;a=(Math.floor(i/2)+(s>0?v*s:0))/Math.ceil(n/2)*PI2;q=k?-1:1;return out(Math.cos(a)*(R+q*r),0,Math.sin(a)*(R+q*r),q*Math.cos(a),0,q*Math.sin(a));}
  b=u*PI2;if(W!=3)for(k=0;k<4;k++)b-=(b+r/Math.max(1,R)*Math.sin(b)-u*PI2)/(1+r/Math.max(1,R)*Math.cos(b));q=W==2?r*Math.sqrt(w):r;e=Math.cos(b);k=Math.sin(b);return out(c*(R+q*e),k*q,d*(R+q*e),c*e,k,d*e);}
 if(T==6){if(W==4){k=(i+(s>0?v*s:0))/n*2*(x+z);if(k<x)return[k-x/2,0,-z/2,1,0,0,0,0,-1];k-=x;if(k<z)return[x/2,0,k-z/2,0,0,1,1,0,0];k-=z;if(k<x)return[x/2-k,0,z/2,-1,0,0,0,0,1];k-=x;return[-x/2,0,z/2-k,0,0,-1,-1,0,0];}
  if(W==3){k=Math.ceil(n/m);v=k>1?X((i%k)/(k-1),v,s):0.5;u=m>1?X(Math.floor(i/k)/(m-1),u,s):0.5;return[(v-0.5)*x,0,(u-0.5)*z,1,0,0,0,-1,0];}
  return[(v-0.5)*x,0,(w-0.5)*z,1,0,0,0,-1,0];}
 if(W==2){q=[(u-0.5)*x,(v-0.5)*h,(w-0.5)*z];b=Math.sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2])||1;return out(q[0],q[1],q[2],q[0]/b,q[1]/b,q[2]/b);}
 if(W==4){k=(i+(s>0?v*s:0))/n*4*(x+h+z);if(k<4*x){q=Math.floor(k/x);k=k%x-x/2;b=q%2*2-1;e=q>1?1:-1;return[k,b*h/2,e*z/2,1,0,0,0,b*0.7071,e*0.7071];}k-=4*x;if(k<4*h){q=Math.floor(k/h);k=k%h-h/2;b=q%2*2-1;e=q>1?1:-1;return[b*x/2,k,e*z/2,0,1,0,b*0.7071,0,e*0.7071];}k-=4*h;q=Math.floor(k/z);k=k%z-z/2;b=q%2*2-1;e=q>1?1:-1;return[b*x/2,e*h/2,k,0,0,1,b*0.7071,e*0.7071,0];}
 if(W==3){k=v*2*(x+z);b=(m>1?C1((u*m-0.5)/(m-1))-0.5:0)*h;if(k<x)return[k-x/2,b,-z/2,1,0,0,0,0,-1];k-=x;if(k<z)return[x/2,b,k-z/2,0,0,1,1,0,0];k-=z;if(k<x)return[x/2-k,b,z/2,-1,0,0,0,0,1];k-=x;return[-x/2,b,z/2-k,0,0,-1,-1,0,0];}
 b=x*h;c=z*h;d=x*z;k=u*2*(b+c+d);v-=0.5;w-=0.5;if(k<b)return[v*x,w*h,-z/2,1,0,0,0,0,-1];k-=b;if(k<c)return[x/2,w*h,v*z,0,0,1,1,0,0];k-=c;if(k<b)return[v*x,w*h,z/2,-1,0,0,0,0,1];k-=b;if(k<c)return[-x/2,w*h,v*z,0,0,-1,-1,0,0];k-=c;if(k<d)return[v*x,-h/2,w*z,1,0,0,0,-1,0];return[v*x,h/2,w*z,1,0,0,0,1,0];}`,
};
LAY.Honeycomb = LAY.Grid; LAY.Formation = FLAY;
// How many clones there are, and which of them are inside the form.
const NUM = {
  Radial: 'function NUM(g){return Math.max(1,Math.round(g("Count")))*Math.max(1,Math.round(g("Rings")));}',
  Grid: `
function GR(g){var n=[Math.max(1,Math.round(g("Count X"))),Math.max(1,Math.round(g("Count Y"))),Math.max(1,Math.round(g("Count Z")))],d=[g("Spacing X"),g("Spacing Y"),g("Spacing Z")],k;if(g("Spacing")==2)for(k=0;k<3;k++)d[k]/=Math.max(1,n[k]-1);return{n:n,d:d,f:0};}
function CELL(G,c){return[(c[0]-(G.n[0]-1)/2)*G.d[0],(c[1]-(G.n[1]-1)/2)*G.d[1],(c[2]-(G.n[2]-1)/2)*G.d[2]];}
function NUM(g){var G=GR(g);return G.n[0]*G.n[1]*G.n[2];}`,
  Honeycomb: `
function GR(g){var n=[Math.max(1,Math.round(g("Count X"))),Math.max(1,Math.round(g("Count Y"))),Math.max(1,Math.round(g("Count Z")))],d=[g("Spacing X"),g("Spacing Y"),g("Spacing Z")],k;if(g("Spacing")==2)for(k=0;k<3;k++)d[k]/=Math.max(1,n[k]-1);return{n:n,d:d,f:g("Offset By")==2?2:1,o:g("Row Offset %")/100};}
function CELL(G,c){var p=[(c[0]-(G.n[0]-1)/2)*G.d[0],(c[1]-(G.n[1]-1)/2)*G.d[1],(c[2]-(G.n[2]-1)/2)*G.d[2]],a=G.f==2?1:0,b=1-a;if(G.n[b]>1)p[a]+=(c[b]%2-0.5)*G.o*G.d[a];return p;}
function NUM(g){var G=GR(g);return G.n[0]*G.n[1]*G.n[2];}`,
  Path: 'function NUM(g,E){var m=g("Distribute");if(m==3)return Math.max(1,Math.round(g("Path Points")));if(m==2)return Math.max(1,Math.floor((g("End %")-g("Start %"))/100*g("Path Length")/Math.max(1,g("Distance"))+1e-6)+1);return Math.max(1,Math.round(g("Count")));}',
  Count: 'function NUM(g){return Math.max(1,Math.round(g("Count")));}',
};
const INSIDE = {
  Grid: `
function ON(i,g,s){if(i>=NUM(g))return false;var f=g("Form"),q=1-C1(g("Fill %")/100),k,e=0,G;if((f==1&&q==0)||s>0.5)return true;G=GR(g);var x=G.n[0],y=G.n[1],c=[i%x,Math.floor(i/x)%y,Math.floor(i/(x*y))],r=[],m=0;
 for(k=0;k<3;k++){r[k]=G.n[k]>1?Math.abs(c[k]-(G.n[k]-1)/2)/((G.n[k]-1)/2):0;if(G.n[k]>1)m=Math.max(m,2/(G.n[k]-1));}
 if(f==1){e=Math.max(r[0],r[1],r[2]);m=0;}else{var P=CELL(G,c),h=[];for(k=0;k<3;k++)h[k]=G.n[k]>1?Math.abs(P[k])/Math.max(0.001,Math.abs(G.d[k])*((G.n[k]-1)/2+0.2)):0;if(f==2)e=Math.sqrt(h[0]*h[0]+h[1]*h[1]+h[2]*h[2]);else e=Math.max(Math.sqrt(h[0]*h[0]+h[2]*h[2]),h[1]);if(e>1.0001)return false;}
 return q==0||e>=Math.min(q,1-m*0.72)-1e-6;}`,
  Path: 'function ON(i,g,s){if(i>=NUM(g))return false;if(g("Loop")==1||g("Distribute")>2)return true;var n=NUM(g),A=g("Start %")/100,B=g("End %")/100,u=(g("Distribute")==2?A+i*g("Distance")/Math.max(1,g("Path Length")):A+(B-A)*i/Math.max(1,n-1))+g("Offset %")/100;return u>=-1e-6&&u<=1.000001;}',
  Count: 'function ON(i,g,s){return i<NUM(g);}',
};
INSIDE.Honeycomb = INSIDE.Grid;
const num = m => NUM[m] || NUM.Count, inside = m => INSIDE[m] || INSIDE.Count;
// Rotation that turns a layer. ax: 1 front faces the direction, 2 top points to it, 3 side (X) points to it. Returns orientation angles.
const AIM = `
function CR(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function NZ(a){var l=Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]);return l<1e-6?null:[a[0]/l,a[1]/l,a[2]/l];}
function AIM(d,ax,pl){var x,y,z;d=NZ(d);if(!d)return[0,0,0];
 if(ax==1){z=[-d[0],-d[1],-d[2]];x=NZ(CR([0,1,0],z))||[1,0,0];y=CR(z,x);}
 else if(ax==2){y=[-d[0],-d[1],-d[2]];z=Math.abs(d[2])>0.999?[0,1,0]:[0,0,1];x=NZ(CR(y,z))||[1,0,0];z=CR(x,y);}
 else{x=d;z=pl&&Math.abs(d[2])<0.999?[0,0,1]:NZ(CR(x,[0,1,0]))||[0,0,1];y=NZ(CR(z,x));z=CR(x,y);}
 var b=Math.atan2(z[0],Math.sqrt(x[0]*x[0]+y[0]*y[0])),a,c;if(Math.abs(z[0])<0.9999999){a=Math.atan2(-z[1],z[2]);c=Math.atan2(-y[0],x[0]);}else{a=Math.atan2(y[2],y[1]);c=0;}
 return[a*57.29577951,b*57.29577951,c*57.29577951];}`;
// ---------- Expressions ----------
// @I@ number of the clone, @B@ position of the source when it was cloned, @Q@ precomputed places for Shape mode.
const GET = 'var C=parent,I=@I@;function g(n){try{return C.effect(n)(1).value;}catch(e){return DEF[n]===undefined?0:DEF[n];}}';
const DEF = '\nvar DEF={"Count Z":1,"Form":1,"Fill %":100,"Plane":1,"Step Scale %":100,"Step Opacity %":100,"Clone Scale %":100,"Align":1,"Align Axis":1,"End Radius %":100,"Rings":1,"Front Opacity %":100,"Back Opacity %":100};';
const ENV = {
  Path: '\nvar PP=C.content("Path").content("Curve").path,E={dir:@T@,closed:function(){return PP.isClosed();},point:function(u){return PP.pointOnPath(u);},tangent:function(u){return PP.tangentOnPath(u);},vertex:function(i){var v=PP.points(),n=v.length,c=PP.isClosed(),a,b,l;if(i>=n)return null;a=v[i>0?i-1:c?n-1:0];b=v[i<n-1?i+1:c?0:n-1];l=Math.sqrt((b[0]-a[0])*(b[0]-a[0])+(b[1]-a[1])*(b[1]-a[1]))||1;return[v[i][0],v[i][1],(b[0]-a[0])/l,(b[1]-a[1])/l];},touch:function(i){var p=C.content("Sizes").content("Curve").path,a=p.points()[i+1],b=p.outTangents()[i+1];return a?[a[0],a[1],b[0],b[1]]:null;}};',
  Shape: '\nvar E={spot:function(){return @Q@;}};',
  Formation: FENV,
};
const lay = m => BASE + RANDOM + num(m) + LAY[m];
// In Matrix mode the clones read the controls of another Cloner and land on its points.
const via = 'var MX=null;try{MX=C.effect("Matrix Layer")(1);if(MX.name===undefined)MX=null;}catch(e){MX=null;}function g0(n){try{return MX.effect(n)(1).value;}catch(e){return DEF[n]===undefined?0:DEF[n];}}';
const place = (m, src, three) => m !== 'Matrix' ? lay(m) + (ENV[m] || '\nvar E=null;') + 'function PLACE(i){var s=C1(g("Scatter %")/100);return LAY(i,g,s,'+(m === 'Path' ? '' : 's==0?0:') + 'g("Seed"),s>0?C1(g("Scatter Evenness %")/100):1,E);}'
  : lay(src) + via + (ENV[src] || '\nvar E=null;').replace(/PP=C\./, 'PP=MX.') + `function PLACE(i){if(!MX)return[0,0,0,1,0,0,0,-1,0];var s=C1(g0("Scatter %")/100),q=LAY(i,g0,s,g0("Seed"),C1(g0("Scatter Evenness %")/100),E),d=g0("Step Position"),r=g0("Random Position"),sd=g0("Seed"),k;for(k=0;k<3;k++){${src === 'Linear' ? '' : 'q[k]+=i*d[k];'}q[k]+=r[k]*(H(i,sd+41+k)*2-1);}
function W(v){var D=MX.anchorPoint.value.length>2,w=MX.toWorld(D?v:[v[0],v[1]]);w=C.fromWorld(C.anchorPoint.value.length>2?[w[0],w[1],w.length>2?w[2]:0]:[w[0],w[1]]);return[w[0],w[1],w.length>2?w[2]:0];}
var p=W([q[0],q[1],q[2]]),a=W([q[0]+q[3],q[1]+q[4],q[2]+q[5]]),b=W([q[0]+q[6],q[1]+q[7],q[2]+q[8]]);return[p[0],p[1],p[2],a[0]-p[0],a[1]-p[1],a[2]-p[2],b[0]-p[0],b[1]-p[1],b[2]-p[2]];}`;
// Where the eye is, in the space of the Cloner. Without a camera After Effects looks from where a 50 mm one would be.
const EYE = '\nfunction EYE(){var p;try{p=thisComp.activeCamera.toWorld([0,0,0]);}catch(e){p=[thisComp.width/2,thisComp.height/2,-thisComp.width*50/36];}return C.fromWorld(p);}';
const STEP = m => m === 'Linear' || m === 'Formation' ? '' : 'd=g("Step Position");for(k=0;k<3;k++)q[k]+=I*d[k];';
// Delay: every clone reads the controls, the path and the place of the Cloner as they were a few frames before the previous one.
const late = s => s.replace(/return (C|MX)\.effect\(n\)\(1\)\.value;/g, 'var e=$1.effect(n)(1);return TT===null?e.value:e.valueAtTime(TT);').replace(DEF, DEF + 'var TT=null,DL=g("Delay");if(DL!=0)TT=time-I*DL*thisComp.frameDuration;')
  .replace(/PP\.(pointOnPath|tangentOnPath)\(u\)/g, 'PP.$1(u,TT===null?time:TT)').replace('PP.points()', 'PP.points(TT===null?time:TT)').replace('w=MX.toWorld(D?v:[v[0],v[1]]);w=C.fromWorld(C.anchorPoint.value.length>2?[w[0],w[1],w.length>2?w[2]:0]:[w[0],w[1]]);', 'T=TT===null?time:TT,w=MX.toWorld(D?v:[v[0],v[1]],T);w=C.fromWorld(C.anchorPoint.value.length>2?[w[0],w[1],w.length>2?w[2]:0]:[w[0],w[1]],T);');
const wrap = s => '// Motion Fields Cloner\nfunction MFC(value){' + late(s) + '\n}var cv=MFC(value);\n';
export function cloneExpr(mode, src, three, meta) {
  const G = GET + DEF, m = mode === 'Matrix' ? src : mode, P = mode === 'Emitter' ? '' : G + place(mode, src, three), RND = (n, k) => `g("${n}")*(H(I,g("Seed")+${k})*2-1)`;
  const pos = '\nvar q=PLACE(I),d,k;' + STEP(mode) + 'd=g("Random Position");if(d[0]!=0||d[1]!=0||d[2]!=0){var sd=g("Seed");for(k=0;k<3;k++)q[k]+=d[k]*(H(I,sd+41+k)*2-1);}var b=@B@;';
  if (mode === 'Emitter') { const E = emitExpr({ base: BASE + RANDOM, three }), X = {}; for (const k in E) X[k] = lean(prune(wrap(G + E[k]))); return X; }
  const flat = three && (m === 'Primitive' || m === 'Radial'), on = mode === 'Matrix'
    ? G + BASE + num(m) + inside(m) + via + '\nfunction OK(i){return MX&&i<g("Count")&&ON(i,g0,C1(g0("Scatter %")/100));}' : G + BASE + num(m) + inside(m) + '\nfunction OK(i){return ON(i,g,C1(g("Scatter %")/100));}';
  // 2D: one angle. The direction is worked out only when Align needs it.
  const turn = `\nvar A=g("Align"),r=0,q,T,w,p;if(A>1){q=PLACE(I);if(A==2)r=Math.atan2(q[4],q[3]);else if(A<5)r=Math.atan2(q[7],q[6])+(A==3?1.5707963:-1.5707963);else{try{T=C.effect("Target Layer")(1);w=T.toWorld(T.anchorPoint.value);w=C.fromWorld([w[0],w[1]]);p=position.value;r=Math.atan2(w[1]-p[1],w[0]-p[0]);}catch(e){r=0;}}r=r*57.29577951+g("Align Angle");}`;
  const spin = (ax, k) => `g("Clone Rotation${ax}")+I*g("Step Rotation${ax}")+${RND('Random Rotation' + ax, k)}`;
  const orient = EYE + `\nvar A=g("Align"),q,T,w,p,d,ax;if(A<2)return value;ax=g("Align Axis");if(A==6){w=EYE();p=position.value;return AIM([w[0]-p[0],w[1]-p[1],w[2]-p[2]],1,true);}q=PLACE(I);if(A==2)d=[q[3],q[4],q[5]];else if(A<5)d=A==3?[q[6],q[7],q[8]]:[-q[6],-q[7],-q[8]];else{try{T=C.effect("Target Layer")(1);w=T.toWorld(T.anchorPoint.value);w=C.fromWorld([w[0],w[1],w.length>2?w[2]:0]);p=position.value;d=[w[0]-p[0],w[1]-p[1],w[2]-p[2]];}catch(e){return value;}}`;
  const cut = `var a=g("Cut Axis"),z;if(a>1){z=position.value[a-2]-g("Cut At");if((z>0)!=(g("Cut Other Side")==1))return 0;}`;
  const face = three && m === 'Primitive' ? `var f=g("Front Opacity %"),b=g("Back Opacity %"),n,e;if(f!=100||b!=100){n=PLACE(I);e=EYE();k*=((e[0]-n[0])*n[6]+(e[1]-n[1])*n[7]+(e[2]-n[2])*n[8]>0?f:b)/100;}` : '';
  const sized = m === 'Path' || m === 'Linear' || m === 'Radial' || m === 'Grid' || m === 'Honeycomb' || m === 'Shape' || m === 'Primitive' ? `if(g("Size Graph %")!=0${mode === 'Path' ? '||g("Distribute")==4' : ''}){j=C.content("Sizes").content("Curve").path.inTangents()[I+1];k*=j?j[0]/1000:0;}` : '';
  const TURNS = m === 'Formation' ? 'if(g("Turns")!=0)r+=PLACE(I)[9];' : '';
  const X = {
    position: wrap(P.replace('@T@', mode === 'Matrix' ? 'g("Align")>1' : 'false') + pos + `if(TT!==null)q=C.fromWorld(C.toWorld(${three ? 'q.slice(0,3)' : '[q[0],q[1]]'},TT));` + (three ? 'return[q[0]+value[0]-b[0],q[1]+value[1]-b[1],q[2]+(value.length>2?value[2]:0)-b[2]];' : 'return[q[0]+value[0]-b[0],q[1]+value[1]-b[1]];')),
    scale: wrap(G + (m === 'Formation' ? place(mode, src, three).replace('@T@', 'false') : BASE) + `\nvar k=g("Clone Scale %")/100,s=g("Step Scale %"),r=g("Random Scale %"),j;if(s!=100)k*=Math.pow(Math.max(0,s)/100,I);if(r!=0)k*=Math.max(0,1+r/100*(H(I,g("Seed")+53)*2-1));${m === 'Formation' ? FSIZE : ''}${sized}for(j=0,r=[];j<value.length;j++)r.push(value[j]*k);return r;`),
    opacity: wrap(on + (face ? '\n' + place(mode, src, three).replace('@T@', 'false') + EYE : '') + '\nvar s=g("Step Opacity %"),k=1;if(!OK(I))return 0;' + cut + face + 'return value*k*(s==100?1:Math.pow(Math.max(0,s)/100,I));'),
  };
  if (!three) X.rz = wrap(P.replace('@T@', 'true') + turn + 'if(TT!==null)r+=C.rotation.valueAtTime(TT)-C.rotation.value;' + TURNS + 'return value+r+' + spin('', 47) + ';');
  else {
    X.rx = wrap(G + BASE + '\nreturn value+' + spin(' X', 48) + ';'); X.ry = wrap(G + BASE + '\nreturn value+' + spin(' Y', 49) + ';'); X.rz = wrap((m === 'Formation' ? P.replace('@T@', 'false') : G + BASE) + '\nvar r=0;' + TURNS + 'return value+r+(g("Align")>1?g("Align Angle"):0)+' + spin('', 47) + ';');
    // Around a volume the layer faces the direction. On a flat layout it turns within its own plane, as in 2D.
    X.orientation = wrap(P.replace('@T@', 'true') + AIM + orient + (flat ? (m === 'Radial' ? `if(A<5&&ax==1&&${mode === 'Matrix' ? 'g0' : 'g'}("Plane")==1)return[0,0,Math.atan2(d[1],d[0])*57.29577951+(A==2?0:90)];` : '') : 'if(A<5&&ax==1&&Math.abs(d[2])<1e-6)return[0,0,Math.atan2(d[1],d[0])*57.29577951+(A==2?0:90)];') + 'if(A==2&&ax==1)ax=3;return AIM(d,ax,' + (m === 'Primitive' ? 'false' : m === 'Radial' ? (mode === 'Matrix' ? 'g0' : 'g') + '("Plane")==1' : 'true') + ');');
  }
  X.time = wrap(G + BASE + '\nvar f=thisComp.frameDuration,t=(@K@?value:time-startTime)-(I*g("Time Offset")+g("Time Random")*H(I,g("Seed")+59))*f,D=@D@;if(g("Time Loop")==1){var n=Math.max(1,Math.round(D/f)),k=Math.round(t/f);return(((k%n)+n)%n)*f;}return Math.max(0,Math.min(D-f,t));');
  // Flat Cloners do not have the depth controls. Asking for them would be slow.
  if (!three) for (const k in X) X[k] = X[k].replace(/\bg\("Count Z"\)/g, '1').replace(/\bg\("Spacing Z"\)/g, '0').replace(/\bg\("Plane"\)/g, '1');
  if (m === 'Formation') { const M = JSON.stringify(meta || { n: [], w: {}, b: [[0, 0, 1, 1]], s: [100] }); for (const k in X) X[k] = prune(lean(X[k])).split('@M@').join(M).split('@3D@').join(String(!!three)); }
  if (m !== 'Formation') for (const k in X) X[k] = prune(X[k]);
  return X;
}
// The guide draws one small diamond per clone with a single path that comes back the way it went, so the lines between them have no area.
export function guideExpr(mode, src) {
  if (mode === 'Formation') return ''; if (mode === 'Emitter') return emitGuide;
  const G = (GET + DEF).replace('parent', 'thisLayer').replace('@I@', '0'), m = mode === 'Matrix' ? src : mode;
  // Controls are read once and kept: this runs through every clone.
  const keep = s => s.replace(/function (g0?)\(n\)\{try\{return (C|MX)\.effect\(n\)\(1\)\.value;\}catch\(e\)\{return ([^}]*)\}\}/g, 'var K$1={};function $1(n){if(K$1[n]===undefined)try{K$1[n]=$2.effect(n)(1).value;}catch(e){K$1[n]=$3}return K$1[n];}');
  return '// Motion Fields Cloner\n' + keep(G + place(mode, src, false)).replace('@T@', 'false').replace('return @Q@;', 'return @Q@[arguments[0]];') + inside(m) + `
var N=Math.min(2000,Math.max(1,${mode === 'Matrix' ? 'Math.min(g("Count"),MX?NUM(g0):0)' : 'NUM(g)'})),i,k,q,d=g("Step Position"),r=g("Random Position"),sd=g("Seed"),h=g("Point Size")/2,V=[],s0=C1(${mode === 'Matrix' ? 'g0' : 'g'}("Scatter %")/100);if(g("Show Points")==0)N=0;
for(i=0;i<N;i++){if(!ON(i,${mode === 'Matrix' ? 'g0' : 'g'},s0))continue;q=PLACE(i);for(k=0;k<2;k++)q[k]+=${mode === 'Linear' ? '' : 'i*d[k]+'}r[k]*(H(i,sd+41+k)*2-1);V.push([q[0],q[1]-h],[q[0]+h,q[1]],[q[0],q[1]+h],[q[0]-h,q[1]],[q[0],q[1]-h]);}
if(!V.length)V=[[0,0],[0,0]];for(i=V.length-1;i>=0;i-=5)V.push(V[i]);createPath(V,[],[],true);`;
}
// How large each clone is, worked out once for all of them, in the handles that come in (times 1000, because After Effects rounds handles to a sixteenth of a pixel; it also drops the first and the last ones of an open path, so there is an empty point at each end). The points and the handles that go out are its place and direction when clones touch. From a Graph, and in a Path also from the ones next to it, so they touch.
const sizesBody = m => GET.replace('var C=parent,I=@I@;', '') + DEF + BASE + num(m) + graphText + SLICE + PWAYS + `
function READG(G,T,U){${graphRead}}
var N=Math.min(2000,Math.max(1,NUM(g))),am=g("Size Graph %")/100,G=null,V=[],O=[],S=[],i,v,W=[],K,A,z,cs=Math.max(1,g("Clone Size")),st=g("Step Scale %")/100,rn=g("Random Scale %")/100;if(am!=0)try{G=C.effect("Size Graph")(1);G.effect("Reads")(1).value;}catch(e){G=null;}
for(i=0;i<N;i++){v=1;if(G)v=Math.max(0,X(1,READG(G,time,N>1?i/(N-1):0.5),am));V.push([v,0]);O.push([1,0]);S.push([0,0]);W.push(Math.max(0.001,v*Math.pow(st,i)*Math.max(0,1+rn*(H(i,g("Seed")+53)*2-1))));}
if(${m === 'Path'}&&g("Distribute")==4){var P=C.content("Path").content("Curve").path,f=function(a){return[a[0],a[1]];};A=PA({v:P.points().map(f),i:P.inTangents().map(f),o:P.outTangents().map(f),c:P.isClosed()});A=PA(SL(A,g("Start %")/100*A.l,Math.min(g("End %")/100,A.c?0.99999:1)*A.l));K=KS(A,W);for(i=0;i<N;i++){if(i>=K[0].length){V[i]=[0,0];continue;}z=PT(A,K[0][i]);V[i]=[V[i][0]*2*K[1]/cs,0];S[i]=[z[0],z[1]];O[i]=[Math.cos(z[2]),Math.sin(z[2])];}}
for(i=0;i<N;i++){V[i]=[V[i][0]*1000,0];O[i]=[O[i][0]*1000,O[i][1]*1000];}S=[[0,0]].concat(S,[[0,0]]);V=[[0,0]].concat(V,[[0,0]]);O=[[0,0]].concat(O,[[0,0]]);return createPath(S,V,O,false);`;
export const sizesExpr = m => swift('C,time,createPath', prune(sizesBody(m)), '// Motion Fields Sizes\n').replace('(C,time,', '(thisLayer,time,');
export const lengthExpr = 'var p=content("Path").content("Curve").path,n=200,s=0,k,a=p.pointOnPath(0),b;for(k=1;k<=n;k++){b=p.pointOnPath(k/n);s+=Math.sqrt((b[0]-a[0])*(b[0]-a[0])+(b[1]-a[1])*(b[1]-a[1]));a=b;}s;';
// A 3D layer that knows which side it shows. @F@ and @B@: opacity of its front and of its back.
export const sideExpr = '// Motion Fields Side\nvar L=thisLayer,a=L.anchorPoint.value,p=L.toComp(a),x=L.toComp([a[0]+10,a[1],a[2]]),y=L.toComp([a[0],a[1]+10,a[2]]);(x[0]-p[0])*(y[1]-p[1])-(x[1]-p[1])*(y[0]-p[0])>0?@F@:@B@;';
// A 3D layer that always looks at the camera, or at the layer in "Look At".
export const lookExpr = '// Motion Fields Look\nfunction LOOK(value){' + AIM + `
var T=null,e,p=position.value;try{T=effect("Look At")(1);if(T.name===undefined||T.index==index)T=null;}catch(x){T=null;}if(T){e=T.toWorld(T.anchorPoint.value);e=[e[0],e[1],e.length>2?e[2]:0];}else try{e=thisComp.activeCamera.toWorld([0,0,0]);}catch(x){e=[thisComp.width/2,thisComp.height/2,-thisComp.width*50/36];}
if(hasParent)e=parent.fromWorld(e);return AIM([e[0]-p[0],e[1]-p[1],e[2]-p[2]],1,true);}LOOK(value);`;
export const CLONER = { side: sideExpr, look: lookExpr, align: ALIGN, primitives: PRIMITIVES, spread: SPREAD, length: lengthExpr, from: FROM, need: needExpr(BASE + RANDOM), emit: { from: EFROM, aim: EAIM, on: EON, ways: WAYS } };
// Everything the host needs for one kind of Cloner: "Grid", "Path", "Matrix/Radial"…
export function kindExpr(kind, three, meta) { const [m, s] = kind.split('/'); return { ...cloneExpr(m, s || m, three, meta), guide: guideExpr(m, s || m), sizes: m === 'Matrix' || m === 'Formation' || m === 'Emitter' ? '' : sizesExpr(m), kind }; }
// For tests: the same math outside After Effects.
export const makeLay = m => new Function(BASE + RANDOM + num(m) + LAY[m] + inside(m) + AIM + '\nreturn{LAY:LAY,NUM:NUM,ON:ON,AIM:AIM,H:H,U:U};')();
export const makeEmit = () => new Function(BASE + RANDOM + EMIT + '\nreturn{RT:RT,OUT:OUT,WHO:WHO,GONE:GONE,FLY:FLY,BIG:BIG,TURN:TURN,H:H};')();

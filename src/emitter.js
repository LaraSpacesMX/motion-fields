// Particles: a Cloner whose clones leave from an area, live a while and start again. Where each one is comes from its age, so any frame can be worked out by itself.
// The same code runs in the expressions, in the guide, in the simulation of Fill and in the tests.
export const FROM = ['Line', 'Box', 'Ellipse', 'Path', 'Point'], AIM = ['Angle', 'Outward'], ON = ['Area', 'Edge'], WAYS = ['Flow', 'Fill'];
// v(name, seconds): a control at a moment. E: { len: length of the path, path(u, seconds): [x, y, along x, along y], world(p, seconds), three }.
// RT: how many leave each second, and in how many places side by side. With One by One, nobody leaves before the one ahead has left room.
export const EMIT = `
function GD(a,b){while(b){var c=a%b;a=b;b=c;}return a;}
function RT(v,E){var R=Math.max(0.01,v("Rate",0)),s,w,h,d,c,k,q,a,T,F=Math.round(v("From",0)),O=Math.round(v("Aim",0))==2,G=Math.round(v("On",0))==2;w=Math.abs(v("Width",0));h=F==1?0:Math.abs(v("Height",0));
 if(v("One by One",0)!=1)return{R:R,k:0,f:0};s=Math.max(1,v("Particle Size",0))*1.06;d=v("Direction",0)*Math.PI/180;
 if(F==5)c=0;else if(F==4)c=E.len*(O?1:0.6);else if(O)c=F==1?w:F==2?2*(w+h):1.5708*(w+h);else c=(w*Math.abs(Math.cos(d))+h*Math.abs(Math.sin(d)))*(F==3?0.8:1);
 k=Math.max(1,Math.floor(c/s));q=Math.max(0,v("Speed",0)*(1-C1(v("Speed Random %",0)/100)));a=O?0:v("Wind",0)*Math.sin(d)-v("Gravity",0)*Math.cos(d);
 c=Math.max(c,0);h=!O&&!G&&(F==2||F==3)?w*Math.abs(Math.sin(d))+h*Math.abs(Math.cos(d)):0;h+=s;T=a>1?(Math.sqrt(q*q+2*a*h)-q)/a:q>1?h/q:9;R=Math.min(R,k/T*(k>3?0.8:1));return{R:R,k:k,c:Math.max(1,Math.min(k,Math.floor(k-T*R+1e-6))),f:Math.max(0,1-s*k/Math.max(1,c))};}
// Which place comes at each turn. Every round goes through all of them, in another order: as different as it can be without anybody coming back too soon.
function PICK(j,Q,sd){var k=Q.k,o=((j%k)+k)%k,w=Math.floor(j/k),q=Math.floor(o/Q.c),n=Math.min(Q.c,k-q*Q.c),r=o-q*Q.c,a,m,i,L;if(n>1){a=1+Math.floor(H(w*31+q,sd+7)*(n-1));while(GD(a,n)!=1)a=a%n+1;r=(r*a+Math.floor(H(w*31+q,sd+9)*n))%n;} r+=q*Q.c;if(k>80){m=Math.round(k*0.6180339887);while(GD(m,k)!=1)m++;return(r*m+Math.floor(H(5,sd)*k))%k;}if(!Q.L){L=[];for(i=0;i<k;i++)L.push(i);for(i=k-1;i>0;i--){a=Math.floor(H(i,sd+3)*(i+1));m=L[i];L[i]=L[a];L[a]=m;}Q.L=L;}return Q.L[r];}
// The place n leaves from and where it goes, in the space of the emitter: [x, y, z, direction x, y, z].
function OUT(j,v,t,Q,sd,E){var F=Math.round(v("From",t)),G=Math.round(v("On",t))==2,O=Math.round(v("Aim",t))==2,w=v("Width",t),h=v("Height",t),S=C1(v("Scatter %",t)/100),a,b,k=Q.k,m,x=0,y=0,nx=0,ny=-1,p,d,q,z=0,e,l;
 if(k>0){a=(PICK(j,Q,sd)+0.5+(H(j,sd+11)-0.5)*Q.f*S)/k;}else a=U(j,0,1,sd,1-S);b=H(j,sd+13);d=v("Direction",t)*Math.PI/180;
 if(F==1){x=(a-0.5)*w;}
 else if(F==4){p=E.path(a,t);x=p[0];y=p[1];nx=p[3];ny=-p[2];}
 else if(F==2){if(G||O){l=2*(w+h);q=a*l;if(q<w){x=q-w/2;y=-h/2;}else if((q-=w)<h){x=w/2;y=q-h/2;nx=1;ny=0;}else if((q-=h)<w){x=w/2-q;y=h/2;ny=1;}else{x=-w/2;y=h/2-(q-w);nx=-1;ny=0;}if(!G){m=Math.sqrt(b);x*=m;y*=m;}}else if(Math.abs(Math.cos(d))>=Math.abs(Math.sin(d))){x=(a-0.5)*w;y=(b-0.5)*h;}else{y=(a-0.5)*h;x=(b-0.5)*w;}}
 else if(F==3){if(G||O){q=a*6.2831853;nx=Math.sin(q);ny=-Math.cos(q);m=G?1:Math.sqrt(b);x=nx*w/2*m;y=ny*h/2*m;}else if(Math.abs(Math.cos(d))>=Math.abs(Math.sin(d))){x=(a-0.5)*w;y=(b-0.5)*h*Math.sqrt(Math.max(0,1-4*(a-0.5)*(a-0.5)));}else{y=(a-0.5)*h;x=(b-0.5)*w*Math.sqrt(Math.max(0,1-4*(a-0.5)*(a-0.5)));}}
 if(O){l=Math.sqrt(nx*nx+ny*ny)||1;d=F==5?H(j,sd+17)*6.2831853:Math.atan2(nx/l,-ny/l);}d+=(H(j,sd+19)-0.5)*v("Spread",t)*Math.PI/180;e=0;if(E.three){z=(H(j,sd+23)-0.5)*v("Depth",t);e=(H(j,sd+29)-0.5)*v("Spread Depth",t)*Math.PI/180;}
 return[x,y,z,Math.sin(d)*Math.cos(e),-Math.cos(d)*Math.cos(e),Math.sin(e)];}
// The particle that clone i is now: { n, j: seed, t: when it left, a: age, l: life }. null when it is waiting or gone.
function WHO(i,v,t,Q,P,sd,own){var L=v("Loop",0),R=Q.R,S=v("Start",0),M=0,n,j,b,l;if(own!==null||Math.round(v("Use",0))==2){b=own!==null?own:S+i/R;return t<b-1e-6?null:{n:i,j:i,t:b,a:t-b,l:1e9};}
 if(L>0){M=Math.max(1,Math.round(R*L));R=M/L;}n=i+P*Math.floor(((t-S)*R-i+1e-6)/P);if(!M&&n<0)return null;j=M?((n%M)+M)%M:n;b=S+n/R;l=Math.max(0.01,v("Life",0)*(1-C1(v("Life Random %",0)/100)*H(j,sd+31)));if(t-b>=l)return null;
 if(H(j,sd+37)*100>=v("Emit %",M?S+(((b-S)%L)+L)%L:b))return null;return{n:n,j:j,t:M?S+(((b-S)%L)+L)%L:b,a:Math.max(0,t-b),l:l};}
// Where it leaves from and its speed, in the composition: [place, speed].
function GONE(W,v,Q,sd,E){var o=OUT(W.j,v,W.t,Q,sd,E),p=E.world([o[0],o[1],o[2]],W.t),q=E.world([o[0]+o[3]*100,o[1]+o[4]*100,o[2]+o[5]*100],W.t),s=v("Speed",W.t)*(1+C1(v("Speed Random %",W.t)/100)*(H(W.j,sd+41)*2-1)),d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])||1,k;for(k=0;k<3;k++)d[k]*=s/l;return[p,d];}
// After some time: [x, y, z, speed x, y, z].
function FLY(W,v,t,Q,sd,E){var z=GONE(W,v,Q,sd,E),p=z[0],u=z[1],A=W.a,D=Math.max(0,v("Drag",0)),F=[v("Wind",0),v("Gravity",0),0],o=[],e=Math.exp(-D*A),k,m=v("Sway",t),c;
 for(k=0;k<3;k++)if(D<0.0001){o[k]=p[k]+u[k]*A+F[k]*A*A/2;o[k+3]=u[k]+F[k]*A;}else{o[k]=p[k]+(u[k]-F[k]/D)*(1-e)/D+F[k]*A/D;o[k+3]=u[k]*e+F[k]/D*(1-e);}
 if(m!=0){c=A*v("Sway Speed",0)*6.2831853;m*=1-Math.exp(-2*A);o[0]+=m*Math.sin(c*(0.7+0.6*H(W.j,sd+43))+H(W.j,sd+44)*6.28);o[1]+=m*0.5*Math.sin(c*(0.8+0.7*H(W.j,sd+45))+H(W.j,sd+46)*6.28);if(E.three)o[2]+=m*Math.sin(c*(0.7+0.6*H(W.j,sd+47))+H(W.j,sd+48)*6.28);}return o;}
function BIG(W,v,sd){var a=v("Grow In",0),b=v("Shrink Out",0),k=X(v("Scale From %",W.t),v("Scale To %",W.t),H(W.j,sd+51))/100;if(a>0)k*=C1(W.a/a);if(b>0&&W.l<1e8)k*=C1((W.l-W.a)/b);return k;}
function TURN(W,v,sd){return X(v("Angle From",W.t),v("Angle To",W.t),H(W.j,sd+53))+W.a*X(v("Spin From",W.t),v("Spin To",W.t),H(W.j,sd+59));}`;
// @N@: how many clones there are.
const HERE = three => `
var P=@N@,CD=C.anchorPoint.value.length>2,sd=0;function v(n,t){try{return C.effect(n)(1).valueAtTime(t);}catch(e){return DEF[n]===undefined?0:DEF[n];}}sd=v("Seed",0);
var E={three:${three},len:1,world:function(p,t){var w=C.toWorld(CD?p:[p[0],p[1]],t);return[w[0],w[1],w.length>2?w[2]:0];},path:function(u,t){try{var q=C.content("Path").content("Curve").path,a=q.pointOnPath(u,t),b=q.tangentOnPath(u,t);return[a[0],a[1],b[0],b[1]];}catch(e){return[0,0,1,0];}}};
if(Math.round(v("From",0))==4)E.len=Math.max(1,v("Path Length",0));var Q=RT(v,E),own=null;if(Math.round(v("Use",0))==2)try{own=effect("Birth")(1).value;}catch(e){}
var W=WHO(I,v,time,Q,P,sd,own);`;
// After Effects takes some 2 ms to read every 1000 characters, on each property of each clone: what an expression does not use stays out of it.
export function prune(s) { let a = s.replace(/^\/\/ (?!Motion).*\n/gm, '').split(/\n(?=\w|\n)/); for (; ;) { const n = a.length; a = a.filter((b, i) => !/^function|^var R3=/.test(b) || /^function MFC/.test(b) || [...b.matchAll(/(?:function|^var) (\w+)[(=]|\.(\w+)=function/g)].some(m => a.some((c, j) => j !== i && new RegExp('\\b' + (m[1] || m[2]) + '\\b').test(c)))); if (a.length === n) return a.join('\n'); } }
export function emitExpr({ base, three }) {
  const S = base + EMIT + HERE(three), X = {};
  X.position = S + `var w=W||{n:I,j:I,t:time,a:0,l:1},q=FLY(w,v,time,Q,sd,E),b=@B@;q=C.fromWorld(CD?[q[0],q[1],q[2]]:[q[0],q[1]]);${three ? 'return[q[0]+value[0]-b[0],q[1]+value[1]-b[1],(q.length>2?q[2]:0)+(value.length>2?value[2]:0)-b[2]];' : 'return[q[0]+value[0]-b[0],q[1]+value[1]-b[1]];'}`;
  X.scale = S + 'if(!W)return value;var k=v("Clone Scale %",time)/100*BIG(W,v,sd),r=[],j;for(j=0;j<value.length;j++)r.push(value[j]*k);return r;';
  X.opacity = S + 'if(!W)return 0;var b=v("Fade Out",0),k=1;if(b>0&&W.l<1e8)k*=C1((W.l-W.a)/b);return value*k;';
  X.rz = S + 'if(!W)return value;var r=TURN(W,v,sd),q;if(Math.round(v("Align",0))==2){q=FLY(W,v,time,Q,sd,E);r+=Math.atan2(q[4],q[3])*57.29577951+v("Align Angle",0);}return value+r+C.rotation.valueAtTime(W.t)-C.rotation.value;';
  if (three) { X.rx = X.ry = 'return value;'; X.orientation = 'return value;'; X.rx = S + 'if(!W)return value;return value+W.a*v("Tumble",W.t)*(H(W.j,sd+61)*2-1);'; X.ry = S + 'if(!W)return value;return value+W.a*v("Tumble",W.t)*(H(W.j,sd+67)*2-1);'; }
  // Each composition or video starts when its particle leaves.
  X.time = S + 'var D=@D@,f=thisComp.frameDuration,a=W?W.a:0,k;if(v("Time Loop",0)==1){k=Math.max(1,Math.round(D/f));return((Math.round(a/f)%k)+k)%k*f;}return Math.max(0,Math.min(D-f,a));';
  return X;
}
// Clones that are needed at once.
export const needExpr = base => '// Motion Fields Cloner\nvar C=thisLayer,I=0,DEF={};' + base + EMIT + HERE('false').replace('@N@', '1').replace(/var W=WHO[^\n]*$/, '').replace(/own=null;if.*$/m, 'own=null;') + `
Math.round(v("Use",0))==2?Math.max(1,Math.round(v("Amount",0))):Math.min(1000,Math.ceil(Q.R*Math.max(0.01,v("Life",0))-1e-6)+1);`;
// The outline of the emitter and an arrow, in one path that comes back the way it went.
export const guideExpr = `// Motion Fields Cloner
var g=function(n){try{return effect(n)(1).value;}catch(e){return 0;}},F=Math.round(g("From")),w=g("Width")/2,h=g("Height")/2,d=g("Direction")*Math.PI/180,V=[],i,a,k=70,x=Math.sin(d),y=-Math.cos(d);
if(g("Show Points")!=0){V.push([0,0]);if(Math.round(g("Aim"))!=2){V.push([x*k,y*k]);V.push([x*k*0.72-y*k*0.18,y*k*0.72+x*k*0.18]);V.push([x*k,y*k]);V.push([x*k*0.72+y*k*0.18,y*k*0.72-x*k*0.18]);V.push([x*k,y*k]);V.push([0,0]);}else for(i=0;i<8;i++){a=i*Math.PI/4;V.push([Math.sin(a)*k*0.5,-Math.cos(a)*k*0.5]);V.push([0,0]);}
if(F==1){V.push([-w,0]);V.push([w,0]);V.push([0,0]);}else if(F==2){V.push([0,-h]);V.push([w,-h]);V.push([w,h]);V.push([-w,h]);V.push([-w,-h]);V.push([0,-h]);V.push([0,0]);}else if(F==3){for(i=0;i<=48;i++){a=i/24*Math.PI;V.push([Math.sin(a)*w,-Math.cos(a)*h]);}V.push([0,0]);}}
if(!V.length)V=[[0,0],[0,0]];createPath(V,[],[],false);`;

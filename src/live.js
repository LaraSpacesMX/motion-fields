// Live Fields. Each affected layer points to its Fields through Layer Controls named "Field 1", "Field 2"…
// The strength and direction of each Field are worked out once per layer, in "Field Signal 1", "Field Signal 2"…
// Offset, rotation, scale, opacity and color read that result and only the controls they need.
export const TYPES = ['Circle', 'Ring', 'Box', 'Linear', 'Noise', 'Random', 'Map', 'Star', 'Spiral', 'Path', 'Audio', 'Step'];
export const DIRECTIONS = ['Automatic', 'Outward', 'Around', 'Along X Axis', 'Field Motion', 'Brightness', 'Vector Map'];
export const BASE = `
function C(v){return Math.max(0,Math.min(1,v));}
function S(v){v=C(v);return v*v*(3-2*v);}
function X(a,b,t){return a+(b-a)*t;}
function H(a,b){var h=Math.imul(a|0,374761393)^Math.imul((b|0)+1013,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;}`;
const READ = `
function G(L,n,d){try{return L.effect(n)(1).value;}catch(e){return d;}}
function FL(i){try{var F=effect("Field "+i)(1);return F&&F.name!==undefined?F:null;}catch(e){return null;}}
// Calls f(Field, signal, number) for each Field that acts, returns the product of the masks.
function EACH(n,sig,want,f){var m=1,i,F,A=[],s;for(i=1;i<=n;i++){F=FL(i);if(!F)continue;if(G(F,"Blend",1)==2)A.push(i);else if(want(F)){s=sig(i,F);if(s[0]!=0)f(F,s,i);}}for(i=0;i<A.length;i++)m*=sig(A[i],FL(A[i]))[0];return m;}`;
export const WEIGHT = `
function L3(x,y,z,s){var h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177)^Math.imul(s,974711);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;}
function N(x,y,z,s){var a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),u=S(x-a),v=S(y-b),w=S(z-c);function p(k){return X(X(L3(a,b,k,s),L3(a+1,b,k,s),u),X(L3(a,b+1,k,s),L3(a+1,b+1,k,s),u),v);}return C((X(p(c),p(c+1),w)-0.5)*1.6+0.5);}
// Nearest point on a path. q: {v,i,o,c} vertices, tangents, closed.
function NEAR(q,x,y){var P=[],n=q.v.length,m=q.c?n:n-1,k,j,b={d:1e9,u:0,t:[1,0],n:[0,0]},L=[0],s=0;for(k=0;k<m;k++){var A=q.v[k],B=q.v[(k+1)%n],o=q.o[k],i=q.i[(k+1)%n],cv=Math.abs(o[0])+Math.abs(o[1])+Math.abs(i[0])+Math.abs(i[1])>0.01?10:1;for(j=k?1:0;j<=cv;j++){var t=j/cv,r=1-t,a0=r*r*r,a1=3*r*r*t,a2=3*r*t*t,a3=t*t*t;P.push([a0*A[0]+a1*(A[0]+o[0])+a2*(B[0]+i[0])+a3*B[0],a0*A[1]+a1*(A[1]+o[1])+a2*(B[1]+i[1])+a3*B[1]]);}}
 for(k=1;k<P.length;k++){s+=Math.sqrt(Math.pow(P[k][0]-P[k-1][0],2)+Math.pow(P[k][1]-P[k-1][1],2));L.push(s);}
 for(k=1;k<P.length;k++){var e=P[k-1],dx=P[k][0]-e[0],dy=P[k][1]-e[1],l=dx*dx+dy*dy||1e-9,h=C(((x-e[0])*dx+(y-e[1])*dy)/l),px=e[0]+dx*h,py=e[1]+dy*h,d=Math.sqrt((x-px)*(x-px)+(y-py)*(y-py));if(d<b.d)b={d:d,u:(L[k-1]+(L[k]-L[k-1])*h)/(s||1),t:[dx,dy],n:[px-x,py-y]};}return b;}
// Strength and direction of a Field at a local point. g(name,default) reads a control. Shared by expressions and by the physics window.
// E: {smp(u,w) -> [r,g,b,a], path(), level(time), move() -> world velocity in px/s}
function FW(g,x,y,z,D,id,tm,E){
 var ty=g("Field Type",1),t=0,d=[x,y,z],w=null,r=0,R,I,q,e,c=null,k,mu=1,dm=g("Direction",1),lum=function(a){return(0.2126*a[0]+0.7152*a[1]+0.0722*a[2])*a[3];};
 if(ty<3||ty==8||ty==9||ty==11)r=Math.sqrt(x*x+y*y+z*z);
 if(ty==1){R=Math.max(0.001,g("Radius",200));I=Math.min(g("Inner Radius",0),R-0.001);t=C((R-r)/(R-I));}
 else if(ty==2){R=Math.max(0.001,g("Radius",200));I=Math.min(g("Inner Radius",0),R-0.001);t=C(1-Math.abs(r-(R+I)/2)/((R-I)/2));}
 else if(ty==3){q=Math.max(Math.abs(x)/Math.max(0.001,g("Width",400)/2),Math.abs(y)/Math.max(0.001,g("Height",400)/2));if(D)q=Math.max(q,Math.abs(z)/Math.max(0.001,g("Depth",400)/2));t=C((1-q)/(1-Math.min(g("Inner %",0)/100,0.999)));}
 else if(ty==4){t=C(x/Math.max(0.001,g("Width",400))+0.5);d=[1,0,0];}
 else if(ty==5){k=g("Seed",0);q=Math.max(1,g("Noise Scale",300));e=g("Evolution",0)+tm*g("Speed",0.5);t=N(x/q,y/q,z/q+e,k);if(dm==1)d=[N(x/q+31.7,y/q,z/q+e,k+1)*2-1,N(x/q,y/q+57.3,z/q+e,k+2)*2-1,D?N(x/q+11.1,y/q+7.9,z/q+e,k+3)*2-1:0];mu=dm==1?Math.min(1,Math.sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])):1;}
 else if(ty==6){k=g("Seed",0);t=H(id,k);if(dm==1){q=H(id,k+21)*6.283185;e=D?H(id,k+22)*2-1:0;d=[Math.cos(q)*Math.sqrt(1-e*e),Math.sin(q)*Math.sqrt(1-e*e),e];}}
 else if(ty==7){var W=Math.max(0.001,g("Width",400)),Y=Math.max(0.001,g("Height",400)),u=x/W,h=y/Y;if(Math.abs(u)<=0.5&&Math.abs(h)<=0.5){c=E.smp(u,h);if(dm==7){d=[c[0]*2-1,c[1]*2-1,0];t=C(Math.sqrt(d[0]*d[0]+d[1]*d[1]));if(t<0.03)t=0;}else t=C(lum(c));if(dm==6){q=0.02;d=[(lum(E.smp(u+q,h))-lum(E.smp(u-q,h)))/W,(lum(E.smp(u,h+q))-lum(E.smp(u,h-q)))/Y,0];}}}
 else if(ty==8){R=Math.max(0.001,g("Radius",200));I=Math.max(0.001,Math.min(R,g("Inner Radius",80)));k=Math.PI/Math.max(2,Math.round(g("Points",5)));q=Math.atan2(y,x)+Math.PI/2;q=Math.abs(q-Math.round(q/(2*k))*2*k);e=R*I*Math.sin(k)/(R*Math.sin(q)+I*Math.sin(k-q));t=C((1-r/e)/(1-Math.min(g("Core %",0)/100,0.999)));}
 else if(ty==9){R=Math.max(0.001,g("Radius",200));k=Math.max(0.1,g("Turns",3));q=Math.atan2(y,x)/6.283185;e=r/R*k-q;e=Math.abs(e-Math.round(e))*2;t=C(1-e/Math.max(0.01,g("Arm Width %",60)/100))*C((R-r)/(R*0.08));d=[-y+x*0.16/k,x+y*0.16/k,0];}
 else if(ty==10){q=E.path();if(q&&q.v.length>1){e=NEAR(q,x,y);R=Math.max(0.001,g("Radius",150));t=C(1-Math.sqrt(e.d*e.d+z*z)/R);k=Math.max(0.001,g("Reach Softness %",10)/100);I=g("Reach Start %",0)/100;R=g("Reach End %",100)/100;t*=C(I<=0?1:(e.u-I)/k+0.5)*C(R>=1?1:(R-e.u)/k+0.5);d=[e.t[0],e.t[1],0];w={n:e.n};if(dm==2)d=[-e.n[0],-e.n[1],z];}}
 else if(ty==11){q=g("Shape",1);if(q==2){e=Math.max(Math.abs(x)/Math.max(0.001,g("Width",400)/2),Math.abs(y)/Math.max(0.001,g("Height",400)/2));if(D)e=Math.max(e,Math.abs(z)/Math.max(0.001,g("Depth",400)/2));R=1;}else{R=Math.max(0.001,g("Radius",300));e=r/R;}
  if(e<=1){I=g("Emit From",1)==2?(q==2?Math.max(g("Width",400),g("Height",400))/2:R)*(1-e):r;k=tm-Math.max(0,I-g("Start Radius",0))/Math.max(1,g("Wave Speed",900));t=C(E.level(k))*X(1,C((1-e)*2),C(g("Fade %",100)/100));I=g("Ripples",0);if(I!=0)mu=Math.cos(6.283185*I*k);}}
 else if(ty==12){q=Math.max(2,Math.round(g("Steps",10)));e=(E&&E.ord!==undefined?E.ord:id-1)-g("Offset",0);if(g("Repeat",0)==1)e=((e%q)+q)%q;t=C(e/(q-1));d=[0,-1,0];}
 if(dm==2&&ty!=10)d=[x,y,z];else if(dm==3)d=w?[w.n[1],-w.n[0],0]:[-y,x,0];else if(dm==4)d=[1,0,0];
 if(g("Invert",0)==1)t=1-t;
 var mp=Math.max(0.001,Math.min(0.999,g("Mid Position %",50)/100)),lo=g("Min %",0),md=g("Mid %",50),hi=g("Max %",100),f=g("Smooth",1)==1?S:C,v=(t<mp?X(lo,md,f(t/mp)):X(md,hi,f((t-mp)/(1-mp))))/100*g("Strength %",100)/100;
 var W0=null;if(dm==5){W0=E.move();v*=C(Math.sqrt(W0[0]*W0[0]+W0[1]*W0[1]+W0[2]*W0[2])/1000);}
 return{ty:ty,t:t,v:v,d:d,W:W0,mu:mu,near:w?w.n:null,center:(dm==1||dm==2)&&ty!=4&&ty!=5&&ty!=6&&ty!=9&&ty!=10&&ty!=12};
}`;
// One Field, one layer: [strength, azimuth, elevation]
const SIGNAL = `
function SIGNAL(F,h,id){
 if(!F||G(F,"Enabled",1)==0||time<F.inPoint||time>=F.outPoint)return[0,0,0];
 var D=h.length>2,a=F.anchorPoint.value,q=F.fromWorld(h),l=[q[0]-a[0],q[1]-a[1],D&&q.length>2?q[2]-(a.length>2?a[2]:0):0];
 function W(p,t){var v=F.toWorld(a.length>2?[a[0]+p[0],a[1]+p[1],a[2]+p[2]]:[a[0]+p[0],a[1]+p[1]],t);return[v[0],v[1],v.length>2?v[2]:0];}
 var E={ord:typeof textIndex==="undefined"?undefined:textIndex-1,smp:function(u,w){var m=null,t;try{m=F.effect("Map Layer")(1);if(!m||m.width===undefined||m.index==index||m.index==F.index)return[0,0,0,0];t=G(F,"Map Time",1)==2?m.inPoint:time;return m.sampleImage([(u+0.5)*m.width,(w+0.5)*m.height],[Math.max(0.5,m.width/200),Math.max(0.5,m.height/200)],true,t);}catch(e){return[0,0,0,0];}},
  path:function(){try{var p=F.content("Path").content("Curve").path,v=p.points(),k;for(k=0;k<v.length;k++)v[k]=[v[k][0]-a[0],v[k][1]-a[1]];return{v:v,i:p.inTangents(),o:p.outTangents(),c:p.isClosed()};}catch(e){return null;}},
  level:function(t){try{return F.effect("Audio Signal")(1).effect("Level")(1).valueAtTime(t-G(F,"Offset",0)*thisComp.frameDuration)/100;}catch(e){return 0;}},
  move:function(){var f=thisComp.frameDuration,A=W(l,time),B=W(l,time-f);return[(A[0]-B[0])/f,(A[1]-B[1])/f,(A[2]-B[2])/f];}};
 var w=FW(function(n,d){return G(F,n,d);},l[0],l[1],l[2],D,id,time,E);if(w.v==0)return[0,0,0];
 var d=w.W;if(!d){var A=W(w.d,time),B=W([0,0,0],time);d=[A[0]-B[0],A[1]-B[1],A[2]-B[2]];}
 var n=Math.sqrt(d[0]*d[0]+d[1]*d[1]);if(n+Math.abs(d[2])<1e-7)return[w.v,-999,0];
 return[w.v,Math.atan2(d[1],d[0])*57.29578,D?Math.atan2(d[2],n)*57.29578:0];
}`;
// What each property does with the signals. sig(number, Field) returns [strength, azimuth, elevation].
const PASS = {
  offset: `
function OFFSET(n,sig,h,id){var D=h.length>2,o=[0,0,0],k;var m=EACH(n,sig,function(F){var b=G(F,"Position",[0,0,0]);return G(F,"Push / Pull",0)!=0||b[0]!=0||b[1]!=0||b[2]!=0;},function(F,s){
 var v=s[0],b=G(F,"Position",[0,0,0]),P=G(F,"Push / Pull",0),r=C(G(F,"Random %",0)/100),sd=r>0?G(F,"Seed",0):0;for(k=0;k<3;k++)o[k]+=b[k]*v*(r>0?X(1,H(id,sd+11+k)*2-1,r):1);
 if(P!=0&&s[1]!=-999){var am=P*v,ty=G(F,"Field Type",1),dm=G(F,"Direction",1);if(ty==5&&dm==1)am=P*C(v*1.4);if(am<0&&dm<3&&(ty<4||ty==7||ty==8||ty==11)){var c=F.toWorld(F.anchorPoint.value),x=h[0]+o[0]-c[0],y=h[1]+o[1]-c[1],z=D?h[2]+o[2]-(c.length>2?c[2]:0):0;am=Math.max(am,-Math.sqrt(x*x+y*y+z*z));}
  var a=s[1]/57.29578,e=s[2]/57.29578;o[0]+=Math.cos(a)*Math.cos(e)*am;o[1]+=Math.sin(a)*Math.cos(e)*am;if(D)o[2]+=Math.sin(e)*am;}});
 return[o[0]*m,o[1]*m,o[2]*m];}`,
  rotation: `
function ROT(n,sig,id){var o=[0,0,0],k;var m=EACH(n,sig,function(F){return G(F,"Rotation",0)!=0||G(F,"Rotation X",0)!=0||G(F,"Rotation Y",0)!=0;},function(F,s){var r=C(G(F,"Random %",0)/100),sd=r>0?G(F,"Seed",0):0,b=[G(F,"Rotation X",0),G(F,"Rotation Y",0),G(F,"Rotation",0)];for(k=0;k<3;k++)o[k]+=b[k]*s[0]*(r>0?X(1,H(id,sd+11+k)*2-1,r):1);});return[o[0]*m,o[1]*m,o[2]*m];}`,
  orient: `
function ORIENT(n,sig){var a=0,w=0;var m=EACH(n,sig,function(F){return G(F,"Orient %",0)!=0;},function(F,s){if(s[1]==-999)return;var ty=G(F,"Field Type",1),dm=G(F,"Direction",1),t=s[1]+G(F,"Orient Angle",0)+(dm==1&&(ty<4||ty==7||ty==8||ty==11)?180:0),k=C(G(F,"Orient %",0)/100*s[0]);if(w==0)a=t;else{var d=t-a;d-=Math.round(d/360)*360;a+=d*k;}w=1-(1-w)*(1-k);});return[a,w*m,0];}`,
  scale: `
function SCALE(n,sig){var o=1;var m=EACH(n,sig,function(F){return G(F,"Scale %",100)!=100;},function(F,s){o*=Math.max(0,X(1,G(F,"Scale %",100)/100,s[0]));});return 1+(o-1)*m;}`,
  opacity: `
function FADE(n,sig){var o=1;var m=EACH(n,sig,function(F){return G(F,"Opacity %",100)!=100;},function(F,s){o*=C(X(1,G(F,"Opacity %",100)/100,s[0]));});return 1+(o-1)*m;}`,
  // Color Mode: 1 Solid, 2-4 gradients of 2, 3 and 5 colors. Returns [place in the gradient 0-4, amount, Field number].
  color: `
function TINT(n,sig,last){var o=[0,0,0],bv=-1;for(var i=1;i<=n;i++){var F=FL(i);if(!F||G(F,"Blend",1)==2)continue;var x=C(G(F,"Color Mix %",0)/100);if(x<=0)continue;var md=G(F,"Color Mode",3),v=C(sig(i,F)[0]);if(!last&&v<bv)continue;bv=v;o=md==1?[0,x*v,i]:[v*(md==2?1:md==3?2:4),x,i];}return o;}
function STOP(F,i){return G(F,"Color "+(i+1),[1,1,1,1]);}`,
};
const HEAD = '// Motion Fields\n', HOME = 'var h=hasParent?parent.toWorld(position.value):position.value;h=h.length>2?[h[0],h[1],h[2]]:[h[0],h[1]];var id=G(thisLayer,"Seed",index);';
const PS = 'time>=G(thisLayer,"Physics Start",1e9)-0.0005', K = 'G(thisLayer,"Field Strength",100)/100', SG = 'function sg(i){return effect("Field Signal "+i)(1).value;}', L = p => HEAD + BASE + READ + (p || '') + '\n';
// @N@ is the number of Fields on the layer.
export const layerExpr = {
  signal: L(WEIGHT + SIGNAL) + HOME + 'SIGNAL(FL(@I@),h,id);',
  offset: L(PASS.offset) + SG + 'if(' + PS + ')[0,0,0];else{' + HOME + 'var o=OFFSET(@N@,sg,h,id),k=' + K + ';[o[0]*k,o[1]*k,o[2]*k];}',
  rotation: L(PASS.rotation) + SG + 'if(' + PS + ')[0,0,0];else{var o=ROT(@N@,sg,G(thisLayer,"Seed",index)),k=' + K + ';[o[0]*k,o[1]*k,o[2]*k];}',
  orient: L(PASS.orient) + SG + 'if(' + PS + ')[0,0,0];else{var o=ORIENT(@N@,sg);[o[0],o[1]*' + K + ',0];}',
  output: L(PASS.scale + PASS.opacity) + SG + 'var k=' + K + ',s=SCALE(@N@,sg),o=FADE(@N@,sg),v=0,i;for(i=1;i<=@N@;i++){var F=FL(i);if(F&&G(F,"Blend",1)==1)v=Math.max(v,sg(i)[0]);}[(1+(s-1)*k)*100,(1+(o-1)*k)*100,v*k*100];',
  color: L(PASS.color) + SG + 'var o=TINT(@N@,sg);if(o[2]==0)[1,1,1,0];else{var F=FL(o[2]),i=Math.min(3,Math.floor(o[0])),a=STOP(F,i),b=STOP(F,i+1),t=o[0]-i;[X(a[0],b[0],t),X(a[1],b[1],t),X(a[2],b[2],t),o[1]*C(' + K + ')];}',
  anchor2: 'var d=effect("Field Offset")(1).value;d=[d[0],d[1]];if(d[0]==0&&d[1]==0)value;else{if(hasParent){var q0=parent.fromWorld(d),q1=parent.fromWorld([0,0]);d=[q0[0]-q1[0],q0[1]-q1[1]];}var a=degreesToRadians(rotation.value),c=Math.cos(a),s=Math.sin(a),k=scale.value,x=Math.abs(k[0])<0.01?0.01:k[0],y=Math.abs(k[1])<0.01?0.01:k[1];[value[0]-(d[0]*c+d[1]*s)*100/x,value[1]-(-d[0]*s+d[1]*c)*100/y];}',
  anchor3: 'var d=effect("Field Offset")(1).value;d=[d[0],d[1],d[2]];if(d[0]==0&&d[1]==0&&d[2]==0)value;else{if(hasParent){var q0=parent.fromWorld(d),q1=parent.fromWorld([0,0,0]);d=[q0[0]-q1[0],q0[1]-q1[1],q0[2]-q1[2]];}function R(v,i,j,g){var a=-degreesToRadians(g),c=Math.cos(a),s=Math.sin(a),p=v[i],q=v[j];v[i]=p*c-q*s;v[j]=p*s+q*c;}var o=orientation.value,k=scale.value;R(d,1,2,o[0]);R(d,2,0,o[1]);R(d,0,1,o[2]);R(d,1,2,rotationX.value);R(d,2,0,rotationY.value);R(d,0,1,rotationZ.value);function Z(v){return Math.abs(v)<0.01?0.01:v;}[value[0]-d[0]*100/Z(k[0]),value[1]-d[1]*100/Z(k[1]),value[2]-d[2]*100/Z(k[2])];}',
  rx: 'value+effect("Field Rotation")(1)[0];', ry: 'value+effect("Field Rotation")(1)[1];',
  rz: 'var r=value+effect("Field Rotation")(1)[2],o=effect("Field Orient")(1).value;if(o[1]!=0){var d=o[0]-r;d-=Math.round(d/360)*360;r+=d*o[1];}r;',
  scale: 'var k=effect("Field Output")(1)[0]/100;value.length>2?[value[0]*k,value[1]*k,value[2]]:[value[0]*k,value[1]*k];',
  opacity: 'value*effect("Field Output")(1)[1]/100;', tint: 'effect("Field Color")(1);', tintAmount: '100*effect("Field Color")(1)[3];',
};
// Native text: every letter is evaluated on its own inside Expression Selectors. @PTS@: letter centers in layer space.
const LETTER = 'var Q=@PTS@,z=Math.max(0,Math.min(Q.length-1,textIndex-1)),q0=Q[z],id=G(thisLayer,"Seed",index)*131+z,h=null;function sg(i,F){if(!h){h=toWorld(q0);h=[h[0],h[1]];}return SIGNAL(F,h,id);}var k=' + K + ';', T = p => L(WEIGHT + SIGNAL + p) + LETTER;
export const textExpr = {
  position: T(PASS.offset) + 'var h0=toWorld(q0);h=[h0[0],h0[1]];var o=OFFSET(@N@,sg,h,id);if(o[0]==0&&o[1]==0)[0,0,0];else{var P=fromWorld([h[0]+o[0]*k,h[1]+o[1]*k]);[(P[0]-q0[0])/100,(P[1]-q0[1])/100,0];}', // the animator moves 10000 px, so 1 % = 100 px
  rotation: T(PASS.rotation + PASS.orient) + 'var r=ROT(@N@,sg,id)[2]*k,o=ORIENT(@N@,sg);if(o[1]!=0){var d=o[0]-r;d-=Math.round(d/360)*360;r+=d*o[1]*k;}r/3.6;',
  scale: T(PASS.scale) + '((1+(SCALE(@N@,sg)-1)*k)*100-100)/9;', opacity: T(PASS.opacity) + '100*(1-FADE(@N@,sg))*k;',
  // Five color animators in a row, one per stop. Two neighbors at a time reproduce any point of the gradient.
  color: T(PASS.color) + 'var o=TINT(@N@,sg,true),m=C(o[1]*k),i=Math.min(3,Math.floor(o[0])),t=o[0]-i,j=@J@;j==i?(m*t>=1?0:100*m*(1-t)/(1-m*t)):j==i+1?100*m*t:0;',
};
export const textColor = L(PASS.color) + 'var c=value,i;for(i=@N@;i>=1;i--){var F=FL(i);if(F&&G(F,"Color Mix %",0)>0){c=STOP(F,@J@);break;}}c;';
// Audio: keys hold the raw level of each frame. Level turns them into 0-100.
export const audioExpr = 'var R=effect("Raw Level")(1),pk=Math.max(0.0001,effect("Peak")(1).value),fl=Math.min(pk-0.0001,effect("Floor")(1).value),md=Math.max(0.02,Math.min(0.98,effect("Mid %")(1).value/100)),at=Math.max(0,effect("Attack")(1).value),rl=Math.max(0,effect("Release")(1).value),g=Math.log(0.5)/Math.log(md),f=thisComp.frameDuration,n=Math.min(40,Math.ceil((at+rl)/f)),b=0,k;function V(t){var x=Math.max(0,Math.min(1,(R.valueAtTime(t)-fl)/(pk-fl)));return x<=0?0:Math.pow(x,g);}if(n==0)b=V(time);else for(k=0;k<=n;k++){var a=k*f,w=a<at?(a+f)/(at+f):rl<=0?(k==0?1:0):1-(a-at)/rl;if(w>0){w=V(time-a)*Math.min(1,w);if(w>b)b=w;}}b*100;';
// Impacts: progress runs from 0 at the hit to 1 when the decay ends.
const HIT = 'var I=effect("Impact Controls")(1),K=effect("Impact Keys")(1),at=Math.max(0,I.effect("Attack")(1).value),dc=Math.max(0.001,I.effect("Decay")(1).value),n=K.numKeys?K.nearestKey(time).index:0;if(n>0&&K.key(n).time>time+0.0005)n--;var a=n?time-K.key(n).time:1e9,v=n?K.key(n)[0]/100:0,e=a<at?a/at:Math.max(0,1-(a-at)/dc),p=Math.max(0,Math.min(1,a/(at+dc)));';
export const impactExpr = { level: HIT + 'a>at+dc?0:100*v*e*e;', color: HIT + 'var m=I.effect("Color Mode")(1).value,c=m==1?1:m==2?2:m==3?3:5,x=p*(c-1),i=Math.min(3,Math.floor(x)),A=I.effect("Color "+(i+1))(1).value,B=I.effect("Color "+(i+2))(1).value,t=c==1?0:x-i;[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t,1];',
  amount: HIT + 'var m=I.effect("Color Mode")(1).value;a>at+dc?0:m==1?100*v*e*e:100*Math.min(1,v*1.6)*Math.min(1,at>0?a/at:1)*Math.min(1,(1-p)/0.15);' };
export const LIVE = { layer: layerExpr, text: textExpr, textColor, audio: audioExpr, impact: impactExpr, types: TYPES, directions: DIRECTIONS };
export const FW = new Function(BASE + WEIGHT + '\nreturn FW;')(), NEAR = new Function(BASE + WEIGHT + '\nreturn NEAR;')();
// For the cells of a Bento: how much the Fields in @L@ make a cell grow, from its place @H@ at rest. It goes on a plain slider.
export const growExpr = '// Motion Fields Bento\n' + BASE + READ + WEIGHT + SIGNAL + '\nvar Q=[@L@],h=parent.toWorld([@H@]),o=1,i,s,b;h=[h[0],h[1]];for(i=0;i<Q.length;i++){b=G(Q[i],"Scale %",100)/100;if(b==1)continue;s=SIGNAL(Q[i],h,@I@);o*=X(1,b,s[0]);}Math.max(1,value*Math.max(0.05,o));';

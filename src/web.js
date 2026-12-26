// Web: lines between clones, or between any layers. Trail: the path a layer has drawn. Both are one path on a shape layer, worked out live.
// The same text runs in the expressions and in the tests.
export const WEBS = ['Near', 'Nearest', 'Sequence', 'Origin'];
// Where the middle of a layer is in the composition at a moment, with what its Fields and Deformers add. The parent gives it, so rotation and scale of the clone are not worked out.
const SPOT = `
function N(L,n,d){try{return L.effect(n)(1).value;}catch(e){return d;}}
function SPOT(L,t){var p=L.position.valueAtTime(t),K=L.hasParent?L.parent:null,D=p.length>2,d=null,q;try{d=L.effect("Field Offset")(1).valueAtTime(t);if(d[0]==0&&d[1]==0&&d[2]==0)d=null;}catch(e){d=null;}try{q=L.effect("Deform Place")(1).valueAtTime(t);d=d||[0,0,0];d=[d[0]+q[0],d[1]+q[1],d[2]+(D?q[2]:0)];}catch(e){}
 if(!D){if(K)p=K.toComp(p,t);return d?[p[0]+d[0],p[1]+d[1]]:[p[0],p[1]];}
 if(!K)K=L;if(K===L){q=L.anchorPoint.valueAtTime(t);if(d){q=L.toWorld(q,t);q=L.fromWorld([q[0]+d[0],q[1]+d[1],q[2]+d[2]],t);}}else{q=p;if(d){q=K.toWorld(q,t);q=K.fromWorld([q[0]+d[0],q[1]+d[1],q[2]+d[2]],t);}}
 q=K.toComp(q,t);return[q[0],q[1]];}`;
// Lines are thin filled shapes, so each one has its own width. One pen draws them all without lifting: it goes along one side of a line, draws what hangs from the other end, and comes back along the other side.
const LINES = `
function C1(v){return Math.max(0,Math.min(1,v));}
function MX(p,q,t){return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];}
function PEN(){var V=[],I=[],O=[],Z=[0,0];return{to:function(p,i,o){V.push(p);I.push(i||Z);O.push(o||Z);},done:function(){return V.length>2?[V,I,O]:[[Z,Z,Z],[Z,Z,Z],[Z,Z,Z]];}};}
// One side of a line from a to b, w wide, bent through m if there is one.
function SIDE(P,a,b,m,w){var A=m?[m[0]-a[0],m[1]-a[1]]:[b[0]-a[0],b[1]-a[1]],B=m?[b[0]-m[0],b[1]-m[1]]:A,l=Math.sqrt(A[0]*A[0]+A[1]*A[1]),k=Math.sqrt(B[0]*B[0]+B[1]*B[1]),n,q;
 if(l<1e-6){A=B;l=k;}if(k<1e-6){B=A;k=l;}if(l<1e-6){P.to(a);P.to(b);return;}n=[-A[1]/l*w/2,A[0]/l*w/2];q=[-B[1]/k*w/2,B[0]/k*w/2];
 P.to([a[0]+n[0],a[1]+n[1]],null,m?[A[0]*2/3,A[1]*2/3]:null);P.to([b[0]+q[0],b[1]+q[1]],m?[-B[0]*2/3,-B[1]*2/3]:null,null);}
function DOT(P,p,r){var k=r*0.5523;P.to([p[0],p[1]-r],null,[-k,0]);P.to([p[0]-r,p[1]],[0,-k],[0,k]);P.to([p[0],p[1]+r],[-k,0],[k,0]);P.to([p[0]+r,p[1]],[0,k],[0,-k]);P.to([p[0],p[1]-r],[k,0],null);}
// S: points. E: lines [from, to, width, bend or null, how much of it is drawn 0-1]. dot: radius of the points, 0 for none.
function DRAW(S,E,dot){var P=PEN(),n=S.length,A=[],i,j,k,e,c,m,seen=[],own=[],far=[],near=[],d,x,y,q;for(i=0;i<n;i++)A.push([]);
 for(i=0;i<E.length;i++){e=E[i];e.did=false;A[e[0]].push(e);if(e[4]>=1)A[e[1]].push(e);}
 // Groups of lines that do not touch are joined by a line without width, between their closest points.
 for(i=0;i<n;i++)own.push(-1);var groups=[];for(i=0;i<n;i++){if(own[i]>=0||(!A[i].length&&!(dot>0)))continue;q=[i];own[i]=groups.length;for(k=0;k<q.length;k++)for(j=0;j<A[q[k]].length;j++){e=A[q[k]][j];if(e[4]<1)continue;x=e[0]==q[k]?e[1]:e[0];if(own[x]<0){own[x]=own[i];q.push(x);}}groups.push(q);}
 if(!groups.length)return P.done();var left=[];for(k=1;k<groups.length;k++)left.push(k);
 for(i=0;i<n;i++){far.push(1e18);near.push(0);}
 function join(q){for(var a=0;a<left.length;a++){var G=groups[left[a]];for(var b=0;b<G.length;b++){var u=G[b];for(var z=0;z<q.length;z++){x=S[u][0]-S[q[z]][0];y=S[u][1]-S[q[z]][1];d=x*x+y*y;if(d<far[u]){far[u]=d;near[u]=q[z];}}}}}
 join(groups[0]);while(left.length){var bd=1e18,bk=0,bu=0;for(k=0;k<left.length;k++)for(j=0;j<groups[left[k]].length;j++){i=groups[left[k]][j];if(far[i]<bd){bd=far[i];bk=k;bu=i;}}e=[near[bu],bu,0,null,1];e.did=false;A[near[bu]].push(e);A[bu].push(e);q=groups[left[bk]];left.splice(bk,1);join(q);}
 function tour(u){seen[u]=true;if(dot>0)DOT(P,S[u],dot);for(var a=0;a<A[u].length;a++){var e=A[u][a],v,f,t,g;if(e.did)continue;e.did=true;v=e[0]==u?e[1]:e[0];f=S[u];t=S[v];g=e[3]?[(f[0]+t[0])/2+e[3][0]*2,(f[1]+t[1])/2+e[3][1]*2]:null;
  if(e[4]<1){if(g){var h=MX(f,g,e[4]);t=MX(h,MX(g,t,e[4]),e[4]);g=h;}else t=MX(f,t,e[4]);}SIDE(P,f,t,g,e[2]);if(e[4]>=1&&!seen[v])tour(v);SIDE(P,t,f,g,e[2]);}}
 tour(groups[0][0]);return P.done();}`;
// Which points are joined. Returns {S: points, E: [from, to, how far from the limit 0-1, where it sags, turn]}. turn: [group, how many groups, when it starts and ends inside its group]. A line from the origin grows before its rings. o: {type, dist, max, closed, rings, center}
const JOIN = `
function JOIN(S,o){var n=S.length,E=[],i,j,k,d,x,y,m,L,q,seen={};
 function D(a,b){x=S[a][0]-S[b][0];y=S[a][1]-S[b][1];return Math.sqrt(x*x+y*y);}
 if(o.type==1){m=Math.max(0.001,o.dist);for(i=0;i<n;i++)for(j=i+1;j<n;j++){x=S[i][0]-S[j][0];if(x>m||x<-m)continue;y=S[i][1]-S[j][1];if(y>m||y<-m)continue;d=Math.sqrt(x*x+y*y);if(d<m)E.push([i,j,1-d/m]);}}
 else if(o.type==2){for(i=0;i<n;i++){L=[];for(j=0;j<n;j++){if(j==i)continue;d=D(i,j);if(L.length<o.max||d<L[L.length-1][0]){k=L.length;while(k>0&&L[k-1][0]>d)k--;L.splice(k,0,[d,j]);if(L.length>o.max)L.pop();}}for(k=0;k<L.length;k++){j=L[k][1];q=i<j?i+"_"+j:j+"_"+i;if(seen[q])continue;seen[q]=1;E.push([Math.min(i,j),Math.max(i,j),o.dist>0?C1(1-L[k][0]/o.dist):1]);}}}
 else if(o.type==3){for(i=0;i<n-1;i++)E.push([i,i+1,1]);if(o.closed&&n>2)E.push([n-1,0,1]);}
 else if(o.type==4&&n){var c=o.center,A=[],P=[],r=Math.max(1,o.rings),h=o.rings>0?0.5:1;if(!c){c=[0,0];for(i=0;i<n;i++){c[0]+=S[i][0]/n;c[1]+=S[i][1]/n;}}for(i=0;i<n;i++)A.push([Math.atan2(S[i][1]-c[1],S[i][0]-c[0]),S[i]]);A.sort(function(a,b){return a[0]-b[0];});P.push(c);
  for(i=0;i<n;i++)for(k=1;k<=r;k++){q=k/r;P.push([c[0]+(A[i][1][0]-c[0])*q,c[1]+(A[i][1][1]-c[1])*q]);E.push([k>1?i*r+k-1:0,i*r+k,1,null,[i,n,(k-1)/r*h,k/r*h]]);}
  if(n>2&&o.rings>0)for(k=1;k<=r;k++)for(i=0;i<n;i++){j=(i+1)%n;x=P[i*r+k];y=P[j*r+k];E.push([i*r+k,j*r+k,1,[c[0]-(x[0]+y[0])/2,c[1]-(x[1]+y[1])/2],[i,n,0.5+(k-1)/r/2,0.5+k/r/2]]);}return{S:P,E:E};}
 return{S:S,E:E};}
// w: width, fade 0-1, sag as part of the length, rev 0-1, one: how much the lines wait for each other, dot: size of the points.
function WEB(S,o,w,fade,sag,rev,one,dot){var J=JOIN(S,o),E=[],i,e,k,g,u,l,x,y,a,b,n=J.E.length;for(i=0;i<n;i++){e=J.E[i];k=1-fade+fade*C1(e[2]);u=e[4]?(C1(rev*(1+(e[4][1]-1)*one)-e[4][0]*one)-e[4][2])/(e[4][3]-e[4][2]):rev*(1+(n-1)*one)-i*one;u=C1(u);if(u>0.9999)u=1;if(k*w<0.02||u<=0)continue;g=null;if(sag!=0){a=J.S[e[0]];b=J.S[e[1]];x=b[0]-a[0];y=b[1]-a[1];l=Math.sqrt(x*x+y*y)*sag;if(e[3]){x=Math.sqrt(e[3][0]*e[3][0]+e[3][1]*e[3][1])||1;g=[e[3][0]/x*l,e[3][1]/x*l];}else if(o.type!=4||!(o.rings>0))g=[0,Math.abs(x)*sag];}E.push([e[0],e[1],w*k,g,u]);}
 return DRAW(J.S,E,rev>0?dot/2:0);}`;
export const webText = LINES + JOIN;
export const makeWeb = () => new Function(webText + '\nreturn{JOIN:JOIN,WEB:WEB,DRAW:DRAW};')();
// The layers it joins: every clone of the Cloner in "Cloner", or the ones in "Layer 1", "Layer 2"…
const FROM = `
function FROM(t){var K=null,S=[],i,L,n=thisComp.numLayers,j;try{K=effect("Cloner")(1);j=K.index;if(K.name===undefined)K=null;}catch(e){K=null;}
 if(K){for(i=1;i<=n;i++){L=thisComp.layer(i);if(!L.hasParent||L.parent.index!=j||L.index==index||!L.active)continue;try{L.effect("Field Type")(1).value;continue;}catch(e){}if(L.opacity.valueAtTime(t)<=0)continue;S.push(SPOT(L,t));}return S;}
 for(i=1;i<200;i++){try{L=effect("Layer "+i)(1);}catch(e){break;}try{if(L.name!==undefined&&L.index!=index&&L.active)S.push(SPOT(L,t));}catch(e){}}return S;}`;
export const webExpr = '// Motion Fields Web\n' + SPOT + webText + FROM + `
var T=thisLayer,c=null,X;try{X=effect("Center Layer")(1);if(X.name!==undefined&&X.index!=index)c=SPOT(X,time);}catch(e){c=null;}
if(!c)try{X=effect("Cloner")(1);if(X.name!==undefined){c=X.toComp(X.anchorPoint.value);c=[c[0],c[1]];}}catch(e){c=null;}
X=WEB(FROM(time),{type:N(T,"Connect",1),dist:N(T,"Distance",200),max:Math.max(1,Math.round(N(T,"Lines Each",2))),closed:N(T,"Close",0)==1,rings:Math.max(0,Math.round(N(T,"Rings",0))),center:c},Math.max(0,N(T,"Width",3)),C1(N(T,"Fade %",100)/100),N(T,"Sag %",0)/100,C1(N(T,"Reveal %",100)/100),C1(N(T,"One by One %",0)/100),N(T,"Point Size",0));createPath(X[0],X[1],X[2],true);`;
// ---------- Trail ----------
// Points from the oldest to the newest, joined by a smooth curve that passes through all of them.
const CURVE = `
function CURVE(P,s){var n=P.length,I=[],O=[],k,a,b;if(n<2)return n?[[P[0],P[0]],[[0,0],[0,0]],[[0,0],[0,0]]]:[[[0,0],[0,0]],[[0,0],[0,0]],[[0,0],[0,0]]];for(k=0;k<n;k++){a=P[Math.max(0,k-1)];b=P[Math.min(n-1,k+1)];var x=(b[0]-a[0])/6*s,y=(b[1]-a[1])/6*s;I.push(k?[-x,-y]:[0,0]);O.push(k<n-1?[x,y]:[0,0]);}return[P,I,O];}
// Moments to read, in seconds: every step frames back from now, never before the start.
function MOMENTS(now,from,len,step,f,most){var T=[],k,t,L=Math.min(len,now-from),n;if(L<0)return T;step=Math.max(step*f,L/most);n=Math.floor(L/step+1e-6);if(L-n*step>f*0.25)T.push(now-L);for(k=n;k>=0;k--)T.push(now-k*step);return T;}`;
export const trailText = CURVE;
export const makeTrail = () => new Function(trailText + '\nreturn{CURVE:CURVE,MOMENTS:MOMENTS};')();
// @N@: number of the layer this path follows.
export const trailExpr = '// Motion Fields Trail\n' + SPOT + CURVE + `
var T=thisLayer,f=thisComp.frameDuration,L=null,P=[],i,M,t0,ln;try{L=effect("Layer @N@")(1);if(L.name===undefined||L.index==index)L=null;}catch(e){L=null;}
if(L){t0=Math.max(L.inPoint,0);ln=N(T,"Whole Path",0)==1?1e6:Math.max(0,N(T,"Length",30))*f;if(N(T,"Length in Beats",0)>0&&ln<1e6){var B=120;try{B=effect("Beat Grid")(1).effect("BPM")(1).value;}catch(e){}ln=N(T,"Length in Beats",0)*60/B;}
M=MOMENTS(Math.min(time-N(T,"Offset",0)*f,L.outPoint),t0,ln,Math.max(0.25,N(T,"Detail",2)),f,ln>=1e6?300:120);for(i=0;i<M.length;i++)P.push(SPOT(L,M[i]));}
P=CURVE(P,Math.max(0,N(T,"Smooth %",100)/100));createPath(P[0],P[1],P[2],false);`;
export const WEB = { web: webExpr, trail: trailExpr, types: WEBS };

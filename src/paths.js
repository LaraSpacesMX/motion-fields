// Work with paths for 2.1. The text goes inside expressions, so it is old JavaScript and depends on nothing. A path is {v, i, o, c}, with handles relative to their point, as After Effects gives it.
export const SLICE = `
function LP(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}
function DS(a,b){var x=a[0]-b[0],y=a[1]-b[1];return Math.sqrt(x*x+y*y);}
function CB(s,t){var u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;return[a*s[0][0]+b*s[1][0]+c*s[2][0]+d*s[3][0],a*s[0][1]+b*s[1][1]+c*s[2][1]+d*s[3][1]];}
function CV(s,t){var u=1-t,a=3*u*u,b=6*u*t,c=3*t*t;return[a*(s[1][0]-s[0][0])+b*(s[2][0]-s[1][0])+c*(s[3][0]-s[2][0]),a*(s[1][1]-s[0][1])+b*(s[2][1]-s[1][1])+c*(s[3][1]-s[2][1])];}
// Length of a piece of a curve, with five points of Gauss
function GL(s,a,b){var X=[0,0.5384693101056831,0.906179845938664],W=[0.5688888888888889,0.47862867049936647,0.23692688505618908],m=(a+b)/2,h=(b-a)/2,k,p,r=0;for(k=0;k<3;k++){p=CV(s,m+h*X[k]);r+=W[k]*Math.sqrt(p[0]*p[0]+p[1]*p[1]);if(k){p=CV(s,m-h*X[k]);r+=W[k]*Math.sqrt(p[0]*p[0]+p[1]*p[1]);}}return r*h;}
// Everything about a path that is asked many times: its curves, and the length up to each eighth of each one
function PA(q){var n=q.v.length,e=q.c?n:n-1,S=[],L=[0],k,j,a,b,N=8;for(k=0;k<e;k++){a=q.v[k];b=q.v[(k+1)%n];S.push([a,[a[0]+q.o[k][0],a[1]+q.o[k][1]],[b[0]+q.i[(k+1)%n][0],b[1]+q.i[(k+1)%n][1]],b]);for(j=0;j<N;j++)L.push(L[L.length-1]+GL(S[k],j/N,(j+1)/N));}return{S:S,L:L,N:N,l:L[L.length-1],c:q.c};}
// Where a length falls: [curve, t]
function WH(A,d){var a=0,b=A.L.length-1,m,k,t,j,v,z;if(A.c&&(d<0||d>A.l))d-=Math.floor(d/A.l)*A.l;d=Math.max(0,Math.min(A.l,d));while(b-a>1){m=a+b>>1;if(A.L[m]<=d)a=m;else b=m;}k=Math.floor(a/A.N);z=a%A.N/A.N;t=z+(A.L[a+1]>A.L[a]?(d-A.L[a])/(A.L[a+1]-A.L[a]):0)/A.N;for(j=0;j<3;j++){v=CV(A.S[k],t);v=Math.sqrt(v[0]*v[0]+v[1]*v[1]);if(v<1e-6)break;t=Math.max(z,Math.min(z+1/A.N,t-(A.L[a]+GL(A.S[k],z,t)-d)/v));}return[k,t];}
// The point at a length, and its direction in radians
function PT(A,d){var w=WH(A,d),p=CB(A.S[w[0]],w[1]),v=CV(A.S[w[0]],w[1]),t=w[1];if(Math.abs(v[0])+Math.abs(v[1])<1e-6)v=CV(A.S[w[0]],t<0.5?t+1e-3:t-1e-3);return[p[0],p[1],Math.atan2(v[1],v[0])];}
// The piece of a curve between two t, exact: the same curve with other handles
function CU(s,a,b){function cut(s,t){var p=LP(s[0],s[1],t),q=LP(s[1],s[2],t),r=LP(s[2],s[3],t),x=LP(p,q,t),y=LP(q,r,t),z=LP(x,y,t);return[[s[0],p,x,z],[z,y,r,s[3]]];}var r=b<1?cut(s,b)[0]:s;return a>0?cut(r,b>0?a/b:0)[1]:r;}
// The path between two lengths. Closed paths go on past their end.
function SL(A,a,b){var o={v:[],i:[],o:[],c:false},P=[],k,x,y,g,n=A.S.length,f,s;if(b<a){k=a;a=b;b=k;}if(A.c){b=Math.min(b,a+A.l);f=Math.floor(a/A.l)*A.l;a-=f;b-=f;}else{a=Math.max(0,Math.min(A.l,a));b=Math.max(a,Math.min(A.l,b));}x=WH(A,Math.min(a,A.l));y=b>A.l?WH(A,b-A.l):WH(A,b);g=b>A.l?y[0]+n:y[0];if(b>=A.l&&b<A.l+1e-9&&!(b>A.l)){g=n-1;y=[g,1];}
 for(k=x[0];k<=g;k++){s=CU(A.S[k%n],k==x[0]?x[1]:0,k==g?y[1]:1);if(k==x[0]||k==g){if(DS(s[0],s[3])<1e-6&&DS(s[0],s[1])<1e-6&&g>x[0])continue;}P.push(s);}
 if(!P.length)P.push(CU(A.S[x[0]],x[1],x[1]));for(k=0;k<P.length;k++){s=P[k];if(!k){o.v.push(s[0]);o.i.push([0,0]);o.o.push([0,0]);}o.o[k]=[s[1][0]-s[0][0],s[1][1]-s[0][1]];o.v.push(s[3]);o.i.push([s[2][0]-s[3][0],s[2][1]-s[3][1]]);o.o.push([0,0]);}return o;}
// n pieces of the same length with a gap between them, from a to b in parts of 1: a list of [from, to] in length
function EQ(A,n,gap,a,b){var l=(b-a)*A.l,ring=A.c&&Math.abs(b-a)>0.99999,w,o=[],k;gap=Math.max(0,Math.min(gap,l/n));w=(l-gap*(ring?n:n-1))/n;for(k=0;k<n;k++)o.push([a*A.l+k*(w+gap),a*A.l+k*(w+gap)+w]);return o;}
`, WAYS = `
// A curve as a graph: its height at x. Left and right of it, the height of its ends
function GH(A,x){var k,s,a,b,t,j,n=A.S.length;if(x<=A.S[0][0][0])return A.S[0][0][1];for(k=0;k<n;k++){s=A.S[k];if(x<=s[3][0]){a=0;b=1;for(j=0;j<26;j++){t=(a+b)/2;if(CB(s,t)[0]<x)a=t;else b=t;}return CB(s,(a+b)/2)[1];}}return A.S[n-1][3][1];}
// The next length where the path is at a distance from a point
function FAR(A,d,c,r){var h=Math.max(r/6,A.l/400),e=d,k,m,f=A.c?d+A.l*1.5:A.l,p;while(e<f){p=PT(A,A.c?e+h:Math.min(e+h,A.l));if(DS(p,c)>=r){m=e;h=Math.min(e+h,f);for(k=0;k<24;k++){d=(m+h)/2;if(DS(PT(A,d),c)<r)m=d;else h=d;}return h;}e+=h;}return-1;}
// Circles that touch each other along the path. w: how large each one is next to the others. Returns their lengths and the radius of 1
function KS(A,w){var n=w.length,lo=0,hi=A.l,r,k,j,d,o,best=null,p,z;for(j=0;j<34;j++){r=(lo+hi)/2;o=[];if(A.c)d=0;else d=FAR(A,0,PT(A,0),r*w[0]);for(k=0;k<n&&d>=0;k++){o.push(d);p=PT(A,d);z=k<n-1?w[k]+w[k+1]:A.c?w[k]+w[0]:w[k];d=FAR(A,d,p,r*z);if(A.c&&d>=A.l){d=k<n-1?-1:d;}}
 if(A.c?(k==n&&d>=0&&d<A.l&&o.length==n):(k==n&&d>=0)){lo=r;best=[o,r];}else hi=r;}return best||[[],0];}
// Letters along a path, each with its own size: w widths, z sizes. Everything grows or shrinks together until it takes the length l. Returns [middle, size]
function TX(w,z,l){var s=0,k,o=[],d=0,f;for(k=0;k<w.length;k++)s+=w[k]*z[k];f=s>0?l/s:0;for(k=0;k<w.length;k++){o.push([d+w[k]*z[k]*f/2,z[k]*f]);d+=w[k]*z[k]*f;}return o;}
// The same between two lengths of a path, with room for the letters where it turns toward them. h: their height at size 1, over the path. Returns [length of the middle, size]
function TR(A,a,b,w,z,h){var N=160,D=[],T=[],k,x,y,lo=0,hi,f,j,o,best=[],u=(b-a)/N;for(k=0;k<=N;k++){x=PT(A,a+u*k)[2];if(k){y=x-D[k-1];x-=Math.round(y/6.283185307)*6.283185307;}D.push(x);}for(k=0;k<N;k++)T.push(Math.min(0,D[k+1]-D[k]));
 function go(f){var d=0,k,m,n,i,g,q,o=[];for(k=0;k<w.length;k++){n=w[k]*z[k]*f;m=-1;i=0;while(i<n-1e-9){j=Math.floor(d/u+1e-9);if(j>=N)return null;g=Math.max(0.12,1+T[j]*h*z[k]*f/u);q=Math.min((j+1)*u-d,(m<0?n/2-i:n-i)/g);d+=q;i+=q*g;if(m<0&&i>=n/2-1e-9)m=d;}o.push([a+(m<0?d:m),z[k]*f]);}return o;}
 x=0;for(k=0;k<w.length;k++)x+=w[k]*z[k];hi=x>0?(b-a)/x:0;best=go(hi);if(best)return best;best=[];for(k=0;k<26;k++){f=(lo+hi)/2;o=go(f);if(o){best=o;lo=f;}else hi=f;}return best;}
// A line that goes from one path to the other and back. a, b: the part of them it takes. h: how round
function RL(A,B,n,a,b,h){var o={v:[],i:[],o:[],c:false},k,p,q,T,g;for(k=0;k<=n;k++){T=k%2?B:A;g=(a+(b-a)*k/n)*T.l;p=PT(T,Math.min(g,T.l));q=(b-a)*T.l/n*h;o.v.push([p[0],p[1]]);o.o.push([Math.cos(p[2])*q,Math.sin(p[2])*q]);o.i.push([-Math.cos(p[2])*q,-Math.sin(p[2])*q]);}return o;}
// A grid whose cells grow near x: where a line goes. a, b: first and last line, which stay. m: how much larger, r: how far it reaches
function GX(v,x,a,b,m,r){function f(v){return v+m*r*Math.atan((v-x)/r);}return a+(b-a)*(f(v)-f(a))/(f(b)-f(a));}
// A window that keeps everything inside: full size up to e of the way, then smaller and smaller. d: distance from the middle, l: distance to the edge in that direction. Returns [distance, size]
function LN(d,l,e){var a=l*e,b=l-a,s;if(d<=a||b<=0)return[Math.min(d,l),1];s=Math.exp((a-d)/b);return[a+b*(1-s),s];}
// How far the edge of a rounded box is from its middle, in a direction
function RB(x,y,w,h,r){var l=Math.sqrt(x*x+y*y),a,b,c,d,t;if(l<1e-9)return Math.min(w,h);x=Math.abs(x)/l;y=Math.abs(y)/l;t=Math.min(x>1e-9?w/x:1e9,y>1e-9?h/y:1e9);a=w-r;b=h-r;if(x*t>a&&y*t>b){c=x*a+y*b;d=c*c-(a*a+b*b-r*r);t=c+Math.sqrt(Math.max(0,d));}return t;}
`;
export const PATHS = SLICE + WAYS;
export const make = () => new Function(PATHS + 'return{PA:PA,PT:PT,SL:SL,EQ:EQ,GH:GH,KS:KS,TX:TX,TR:TR,RL:RL,GX:GX,LN:LN,RB:RB,CB:CB,DS:DS,WH:WH};')();

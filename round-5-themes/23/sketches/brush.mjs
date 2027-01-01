// Small drawing kit: brush strokes with pressure, petals, buds.
export const f=n=>(Math.round(n*100)/100).toString();
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// smooth 1D noise
export function noise(seed){const r=rng(seed),v=Array.from({length:512},()=>r()*2-1);return x=>{const i=Math.floor(x),t=x-i,u=t*t*(3-2*t);return v[i&511]*(1-u)+v[(i+1)&511]*u}}
// Catmull-Rom through [x,y,w] points
export function spline(P,step=1.2,tight=.5){const out=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||c;const L=Math.hypot(c[0]-b[0],c[1]-b[1]),n=Math.max(2,Math.ceil(L/step));for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;const q=j=>{const m1=(c[j]-a[j])*tight,m2=(d[j]-b[j])*tight;return(2*t3-3*t2+1)*b[j]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*c[j]+(t3-t2)*m2};out.push([q(0),q(1),q(2)])}}out.push(P[P.length-1].slice(0,3));return out}
export function smooth(pts,closed=true){const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];const n=pts.length;let s=m(pts[n-1],pts[0]);let d=`M${f(s[0])} ${f(s[1])}`;for(let i=0;i<n;i++){const e=m(pts[i],pts[(i+1)%n]);d+=`Q${f(pts[i][0])} ${f(pts[i][1])} ${f(e[0])} ${f(e[1])}`}return d+"Z"}
export function stroke(P,{seed=1,rough=.12,freq=.35,step=1.2,tight=.5}={}){const S=spline(P,step,tight),nl=noise(seed),nr=noise(seed+99);const L=[],R=[];let len=0;for(let i=0;i<S.length;i++){const a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)];const dx=b[0]-a[0],dy=b[1]-a[1],h=Math.hypot(dx,dy)||1;if(i)len+=Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]);const w=Math.max(.12,S[i][2]/2);const wl=w*(1+rough*nl(len*freq)+rough*.5*nl(len*freq*3+50)),wr=w*(1+rough*nr(len*freq)+rough*.5*nr(len*freq*3+70));L.push([S[i][0]-dy/h*wl,S[i][1]+dx/h*wl]);R.push([S[i][0]+dy/h*wr,S[i][1]-dx/h*wr])}return smooth(L.concat(R.reverse()))}
// y of the main branch at x
export function yAt(P,x){const S=spline(P,.5);let b=S[0];for(const s of S)if(Math.abs(s[0]-x)<Math.abs(b[0]-x))b=s;return b}
// A petal: attached at 0,0, pointing to +x, length 1. j: jitter fn
export function petal(j,len=1,wid=1){const k=(a)=>a*(1+j()*.085);const pts=[[.03,-.06],[k(.17),-.24*wid],[k(.4),k(-.47)*wid],[k(.68),k(-.54)*wid],[k(.9),k(-.4)*wid],[k(1.02),k(-.12)*wid],[k(1.02),k(.13)*wid],[k(.9),k(.4)*wid],[k(.67),k(.54)*wid],[k(.39),k(.46)*wid],[k(.17),.24*wid],[.03,.06]].map(p=>[p[0]*len,p[1]]);return pts}
export function place(pts,{x=0,y=0,a=0,s=1,tilt=0,sq=1}){const ca=Math.cos(a),sa=Math.sin(a),ct=Math.cos(tilt),st=Math.sin(tilt);return pts.map(([u,v])=>{let X=(u*ca-v*sa)*s,Y=(u*sa+v*ca)*s;let p=X*ct+Y*st,q=(-X*st+Y*ct)*sq;return[x+p*ct-q*st,y+p*st+q*ct]})}

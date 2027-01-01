// Draws twisted linen thread as SVG paths along any centre line.
export const f=n=>(+n.toFixed(2)).toString();
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
// Catmull-Rom through points -> dense polyline
export function spline(P,n=24){const o=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||[2*P[0][0]-P[1][0],2*P[0][1]-P[1][1]],b=P[i],c=P[i+1],d=P[i+2]||[2*c[0]-b[0],2*c[1]-b[1]];
 for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}o.push(P.at(-1));return o}
export function line(pts){const S=[0];for(let i=1;i<pts.length;i++)S.push(S[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const L=S.at(-1);
 const at=s=>{let i=1;if(s<=0)i=1;else{while(i<S.length-1&&S[i]<s)i++}const a=pts[i-1],b=pts[i],d=S[i]-S[i-1]||1,t=(s-S[i-1])/d,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,tx=(b[0]-a[0])/d,ty=(b[1]-a[1])/d;return{x,y,tx,ty,nx:-ty,ny:tx}};
 return{L,at,map:(s,n)=>{const p=at(s);return[p.x+p.nx*n,p.y+p.ny*n]}}}
export const smooth=(p,closed=true)=>{ // polygon -> soft path (quadratics through midpoints)
 const n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];if(closed){let s=m(p[n-1],p[0]);let d=`M${f(s[0])} ${f(s[1])}`;for(let i=0;i<n;i++){const e=m(p[i],p[(i+1)%n]);d+=`Q${f(p[i][0])} ${f(p[i][1])} ${f(e[0])} ${f(e[1])}`}return d+'Z'}
 let d=`M${f(p[0][0])} ${f(p[0][1])}`;for(let i=1;i<n-1;i++){const e=i==n-2?p[n-1]:m(p[i],p[i+1]);d+=`Q${f(p[i][0])} ${f(p[i][1])} ${f(e[0])} ${f(e[1])}`}return d};
export const LINEN={deep:'#4d4334',shade:'#a08c69',body:'#d8c7a2',light:'#f3e9d0'};
// w: full width. taper: [start,end] length over which it dives. pitch: length of one ply turn
export function thread(pts,{w=6,taper=[3,3],end=[.5,.5],pitch=null,seed=1,c=LINEN,shadow='#070a18',so=.55,sh=[.6,1.6],fibres=0}={}){
 const r=rng(seed),C=line(pts),L=C.L,P=pitch||w*.95,h=w/2;
 const W=s=>{let k=1;if(taper[0]&&s<taper[0]){const t=Math.max(0,s/taper[0]);k=end[0]+(1-end[0])*Math.sqrt(1-(1-t)**2)}if(taper[1]&&s>L-taper[1]){const t=Math.max(0,(L-s)/taper[1]);k=Math.min(k,end[1]+(1-end[1])*Math.sqrt(1-(1-t)**2))}return h*k*(1+.05*Math.sin(s*.37+seed)+.03*Math.sin(s*1.1+seed*2))};
 const step=Math.max(.8,w*.18),top=[],bot=[];for(let s=0;s<=L+1e-6;s+=step){top.push(C.map(s,-W(s)*.93));bot.push(C.map(s,W(s)*.93))}top.push(C.map(L,-W(L)*.93));bot.push(C.map(L,W(L)*.93));
 const out=[...top,C.map(L+W(L)*.5,0),...bot.reverse(),C.map(-W(0)*.5,0)],body=smooth(out);
 let dA='',dB='',dC='';
 for(let s=-P*.4+r()*P*.3;s<L+P*.4;s+=P*(.94+r()*.12)){ // each ply crossing the front
  const lens=(T,off,u0,u1,sk=P*.62)=>{const a=[],b=[],N=7;for(let i=0;i<=N;i++){const u=u0+(u1-u0)*i/N,v=(i/N*2-1),t=T*Math.sqrt(Math.max(0,1-v*v*.93)),cs=s+off-sk*u*(1.12-.18*u*u);const cl=q=>Math.min(L+.2*w*0,Math.max(0,q));const w1=W(cl(cs));a.push(C.map(cl(cs-t),u*w1));b.push(C.map(cl(cs+t),u*w1))}return smooth([...a,...b.reverse()])};
  dA+=lens(P*.43,0,-1.02,1.02);dB+=lens(P*.33,-.02*P,-.98,.5);dC+=lens(P*.14,-.08*P,-.72,-.02)}
 let fib='';for(let i=0;i<fibres;i++){const s=r()*L,sd=r()<.6?-1:1,a=C.map(s,sd*h*.8),q=C.map(s+w*(.3+r()*.5),sd*(h*1.15+r()*w*.25)),e=C.map(s+w*(.7+r()*.9),sd*(h*1.1+r()*w*.42));fib+=`M${f(a[0])} ${f(a[1])}Q${f(q[0])} ${f(q[1])} ${f(e[0])} ${f(e[1])}`}
 return (so?`<path d="${body}" transform="translate(${sh})" fill="${shadow}" opacity="${so}"/>`:'')+`<path d="${body}" fill="${c.deep}"/><path d="${dA}" fill="${c.shade}"/><path d="${dB}" fill="${c.body}"/><path d="${dC}" fill="${c.light}"/>`+(fib?`<path d="${fib}" fill="none" stroke="${c.body}" stroke-width="${f(w*.055)}" stroke-linecap="round" opacity=".75"/>`:'')}

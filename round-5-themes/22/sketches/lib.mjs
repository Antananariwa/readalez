// Small painting kit: seeded brush strokes as plain SVG paths.
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const f=n=>(+n.toFixed(2)).toString();
// smooth closed/open curve through points (Catmull-Rom to Bezier)
export function curve(p,close=false,t=.5){const n=p.length;let d=`M${f(p[0][0])} ${f(p[0][1])}`;const g=i=>close?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];
 for(let i=0;i<(close?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2),k=t/3*1;d+=`C${f(b[0]+(c[0]-a[0])*k)} ${f(b[1]+(c[1]-a[1])*k)} ${f(c[0]-(e[0]-b[0])*k)} ${f(c[1]-(e[1]-b[1])*k)} ${f(c[0])} ${f(c[1])}`}
 return d+(close?'Z':'')}
// one brush stroke: tapered, uneven, slightly bowed
export function stroke(r,x,y,len,w,fill,op=1,bow=0){const n=Math.max(4,Math.round(len/9)),top=[],bot=[];
 for(let i=0;i<=n;i++){const u=i/n,env=Math.pow(Math.sin(Math.PI*(.04+.92*u)),.55),b=bow*Math.sin(Math.PI*u);
  const xx=x+len*u+(r()-.5)*len/n*.5;
  top.push([xx,y+b-w*.5*env*(.65+.7*r())]);bot.push([xx,y+b+w*.5*env*(.65+.7*r())])}
 return `<path d="${curve([...top,...bot.reverse()],true)}" fill="${fill}"${op<1?` opacity="${f(op)}"`:''}/>`}
export const lerp=(a,b,t)=>a+(b-a)*t;
export function mix(a,b,t){const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=h(a),B=h(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')}
// ridge: hand-placed points plus small unevenness, filled down to y
export function ridge(r,pts,base,j=.35,step=5){const out=[];for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],n=Math.max(1,Math.round((b[0]-a[0])/step));for(let k=0;k<n;k++){const u=k/n,s=u*u*(3-2*u);out.push([lerp(a[0],b[0],u),lerp(a[1],b[1],s)+(r()-.5)*2*j])}}
 out.push(pts.at(-1));return curve(out)+`L${pts.at(-1)[0]} ${base}L${pts[0][0]} ${base}Z`}

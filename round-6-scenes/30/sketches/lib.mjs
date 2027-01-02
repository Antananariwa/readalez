// Small drawing tools: OKLCH colours, uneven lines, grass blades, soft leafy masses.
export const ok=(L,C,h)=>{for(;C>=0;C-=.004){const a=C*Math.cos(h*Math.PI/180),b=C*Math.sin(h*Math.PI/180);const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
 const v=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];
 if(v.every(x=>x>-.002&&x<1.002))return"#"+v.map(x=>{x=Math.min(1,Math.max(0,x));x=x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055;return Math.round(x*255).toString(16).padStart(2,0)}).join("")}return"#000"};
export const mix=(p,q,t)=>{const A=[p[0],p[1]*Math.cos(p[2]*Math.PI/180),p[1]*Math.sin(p[2]*Math.PI/180)],B=[q[0],q[1]*Math.cos(q[2]*Math.PI/180),q[1]*Math.sin(q[2]*Math.PI/180)],c=A.map((v,i)=>v+(B[i]-v)*t);return[c[0],Math.hypot(c[1],c[2]),(Math.atan2(c[2],c[1])*180/Math.PI+360)%360]};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const f=v=>+v.toFixed(2);
// Smooth line through points.
export const curve=(p,closed)=>{const n=p.length,g=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];let d=`M${f(p[0][0])} ${f(p[0][1])}`;for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2);d+=`C${f(b[0]+(c[0]-a[0])/6)} ${f(b[1]+(c[1]-a[1])/6)} ${f(c[0]-(e[0]-b[0])/6)} ${f(c[1]-(e[1]-b[1])/6)} ${f(c[0])} ${f(c[1])}`}return d+(closed?"Z":"")};
// A limb: points as [x, y, width], filled, thick to thin.
export const limb=(p)=>{const L=[],R=[];p.forEach((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1;L.push([q[0]-dy/n*q[2]/2,q[1]+dx/n*q[2]/2]);R.unshift([q[0]+dy/n*q[2]/2,q[1]-dx/n*q[2]/2])});return curve([...L,...R],true)};
export const blade=(x,y,h,lean,w)=>{const tx=x+lean,ty=y-h,mx=x+lean*.28,my=y-h*.62;return`M${f(x-w/2)} ${f(y)}Q${f(mx-w*.45)} ${f(my)} ${f(tx)} ${f(ty)}Q${f(mx+w*.55)} ${f(my+h*.05)} ${f(x+w/2)} ${f(y)}Z`};
// An uneven round mass, for leaves far away.
export const mass=(r,cx,cy,rx,ry,k=.16,n=13)=>{const p=[],o=r()*6;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+o+(r()-.5)*.25,q=1+(r()-.5)*2*k;p.push([cx+Math.cos(a)*rx*q,cy+Math.sin(a)*ry*q])}return curve(p,true)};

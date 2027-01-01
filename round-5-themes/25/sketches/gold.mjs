import fs from "fs";import {sample,line,cutX,cut} from "./crack.mjs";
const h1=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)-.5};
const noise=(x,s)=>{const i=Math.floor(x),t=x-i,u=t*t*(3-2*t);return h1(i,s)*(1-u)+h1(i+1,s)*u};
// distance to a sampled line, less its half width there; the two sides breathe on their own
function field(S,seed,A=1){const R=S.map((p,i)=>p[2]/2);
  return (x,y)=>{let best=1e9;for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1];if(Math.abs(a[0]-x)>16||Math.abs(a[1]-y)>16)continue;
    const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1;let t=((x-a[0])*dx+(y-a[1])*dy)/l;t=Math.max(0,Math.min(1,t));
    const px=x-a[0]-dx*t,py=y-a[1]-dy*t,side=dx*py-dy*px>0?1:2,r=R[i]+(R[i+1]-R[i])*t;
    const d=Math.hypot(px,py)-r*(1+A*.42*noise((i+t)*.8/11,seed+side)+A*.22*noise((i+t)*.8/4.5,seed+side+9));if(d<best)best=d}return best}}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4};
export function contour(lines,levels,{k=4.5,g=.3,spots=[],amp=1,m=16,ks=5}={}){
  const F=lines.map((S,i)=>field(S,i*13+3,amp));let xs=lines.flat().map(p=>p[0]).concat(spots.map(s=>s[0])),ys=lines.flat().map(p=>p[1]).concat(spots.map(s=>s[1]));
  const x0=Math.min(...xs)-m,x1=Math.max(...xs)+m,y0=Math.min(...ys)-m,y1=Math.max(...ys)+m,W=Math.ceil((x1-x0)/g),H=Math.ceil((y1-y0)/g);
  const V=[];for(let j=0;j<=H;j++){const r=new Float64Array(W+1);for(let i=0;i<=W;i++){const x=x0+i*g,y=y0+j*g;let d=1e3;for(const f of F)d=smin(d,f(x,y),k);for(const s of spots)d=smin(d,Math.hypot((x-s[0])/(s[3]||1),y-s[1])-s[2]-(s[4]||0)*Math.sin(3*Math.atan2(y-s[1],x-s[0])+.6),ks);r[i]=d}V.push(r)}
  return levels.map(L=>trace(V,W,H,L,x0,y0,g))}
function trace(V,W,H,L,x0,y0,g){const seg=new Map(),pt={};const key=(a,b,c)=>a+","+b+","+c;
  const E=(i,j,o)=>{const k=key(i,j,o);if(!pt[k]){const a=V[j][i],b=o?V[j+1][i]:V[j][i+1],t=(L-a)/(b-a);pt[k]=o?[x0+i*g,y0+(j+t)*g]:[x0+(i+t)*g,y0+j*g]}return k};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=V[j][i]<L,b=V[j][i+1]<L,c=V[j+1][i+1]<L,d=V[j+1][i]<L,n=a|b<<1|c<<2|d<<3;if(!n||n==15)continue;
    const T=()=>E(i,j,0),R=()=>E(i+1,j,1),B=()=>E(i,j+1,0),Q=()=>E(i,j,1),add=(p,q)=>seg.set(p,q);
    ({1:()=>add(T(),Q()),2:()=>add(R(),T()),3:()=>add(R(),Q()),4:()=>add(B(),R()),5:()=>{add(T(),Q());add(B(),R())},6:()=>add(B(),T()),7:()=>add(B(),Q()),8:()=>add(Q(),B()),9:()=>add(T(),B()),10:()=>{add(R(),T());add(Q(),B())},11:()=>add(R(),B()),12:()=>add(Q(),R()),13:()=>add(T(),R()),14:()=>add(Q(),T())})[n]()}
  let out="";while(seg.size){let k=seg.keys().next().value,l=[];while(seg.has(k)){l.push(pt[k]);const n=seg.get(k);seg.delete(k);k=n}
    if(l.length<8)continue;
    for(let q=0;q<2;q++)l=l.map((p,i)=>{const a=l[(i+l.length-1)%l.length],b=l[(i+1)%l.length];return[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4]});
    const r=l.filter((_,i)=>i%3==0),m=(a,b)=>`${+((a[0]+b[0])/2).toFixed(2)} ${+((a[1]+b[1])/2).toFixed(2)}`;
    out+="M"+m(r.at(-1),r[0])+r.map((p,i)=>`Q${+p[0].toFixed(2)} ${+p[1].toFixed(2)} ${m(p,r[(i+1)%r.length])}`).join("")+"Z"}
  return out}
export const E={main:[[24,627,3],[45,630.8,3.9],[64,632,4.3,1],[90,626.5,3.3],[117,623,4.6,1],[131,634,4.3,1],[156,638.6,3.4],[184,640,4.6,1],[207,626,4.2,1],[230,622.4,3.4],[254,621,4.4,1],[283,634,4.4,1],[306,629.2,3.3],[331,627,4.2,1],[350,630.2,3.2],[369,631,2.6]],
 br:[[[117,623,3],[136,609.5,2.5,1],[157,608.8,2],[180,613,2.4,1],[207,626,3]],
  [[136,609.5,2],[142.5,600.5,1.1]],
  [[64,632,2.6],[78,637.5,2],[88,646,1.8,1],[106,650.5,1.1]],
  [[184,640,2.8],[192,648,2.1,1],[196.3,659,2]],
  [[254,621,2.6],[264,611.5,1.9,1],[281,607,1.1]],
  [[283,634,2.8],[295,646.5,2.2,1],[312,646.8,1.8],[322,641.5,2.2,1],[331,627,2.8]],
  [[322,641.5,1.9],[338,650,1.1]],
  [[331,627,2.4],[345,615,1.8,1],[349,604.5,1.1]]]};
export function crack(K,x){const M=sample(K.main),Bs=K.br.map(b=>sample(b)),all=[M,...Bs].map(line).join("");
  const on=[cutX(M,x)];K.br.forEach((b,i)=>{const j=b[0][0];if(j>x-2)return;let c=cut(Bs[i],Math.min(1,(x-j)/30));c=cutX(c,x);if(c.length>3)on.push(c)});
  const ls=on.filter(l=>l.length>2);const[lac,gold,core]=ls.length?contour(ls,[.55,0,-1.05]):["","",""];return{all,lac,gold,core,y:(on[0].at(-1)||M[0])[1]}}
export const C={hair:"#5b8886",groove:"#031011",lac:"#6a3424",gold:"#bf9448",core:"#cfa65c"};
export const paint=(b,c=C)=>`<path d="${b.all}" fill="none" stroke="${c.groove}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" transform="translate(-.2 -.7)"/><path d="${b.all}" fill="none" stroke="${c.hair}" stroke-width=".95" stroke-linejoin="round" stroke-linecap="round"/><path d="${b.lac}" fill="${c.lac}"/><path d="${b.gold}" fill="${c.gold}"/><path d="${b.core}" fill="${c.core}" transform="translate(0 -.25)"/>`;
if(process.argv[2]=="go"){let h="";for(const x of [37.8,237.9,369]){const b=crack(E,x);h+=`<svg width="1000" height="190" viewBox="14 598 366 62">${paint(b)}<circle cx="${x}" cy="${b.y}" r="${x<369?10:0}" fill="#d0a65a"/></svg>`}
fs.writeFileSync("e.html",`<meta charset=utf-8><style>*{margin:0}svg{display:block}#screen{width:1000px;background:#0a1f22}</style><div id=screen>${h}</div>`)}

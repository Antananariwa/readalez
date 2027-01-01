import {f,rng,noise,spline,smooth,stroke,yAt,petal,place} from "./brush.mjs";
export const ENDS=[23.9,28.8,32,37.6,40.8,45.2,49.2,51.1,60.5,62.85,67,71.5,76.9,81.3,84.9,89.7,95.6,100];
export const X=p=>24+3.45*p;
export const C={ground:"#101419",white:"#f4f0ec",shade:"#c3bcbf",blush:"#d3a0a7",ink:"#3c2a31",pink:"#e2adb3",pinkDeep:"#c98490",calyx:"#7c5560",line:"#8a6a74",
 read:"#a9a5a1",readHi:"#e2ddd6",readLo:"#77747a",un:"#626973",unHi:"#8a919a",unLo:"#444a53"};
export const M=[[-8,643,13],[10,640,11.2],[21,636,12.4],[30,634,9.8],[64,633.5,8.6],[77,629,10],[85,628,8],[104,630.5,7.6],[116,634,8.8],[123,633.5,7],[149,630,6.6],[162,625,8],[170,624.5,6.2],[196,626.5,5.8],[206,628.5,6.6],[213,628,5.4],[232,626,5.2],[245,622.5,6],[253,622,4.7],[282,623.5,4.4],[291,621,5.2],[299,619.5,3.9],[327,620.5,3.4],[337,617,4],[344,615.5,2.8],[358,612.5,2],[369,608.5,1.1]];
// chapter n: position of its flower, size, view, turn. The stem starts sx before the flower.
export const K=[
 {y:620.5,r:12.6,v:"front",a:.35,t:.4,sq:.92,s:5,sx:6},
 {y:642.5,r:9,v:"front",a:1.1,t:.1,sq:.74,s:12,sx:6},
 {y:620.5,r:8.6,v:"front",a:2.2,t:1,sq:.8,s:31,sx:5},
 {y:632.5,r:10.4,v:"front",a:.9,t:2.6,sq:.9,s:8,sx:4},
 {y:609.5,r:9.6,v:"side",a:-1.05,s:3,sx:9},
 {y:618,r:8.8,v:"front",a:.1,t:.7,sq:.84,s:23,sx:5},
 {y:637,r:9.8,v:"front",a:1.9,t:2.9,sq:.8,s:17,sx:5},
 {y:613.5,r:7.6,v:"side",a:-1.75,s:9,sx:4},
 {y:600.8,r:10,v:"front",a:.6,t:.3,sq:.86,s:44,sx:13},
 {y:605.5,dx:9.5,r:4,a:-1.05,sx:-3},{y:633,dx:2,r:3.3,a:1.05,sx:5},{y:611,r:3.2,a:-1.2,sx:7},{y:604.5,dx:1,r:3.5,a:-1.1,sx:11},{y:631.5,r:3,a:1.0,sx:6},{y:609.5,r:2.8,a:-1.0,sx:6},{y:605.5,dx:1,r:3.1,a:-1.25,sx:8},{y:621.5,r:2.9,a:.8,sx:6},{y:607.5,r:2.8,a:-.45,sx:0}];
let uid=0;
const mix=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,"0")).join("");
function petalSvg(j,R,at,l,w,warm=1){const id="g"+(++uid);const pts=place(petal(j,l,w),at),[b,t]=place([[.05,0],[l*.98,0]],at);const tone=R()*.42;
 const tip=mix(C.white,C.shade,tone);
 return`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(b[0])}" y1="${f(b[1])}" x2="${f(t[0])}" y2="${f(t[1])}"><stop offset="0" stop-color="${mix(C.blush,C.shade,.25*warm)}"/><stop offset=".5" stop-color="${mix(tip,C.shade,.4)}"/><stop offset=".86" stop-color="${tip}"/></linearGradient><path d="${smooth(pts)}" fill="url(#${id})" stroke="${C.line}" stroke-opacity=".5" stroke-width=".5"/>`}
const inside=(parts)=>{const id="c"+(++uid);const ds=parts.map(p=>p.match(/<path d="([^"]+)"/)[1]);return`<clipPath id="${id}">${ds.map(d=>`<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${parts.join("")}</g>`}
export function flower({x,y,r,a,t,sq,s}){const R=rng(s),j=()=>R()*2-1;let o="";const at={x,y,s:r,tilt:t,sq};
 const q=[];for(const i of [0,2,4,1,3])q.push(petalSvg(j,R,{...at,a:a+i*1.2566+j()*.13},1+j()*.09,1.1+j()*.1));o=inside(q);
 let L="",D="";const n=11;for(let i=0;i<n;i++){const an=a+i*6.283/n+j()*.32,l=.34+R()*.3;const p=place([[.04,0],[l*.6,j()*.07],[l,j()*.09]],{...at,a:an});
  L+=`M${f(p[0][0])} ${f(p[0][1])}Q${f(p[1][0])} ${f(p[1][1])} ${f(p[2][0])} ${f(p[2][1])}`;D+=`<ellipse cx="${f(p[2][0])}" cy="${f(p[2][1])}" rx="${f(r*(.045+R()*.03))}" ry="${f(r*(.04+R()*.02))}"/>`}
 return o+`<path d="${L}" fill="none" stroke="${C.ink}" stroke-opacity=".75" stroke-width="${f(r*.032)}" stroke-linecap="round"/><g fill="${C.ink}">${D}</g>`}
export function side({x,y,r,a,s}){const R=rng(s),j=()=>R()*2-1;const q=[];const at={x:x-Math.cos(a)*r*.45,y:y-Math.sin(a)*r*.45,s:r};
 for(const [da,l,w] of [[-.42,1.2,.85],[.5,1.12,.85],[.02,1.24,.9]])q.push(petalSvg(j,R,{...at,a:a+da},l,w));
 for(const [da,l,w] of [[-.98,.95,.82],[.95,.98,.86],[.03,.9,1.1]])q.push(petalSvg(j,R,{...at,a:a+da},l,w));
 const o=inside(q);
 const cal=[[-.22,-.1],[-.02,-.26],[.16,-.3],[.3,-.24],[.2,-.06],[.3,.1],[.24,.28],[.06,.28],[-.2,.12]];
 return o+`<path d="${smooth(place(cal,{...at,a}))}" fill="${C.calyx}"/>`}
export function bud({x,y,r,a,fill,cal,s=1}){const R=rng(s),k=v=>v*(1+(R()-.5)*.18);
 const b=[[-.6,-.45],[.05,k(-.94)],[k(.8),k(-.7)],[k(1.15),k(.04)],[k(.76),k(.7)],[.05,k(.92)],[-.6,.45]],
 c=[[-1.3,-.14],[-.95,-.5],[-.5,-.86],[-.02,k(-.8)],[-.28,-.38],[.12,k(.02)],[-.3,.36],[0,k(.8)],[-.5,.84],[-.95,.48],[-1.3,.14]];
 return`<path d="${smooth(place(b,{x,y,a,s:r}))}" fill="${fill}"/><path d="${smooth(place(c,{x,y,a,s:r}))}" fill="${cal}"/>`}
export function branch(p,{handle=true,from=-6,to=399}={}){
 const hx=X(p),done=ENDS.filter(e=>e<=p).length;const id="b"+(++uid);
 let body=stroke(M,{seed:4,rough:.17,freq:.16,tight:.22});
 // bare spurs: old wood that carries no chapter
 body+=stroke([[56,633,3.8],[63,626,2.6],[68,616,2],[78,606.5,1]],{seed:51,rough:.16,tight:.2})+stroke([[68,616,1.8],[69,610,1.3],[67,603.5,.7]],{seed:52})+stroke([[84,630,3.4],[92,638,2.2],[95,643,1.1]],{seed:53,tight:.2});
 let hi="",lo="",fl="",bd="";const R=rng(77);
 const S=spline(M,1);
 for(let k=0;k<64;k++){const i0=Math.floor(R()*(S.length-20)),n=8+Math.floor(R()*30),up=k%3!==0,off=up?-.36+R()*.34:.12+R()*.3,w=.35+R()*.75;const P=[];for(let i=i0;i<Math.min(S.length,i0+n);i+=4){const t=(i-i0)/n;P.push([S[i][0],S[i][1]+S[i][2]*off,Math.max(.08,Math.sin(t*Math.PI)*w*Math.min(1,S[i][2]/5))])}if(P.length>2)(up?hi+=stroke(P,{seed:k,rough:.5,freq:.6,step:2.2}):lo+=stroke(P,{seed:k,rough:.5,freq:.6,step:2.2}))}
 K.forEach((c,i)=>{const x=X(ENDS[i]),open=i<done,x0=x-c.sx,b=yAt(M,x0);let y=c.y,xx=x+(c.dx||0);const dy=c.y-b[1];
  if(!open&&i<9){y=b[1]+dy*(Math.abs(dy)<4?2.2:.8)}
  const ddy=y-b[1];const st=c.sx>5||!open?1:.6;
  if(i<17)body+=stroke([[x0-3,b[1],Math.min(3.2,b[2]*.6)],[x0+(xx-x0)*.35,b[1]+ddy*.42,1.9*st+.3],[xx-(open?0:Math.cos(c.a>3||i<9?-1:c.a)*1),y-(open?0:ddy*.12),1.1]],{seed:i+20,rough:.14,tight:.3});
  if(open)fl+=c.v=="side"?side({x,y,r:c.r,a:c.a,s:c.s}):flower({x,y,...c,y});
  else{const now=i==done,len=ENDS[i]-(ENDS[i-1]||0),fr=now?(p-(ENDS[i-1]||0))/len:0;const r=(i<9?2.7+Math.min(1.4,len*.07):c.r)*(now?1.12+fr*.35:1);const a=i<9?Math.atan2(ddy,c.sx*.5):c.a;
   bd+=bud({x:xx,y,r,a,s:i+3,fill:now?C.pink:"#ac828b",cal:now?C.calyx:"#646a74"})}});
 const cl=(n,a,b)=>`<clipPath id="${id}${n}"><rect x="${f(a)}" y="580" width="${f(b-a)}" height="90"/></clipPath>`;
 const paint=(a,b,c)=>`<use href="#${id}B" fill="${a}"/><use href="#${id}L" fill="${c}"/><use href="#${id}H" fill="${b}"/>`;
 let o=`<defs><path id="${id}B" d="${body}"/><path id="${id}L" d="${lo}"/><path id="${id}H" d="${hi}"/></defs>`+cl("r",from,hx)+cl("u",hx,to)+`<g clip-path="url(#${id}r)">${paint(C.read,C.readHi,C.readLo)}</g><g clip-path="url(#${id}u)">${paint(C.un,C.unHi,C.unLo)}</g>`+bd+fl;
 if(handle){const y=yAt(M,hx)[1],q=rng(5),pts=k=>Array.from({length:13},(_,i)=>{const t=i/13*6.283,r=k*(1+(q()-.5)*.05);return[hx+Math.cos(t)*r*1.02,y+Math.sin(t)*r]});
  const dab=smooth(pts(10.6));o+=`<path d="${smooth(pts(13.6))}" fill="${C.ground}"/><clipPath id="${id}h"><path d="${dab}"/></clipPath><g clip-path="url(#${id}h)"><path d="${dab}" fill="${C.pink}"/><path d="${dab}" fill="none" stroke="${C.pinkDeep}" stroke-opacity=".32" stroke-width="2.6"/></g>`}
 return`<g transform="translate(0 3)">${o}</g>`}

import fs from 'fs';
// Walden: real relative chapter lengths (thousand words)
export const L=[28.9,6,3.9,6.4,3.9,5.2,4.7,2.4,10.5,2.75,4.6,4.9,5.7,5.6,3.9,5.9,7.6,5.9];
const T=L.reduce((a,b)=>a+b);let c=0;export const ends=L.map(l=>(c+=l)/T);
export const rng=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0),((s^s>>>14)>>>0)/4294967296);
const f=n=>(+n).toFixed(2);
const X0=24,W=345;
const wob=(r,a)=>(r()-.5)*2*a;
// ---- A: side view
function lantern(x,y,w,h,r,lit,id){const a=w*.07,hw=w/2;
 const lean=wob(r,.05)*h, tp=.8+r()*.16;
 const TL=[x-hw*tp+lean+wob(r,a),y-h+wob(r,a)],TR=[x+hw*tp+lean+wob(r,a),y-h+wob(r,a)],BR=[x+hw*.96,y+wob(r,a*.5)],BL=[x-hw*.96,y+wob(r,a*.5)];
 const bu=w*(.05+r()*.07),m=(p,q,d)=>[(p[0]+q[0])/2+d,(p[1]+q[1])/2];
 const l=m(TL,BL,-bu),ri=m(TR,BR,bu);
 const P=p=>f(p[0])+' '+f(p[1]);
 const body=`M${P(TL)}Q${f((TL[0]+TR[0])/2)} ${f(Math.min(TL[1],TR[1])-w*.03)} ${P(TR)}Q${P(ri)} ${P(BR)}Q${f(x)} ${f(y+w*.09)} ${P(BL)}Q${P(l)} ${P(TL)}Z`;
 const side=r()<.5, k=.26+r()*.12;
 const ft=side?[TL[0]+(TR[0]-TL[0])*k,TL[1]+w*.02]:[TR[0]-(TR[0]-TL[0])*k,TR[1]+w*.02], fb=side?[BL[0]+w*k*.95,y+w*.05]:[BR[0]-w*k*.95,y+w*.05];
 const s=side?`M${P(TL)}L${P(ft)}L${P(fb)}L${P(BL)}Q${P(l)} ${P(TL)}Z`:`M${P(TR)}L${P(ft)}L${P(fb)}L${P(BR)}Q${P(ri)} ${P(TR)}Z`;
 return lit?`<path d="${body}" fill="url(#lit)"/><path d="${s}" fill="#b5501f" opacity=".42"/>`:`<path d="${body}" fill="#4a3150"/><path d="${s}" fill="#2a1830" opacity=".6"/>`}
function sliver(x,y,l,t,r){const s=wob(r,t*.5);return `M${f(x-l)} ${f(y+s)}Q${f(x-l*.2)} ${f(y-t)} ${f(x+l)} ${f(y-s)}Q${f(x+l*.3)} ${f(y+t)} ${f(x-l)} ${f(y+s)}Z`}
function refl(x,y,w,r,op=1){let d='',o='';const D=[[2.2,.5,1.5],[5,.42,1.3],[8.2,.44,1.1],[11.8,.28,1],[16,.17,.8]];
 D.forEach(([dy,l,t],i)=>{o+=`<path d="${sliver(x+wob(r,w*.09),y+dy*w/12,l*w*(.85+r()*.3),t*w/13,r)}" fill="${['#ffcf7d','#f0a548','#d9832f','#b8602a','#8e4530'][i]}" opacity="${f(op*(.95-i*.13))}"/>`});return o}
export function spread(p,gap){const x=X0+W*p,ws=L.map(l=>5.2+Math.sqrt(l)*2.15),xs=ends.map(e=>X0+W*e);
 const n=xs.filter(v=>v<=x+.01).length;const pos=[...xs];
 let lim=x-gap;for(let i=n-1;i>=0;i--){pos[i]=Math.min(pos[i],lim-ws[i]/2);lim=pos[i]-ws[i]/2+.5}
 lim=x+gap;for(let i=n;i<18;i++){pos[i]=Math.max(pos[i],lim+ws[i]/2);lim=pos[i]+ws[i]/2-.5}
 // keep inside the right end
 lim=X0+W+4;for(let i=17;i>=n;i--){pos[i]=Math.min(pos[i],lim-ws[i]/2);lim=pos[i]-ws[i]/2+.8}
 return{x,n,pos,ws}}
const defs=`<defs><radialGradient id="lit" cx=".5" cy=".74" r=".85"><stop offset="0" stop-color="#fff0bd"/><stop offset=".35" stop-color="#ffc766"/><stop offset=".75" stop-color="#ee9438"/><stop offset="1" stop-color="#c9622a"/></radialGradient></defs>`;
function A(p){const{x,n,pos,ws}=spread(p,13),y=34;let o='';
 o+=`<path d="M${x} ${y-.8}H${X0+W}V${y+.8}H${x}Z" fill="#5b4060"/>`;
 pos.forEach((q,i)=>{const r=rng(i*977+13);r();if(i<n)o+=refl(q,y+1,ws[i],r)});
 o+=`<path d="M24 ${y-1}Q${(24+x)/2} ${y-3} ${x} ${y-2}V${y+2}Q${(24+x)/2} ${y+1} 24 ${y+1}Z" fill="#f3ab4c"/>`;
 pos.forEach((q,i)=>{const r=rng(i*733+5);r();o+=lantern(q,y+.6,ws[i],ws[i]*(1.12+r()*.25),r,i<n)});
 o+=`<circle cx="${x}" cy="${y-1}" r="10.5" fill="#fbecd4"/>`+[[12.5,8],[16,5],[19,2.5]].map(([d,l])=>`<path d="${sliver(x,y+d,l,1.1,rng(d*9))}" fill="#fbecd4" opacity=".6"/>`).join('');
 return o}
// ---- B: perspective water
function B(p){const{x,n}=spread(p,13);const r0=rng(77);let o=`<path d="M0 18H393V56H0Z" fill="#221429"/><path d="M0 17.4H393V18.4H0Z" fill="#4a3150"/>`;
 const it=ends.map((e,i)=>({i,x:X0+W*e,y:22+[14,3,17,7,20,1,12,22,6,18,2,14,8,21,4,16,10,19][i]})).sort((a,b)=>a.y-b.y);
 o+=`<path d="M0 40H${x}Q${x-8} 44 ${x-30} 45L0 47Z" fill="#8a4a2c" opacity=".5"/>`;
 it.forEach(({i,x:q,y})=>{const s=.55+(y-22)/30,w=(6+Math.sqrt(L[i])*2)*s*1.1,r=rng(i*31+9);r();if(i<n)o+=refl(q,y+.6,w,r,.9);o+=lantern(q,y,w,w*1.15,r,i<n)});
 o+=`<ellipse cx="${x}" cy="41" rx="17" ry="6" fill="none" stroke="#fbecd4" stroke-width="1" opacity=".5"/><ellipse cx="${x}" cy="41" rx="10" ry="4.2" fill="#fbecd4"/>`;return o}
// ---- C: brush dabs, one swelling line
function C(p){const{x,n,pos,ws}=spread(p,9),y=33;let o='';
 const wave=(a,b,t,seed)=>{const r=rng(seed);let up='',dn='',pts=[];for(let q=a;q<b;q+=13+r()*16)pts.push(q);pts.push(b);const th=pts.map((_,i)=>i==0||i==pts.length-1?t*.4:t*(.45+r()*.75)),dy=pts.map(()=>wob(r,.9));
  const line=(P,s)=>P.map((q,i)=>i?`C${f((P[i-1][0]+q[0])/2)} ${f(P[i-1][1])} ${f((P[i-1][0]+q[0])/2)} ${f(q[1])} ${f(q[0])} ${f(q[1])}`:`${s}${f(q[0])} ${f(q[1])}`).join('');
  return line(pts.map((q,i)=>[q,y+dy[i]-th[i]]),'M')+line(pts.map((q,i)=>[q,y+dy[i]+th[i]]).reverse(),'L')+'Z'};
 o+=`<path d="${wave(x,X0+W,1.1,5)}" fill="#6a4a6c"/>`;
 pos.forEach((q,i)=>{const r=rng(i*77+3);r();const w=ws[i]*.62,h=ws[i]*1.15,b=y-3.4,le=wob(r,1);
  const dab=(s,h,w)=>`M${f(q-w*.42)} ${f(b)}C${f(q-w*.62+le)} ${f(b-s*h*.5)} ${f(q-w*.4+le)} ${f(b-s*h)} ${f(q+le)} ${f(b-s*h*1.02)}C${f(q+w*.5+le)} ${f(b-s*h*.98)} ${f(q+w*.62)} ${f(b-s*h*.4)} ${f(q+w*.42)} ${f(b)}Z`;
  o+=`<path d="${dab(1,h,w)}" fill="${i<n?'url(#lit)':'#4a3150'}"/>`;
  if(i<n)o+=refl(q,y+3,w*1.2,r,.8)});
 o+=`<path d="${wave(24,x,2.6,8)}" fill="#f3ab4c"/>`;
 o+=`<path d="M${x} ${y-20}C${x+9} ${y-9} ${x+9} ${y+1} ${x+7} ${y+4}C${x+4} ${y+9} ${x-4} ${y+9} ${x-7} ${y+4}C${x-9} ${y+1} ${x-9} ${y-9} ${x} ${y-20}Z" fill="#fbecd4"/>`;return o}
if(process.argv[1].endsWith('twist.mjs')){let h='';for(const F of[A,B,C])for(const p of[.04,.62])h+=`<svg width="982" height="140" viewBox="0 0 393 56">${defs}${F(p)}</svg>`;
fs.writeFileSync('twist.html',`<meta charset=utf-8><body style="margin:0"><div id=screen style="width:982px;background:#190e1e">${h}</div>`)}

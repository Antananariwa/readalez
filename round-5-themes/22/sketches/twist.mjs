import {rng,curve,stroke,lerp,mix,ridge} from './lib.mjs';import {writeFileSync} from 'node:fs';
const W=393,H=64;
const sky={ // two hours: top, upper, mid, low, horizon ; glow side
 dusk:{top:'#221c33',a:'#33284a',b:'#5a4163',c:'#a56a72',d:'#eea783',glow:40,far:'#5b466b',mid:'#40335a',land:'#1d182c',lit:'#ffc79a',cl:'#4b3a5f',cl2:'#d98d7c'},
 night:{top:'#1a1a31',a:'#22223f',b:'#34325a',c:'#564a74',d:'#9b7288',glow:345,far:'#3a3660',mid:'#292849',land:'#171629',lit:'#ffc79a',cl:'#2c2b4d',cl2:'#7d6383'}};
function defs(id,s){return `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.top}"/><stop offset=".25" stop-color="${s.a}"/><stop offset=".6" stop-color="${s.b}"/><stop offset="1" stop-color="${mix(s.b,s.c,.6)}"/></linearGradient>
<radialGradient id="${id}g" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${s.glow} 42) scale(210 27)"><stop offset="0" stop-color="${s.d}"/><stop offset=".35" stop-color="${s.c}" stop-opacity=".85"/><stop offset="1" stop-color="${s.c}" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}w"><stop offset="0" stop-color="#ffc08c" stop-opacity=".55"/><stop offset="1" stop-color="#ffc08c" stop-opacity="0"/></radialGradient></defs>`}
function clouds(r,s,n,y0,y1){let o='';const near=x=>Math.max(0,1-Math.abs(x-s.glow)/230);
 for(let i=0;i<n;i++){const x=r()*430-40,y=lerp(y0,y1,Math.pow(r(),.8)),l=40+r()*110,w=.7+r()*2.2,k=near(x+l/2);
  o+=stroke(r,x,y,l,w,mix(s.cl,s.b,r()*.6),.55,(r()-.5)*1.2);
  if(k>.15&&y>y0+6)o+=stroke(r,x+l*.12,y+w*.45,l*.7,w*.45,mix(s.cl2,s.d,r()*.6*k),.75*k,(r()-.5))}
 return o}
export function train(x,y,k=1,o={}){ // two old railcars, nose to the right, drawn 58 x 12
 const b=o.body||'#120e1d',L=o.lit||'#ffc793',L2='#ffe3bd';let s='';
 const car=(dx,w,nose)=>{let c=`<path d="M${dx+.4} -1.9L${dx+.2} -9.2Q${dx+.3} -11.1 ${dx+2.1} -11.3L${dx+w-(nose?4.2:2)} -11.5Q${dx+w-(nose?1.2:.3)} -11.3 ${dx+w-(nose?.6:.1)} -9L${dx+w+(nose?.3:0)} -2Z" fill="${b}"/>`;
  c+=`<path d="M${dx+1.6} -11.25L${dx+w-3.6} -11.45" stroke="${o.rim||'#7d5b78'}" stroke-width=".55" stroke-linecap="round"/>`;
  return c};
 s+=car(-29,28,false)+car(.4,28.6,true)+`<path d="M-1.2 -3.4H.8" stroke="${b}" stroke-width="1.6"/>`;
 // windows: uneven widths and warmth, like people have chosen their seats
 const ws=[[-26.9,3.3,L],[-22.6,3.5,L2],[-18.1,3.4,L],[-13.7,3.5,L],[-9.3,3.3,mix(L,b,.45)],[-5,2.6,L],[2.5,3.3,L],[6.8,3.5,L],[11.3,3.5,L2],[15.8,3.3,L],[20,3.2,L]];
 for(const[a,w,c]of ws)s+=`<path d="M${a} -8.8Q${a} -9.3 ${a+.5} -9.3L${a+w-.5} -9.35Q${a+w} -9.3 ${a+w} -8.8L${a+w+.05} -5.7L${a+.03} -5.6Z" fill="${c}"/>`;
 s+=`<path d="M25.3 -9.2L27.2 -9Q27.8 -7.8 28 -6.1L25.4 -5.9Z" fill="${mix(L,b,.25)}"/><circle cx="28.6" cy="-3.6" r=".75" fill="#fff0d6"/>`;
 for(const a of[-25,-21.4,-8.6,-5,4.2,7.8,20.4,24])s+=`<circle cx="${a}" cy="-1.35" r="1.25" fill="${b}"/>`;
 return `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`}
const beam=(x,y,k,id)=>`<path d="M${x+28.6*k} ${y-3.8*k}L${x+58*k} ${y-1.5*k}L${x+58*k} ${y+1*k}L${x+28.6*k} ${y-3*k}Z" fill="#ffd9ae" opacity=".16"/>`;
function base(id,s,r){return defs(id,s)+`<rect width="${W}" height="${H}" fill="url(#${id}s)"/><rect width="${W}" height="${H}" fill="url(#${id}g)"/>`+clouds(r,s,26,10,33)}
const V={
A(id,s,x){const r=rng(7);let o=base(id,s,r);
 o+=`<path d="${ridge(r,[[-5,33],[30,31],[62,27.5],[84,28.5],[118,32],[160,33.5],[205,31],[236,26.5],[262,24.5],[290,28],[330,31.5],[365,30],[400,28]],50)}" fill="${s.far}"/>`;
 o+=`<path d="${ridge(r,[[-5,37],[50,36],[110,37.4],[180,35],[250,36.8],[320,35.4],[400,37]],50,.5,4)}" fill="${s.mid}"/>`;
 o+=`<path d="${ridge(r,[[-5,42.4],[100,41.6],[200,42.2],[300,41.4],[400,42.2]],64,.15,14)}" fill="${s.land}"/>`;
 for(let i=0;i<9;i++)o+=stroke(r,r()*360-10,47+r()*14,30+r()*70,.5+r()*.9,mix(s.land,s.d,.2+.3*r()),.7);
 const poles=[92,148,199,262,318,371];o+=poles.map((p,i)=>`<path d="M${p} 42L${p+.4} ${26+i%2}M${p-2.4} ${28.4+i%2}l5.4 -.3" stroke="${s.land}" stroke-width="${.8}" stroke-linecap="round"/>`).join('');
 o+=`<path d="M0 42L${x} 42" stroke="${s.lit}" stroke-width="2"/><path d="M${x} 42H393" stroke="${mix(s.mid,s.d,.4)}" stroke-width="1.2"/>`;
 return o+beam(x,41.4,1,id)+train(x,41.4)},
B(id,s,x){const r=rng(19);let o=base(id,s,r);
 o+=`<path d="${ridge(r,[[-5,34],[60,33],[120,31],[150,32.4],[220,34],[290,33],[340,30.5],[400,32]],40)}" fill="${s.far}" opacity=".8"/>`;
 // water returns the sky, broken by long horizontal strokes
 o+=`<rect y="37" width="393" height="27" fill="${mix(s.b,s.top,.35)}"/><g transform="translate(0 78) scale(1 -1)" opacity=".5"><rect y="14" width="393" height="27" fill="url(#${id}g)"/></g>`;
 for(let i=0;i<46;i++){const y=38+Math.pow(r(),1.3)*26,xx=r()*420-30,k=Math.max(0,1-Math.abs(xx+20-s.glow)/220);o+=stroke(r,xx,y,20+r()*80,.35+(y-38)*.045,r()<.45?mix(s.b,s.d,k*.9):s.mid,.5)}
 o+=`<path d="M0 41.6L${x} 41.6" stroke="${s.lit}" stroke-width="1.8"/><path d="M${x} 41.6H393" stroke="${mix(s.land,s.d,.35)}" stroke-width="1.4"/>`;
 for(let i=-4;i<6;i++)o+=`<path d="M${x+i*4.6-.4} 45q1.4 3 .3 6t.7 7" stroke="#ffc793" stroke-width="1.6" opacity=".35" fill="none"/>`;
 return o+train(x,41)},
C(id,s,x){const r=rng(31);let o=base(id,s,r);
 o+=`<path d="${ridge(r,[[-5,24],[30,27],[70,32],[130,35],[200,36],[270,33],[320,28],[355,23.5],[400,20]],64)}" fill="${s.far}"/>`;
 o+=`<path d="${ridge(r,[[-5,36],[26,38.5],[60,46],[110,53],[190,56],[270,53],[325,45],[360,38],[400,34]],64,.5)}" fill="${s.mid}"/>`;
 let d='M-5 40.4H398V44H-5Z';o+=`<path d="${d}" fill="${s.land}"/>`;
 for(let p=8;p<395;p+=17.5+r()){o+=`<path d="M${p-1.5} 43L${p-1.2} 64H${p+1.7}L${p+1.9} 43Z" fill="${s.land}"/><path d="M${p+1} 50Q${p+1.5} 43.6 ${p+9} 43.4Q${p+16.4} 43.6 ${p+17} 50L${p+17} 42H${p+1}Z" fill="${s.land}"/>`}
 o+=stroke(r,40,58,300,8,mix(s.b,s.c,.5),.35);
 o+=`<path d="M0 41L${x} 41" stroke="${s.lit}" stroke-width="1.6"/><path d="M${x} 41H393" stroke="${mix(s.mid,s.d,.4)}" stroke-width="1"/>`;
 return o+train(x,40.6)}};
let h='';for(const k of'ABC')for(const[t,x]of[['dusk',37.8],['night',237.9]])h+=`<svg width="980" height="160" viewBox="0 0 393 64" style="display:block;margin-bottom:6px">${V[k](k+t,sky[t],x)}</svg>`;
writeFileSync(process.argv[2],`<!DOCTYPE html><meta charset="utf-8"><body style="margin:0;background:#000"><div id="screen" style="width:980px">${h}</div>`);

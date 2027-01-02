import {P,hex,rnd,f,flame,sticks,ridges,stars} from './lib.mjs'; import fs from 'fs';
const defs=`<defs><linearGradient id="s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${P.night}"/><stop offset=".55" stop-color="${P.skyLow}"/><stop offset=".8" stop-color="${P.horizon}"/></linearGradient>
<radialGradient id="g"><stop offset="0" stop-color="${P.fire}" stop-opacity=".62"/><stop offset=".3" stop-color="${P.orange}" stop-opacity=".3"/><stop offset="1" stop-color="${P.ember}" stop-opacity="0"/></radialGradient>
<linearGradient id="w" x1="0" x2="1"><stop offset="0" stop-color="${P.orange}" stop-opacity=".35"/><stop offset="1" stop-color="${P.fire}"/></linearGradient></defs>`;
const back=`<rect y="550" width="393" height="140" fill="url(#s)"/>${stars(5,40,552,600)}${ridges}<path fill="${P.land}" d="M0 625C60 622 120 626 190 624 260 622 330 626 393 623V700H0Z"/>`;
const glow=(x,y,r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.72}" fill="url(#g)"/>`;
const jitterLine=(a,b,y,seed,amp=1.1)=>{const r=rnd(seed);let d=`M${f(a)} ${y}`;for(let x=a+9;x<b;x+=8+r()*9)d+=`L${f(x)} ${f(y+(r()-.5)*2*amp)}`;return d+`L${f(b)} ${y}`};
// A: a trail of camps, one ember bed per finished chapter, cold stones ahead
const ch=[0,.05,.11,.19,.23,.29,.34,.4,.46,.56,.63,.68,.73,.8,.84,.89,.93,.97];
const A=p=>{const X=24+345*p;let s=`<path d="${jitterLine(24,369,629,3)}" stroke="${P.path}" stroke-width="2.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${jitterLine(24,X,629,3)}" stroke="url(#w)" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 for(const c of ch){const x=24+345*c;if(x<X-6)s+=glow(x,628,11)+`<ellipse cx="${x}" cy="628" rx="4.200" ry="2" fill="${P.orange}"/><ellipse cx="${x-.5}" cy="627.700" rx="2" ry=".9" fill="${P.fire}"/>`;else if(x>X+10)s+=`<g fill="${hex(.52,.02,130)}"><ellipse cx="${x-3}" cy="628.500" rx="1.700" ry="1.200"/><ellipse cx="${x+.4}" cy="629.600" rx="1.900" ry="1.200"/><ellipse cx="${x+3.400}" cy="628.300" rx="1.400" ry="1.100"/></g>`}
 return s+glow(X,620,52)+flame(X,630,1)+sticks(X,630,1)};
// B: one fire, its light runs back along the way; sparks drift back on the wind
const B=p=>{const X=24+345*p,r=rnd(9);let s=`<path d="${jitterLine(24,369,629,3)}" stroke="${P.path}" stroke-width="2.600" fill="none" stroke-linecap="round"/>`;
 for(let i=0;i<90*p+6;i++){const t=r()**1.5,x=X-4-(X-24)*t,y=627-(4+13*Math.sqrt(t))*r()*1;s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(.5+.9*r())}" fill="${r()<.5?P.fire:P.orange}" opacity="${f(.45+.5*r())}"/>`}
 return s+`<path d="${jitterLine(24,X,629,3)}" stroke="url(#w)" stroke-width="3" fill="none" stroke-linecap="round"/>`+glow(X,620,56)+flame(X,630,1)+sticks(X,630,1)};
// C: one long log that burns from one end: glowing behind, flame at the place, raw wood ahead
const C=p=>{const X=24+345*p,r=rnd(21);const log=(a,b,c)=>`<path fill="${c}" d="M${a} 626.200C${a+40} 625.200 ${f((a+b)/2)} 626.600 ${b} 625.800L${b} 632.600C${f((a+b)/2)} 633.600 ${a+30} 632.400 ${a} 632.800Z"/>`;
 let s=log(24,369,hex(.43,.045,70))+`<path d="M${X+20} 628.300H${360}M${X+40} 630.600H352" stroke="${hex(.34,.035,65)}" stroke-width=".8"/>`+`<path fill="${P.ember}" d="M24 626.200C64 625.200 ${f(X/2)} 626.600 ${X} 625.800L${X} 632.600C${f(X/2)} 633.600 54 632.400 24 632.800Z"/>`;
 for(let x=27;x<X-4;){const w=5+r()*11;s+=`<path d="M${f(x)} ${f(627.4+r())}q${f(w/2)} ${f(-1+r()*1.5)} ${f(Math.min(w,X-x))} .3l-1 ${f(2.4+r())}q${f(-w/2)} 1 ${f(-Math.min(w,X-x)+2)} -.2Z" fill="${r()<.55?P.orange:P.fire}" opacity="${f(.6+.4*r())}"/>`;x+=w+1+r()*3}
 return glow((24+X)/2,632,(X-24)/2+12).replace(/ry="[^"]+"/,'ry="16"').replace('url(#g)',P.ember+'" opacity=".14')+s+glow(X,618,54)+flame(X,628,1.05)+flame(X-9,628,.5)};
let y=0,h='';for(const [n,g] of [['A',A],['B',B],['C',C]])for(const p of [.62,.04]){h+=`<svg width="393" height="140" viewBox="0 550 393 140">${y++?'':defs}${back}${g(p)}</svg>`}
fs.writeFileSync('ideas.html',`<!DOCTYPE html><meta charset=utf-8><body style="margin:0;background:#000"><div id="screen" style="display:grid;grid-template-columns:393px 393px;gap:8px;width:794px">${h}</div>`);

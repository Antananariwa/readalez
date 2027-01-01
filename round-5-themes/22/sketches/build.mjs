import {readFileSync,writeFileSync} from 'node:fs';import {art,hour,px} from './art.mjs';import {mix} from './lib.mjs';
const b64=(p,w,st='normal')=>readFileSync(new URL(`fonts/${p}/package/files/${p}-latin-${w}-${st}.woff2`,import.meta.url)).toString('base64');
export const face=(n,p,w,st)=>`@font-face{font-family:"${n}";font-weight:${w};font-style:${st||'normal'};src:url(data:font/woff2;base64,${b64(p,w,st)}) format("woff2")}`;
export const SETS={
 alegreya:{text:['alegreya',400],word:['alegreya',700],title:['alegreya',700],ui:'alegreya-sans',ts:21,ws:66,uis:1.1},
 cabin:{text:['cabin',400],word:['cabin',600],title:['cabin',600],ui:'cabin',ts:19,ws:62,uis:1},
 vollkorn:{text:['vollkorn',400],word:['vollkorn',600],title:['vollkorn',600],ui:'cabin',ts:19.2,ws:62,uis:1},
 literata:{text:['literata',400],word:['literata',600],title:['literata',600],ui:'cabin',ts:18.4,ws:58,uis:1}};
// slightly uneven pen lines for the signs
const pen={
 back:'M20.4 12.3C15.5 11.7 9.5 11.9 4.2 12.1M10.7 5.2C8.9 7.8 6.7 10.2 4 12.1C6.8 13.9 9 16.2 11 18.9',
 list:'M4 6.1h.02M4.1 12h.02M4 18.1h.02M9 6.2C13 5.8 16.5 6 20.1 5.9M9.1 12.1C12.6 11.8 16 12.1 19.4 11.9M9 18.1C12.8 17.9 16.2 18.2 20 17.9',
 prev:'M14.9 5.1C13 7.8 10.8 10.1 8.1 12.1C10.8 14 13 16.2 15.1 18.9',next:'M9.1 5.1C11 7.8 13.2 10.1 15.9 12.1C13.2 14 11 16.2 8.9 18.9',
 minus:'M4 12.2C9 11.7 15 11.8 20 12.1',plus:'M12.1 4C11.8 9 12.2 15 11.9 20M4 12.2C9 11.7 15 11.8 20 12.1'};
const icon=k=>`<svg class="i" width="24" height="24" viewBox="0 0 24 24"><path d="${pen[k]}"/></svg>`;
const CROSS='M125.6 666.2C131.2 660.2 137.4 658 145.5 658C179 657.6 214 657.7 247.5 658C255.6 658 261.9 660.3 267.6 666.2L277.2 675.8C282.8 681.4 285.5 687.4 285.5 695.6C285.9 714 285.9 734 285.5 752.4C285.5 760.6 282.8 766.6 277.2 772.2L267.6 781.8C261.9 787.7 255.6 790 247.5 790C214 790.4 179 790.3 145.5 790C137.4 790 131.2 787.7 125.6 781.8L115.9 772.2C110.3 766.6 107.5 760.6 107.5 752.4C107.1 734 107.1 714 107.5 695.6C107.5 687.4 110.3 681.4 115.9 675.8Z';
export function screen(state,set='alegreya'){const F=SETS[set],p=state=='start'?.04:.62,h=hour(p),play=state=='playing',old=readFileSync(new URL(`base-${state}.html`,import.meta.url),'utf8');
 const C={bg:h.top,land:h.land,sheet:mix(h.a,h.top,.2),band:mix(h.land,h.hill,.34),mid:mix(h.land,h.hill,.8),ink:'#f7ebe1',read:p<.3?'#a896ab':'#a394ad',soft:'#b7a6b7',lamp:'#ffcf9e',on:'#2a1a2b'};
 const west=h.gl[0]>h.gl[1],gx=west?52:345,gc=west?'#f0ab84':'#dd9f9c',go=west?.95:.8;
 const css=`${face('T',...F.text)}${face('W',...F.word)}${F.title+''!=F.word+''?face('H',...F.title):''}${face('U',F.ui,400)}${face('U',F.ui,F.ui=='cabin'?600:700)}
*{box-sizing:border-box;margin:0;padding:0}body{background:#000}
#screen{position:relative;width:393px;height:852px;background:${C.bg};color:${C.ink};font-family:U,sans-serif;overflow:hidden;font-variant-numeric:lining-nums tabular-nums}
#screen>*{position:absolute}button{font:inherit;color:inherit;background:none;border:0;text-align:inherit}svg{display:block}
.i{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.back,.chap{top:61px;width:44px;height:44px;display:grid;place-items:center;color:${mix(C.ink,C.lamp,.35)}}.back{left:10px}.chap{right:12px}
.head{left:62px;right:66px;top:61px}.head h1{font:${F.title[1]} ${(20*F.ts/19).toFixed(1)}px/25px W;text-wrap:balance}.head p{font-size:${14*F.uis}px;line-height:18px;color:${C.soft};margin-top:1px}
.chn{left:24px;right:24px;top:118px;font-size:${14*F.uis}px;line-height:18px;color:${mix(C.ink,C.soft,.35)};white-space:nowrap}.chn span{color:${C.read};margin-right:8px}
.text{left:24px;right:24px;top:166px;height:320px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;font:400 ${F.ts}px/28px T,serif;color:${C.read};-webkit-mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px);mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px)}
.text p+p{margin-top:12px}.text b{color:${C.ink};font-weight:400}.text mark{background:linear-gradient(#ffd6aa,#ffcb99);color:${C.on};border-radius:5px 4.5px 2.5px 3px;padding:0 5px 1px;margin:0 -2px}
.word{left:0;width:393px;top:514px;height:80px;line-height:77px;text-align:center;font-family:W;font-size:${F.ws}px;font-weight:${F.word[1]};letter-spacing:-.3px;white-space:nowrap;color:${C.ink}}
.half{top:658px;height:132px;width:89px;display:flex;align-items:center;padding:0 14px;color:${mix(C.ink,C.lamp,.5)}}
.speed{left:107.5px;width:178px;top:706px;text-align:center;font-size:${12*F.uis}px;line-height:14px;color:${mix(C.soft,C.ink,.2)};pointer-events:none}.speed b{display:block;font-size:${32*F.uis}px;font-weight:${F.ui=='cabin'?600:700};line-height:32px;color:${C.ink};letter-spacing:-.3px}
.sent{top:688px;width:107.5px;height:72px;display:flex;align-items:center;gap:5px;font-size:${13*F.uis}px;line-height:16px;color:${mix(C.ink,C.soft,.4)}}.sent svg{color:${mix(C.ink,C.lamp,.5)};width:20px}.prev{left:0;padding-left:14px}.next{right:0;padding-right:14px;flex-direction:row-reverse;text-align:right}
.stat{font-size:${12*F.uis}px;line-height:16px;color:${C.read}}.stat b{display:block;font-weight:400;font-size:${17*F.uis}px;line-height:20px;color:${mix(C.ink,C.soft,.2)}}.one{font-size:${15*F.uis}px;line-height:20px;color:${mix(C.ink,C.soft,.2)}}`;
 const rim=(id,r,o)=>`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${gx}" cy="600" r="${r}"><stop offset="0" stop-color="${gc}" stop-opacity="${o}"/><stop offset=".45" stop-color="${mix(gc,h.b,.45)}" stop-opacity="${o*.6}"/><stop offset="1" stop-color="${h.b}" stop-opacity=".25"/></radialGradient>`;
 // the lower edge of the sheet catches the light of the sky, thick to thin
 const sheet=`<svg style="left:0;top:0" width="393" height="502" viewBox="0 0 393 502"><defs>${rim('e',330,go)}</defs><path d="M0 0H393V474C392.6 491 384 499.6 367 500C255 500.7 140 499.5 26 500C9 499.7 .5 491 0 474Z" fill="${C.sheet}"/><path d="M0 473C.8 490.5 9.4 499.2 26 499.4C140 498.9 255 500.1 367 499.4C383.6 499 392.2 490.6 393 473C393 492 384.4 500.7 367 500.8C255 501.5 140 500.6 26 501C8.6 500.6 0 492 0 473Z" fill="url(#e)"/></svg>`;
 const cross=`<svg style="left:0;top:${658}px" width="393" height="194" viewBox="0 658 393 194"><defs>${rim('c',290,go*.8)}</defs>${play?'':`<path d="M0 688.2C36 687.7 72 688.4 110 688V760C72 759.6 36 760.3 0 759.9ZM393 688C356 688.4 320 687.6 283 688V760C320 760.4 356 759.7 393 760Z" fill="${C.band}"/>`}
<path d="${CROSS}" fill="${C.mid}"/>${play?'':`<path d="M113 678.6L125.6 666.2C131.2 660.2 137.4 658 145.5 658C179 657.6 214 657.7 247.5 658C255.6 658 261.9 660.3 267.6 666.2L280 678.6L267 667.2C261.4 661.6 255.4 659.2 247.5 659.1C214 658.8 179 658.7 145.5 659.1C137.6 659.2 131.8 661.6 126.2 667.2Z" fill="url(#c)"/>`}
<path d="M196.3 672.6C196.9 680 197 690 196.6 698.4C196.1 690 195.9 680 196.3 672.6ZM196.6 757.4C197 763 197 770 196.6 775.8C196 770 196 763 196.6 757.4Z" fill="${mix(C.mid,C.soft,.45)}" stroke="${mix(C.mid,C.soft,.45)}" stroke-width=".6"/></svg>`;
 let body=old.slice(old.indexOf('<div id="screen">')+17,old.lastIndexOf('</div>'));
 const ks=play?['minus','plus']:['back','list','prev','next','minus','plus'];let i=0;
 body=body.replace(/<div style="left:0;right:0;top:0;height:500px[^>]*><\/div>/,play?'':`<div style="left:0;right:0;top:640px;bottom:0;background:${C.land}"></div>${sheet}`)
  .replace(/<svg class="i".*?<\/svg>/gs,()=>icon(ks[i++]))
  .replace(/<svg style="left:0;top:0" width="393" height="852".*?<\/svg>/s,()=>(play?'':`<svg role="slider" tabindex="0" aria-label="Place in the book" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p*100}" style="left:0;top:594px" width="393" height="64" viewBox="0 0 393 64">${art(p)}</svg><div class="grab" style="left:${(px(p)-34).toFixed(1)}px;top:612px;width:68px;height:44px;cursor:grab"></div>`)+cross)
  .replace('top:657.0px','top:660px');
 return `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Reading screen</title><style>${css}</style><div id="screen">${body}</div></html>`}

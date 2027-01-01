import fs from "fs";import {sample,line} from "./crack.mjs";import {contour,crack as crack0,E} from "./gold.mjs";
import {cutX,cut,still} from "./crack.mjs";
export const P={bg:"#081a1d",sheetT:"#133538",sheetB:"#0f2c30",arm:"#0d272b",mid:"#1a4347",midB:"#143a3e",lip:"#2f6264",
 ink:"#efe8d8",soft:"#c3cbc1",mute:"#91aaa5",read:"#8fa8a3",hair:"#5d8b88",groove:"#030f11",lac:"#6a3424",gold:"#bf9448",core:"#c99f55",bead:"#d0a65e"};
const K={main:[[-6,619.5,3.2],[9,624.5,3.6,1],[30,626.8,2.9],[46,630,3.6],[64,632,4.8,1],[90,626.8,3],[117,623,5,1],[131,634,4.6,1],[156,638.4,3.2],[184,640,5,1],[205,626,4.2,1],[222,623,3.8],[260,621.4,5,1],[283,634,4.8,1],[306,629.2,3.1],[331,627,4.8,1],[352,630.8,3.1],[371,628.6,3.4,1],[399,634,2.8]],
 br:[[[117,623,2.8],[126,607.5,2.3,1],[143,608,1.7],[161,611.8,2.2,1],[184,617.4,1.7],[205,626,2.6]],
  [[161,611.8,1.7],[171,604.5,1.3],[186,602.5,.9]],
  [[64,632,2.4],[78,637.5,1.8],[87,646,1.7,1],[107,650.5,.9]],
  [[184,640,2.6],[193.4,648.5,1.9,1],[195,657,1.9]],
  [[260,621.4,2.4],[268,612,1.7,1],[288,607,.9]],
  [[283,634,2.6],[293,646,2,1],[312,647,1.7],[323,641.5,2,1],[331,627,2.6]],
  [[323,641.5,1.7],[341,650,.9]],
  [[331,627,2.2],[346,615.5,1.7,1],[350,604.5,.9]]]};
const soft=S=>{for(let k=0;k<14;k++)S=S.map((p,i)=>i==0||i==S.length-1?p:[(S[i-1][0]+2*p[0]+S[i+1][0])/4,(S[i-1][1]+2*p[1]+S[i+1][1])/4,p[2]]);return S};
const pre=(K)=>K.pre||(K.pre=[sample(K.main),K.br.map(b=>sample(b))]);
export function crack(K,x,bead){const[M,Bs]=pre(K),all=[M,...Bs].map(line).join("");
  const on=[cutX(M,x)];K.br.forEach((b,i)=>{const j=b[0][0];if(j>x-2)return;let c=cutX(cut(Bs[i],Math.min(1,(x-j)/30)),x);if(c.length>3)on.push(c)});
  const y=(on[0].at(-1)||M[0])[1];
  const joined=x>200;if(joined&&K.seam)on.push(...K.seam);
  const[lac,gold,core]=contour(on.filter(l=>l.length>2).map(soft),[.55,0,-1.15],{k:3.6,ks:6,spots:[]});
  let b=null;if(bead){const o={k:1,ks:.01,amp:0,m:18},d=[[[x,y,1],[x+.1,y,1]]];b=[contour(d,[3.4,.6,0],{...o,spots:[[x,y,11.4,1.05,.45]]}),contour(d,[0],{...o,spots:[[x+.3,y-1,9.1,1.07,.4]]})].flat()}
  return{all,lac,gold,core,y,b}}
export const paint=(b,c=P)=>`<path d="${b.all}" fill="none" stroke="${c.groove}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 -.45)"/><path d="${b.all}" fill="none" stroke="${c.hair}" stroke-width=".95" stroke-linejoin="round" stroke-linecap="round"/><path d="${b.lac}" fill="${c.lac}"/><path d="${b.gold}" fill="${c.gold}"/><path d="${b.core}" fill="${c.core}" transform="translate(0 -.2)"/>${b.b?`<path d="${b.b[0]}" fill="${c.bg}"/><path d="${b.b[1]}" fill="${c.lac}"/><path d="${b.b[2]}" fill="${c.gold}"/><path d="${b.b[3]}" fill="${c.bead}"/>`:""}`;
// one gold seam, open where the number stands
const seam=[[[195,656,1.9],[194.7,663,1.8],[193.6,670,2.4,1],[196.6,677,1.9],[199.4,684,2.2,1],[197.4,701,.7]],[[195.6,755,.7],[198.8,768.5,2.3,1],[195.9,779,1.9],[196.4,792,3]]].map(p=>sample(p));
const S=contour(seam.map(soft),[.5,0],{k:3.4,g:.2});K.seam=[seam[0]];
pre(K);still();
const sign=(ls,g=.15)=>contour(ls.map(l=>sample(l,.4)),[0],{k:1.6,g,amp:.25,m:4})[0];
export const I={back:sign([[[20.2,12.2,1.5],[12,11.9,2],[4.2,12,2.3]],[[11.2,4.9,1.5],[7.6,8.2,2.1],[4.2,12,2.4,1],[7.7,15.6,2.1],[11,19.2,1.5]]]),
 chap:sign([[[9,6.1,2.2],[20,5.9,1.6]],[[9,12,2.2],[17,12.1,1.6]],[[9,18,2.2],[20,18.1,1.6]],[[4.3,6,2.5],[4.5,6.1,2.5]],[[4.2,12.1,2.5],[4.4,12,2.5]],[[4.3,18,2.5],[4.5,18.1,2.5]]]),
 prev:sign([[[15,4.9,1.5],[11.2,8.4,2.1],[7.9,12,2.4,1],[11.3,15.5,2.1],[14.8,19.1,1.5]]]),next:sign([[[9,4.9,1.5],[12.8,8.4,2.1],[16.1,12,2.4,1],[12.7,15.5,2.1],[9.2,19.1,1.5]]]),
 minus:sign([[[4,12.1,2.5],[12,11.9,2.1],[20,12,2.3]]]),plus:sign([[[4,12.1,2.4],[12,12,2.1],[20,11.9,2.3]],[[12.1,4,2.3],[12,12,2.1],[11.9,20,2.4]]])};
export const ic=(n,s=24)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor"><path d="${I[n]}"/></svg>`;
const b64=w=>fs.readFileSync(new URL(`fonts/averia-serif-libre/package/files/averia-serif-libre-latin-${w}-normal.woff2`,import.meta.url)).toString("base64");
export const FONT=[300,400,700].map(w=>`@font-face{font-family:Averia;font-weight:${w};src:url(data:font/woff2;base64,${b64(w)}) format("woff2")}`).join("");
const MID="M125.4 666.2Q133.8 658.2 146 658L247 657.8Q259.6 658 267.8 666.6L277.2 675.8Q285.4 684.2 285.5 696.4L285.3 751.6Q285.4 764 276.8 772.4L267.6 781.8Q259.2 790 247.2 790.1L145.8 789.9Q133.4 790 125.2 781.3L115.8 772.2Q107.6 763.8 107.5 751.8L107.7 696.2Q107.6 684 116.2 675.3Z";
const EDGE="C0 477 13 491.6 47 496.4C94 502.4 148 503.6 199 503.4C252 503.2 301 501.8 347 496.2C380 492 393 476 393 441";
const SHEET="M0 0V440"+EDGE+"V0Z",RIM="M0 440"+EDGE;
const css=`${FONT}*{box-sizing:border-box;margin:0;padding:0}body{background:#000}
#screen{position:relative;width:393px;height:852px;background:${P.bg};color:${P.ink};font-family:Averia,Georgia,serif;overflow:hidden;text-rendering:geometricPrecision;letter-spacing:-.012em}
#screen>*{position:absolute}button{font:inherit;color:inherit;background:none;border:0;text-align:inherit;letter-spacing:inherit;text-rendering:inherit}svg{display:block;flex:none}
.back,.chap{top:61px;width:44px;height:44px;display:grid;place-items:center}.back{left:10px}.chap{right:12px}
.head{left:62px;right:66px;top:61px}.head h1{font-size:22px;line-height:25px;text-wrap:balance}.head p{font-size:14.5px;line-height:18px;color:${P.mute};margin-top:1px}
.chn{left:24px;right:24px;top:118px;font-size:14.5px;line-height:18px;color:${P.soft};white-space:nowrap}.chn span{color:${P.mute};margin-right:8px}
.text{left:24px;right:20px;top:166px;height:320px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;font-size:18.5px;line-height:28px;font-weight:300;color:${P.read};-webkit-mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px);mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px)}
.text p+p{margin-top:12px}.text b{color:${P.ink};font-weight:300}.text mark{background:${P.core};color:#0a1c1e;font-weight:400;border-radius:6px 4px 7px 4px/5px 7px 4px 6px;padding:2px 4px 3px;margin:0 -2px}
.word{left:0;width:393px;top:514px;height:80px;line-height:80px;text-align:center;font-size:58px;font-weight:700;letter-spacing:-.6px;white-space:nowrap}
.half{top:658px;height:132px;width:89px;display:flex;align-items:center;padding:0 14px}
.speed{left:107.5px;width:178px;top:704px;text-align:center;font-size:13px;line-height:14px;color:#b4c3bc;pointer-events:none}.speed b{display:block;font-size:33px;line-height:33px;color:${P.ink}}
.sent{top:688px;width:107.5px;height:72px;display:flex;align-items:center;gap:5px;font-size:13.5px;line-height:16px;color:${P.soft}}.sent svg{color:${P.ink};width:20px}.prev{left:0;padding-left:14px}.next{right:0;padding-right:14px;flex-direction:row-reverse;text-align:right}
.stat{font-size:12.5px;line-height:16px;color:${P.mute}}.stat b{display:block;font-weight:400;font-size:17.5px;line-height:20px;color:#dfdccd}.one{font-size:15.5px;line-height:20px;color:#dfdccd}`;
const speed=(play)=>`<clipPath id="k"><path d="${MID}"/></clipPath><path d="${MID}" fill="url(#m)"/><path d="${MID}" fill="none" stroke="url(#ml)" stroke-width="1"/><g clip-path="url(#k)"><path d="${S[0]}" fill="${play?"#33403a":P.lac}"/><path d="${S[1]}" fill="${play?"#8c7443":P.gold}"/></g>`;
const defs=`<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${P.sheetT}"/><stop offset="1" stop-color="${P.sheetB}"/></linearGradient><linearGradient id="m" x2="0" y2="1"><stop stop-color="${P.mid}"/><stop offset="1" stop-color="${P.midB}"/></linearGradient><linearGradient id="ml" x2="0" y2="1"><stop stop-color="${P.lip}" stop-opacity=".9"/><stop offset=".5" stop-color="${P.lip}" stop-opacity=".25"/><stop offset="1" stop-color="${P.lip}" stop-opacity=".5"/></linearGradient><linearGradient id="rim"><stop stop-color="${P.lip}" stop-opacity=".25"/><stop offset=".35" stop-color="${P.lip}"/><stop offset=".8" stop-color="${P.lip}" stop-opacity=".7"/><stop offset="1" stop-color="${P.lip}" stop-opacity=".2"/></linearGradient></defs>`;
const svg=(x,h=852)=>`<svg style="left:0;top:0" width="393" height="${h}" viewBox="0 0 393 ${h}">${x}</svg>`;
const buttons=`<button class="half" aria-label="Slower" style="left:107.5px">${ic("minus")}</button><button class="half" aria-label="Faster" style="left:196.5px;justify-content:flex-end">${ic("plus")}</button><div class="speed"><b>300</b>wpm</div>`;
const doc=b=>`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Reading screen</title><style>${css}</style><div id="screen">${b}</div></html>`;
const paused=o=>doc(`${svg(defs+`<path d="${SHEET}" fill="url(#s)"/><path d="${RIM}" fill="none" stroke="url(#rim)" stroke-width="1.3"/>`,520)}
<button class="back" aria-label="Back to the library">${ic("back")}</button><header class="head"><h1>Walden</h1><p>Henry David Thoreau</p></header><button class="chap" aria-label="Chapters">${ic("chap")}</button>
<div class="chn"><span>${o.c}</span>${o.n}</div><div class="text"><p>To affect the quality of the day, that is the highest of arts. Every man is tasked to make his life, even in its details, worthy of the contemplation of his most elevated and critical hour. If we refused, or rather used up, such paltry information as we get, the oracles would distinctly inform us how this might be done.</p><p><b>I went to the woods because I wished to live <mark>deliberately,</mark> to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.</b></p></div><button class="word">deliberately,</button>
${svg(`<path d="M0 688H393V760H0Z" fill="${P.arm}"/>${speed(0)}${paint(crack(K,o.x,1))}`)}
<button class="sent prev">${ic("prev")}<span>Previous<br>sentence</span></button><button class="sent next">${ic("next")}<span>Next<br>sentence</span></button><div class="one" style="left:24px;top:657px">${o.p}</div>
<div class="stat" style="left:24px;top:769px"><b>${o.a}</b>left in chapter</div><div class="stat" style="right:24px;text-align:right;top:769px"><b>${o.b}</b>left in book</div>
${buttons}`);
if(process.argv[1].endsWith("build.mjs")){
fs.writeFileSync("../start.html",paused({c:"Chapter 1",n:"Economy",x:37.8,p:"4%",a:"1:20:15",b:"6:27:09"}));
fs.writeFileSync("../middle.html",paused({c:"Chapter 10",n:"Baker Farm",x:237.9,p:"62%",a:"3:23",b:"2:33:15"}));
fs.writeFileSync("../playing.html",doc(`<button class="word">deliberately,</button>${svg(defs+speed(1))}${buttons}`));}

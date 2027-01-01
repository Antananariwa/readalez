import fs from "node:fs";import {branch,C,bud,flower,side,X} from "./branch.mjs";import {stroke,smooth,rng,noise,f} from "./brush.mjs";
const font=(fam,p,w)=>`@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`fonts/${p}/package/files/${p}-latin-${w}-normal.woff2`).toString("base64")}) format("woff2")}`;
export const fonts=font("Shippori Mincho","shippori-mincho",800)+font("Shippori Mincho","shippori-mincho",600)+font("Newsreader","newsreader",400)+font("Newsreader","newsreader",500);
export const P={ground:C.ground,sheet:"#272424",band:"#181d23",cross:"#2a3038",edge:"#625c5b",text:"#f0ece6",read:"#a09b98",soft:"#c9c6c2",dim:"#a9a7a6",pink:C.pink,inkOn:"#1c1418"};
const ic=(d,w=24,h=24)=>`<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="currentColor"><path d="${d}"/></svg>`;
const S=(p,s,r=.1)=>stroke(p,{seed:s,rough:r,freq:.4,step:1,tight:.4});
export const I={
 back:ic(S([[20.5,11.6,1.3],[14,12.3,1.7],[8,12,2.2],[3.6,12.1,2.6]],3)+S([[11.6,4.6,1.1],[8,8,1.9],[3.4,12,2.7],[7.4,16,2],[10.8,19.6,.9]],4)),
 list:ic([6,12.2,18].map((y,i)=>S([[8.6,y+.2,2.4],[13,y-.2,1.9],[[20.6,18.8,20][i],y+.1,1.1]],i+8)+S([[3,y-.6,1.7],[4,y,2.7],[4.7,y+.5,1.7]],i+30)).join("")),
 prev:ic(S([[16.4,3.4,1.2],[11.8,7.9,2.2],[7,12.1,3.1],[11.4,16,2.3],[15.8,20.6,1]],6)),
 next:ic(S([[7.8,3.4,1.2],[12.4,7.8,2.2],[17,11.9,3.1],[12.5,16.1,2.3],[8.1,20.4,1]],7)),
 minus:ic(S([[3.6,12.3,2.9],[8,11.8,2.2],[14,12,2],[20.4,11.8,1.5]],12)),
 plus:ic(S([[3.6,12.3,2.9],[8,11.8,2.2],[14,12,2],[20.4,11.8,1.5]],13)+S([[12.2,3.6,2.8],[11.8,9,2.1],[12.1,15,1.9],[12,20.4,1.4]],14))};
// outlines cut by hand: every corner a little different
const CROSS="M126.4 666C132.6 659.8 138 658.2 146.4 658.1L246.6 657.9C255.6 657.9 261.4 660.2 267.4 666.2L277.4 676.4C283.6 682.6 285.4 687.6 285.5 696.4L285.4 751.4C285.4 760.4 283.2 766.6 277.2 772.4L266.6 782.8C260.8 788.4 255.4 790 247 790L146 790.1C137 790.1 131.4 787.6 125.4 781.6L115.4 771.4C109.4 765.4 107.6 760 107.5 751.4L107.6 695.6C107.6 687.2 110 682.2 116 676.2Z";
const SHEET="M0 0H393V476C392.6 490.4 383 499.4 367.6 499.8C300 500.9 232 499.1 160 499.9C112 500.5 66 499.4 27 500C10.4 500 .8 491.4 0 474Z";
const hilite=(()=>{const top=[[2,3.2],[10,1.6],[24,2],[44,1.3],[62,1.9],[76,1.2],[86,2.2],[92.5,4.4]],bot=[[95.6,9],[93.6,14],[95,19],[91.5,24.6],[84,26.8],[66,26],[46,26.8],[26,26.2],[11,27],[3.4,25.4],[.8,20],[2.2,14],[.6,8]];return`<svg xmlns='http://www.w3.org/2000/svg' width='96' height='28' viewBox='0 0 96 28' preserveAspectRatio='none'><path fill='${P.pink}' d='${smooth(top.concat(bot))}'/></svg>`})();
const css=`${fonts}
*{box-sizing:border-box;margin:0;padding:0}body{background:#000}
#screen{position:relative;width:393px;height:852px;background:${P.ground};color:${P.text};font-family:"Newsreader",serif;overflow:hidden;-webkit-font-smoothing:antialiased}
#screen>*{position:absolute}button{font:inherit;color:inherit;background:none;border:0;text-align:inherit}svg{display:block;flex:none}
.back,.chap{top:61px;width:44px;height:44px;display:grid;place-items:center}.back{left:10px}.chap{right:12px}
.head{left:62px;right:66px;top:61px}.head h1{font:800 21px/25px "Shippori Mincho",serif;text-wrap:balance}.head p{font-size:15px;line-height:18px;color:${P.dim};margin-top:1px}
.chn{left:24px;right:24px;top:118px;font-size:15px;line-height:18px;color:${P.soft};white-space:nowrap}.chn span{color:${P.read};margin-right:9px}
.text{left:24px;right:20px;top:166px;height:320px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;font-size:20px;line-height:28px;color:${P.read};-webkit-mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px);mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px)}
.text p+p{margin-top:12px}.text b{color:${P.text};font-weight:400}.text mark{color:${P.inkOn};background:none;padding:2px 6px 2px;margin:0 -3px;border:0 solid transparent;border-image:url("data:image/svg+xml,${encodeURIComponent(hilite)}") 0 12 fill / 0 9px / 0 stretch;font-weight:500}
.word{left:0;width:393px;top:514px;height:80px;line-height:80px;text-align:center;font-family:"Shippori Mincho",serif;font-size:56px;font-weight:800;letter-spacing:-1px;white-space:nowrap}
.half{top:658px;height:132px;width:89px;display:flex;align-items:center;padding:0 15px}
.speed{left:107.5px;width:178px;top:703px;text-align:center;font-size:14px;line-height:15px;color:${P.dim};pointer-events:none}.speed b{display:block;font:800 32px/35px "Shippori Mincho",serif;color:${P.text};letter-spacing:-.3px}
.sent{top:688px;width:107.5px;height:72px;display:flex;align-items:center;gap:5px;font-size:14.5px;line-height:16px;color:${P.soft}}.sent svg{color:${P.text};width:22px}.prev{left:0;padding-left:14px}.next{right:0;padding-right:14px;flex-direction:row-reverse;text-align:right}
.stat{font-size:13.5px;line-height:16px;color:${P.dim};top:768px}.stat b,.one{font:600 17px/21px "Shippori Mincho",serif;color:#dedad5}.stat b{display:block}`;
const seps=`<path fill="#565f6b" d="${S([[196.8,671.5,2.6],[196.2,680,1.9],[196.7,697,.7]],21,.14)+S([[196.6,757.5,.7],[196.2,767,1.6],[196.8,777,2.5]],22,.14)}"/>`;
const speed=`<button class="half" aria-label="Slower" style="left:107.5px">${I.minus}</button><button class="half" aria-label="Faster" style="left:196.5px;justify-content:flex-end">${I.plus}</button><div class="speed"><b>300</b>wpm</div>`;
const word=`<button class="word">deliberately,</button>`;
const doc=(b,c=css)=>`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Reading screen</title><style>${c}</style>${b}</html>`;
function paused(p,n,name,t1,t2){return doc(`<div id="screen"><svg style="left:0;top:0" width="393" height="505" viewBox="0 0 393 505"><path d="${SHEET}" fill="${P.sheet}"/><path fill="${P.edge}" d="${S([[1.2,478,.3],[6,492.5,1.2],[18,498.8,2],[60,499.3,1.9],[140,499.7,1.3],[230,499.4,.8],[318,500,.2]],31,.25)}"/></svg>
<button class="back" aria-label="Back to the library">${I.back}</button><header class="head"><h1>Walden</h1><p>Henry David Thoreau</p></header><button class="chap" aria-label="Chapters">${I.list}</button>
<div class="chn"><span>Chapter ${n}</span>${name}</div><div class="text"><p>To affect the quality of the day, that is the highest of arts. Every man is tasked to make his life, even in its details, worthy of the contemplation of his most elevated and critical hour. If we refused, or rather used up, such paltry information as we get, the oracles would distinctly inform us how this might be done.</p><p><b>I went to the woods because I wished to live <mark>deliberately,</mark> to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.</b></p></div>${word}
<svg style="left:0;top:0;pointer-events:none" width="393" height="852" viewBox="0 0 393 852"><rect y="688" width="393" height="72" fill="${P.band}"/><path d="${CROSS}" fill="${P.cross}"/>${seps}${branch(p)}</svg>
<button class="sent prev">${I.prev}<span>Previous<br>sentence</span></button><button class="sent next">${I.next}<span>Next<br>sentence</span></button><div class="one" style="left:24px;top:657px">${p}%</div>
<div class="stat" style="left:24px"><b>${t1}</b>left in chapter</div><div class="stat" style="right:24px;text-align:right"><b>${t2}</b>left in book</div>${speed}</div>`)}
const out=new URL("../",import.meta.url);
fs.writeFileSync(new URL("start.html",out),paused(4,1,"Economy","1:20:15","6:27:09"));
fs.writeFileSync(new URL("middle.html",out),paused(62,10,"Baker Farm","3:23","2:33:15"));
fs.writeFileSync(new URL("playing.html",out),doc(`<div id="screen">${word}<svg style="left:0;top:0;pointer-events:none" width="393" height="852" viewBox="0 0 393 852"><path d="${CROSS}" fill="${P.cross}"/>${seps}</svg>${speed}</div>`));
export {S,ic,CROSS,hilite};
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]},cr=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return((x+.05)/(y+.05)).toFixed(2)};
console.log({sentence:cr(P.text,P.sheet),read:cr(P.read,P.sheet),word:cr(P.text,P.ground),mark:cr(P.inkOn,P.pink),wpm:cr(P.dim,P.cross),band:cr(P.soft,P.band),stat:cr(P.dim,P.ground),branchRead:cr(C.read,C.ground),branchToCome:cr(C.un,C.ground)});

import fs from "fs";import {C,hills,defs,sunAt} from "./scene.mjs";
const font=w=>`@font-face{font-family:"Piazzolla";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`fonts/piazzolla/files/piazzolla-latin-${w}-normal.woff2`).toString("base64")}) format("woff2")}`;
// the sheet's lower edge, and the second sheet under it
const EDGE="V494.5 C378 497.5 361 502.8 338 504.2 C306 506.2 283 499 249 495.6 C214 492.2 187 494.6 157 499.6 C128 504.4 104 508.6 74 507 C46 505.6 24 499.4 0 495";
const UNDER="V503 C371 506.6 349 507.6 322 505.6 C288 503 262 500.6 231 502.4 C196 504.4 171 510.4 138 512 C103 513.7 78 509.4 49 505.6 C31 503.2 14 503.4 0 505";
const OCT="M138.4 658.9 Q141 658.2 146 658.1 L248 657.2 Q254 657.2 257.6 660.6 L281.4 684.2 Q285.6 688.4 285.7 694 L286.3 755 Q286.3 761 282.2 765 L259 787.4 Q255 791 249 790.8 L144 789.8 Q138.6 789.8 134.8 786 L111 762.6 Q107.2 758.8 107.3 753 L107.9 692 Q108 686.8 111.6 683.2 L134 661.4 Q136 659.4 138.4 658.9Z";
const slit=(x,a,b)=>`<path d="M${x} ${a} C${x+1.1} ${a+(b-a)*.2} ${x+1.1} ${a+(b-a)*.75} ${x+.4} ${b} C${x-.8} ${a+(b-a)*.7} ${x-.8} ${a+(b-a)*.25} ${x} ${a}Z" fill="#221c10"/>`;
const i=(d,w=24)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="currentColor"><path d="${d}"/></svg>`;
// signs cut with a knife: straight pulls, never quite the same width
const S={back:"M2.6 12.1 L10.6 3.8 L12.4 5.5 L7.4 10.9 L20.9 10.6 L21.1 13.1 L7.5 13.2 L12.5 18.5 L10.7 20.3Z",
 chap:"M3 5 L5.5 4.7 L5.7 7.1 L3.2 7.3Z M8.6 4.9 L20.9 4.5 L21 6.9 L8.7 7.2Z M3.1 10.9 L5.6 10.8 L5.5 13.3 L3 13.2Z M8.6 11 L18.4 10.7 L18.5 13.1 L8.7 13.3Z M3.2 16.9 L5.6 16.8 L5.8 19.2 L3.1 19.3Z M8.7 16.9 L20.5 17 L20.3 19.3 L8.6 19.2Z",
 prev:"M7.2 12.1 L14.9 4.1 L16.8 5.8 L11 12 L16.9 18.3 L15 20.1Z",next:"M16.8 11.9 L9.1 3.9 L7.2 5.7 L13 12 L7.1 18.2 L9 19.9Z",
 minus:"M3.3 10.9 L20.6 10.6 L20.8 13.1 L3.4 13.3Z",plus:"M10.7 3.4 L13.1 3.3 L13.2 10.8 L20.7 10.6 L20.8 13 L13.2 13.2 L13.4 20.6 L10.9 20.7 L10.8 13.3 L3.3 13.4 L3.2 11 L10.8 10.9Z"};
export const css=`*{box-sizing:border-box;margin:0;padding:0}body{background:#000}
#screen{position:relative;width:393px;height:852px;background:${C.sky};color:${C.ink};font-family:"Piazzolla",Georgia,serif;font-variant-numeric:lining-nums;overflow:hidden}
#screen>*{position:absolute}button{font:inherit;color:inherit;background:none;border:0;text-align:inherit}svg{display:block;flex:none}
.back,.chap{top:61px;width:44px;height:44px;display:grid;place-items:center}.back{left:10px}.chap{right:12px}
.head{left:62px;right:66px;top:61px}.head h1{font-size:22px;line-height:25px;text-wrap:balance;font-weight:700}.head p{font-size:14.5px;line-height:18px;color:${C.dim}}
.chn{left:24px;right:24px;top:118px;font-size:14.5px;line-height:18px;color:${C.soft};white-space:nowrap}.chn span{color:${C.dim};margin-right:8px}
.text{left:24px;right:20px;top:166px;height:320px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;font-size:19px;line-height:28px;color:${C.read};-webkit-mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px);mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px)}
.text p+p{margin-top:12px}.text b{color:${C.ink};font-weight:400}.text mark{background:${C.mark};color:${C.markInk};padding:1px 5px 2px;margin:0 -2px;font-weight:500;clip-path:polygon(0 3.5%,99.4% 0,100% 97%,.8% 100%)}
.word{left:0;width:393px;top:514px;height:80px;line-height:80px;text-align:center;font-size:59px;font-weight:700;letter-spacing:-.3px;white-space:nowrap}
.half{top:658px;height:132px;width:89px;display:flex;align-items:center;padding:0 14px}
.speed{left:107.5px;width:178px;top:705px;text-align:center;font-size:13px;line-height:14px;color:#d3c8a6;pointer-events:none}.speed b{display:block;font-size:33px;line-height:33px;color:${C.ink}}
.sent{top:688px;width:107.5px;height:72px;display:flex;align-items:center;gap:4px;font-size:13.5px;line-height:16px;color:${C.soft}}.sent svg{color:${C.ink}}.prev{left:0;padding-left:12px}.next{right:0;padding-right:12px;flex-direction:row-reverse;text-align:right}
.stat{font-size:12.5px;line-height:16px;color:${C.dim}}.stat b{display:block;font-weight:500;font-size:17px;line-height:20px;color:#e4d9b8}.one{font-size:15.5px;line-height:20px;color:#e4d9b8;font-weight:500}`;
const svg=s=>`<svg style="left:0;top:0;pointer-events:none" width="393" height="852" viewBox="0 0 393 852">${s}</svg>`;
const oct=`<g filter="url(#dn)"><path d="${OCT}" fill="#57532f"/><path d="${OCT}" fill="${C.btn}" transform="translate(0 .9)"/></g>${slit(196.4,672,698)}${slit(196.6,757,777)}`;
const speed=`<button class="half" aria-label="Slower" style="left:107.5px">${i(S.minus)}</button><button class="half" aria-label="Faster" style="left:196.5px;justify-content:flex-end">${i(S.plus)}</button><div class="speed"><b>300</b>wpm</div>`;
const word=`<button class="word">deliberately,</button>`;
const TEXT=fs.readFileSync("../../common/base/start.html","utf8").match(/<div class="text">.*?<\/div>/s)[0];
const paused=(p,ch,name,a,b)=>`${svg(`<defs>${defs}<radialGradient id="us" gradientUnits="userSpaceOnUse" cx="${sunAt(p)[0]}" cy="${sunAt(p)[1]}" r="185"><stop offset="0" stop-color="#e9b458" stop-opacity=".8"/><stop offset=".55" stop-color="#d9983f" stop-opacity=".5"/><stop offset="1" stop-color="#d9983f" stop-opacity="0"/></radialGradient></defs><g filter="url(#dn)"><path d="M0 -10 H393 ${UNDER}Z" fill="${C.under}"/><path d="M0 -10 H393 ${UNDER}Z" fill="url(#us)"/></g><g filter="url(#dn)"><path d="M0 -10 H393 ${EDGE}Z" fill="${C.sheet}"/></g>`)}
<button class="back" aria-label="Back to the library">${i(S.back)}</button><header class="head"><h1>Walden</h1><p>Henry David Thoreau</p></header><button class="chap" aria-label="Chapters">${i(S.chap)}</button>
<div class="chn"><span>Chapter ${ch}</span>${name}</div>${TEXT}${word}
${svg(`${hills(p)}<g filter="url(#sh)"><path d="M-5 689.4 C60 687.6 120 688.6 196 688 C270 687.4 330 689 398 687.2 V760.6 C330 759.4 262 761 196 760.4 C130 759.8 62 761.4 -5 760Z" fill="${C.band}"/></g>${oct}`)}
<button class="sent prev">${i(S.prev,20)}<span>Previous<br>sentence</span></button><button class="sent next">${i(S.next,20)}<span>Next<br>sentence</span></button><div class="one" style="left:24px;top:657px">${Math.round(p*100)}%</div>
<div class="stat" style="left:24px;top:769px"><b>${a}</b>left in chapter</div><div class="stat" style="right:24px;text-align:right;top:769px"><b>${b}</b>left in book</div>
${speed}`;
const page=(b,w=[400,500,700])=>`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Reading screen</title><style>${w.map(font).join("\n")}\n${css}</style><div id="screen">${b}</div></html>`;
fs.writeFileSync("../start.html",page(paused(.04,1,"Economy","1:20:15","6:27:09")));
fs.writeFileSync("../middle.html",page(paused(.62,10,"Baker Farm","3:23","2:33:15")));
fs.writeFileSync("../playing.html",page(word+svg(`<defs>${defs}</defs>${oct}`)+speed));

// strip
const card=`<div class="card"><svg style="position:absolute;left:0;top:0" width="388" height="232" viewBox="0 0 388 232"><defs><clipPath id="cc"><path d="M9.5 .8 L377 0 Q386.6 0 386.8 9.4 L388 221 Q388 230.4 378.6 230.8 L10.4 232 Q1.2 232 1 222.6 L0 11 Q0 1 9.5 .8Z"/></clipPath></defs>
<g filter="url(#dn)"><path d="M9.5 .8 L377 0 Q386.6 0 386.8 9.4 L388 221 Q388 230.4 378.6 230.8 L10.4 232 Q1.2 232 1 222.6 L0 11 Q0 1 9.5 .8Z" fill="${C.sheet}"/></g>
<g clip-path="url(#cc)"><svg x="0" y="106" width="388" height="126" viewBox="0 595 393 127.6" overflow="hidden">${hills(.62,{k:"s"})}</svg></g></svg>
<div class="t">Walden</div><div class="a">Henry David Thoreau</div><div class="p">62%</div><div class="go"><svg style="position:absolute;inset:0" width="112" height="44" viewBox="0 0 112 44"><g filter="url(#dn)"><path d="M6.4 1.6 L104.6 .4 Q111 .4 111 6.6 L111.7 36.6 Q111.8 42.8 105.4 43 L7.4 43.7 Q1.2 43.7 1 37.6 L.3 8 Q.2 1.8 6.4 1.6Z" fill="${C.mark}"/></g></svg><span>Continue</span></div></div>`;
const icon=`<svg width="124" height="124" viewBox="0 0 124 124"><defs><clipPath id="ic"><rect width="124" height="124" rx="28"/></clipPath><radialGradient id="ig" gradientUnits="userSpaceOnUse" cx="73" cy="50" r="78"><stop offset="0" stop-color="#e9b458" stop-opacity=".7"/><stop offset=".45" stop-color="#e0983a" stop-opacity=".26"/><stop offset="1" stop-color="#e0983a" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#ic)"><rect width="124" height="124" fill="#241b11"/>
<g filter="url(#sh)"><path d="M-6 58 C14 55 30 46 49 36 C62 29.2 74 25.6 86 29.6 C102 35 114 44 130 47 V130 H-6Z" fill="${C.far}"/><path d="M-6 58 C14 55 30 46 49 36 C62 29.2 74 25.6 86 29.6 C102 35 114 44 130 47 V130 H-6Z" fill="url(#ig)"/></g>
<g filter="url(#dn)"><path transform="translate(73 53) scale(1.72)" d="M-.6 -12.2 C5.9 -12.5 11.8 -7.3 12.1 -.8 C12.5 6.1 7 12 .4 12.2 C-6.3 12.4 -11.9 7 -12.2 .5 C-12.4 -6.2 -7.2 -11.9 -.6 -12.2Z" fill="#f6d588"/></g>
<g filter="url(#sh)"><path d="M56 100 C74 84 94 68 130 62 V130 H56Z" fill="#67683a"/></g>
<g filter="url(#sh)"><path d="M-6 78 C8 68 24 61.6 41 62.6 C62 64 78 78 98 91 C108 97.4 118 101 130 103 V108 H90 V112 H-6Z" fill="#edbf6a"/><path d="M-6 78 C8 68 24 61.6 41 62.6 C62 64 78 78 98 91 C108 97.4 118 101 130 103 V108 H90 V112 H-6Z" fill="#d6a047" transform="translate(0 1.2)"/></g>
<g filter="url(#sh)"><path d="M-6 98 C16 104 38 101 60 97.4 C84 93.6 106 98 130 108 V130 H-6Z" fill="#33261a"/></g></g></svg>`;
// the colours, as offcuts laid over each other
const cols=["#f4e8cc","#f6d588","#d39c45","#67683a","#434024","#2e2b18","#372b19"];
const sw=`<svg width="324" height="92" viewBox="0 0 324 92">${cols.map((c,n)=>{const x=6+n*43,t=[10,16,7,18,9,14,8][n],r=[14,8,17,9,16,7,13][n];return `<g filter="url(#dn)"><path d="M${x} ${t} C${x+14} ${t-5} ${x+30} ${r-4} ${x+52} ${r} L${x+51+n%2} ${80+(n*5)%4} L${x+1-n%2} ${82-(n*3)%4}Z" fill="${c}"/></g>`}).join("")}</svg>`;
fs.writeFileSync("../strip.html",`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Paper hills</title><style>${[400,500,700].map(font).join("\n")}
*{box-sizing:border-box;margin:0;padding:0}body{background:#000}svg{display:block}#strip{position:relative;width:786px;height:320px;background:${C.sky};color:${C.ink};font-family:"Piazzolla",Georgia,serif;overflow:hidden}#strip>*{position:absolute}
.name{left:172px;top:58px;font-size:43px;line-height:52px;font-weight:700;letter-spacing:-.3px}
.card{left:366px;top:44px;width:388px;height:232px}.card>div{position:absolute}.t{left:24px;top:20px;font-size:27px;line-height:32px;font-weight:700}.a{left:24px;top:53px;font-size:16px;line-height:20px;color:${C.dim}}.p{left:24px;bottom:22px;font-size:19px;line-height:24px;font-weight:500}.go{right:20px;bottom:14px;width:112px;height:44px}.go span{position:relative;display:block;text-align:center;font-size:17px;line-height:43px;font-weight:700;color:${C.markInk}}</style>
<div id="strip"><svg width="0" height="0"><defs>${defs}</defs></svg><div style="left:32px;top:44px">${icon}</div><div class="name">Readalez</div><div style="left:26px;top:190px">${sw}</div>${card}</div></html>`);

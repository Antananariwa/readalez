import {bar,needle,eye,C,TH} from './art.mjs';import {thread,spline} from './thread.mjs';import fs from 'fs';
const out=process.env.OUT||'..';
const F={vollkorn:'vollkorn/package/files/vollkorn-latin-wght-normal.woff2',literata:'literata/package/files/literata-latin-opsz-normal.woff2',alegreya:'alegreya/package/files/alegreya-latin-wght-normal.woff2'};
const cut=process.env.CUT;
const b64=p=>fs.readFileSync(p).toString('base64');
const face=(n,k)=>`@font-face{font-family:${n};src:url(data:font/woff2;base64,${b64(cut&&fs.existsSync('fonts/'+k+'-cut.woff2')?'fonts/'+k+'-cut.woff2':'fonts/'+F[k])}) format("woff2");font-weight:200 900}`;
const HF=process.env.HEAD_FONT||'vollkorn',BF=process.env.BODY_FONT||'vollkorn';
const fonts=face('Head',HF)+(BF==HF?'':face('Body',BF));
const body=BF==HF?'Head':'Body';
const css=`${fonts}
*{box-sizing:border-box;margin:0;padding:0}body{background:${C.dark}}
#screen{position:relative;width:393px;height:852px;background:${C.ground};color:${C.linen};font-family:${body},serif;font-variant-numeric:lining-nums;font-weight:400;overflow:hidden}
#screen>*{position:absolute}button{font:inherit;color:inherit;background:none;border:0;text-align:inherit;font-variant-numeric:inherit}svg{display:block}
.i{fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round;flex:none}
.back,.chap{top:61px;width:44px;height:44px;display:grid;place-items:center}.back{left:10px}.chap{right:12px}
.head{left:62px;right:66px;top:61px}.head h1{font:600 22px/25px Head,serif;text-wrap:balance}.head p{font-size:15px;line-height:18px;color:${C.dim};margin-top:0}
.chn{left:24px;right:24px;top:118px;font-size:15px;line-height:18px;color:${C.soft};white-space:nowrap}.chn span{color:${C.dim};margin-right:9px}
.text{left:24px;right:20px;top:166px;height:320px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;font-size:20px;line-height:28px;word-spacing:.07em;color:${C.read};-webkit-mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px);mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px)}
.text p+p{margin-top:12px}.text b{color:${C.linen};font-weight:400}.text mark{background:${C.tape};color:${C.ink};border-radius:2px 3px 2px 4px/3px 2px 4px 2px;display:inline-block;height:25px;line-height:24px;padding:0 5px;margin:0 -3px 0 -1px}
.word{left:0;width:393px;top:514px;height:80px;line-height:80px;text-align:center;font-family:Head,serif;font-size:59px;font-weight:600;letter-spacing:-.2px;white-space:nowrap;color:#f3ead5}
.half{top:658px;height:132px;width:89px;display:flex;align-items:center;padding:0 14px}
.speed{left:107.5px;width:178px;top:704px;text-align:center;font-size:13px;line-height:14px;color:#b3b9c6;pointer-events:none}.speed b{display:block;font:600 33px/34px Head,serif;font-variant-numeric:lining-nums;color:${C.linen};letter-spacing:-.2px}
.sent{top:688px;width:107.5px;height:72px;display:flex;align-items:center;gap:5px;font-size:14px;line-height:16px;color:${C.soft}}.sent svg{color:${C.linen};width:20px}.prev{left:0;padding-left:14px}.next{right:0;padding-right:14px;flex-direction:row-reverse;text-align:right}
.stat{font-size:13px;line-height:16px;color:${C.dim}}.stat b{display:block;font-weight:400;font-size:18px;line-height:20px;color:#ddd5c1}.one{font-size:16px;line-height:20px;color:#ddd5c1}
.grip{top:602px;width:58px;height:48px}`;
const ic=d=>`<svg class="i" width="24" height="24" viewBox="0 0 24 24">${d}</svg>`;
const I={back:ic('<path d="M20.3 11.7C15 12.3 9 12.2 4 12M10.8 5.2C8.9 7.8 6.6 10 4 12c2.700 1.900 5 4.200 7.200 6.900"/>'),
 chap:ic('<path d="M9 6.200c3.700-.5 7.500-.2 11.200-.4M9 12c3.500.3 7.300-.2 10.800.1M9 18.100c3.800-.4 7.600.1 11.100-.2"/><path d="M3.400 6.700l1.300-1M3.400 12.600l1.300-1M3.400 18.600l1.300-1" stroke-width="2.300"/>'),
 prev:ic('<path d="M15 5c-1.900 2.700-4.200 4.900-7 7 2.700 2 5.100 4.300 7.100 7"/>'),next:ic('<path d="M9 5c1.900 2.700 4.200 4.900 7 7-2.700 2-5.100 4.300-7.100 7"/>'),
 minus:ic('<path d="M4 12.100c5.300-.5 10.700.2 16-.2"/>'),plus:ic('<path d="M12.100 4c-.4 5.300.2 10.700-.1 16M4 12.100c5.300-.5 10.700.2 16-.2"/>')};
// a hand-turned block: the bevelled corners of a cloth cover folded in
const MID='M145 658.200C179 657.500 214 657.900 248 658.100C256.500 658.300 262.600 661.200 268.300 666.700C271.500 669.700 274.200 672.500 277.100 675.600C282.700 681.500 285.300 687.700 285.400 696C285.900 714.500 285.300 733.500 285.500 752.200C285.300 760.300 282.500 766.800 276.900 772.600C274 775.700 271.200 778.500 268.100 781.400C262.200 787 255.800 789.800 247.500 789.900C213.500 790.400 179.500 789.800 145.600 790C137 789.800 130.800 787 124.900 781.300C121.800 778.400 119 775.600 116 772.400C110.400 766.500 107.800 760.300 107.600 752C107.200 733.300 107.900 714.700 107.500 696.100C107.700 687.700 110.500 681.400 116.200 675.400C119.100 672.400 121.900 669.500 125.100 666.500C130.900 661 137 658.300 145 658.200Z';
const INDIGO={deep:'#1c2b4c',shade:'#3f5380',body:'#5a6f9c',light:'#7186b1'};
const mids=()=>`<path d="${MID}" fill="${C.mid}"/>`+thread(spline([[196.200,671],[196.900,685],[196.300,699]]),{w:3.400,pitch:4,c:INDIGO,seed:3,so:0,taper:[2,2]})+thread(spline([[196.700,757],[196.200,766],[196.800,776.500]]),{w:3.400,pitch:4,c:INDIGO,seed:6,so:0,taper:[2,2]});
const speed=`<button class="half" aria-label="Slower" style="left:107.5px">${I.minus}</button><button class="half" aria-label="Faster" style="left:196.5px;justify-content:flex-end">${I.plus}</button><div class="speed"><b>300</b>wpm</div>`;
const svg=s=>`<svg style="left:0;top:0;pointer-events:none" width="393" height="852" viewBox="0 0 393 852">${s}</svg>`;
const E0='C393 489.500 385.500 499.300 371 499.600C330 500.900 291 499.200 250 500.100C197 501 141 499.400 92 500.200C66 500.500 44 499.300 21.500 500C8 499.700 .3 490.500 0 477.500';
const leaf=(d,fill,op)=>`<path d="${d}" fill="${C.dark}" transform="translate(0 1.800)" opacity=".55"/><path d="${d}" fill="${fill}"/><path d="${d}" fill="none" stroke="url(#lip)" stroke-width=".9" opacity="${op}"/>`;
const sheet=svg(`${leaf('M-2 440H391.500V484C390.500 496.500 383 505.600 367 505.900C318 507.200 262 505.200 205 505.900C146 506.500 84 505 24 505.700C10 505.300 3 497 1.600 484L-2 470Z','#131d34',.5)}${leaf('M-2 440H394V481C393 493.500 385 502.600 370 503C322 502.300 270 503.700 214 502.900C150 502.300 86 503.800 23 502.800C9.500 502.700 1.300 494 .6 481Z','#15203a',.7)}<path d="M0 0H393V478${E0}Z" fill="${C.sheet}"/><path d="M393 478${E0}" fill="none" stroke="url(#lip)" stroke-width="1.100"/><defs><linearGradient id="lip" x1="0" x2="0" y1="478" y2="500" gradientUnits="userSpaceOnUse"><stop stop-color="${C.lip}" stop-opacity="0"/><stop offset="1" stop-color="${C.lip}"/></linearGradient></defs>`);
const page=(t,inner,extra='')=>`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>${t}</title><style>\n${css}${extra}\n</style>${inner}</html>`;
const paused=(pct,ch,name,a,b)=>`<div id="screen">${sheet}
<button class="back" aria-label="Back to the library">${I.back}</button><header class="head"><h1>Walden</h1><p>Henry David Thoreau</p></header><button class="chap" aria-label="Chapters">${I.chap}</button>
<div class="chn"><span>${ch}</span>${name}</div><div class="text">${TEXT}</div><button class="word">deliberately,</button>
${svg(`<path d="M0 688.400C38 687.700 76 688.500 120 688H275C316 688.600 356 687.700 393 688.200V760C352 760.500 314 759.700 275 760H120C78 760.400 38 759.700 0 760.200Z" fill="${C.arm}"/>${mids()}${bar(pct)}`)}
<div class="grip" role="slider" tabindex="0" aria-label="Place in the book" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct*100)}" style="left:${(24+345*pct-3).toFixed(1)}px"></div>
<button class="sent prev">${I.prev}<span>Previous<br>sentence</span></button><button class="sent next">${I.next}<span>Next<br>sentence</span></button><div class="one" style="left:24px;top:657px">${Math.round(pct*100)}%</div>
${speed}
<div class="stat" style="left:24px;top:769px"><b>${a}</b>left in chapter</div><div class="stat" style="right:24px;text-align:right;top:769px"><b>${b}</b>left in book</div></div>`;
const src=fs.readFileSync('base/middle.html','utf8'),TEXT=src.match(/<div class="text">(.*?)<\/div>/s)[1],cn=src.match(/<div class="chn"><span>(.*?)<\/span>(.*?)<\/div>/);
const w=(n,s)=>fs.writeFileSync(`${out}/${n}.html`,s);
w('start',page('Reading screen',paused(.04,'Chapter 1','Economy','1:20:15','6:27:09')));
w('middle',page('Reading screen',paused(.62,cn[1],cn[2],'3:23','2:33:15')));
w('playing',page('Reading screen',`<div id="screen"><button class="word">deliberately,</button>${svg(mids())}\n${speed}</div>`));
export {page,I,svg,css,MID,mids};

// ---- strip
const T=(p,o)=>thread(p,{c:TH,shadow:C.dark,...o});
const [ix,iy]=eye(0,0,-47,54,48.500).map((v,i)=>v*1.620+[29,77][i]);
const icon=`<svg width="112" height="112" viewBox="0 0 112 112"><defs><clipPath id="ic"><rect width="112" height="112" rx="25"/></clipPath></defs><g clip-path="url(#ic)"><rect width="112" height="112" fill="${C.mid}"/>${T(spline([[-14,86],[6,82.500],[27,76]]),{w:12,pitch:8,seed:7,taper:[0,5]})}${T(spline([[24,84],[36,91],[54,96.500],[74,93],[88,78],[92.500,57],[89,36],[ix+7,iy+3],[ix+1,iy-.5],[ix-1,iy]]),{w:7.500,pitch:5.800,seed:9,taper:[4,2],fibres:3,sh:[1,2.400]})}<g transform="translate(29 77) scale(1.620)">${needle(0,0,-47,54)}</g>${T(spline([[ix+5,iy+2],[ix,iy-.5],[ix-6,iy+3],[ix-9,iy+12],[ix-15,iy+19]]),{w:6.300,pitch:5,seed:4,taper:[2,2],fibres:3,so:.3})}</g></svg>`;
const sw=[[C.dark,34],[C.ground,46],[C.sheet,58],[C.mid,58],[C.read,34],[TH.shade,30],[C.tape,58],[C.linen,46]];
let sx=0;const cloth=sw.map(([c,w],i)=>{const j=(k)=>((i*37+k*53)%7-3)*.35,x=sx;sx+=w+4;return`<path d="M${x+j(1)} ${3+j(2)}C${x+w*.4} ${2+j(3)} ${x+w*.7} ${3+j(4)} ${x+w+j(5)} ${2.500+j(6)}L${x+w+j(7)} ${50+j(8)}C${x+w*.6} ${51+j(9)} ${x+w*.3} ${50+j(10)} ${x+j(11)} ${50.500+j(12)}Z" fill="${c}"${i<2?` stroke="${C.lip}" stroke-width=".7"`:''}/>`}).join('');
const cover=`<svg width="84" height="122" viewBox="0 0 84 122"><path d="M4 5H84V122H6C4 122 4 121 4 119Z" fill="${C.dark}" opacity=".6"/><path d="M1.500 1C28 .4 54 1.300 80 .8C81.500.8 82.200 1.500 82.200 3C81.700 40 82.500 80 82 116C82 117.700 81.300 118.300 79.800 118.300C54 118.800 28 117.900 2.500 118.500C1.200 118.500.6 117.800.6 116.500C1 78 .3 40 .7 2.500C.7 1.500.9 1 1.500 1Z" fill="#33497a"/><path d="M11.500 1C11 40 12 80 11.400 118.300" stroke="#233559" stroke-width="2.200" fill="none"/><path d="M13.300 1C12.800 40 13.800 80 13.200 118.300" stroke="#4b639a" stroke-width=".8" fill="none"/><path d="M24.200 27.300C38 26.700 57 27.500 71.300 27C71.800 34 71 43 71.500 50.200C56 50.800 39 50 24 50.600C24.500 43 23.700 35 24.200 27.300Z" fill="${C.tape}"/><text x="47.700" y="42.700" text-anchor="middle" font-family="Head" font-size="12" font-weight="600" fill="${C.ink}">Walden</text></svg>`;
const scss=`
#strip{position:relative;width:786px;height:364px;background:${C.ground};color:${C.linen};font-family:Head,serif;font-variant-numeric:lining-nums;overflow:hidden}#strip>*{position:absolute}
.nm{left:172px;top:77px;font:600 49px/70px Head,serif;letter-spacing:-.4px;color:#f3ead5}
.card{left:414px;top:38px;width:340px;height:284px;background:${C.sheet};border-radius:20px 21px 22px 19px/21px 19px 20px 22px;border-bottom:1px solid ${C.lip};box-shadow:0 4px 0 ${C.dark}}.card>*{position:absolute}
.card h2{left:124px;top:30px;font:600 25px/30px Head,serif}.card p{left:124px;top:61px;font-size:16px;line-height:20px;color:${C.dim}}.card .pc{left:124px;top:110px;font-size:22px;line-height:26px;color:#ddd5c1}
.go{right:22px;top:212px;left:22px;height:48px;background:${C.tape};color:${C.ink};font:600 19px/46px Head,serif;text-align:center;border-radius:11px 13px 12px 14px/13px 11px 14px 12px}`;
w('strip',page('Theme strip',`<div id="strip"><div style="left:38px;top:58px">${icon}</div><div class="nm" >Readalez</div><svg style="left:38px;top:262px" width="${sx*.84}" height="46" viewBox="0 0 ${sx} 54">${cloth}</svg>
<div class="card"><div style="left:22px;top:26px">${cover}</div><h2>Walden</h2><p>Henry David Thoreau</p><div class="pc">62%</div><svg style="left:22px;top:158px" width="300" height="46" viewBox="0 598 345 53">${bar(.62,{x:9,w:328})}</svg><button class="go">Continue</button></div></div>`,scss));

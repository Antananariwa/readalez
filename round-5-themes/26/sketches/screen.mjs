import fs from 'fs';import{water,C,defs,lantern,reflection,rng}from'./art.mjs';
const b=n=>fs.readFileSync(`fonts/${n}.woff2`).toString('base64');
export const face=`@font-face{font-family:Averia;font-weight:400;src:url(data:font/woff2;base64,${b('averia_400_normal')}) format("woff2")}@font-face{font-family:Averia;font-weight:700;src:url(data:font/woff2;base64,${b('averia_700_normal')}) format("woff2")}`;
// signs: drawn with the same uneven line as the water
export const I={
back:'<path d="M20.4 11.1C16 11.3 10.5 10.9 5.6 11.3L5.7 13C10.6 13.2 15.8 12.7 20.4 13.1C21.4 13 21.4 11.2 20.4 11.1Z"/><path d="M11.3 4.2C8.9 7.2 6.2 9.8 3.2 12C6.4 14.3 9 16.9 11 19.9C11.8 20.7 13.1 19.7 12.6 18.8C11 16.3 8.8 14 6.3 12.1C8.7 10.2 11 7.9 12.8 5.3C13.3 4.3 12 3.4 11.3 4.2Z"/>',
chap:'<path d="M3.1 4.3Q4.6 4.6 6 4.2L6.2 7.6Q4.6 8 2.9 7.6Z"/><path d="M3 10.4Q4.4 10.7 6 10.3L6.1 13.7Q4.5 14.1 3 13.8Z"/><path d="M3.2 16.5Q4.6 16.8 5.9 16.5L6.2 19.8Q4.6 20.2 2.9 19.8Z"/><path d="M9.6 5C13 5.2 17 4.8 20.4 5.1C21.4 5.2 21.4 6.9 20.4 7C17 7.2 13 6.8 9.6 7C8.6 6.9 8.6 5.1 9.6 5Z"/><path d="M9.6 11.2C13 10.9 16 11.4 18.9 11.1C19.9 11.2 19.9 12.9 18.9 13C16 13.1 13 12.8 9.6 13.1C8.6 13 8.6 11.3 9.6 11.2Z"/><path d="M9.6 17.2C13 17.4 17 17 20.4 17.2C21.4 17.3 21.4 19 20.4 19.1C17 19.3 13 18.9 9.6 19.2C8.6 19.1 8.6 17.3 9.6 17.2Z"/>',
prev:'<path d="M14.6 4.2C12.4 7.2 9.900 9.8 7 12C10 14.300 12.500 16.900 14.400 19.900C15.200 20.700 16.500 19.700 16 18.800C14.500 16.300 12.400 14 10.100 12.100C12.400 10.200 14.500 7.900 16.100 5.300C16.600 4.300 15.300 3.400 14.600 4.200Z"/>',
minus:'<path d="M4.700 10.900C9 11.200 15 10.700 19.300 11C20.500 11.100 20.500 13 19.300 13.100C15 13.200 9 12.900 4.700 13.100C3.500 13 3.500 11 4.700 10.900Z"/>'};
export const svg=(d,x='')=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" ${x}>${d}</svg>`;
const nxt=`<g transform="matrix(-1 0 0 1 24 0)">${I.prev}</g>`,plus=I.minus+`<g transform="rotate(90 12 12)">${I.minus}</g>`;
// the middle of the cross: folded paper, sides a little full
const MID='M128 665.600Q134.500 658.600 145 658.400Q196 655.800 248.500 658.600Q259 659 265.500 666L277 677.200Q283.900 684 284.700 694Q287.900 724.500 284.500 754.500Q283.700 764.500 276.800 771.300L265.300 782.600Q258.700 789.300 248 789.700Q196.500 792.300 144.800 789.500Q134.300 789 127.800 782.300L116.200 771Q109.300 764.300 108.600 754Q105.300 724 108.500 693.800Q109.400 683.700 116.400 677Z';
export const css=`${face}
*{box-sizing:border-box;margin:0;padding:0}body{background:#0d070f}
#screen{position:relative;width:393px;height:852px;background:${C.night};color:${C.cream};font-family:Averia,serif;overflow:hidden;text-rendering:geometricPrecision;font-variant-numeric:lining-nums}
#screen>*{position:absolute}button{text-rendering:inherit;font:inherit;color:inherit;background:none;border:0;text-align:inherit}svg{display:block;flex:none}
.back,.chap{top:61px;width:44px;height:44px;display:grid;place-items:center;color:#f0dccb}.back{left:10px}.chap{right:12px}
.head{left:62px;right:66px;top:62px}.head h1{font-size:21px;line-height:24px;text-wrap:balance}.head p{font-size:14px;line-height:18px;color:${C.soft};margin-top:1px}
.chn{left:24px;right:24px;top:118px;font-size:14.500px;line-height:18px;color:#f0b771;white-space:nowrap}.chn span{color:${C.read};margin-right:8px}
.text{left:24px;right:20px;top:166px;height:320px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;font-size:18.500px;line-height:28px;color:${C.read};-webkit-mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px);mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px)}
.text p+p{margin-top:12px}.text b{color:${C.cream};font-weight:400}.text mark{color:#2a1220;background:radial-gradient(ellipse 75% 120% at 50% 90%,#ffdc93,#f8bd62 60%,#efa348);border-radius:5px 4px 6px 4px/4px 6px 4px 5px;padding:2px 5px 3px;margin:0 -2px}
.word{left:0;width:393px;top:514px;height:80px;line-height:80px;text-align:center;font-size:58px;font-weight:700;white-space:nowrap}
.half{top:658px;height:132px;width:89px;display:flex;align-items:center;padding:0 14px}
.speed{left:107.500px;width:178px;top:706px;text-align:center;font-size:13px;line-height:14px;color:${C.soft};pointer-events:none}.speed b{display:block;font-size:33px;line-height:32px;color:${C.cream}}
.sent{top:688px;width:107.500px;height:72px;display:flex;align-items:center;gap:3px;font-size:13.500px;line-height:16px;color:#dcc6c4}.sent svg{color:#f0dccb;width:20px}.prev{left:0;padding-left:12px}.next{right:0;padding-right:12px;flex-direction:row-reverse;text-align:right}
.stat{font-size:12.500px;line-height:16px;color:${C.read}}.stat b{display:block;font-weight:400;font-size:17px;line-height:20px;color:#ecd8ca}.one{font-size:15.500px;line-height:20px;color:#ecd8ca}
.quiet{color:#cbb3b4}.quiet .speed b,.quiet.speed b{color:#cbb3b4}`;
const base=fs.readFileSync('../../common/base/start.html','utf8');
const text=base.match(/<div class="text">.*?<\/div>/)[0];
const mid=play=>`<defs><radialGradient id="glow" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(104 0 0 74 196.500 800)"><stop offset="0" stop-color="#c8642c" stop-opacity="${play?.17:.36}"/><stop offset=".5" stop-color="#a84f34" stop-opacity="${play?.07:.15}"/><stop offset="1" stop-color="#a84f34" stop-opacity="0"/></radialGradient></defs><path d="${MID}" fill="${play?'#2f1c31':C.panel}"/><path d="${MID}" fill="url(#glow)"/><path d="M196 671.500C197.900 680 197.300 690 196.700 698.500C195.200 690 195 680 196 671.500Z" fill="${C.crease}"/><path d="M196.900 757C198 764 198 770 196.700 777.500C195.300 771 195.400 764 196.900 757Z" fill="${C.crease}"/>`;
const speed=q=>`<button class="half ${q}" aria-label="Slower" style="left:107.500px">${svg(I.minus)}</button><button class="half ${q}" aria-label="Faster" style="left:196.500px;justify-content:flex-end">${svg(plus)}</button><div class="speed ${q}"><b>300</b>wpm</div>`;
const page=b=>`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Reading screen</title><style>${css}</style><div id="screen">${b}</div></html>`.replace(/(\d\.\d)00\b/g,'$1');
const SHEET='M0 0H393V476C392.600 489 385.500 497.200 371 498.300C322 500.600 283 497.900 238 499.300C180 501.200 131 503.300 82 501.400C58 500.600 40 499.400 23 499.800C8 499.300 .7 490.500 0 477Z',
 EDGE='M23 499.800C40 499.400 58 500.600 82 501.400C131 503.300 180 501.200 238 499.300C283 497.900 322 500.600 371 498.300C322 502 283 499.200 238 500.700C180 502.700 131 505 82 502.900C58 502 40 500.700 23 499.800Z';
const paused=(p,ch,name,pc,t1,t2)=>page(`<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852"><path d="${SHEET}" fill="${C.sheet}"/><path d="${EDGE}" fill="#7c4d62"/><path d="M0 688.400C40 687.200 80 688.900 120 688V760C80 759.300 42 761 0 759.800ZM393 687.700C350 688.900 310 687.300 270 688V760C310 760.800 352 759.200 393 760.400Z" fill="${C.arm}"/>${mid()}${water(p)}</svg>
<button class="back" aria-label="Back to the library">${svg(I.back)}</button><header class="head"><h1>Walden</h1><p>Henry David Thoreau</p></header><button class="chap" aria-label="Chapters">${svg(I.chap)}</button>
<div class="chn"><span>Chapter ${ch}</span>${name}</div>${text}<button class="word">deliberately,</button>
<button class="sent prev">${svg(I.prev)}<span>Previous<br>sentence</span></button><button class="sent next">${svg(nxt)}<span>Next<br>sentence</span></button><div class="one" style="left:24px;top:657px">${pc}</div>
<div class="stat" style="left:24px;top:769px"><b>${t1}</b>left in chapter</div><div class="stat" style="right:24px;text-align:right;top:769px"><b>${t2}</b>left in book</div>${speed('')}`);
fs.writeFileSync('../start.html',paused(.04,1,'Economy','4%','1:20:15','6:27:09'));
fs.writeFileSync('../middle.html',paused(.62,10,'Baker Farm','62%','3:23','2:33:15'));
fs.writeFileSync('../playing.html',page(`<button class="word">deliberately,</button><svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852">${mid(1)}</svg>${speed('quiet')}`));

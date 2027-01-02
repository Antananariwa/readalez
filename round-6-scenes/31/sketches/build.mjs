import {P,hex,rnd,f,flame,sticks} from './lib.mjs'; import fs from 'fs';
const b64=p=>fs.readFileSync(new URL('./fonts/'+p,import.meta.url)).toString('base64');
const face=(n,w,p)=>`@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${b64(p)}) format("woff2")}`;
const fonts=face('Alegreya',400,'alegreya/package/files/alegreya-latin-400-normal.woff2')+face('Alegreya',700,'alegreya/package/files/alegreya-latin-700-normal.woff2')+face('Alegreya Sans',400,'alegreya-sans/package/files/alegreya-sans-latin-400-normal.woff2')+face('Alegreya Sans',500,'alegreya-sans/package/files/alegreya-sans-latin-500-normal.woff2');
const X=24+345*.62, G=629;
// the ground line: nearly flat, never ruled
const gy=x=>G+.9*Math.sin(x/37+1)+.6*Math.sin(x/13.7)+.35*Math.sin(x/5.3+2);
const line=(a,b,off=0)=>{let d=`M${f(a)} ${f(gy(a)+off)}`;for(let x=a+6;x<b;x+=6)d+=`L${f(x)} ${f(gy(x)+off)}`;return d+`L${f(b)} ${f(gy(b)+off)}`};
const near=x=>Math.max(0,1-Math.abs(x-X)/105);           // firelight, 1 at the fire
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function starfield(){const r=rnd(77);let s='';
  for(let i=0;i<230;i++){const x=r()*393,y=506+r()*92,q=r()**4;
    const band=Math.exp(-((((y-600)+(x-40)*.27)/24)**2));      // more stars along a soft band of haze
    if(r()>.30+.70*band)continue; if(y>582&&x>30&&x<363)continue;
    const fade=Math.min(1,(y-500)/30), word=y>508&&y<599&&x>30&&x<363, o=word?Math.min(.17,(.1+.2*q)*fade)*(1-(y-510)/130)*.85:(.25+.6*q)*fade;
    s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(.4+.75*q)}" opacity="${f(o)}"/>`}
  // a few soft larger ones, set by hand
  for(const [x,y,R,o] of [[17,548,1.3,.75],[377,527,1.1,.7],[381,583,1.4,.8],[372,556,.9,.55],[12,591,.9,.5]])s+=`<circle cx="${x}" cy="${y}" r="${R*4.5}" fill="url(#halo)" opacity="${f(o*.6)}"/><circle cx="${x}" cy="${y}" r="${R}" opacity="${o}"/>`;
  return `<g fill="${hex(.91,.035,110)}">${s}</g>`}
function grass(){const r=rnd(31);let s='';
  for(let x=-2;x<396;x+=1.5+r()*5.5){ if(Math.abs(x-X)<13)continue; if(r()<.25){x+=r()*11;continue}
    const h=2+r()*r()*6.5,l=(r()-.42)*4.2,y=gy(x)+2.4,t=near(x)**1.6,[L,C,H]=mix([.345,.03,140],[.60,.10,72],t);
    s+=`<path d="M${f(x-.55)} ${f(y)}Q${f(x+l*.2)} ${f(y-h*.6)} ${f(x+l)} ${f(y-h)}Q${f(x+l*.3+.5)} ${f(y-h*.5)} ${f(x+.6)} ${f(y)}Z" fill="${hex(L,C,H)}"/>`}
  // foreground tufts below the way, lit only close to the fire
  for(let i=0;i<46;i++){const x=r()*393,y=637+r()*19,h=2.5+r()*4,l=(r()-.5)*4,t=near(x)**2*(1-(y-637)/34),[L,C,H]=mix([.305,.026,135],[.50,.085,70],t);
    s+=`<path d="M${f(x)} ${f(y)}q${f(l*.2)} ${f(-h*.6)} ${f(l)} ${f(-h)}M${f(x+1.6)} ${f(y+.2)}q${f(.4)} ${f(-h*.4)} ${f(1.4+l*.4)} ${f(-h*.7)}" fill="none" stroke="${hex(L,C,H)}" stroke-width=".8" stroke-linecap="round"/>`}
  return s}
const band=(a,b,seed,w)=>{const r=rnd(seed),n=Math.round((b-a)/9),top=[],bot=[];for(let i=0;i<=n;i++){const x=a+(b-a)*i/n,k=i==0?.25:1;top.push([x,gy(x)-k*(w*.5+r()*w*.28)]);bot.unshift([x,gy(x)+k*(w*.42+r()*w*.34)])}
  const sm=p=>p.slice(1).map((q,i)=>{const o=p[i];return `Q${f(o[0])} ${f(o[1])} ${f((o[0]+q[0])/2)} ${f((o[1]+q[1])/2)}`}).join('');return `M${f(top[0][0])} ${f(top[0][1])}${sm(top)}L${f(b)} ${f(gy(b))}${sm(bot)}Z`};
function embers(){const r=rnd(44);let s=`<path d="${band(24,X,8,2.5)}" fill="url(#way)"/>`;
  for(let x=27;x<X-8;x+=3.5+r()*r()*19){const t=(x-24)/(X-24),y=gy(x)+(r()-.5)*3.6,R=.5+r()*r()*1.15;
    s+=`<path d="M${f(x-R*1.5)} ${f(y+.1)}Q${f(x-R*.5)} ${f(y-R*1.3)} ${f(x+R)} ${f(y-R*.6)}Q${f(x+R*1.9)} ${f(y+R*.3)} ${f(x+R*.4)} ${f(y+R*.8)}Q${f(x-R*.9)} ${f(y+R)} ${f(x-R*1.5)} ${f(y+.1)}Z" fill="${hex(...mix([.80,.13,70],[.92,.10,88],Math.min(1,t*.6+r()*.4)))}"/>`}
  return s}
const svg=`<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852"><defs>
<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="500" y2="626"><stop offset="0" stop-color="${P.night}"/><stop offset=".42" stop-color="${hex(.285,.036,196)}"/><stop offset=".72" stop-color="${P.skyLow}"/><stop offset=".92" stop-color="${hex(.485,.048,140)}"/><stop offset="1" stop-color="${hex(.54,.055,118)}"/></linearGradient>
<linearGradient id="far" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="594" y2="624"><stop offset="0" stop-color="${hex(.40,.034,186)}"/><stop offset="1" stop-color="${hex(.445,.038,160)}"/></linearGradient>
<linearGradient id="land" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="622" y2="700"><stop offset="0" stop-color="${hex(.305,.030,140)}"/><stop offset=".5" stop-color="${hex(.268,.026,150)}"/><stop offset="1" stop-color="${hex(.245,.026,175)}"/></linearGradient>
<radialGradient id="air"><stop offset="0" stop-color="${P.fire}" stop-opacity=".55"/><stop offset=".22" stop-color="${P.orange}" stop-opacity=".30"/><stop offset=".55" stop-color="${P.ember}" stop-opacity=".10"/><stop offset="1" stop-color="${P.ember}" stop-opacity="0"/></radialGradient>
<radialGradient id="pool"><stop offset="0" stop-color="${P.fire}" stop-opacity=".55"/><stop offset=".4" stop-color="${P.orange}" stop-opacity=".24"/><stop offset="1" stop-color="${P.ember}" stop-opacity="0"/></radialGradient>
<radialGradient id="halo"><stop offset="0" stop-color="${hex(.91,.035,110)}" stop-opacity=".6"/><stop offset=".4" stop-color="${hex(.91,.035,110)}" stop-opacity=".14"/><stop offset="1" stop-color="${hex(.91,.035,110)}" stop-opacity="0"/></radialGradient><radialGradient id="lamp"><stop offset="0" stop-color="${P.fire}" stop-opacity=".5"/><stop offset="1" stop-color="${P.orange}" stop-opacity="0"/></radialGradient><linearGradient id="way" gradientUnits="userSpaceOnUse" x1="24" x2="238"><stop offset="0" stop-color="${hex(.62,.105,64)}"/><stop offset="1" stop-color="${hex(.80,.130,76)}"/></linearGradient>
<linearGradient id="tent" x1="0" x2="1" y1="1" y2="0"><stop offset="0" stop-color="${hex(.76,.125,70)}"/><stop offset="1" stop-color="${hex(.52,.095,56)}"/></linearGradient>
<radialGradient id="rim" gradientUnits="userSpaceOnUse" cx="${f(X)}" cy="652" r="62"><stop offset="0" stop-color="${P.fire}" stop-opacity=".75"/><stop offset="1" stop-color="${P.orange}" stop-opacity="0"/></radialGradient>
<filter id="b2" filterUnits="userSpaceOnUse" x="0" y="540" width="393" height="120"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="b9" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="9"/></filter></defs>
<rect y="500" width="393" height="130" fill="url(#sky)"/>
<path d="M-20 618C60 596 110 585 190 564 260 545 330 528 420 512" stroke="${hex(.47,.035,165)}" stroke-width="20" opacity=".26" fill="none" filter="url(#b9)"/>
${starfield()}
<path fill="url(#far)" d="M-2 611C17 609.500 29 606.500 47 606 71 605.500 83 609 109 607.500 137 606 152 600 171 597.500 180 596.300 187 598.500 198 601.500 214 606 231 606.500 256 607 284 607.600 297 604.500 318 604.500 343 604.500 360 609 395 607V640H-2Z"/>
<path fill="${hex(.365,.032,165)}" d="M-2 617.500C38 614.500 76 617.500 117 618 163 618.500 190 614.500 232 615.500 268 616.300 292 613 327 612.600 352 612.300 372 615 395 613.500V645H-2Z"/>
<circle cx="334" cy="612.700" r="8" fill="url(#lamp)" opacity=".7"/><circle cx="334" cy="612.500" r="1.150" fill="${hex(.80,.12,76)}"/>
<path d="M${X+1} 604C${X+5} 594 ${X-4} 589 ${X+4} 580 ${X+10} 573 ${X+19} 571 ${X+24} 562" stroke="${hex(.60,.02,140)}" stroke-width="4.500" opacity=".17" fill="none" filter="url(#b2)"/>
<ellipse cx="${X}" cy="621" rx="82" ry="34" fill="url(#air)"/>
<path fill="url(#land)" d="M-2 625C36 622.500 88 624.500 142 623.500 205 622.500 262 625 318 623.500 352 622.600 374 624 395 623V700H-2Z"/>
<ellipse cx="${X}" cy="635" rx="104" ry="20" fill="url(#pool)"/>
<!-- tent, lit from inside -->
<g><ellipse cx="103" cy="620" rx="36" ry="17" fill="url(#pool)" opacity=".42"/>
<path fill="${hex(.345,.040,95)}" d="M100.500 602.300C110 602.800 119 603.800 125.500 605.200 129 611 133.500 618.500 137.300 625.200L112 626.500Z"/>
<path fill="url(#tent)" d="M100.500 602.300C96.500 610.500 89 619.500 82 626.300 91 627.300 103 627.400 113.500 626.700 110.500 618 105.500 609.500 100.500 602.300Z"/>
<path fill="${hex(.87,.115,84)}" d="M99.800 608.500C98 614.500 95 621 91.500 626.800 96.500 627.100 101.500 627.100 106 626.900 104.500 620.500 102.500 614 99.800 608.500Z"/>
<path fill="${hex(.66,.12,64)}" d="M99.800 608.500C101.300 615 100 621.500 102.700 627 104 627 105 627 106 626.900 104.500 620.500 102.500 614 99.800 608.500Z"/>
<path d="M100.500 602.300L99.700 599.600M137.300 625.200L142.500 627M82 626.300L77 628" stroke="${hex(.40,.04,80)}" stroke-width=".8" stroke-linecap="round"/></g>
<path d="${band(24,369,8,2.1)}" fill="${hex(.46,.03,118)}"/>
<path d="${line(24,X)}" stroke="${P.orange}" stroke-width="9" opacity=".26" fill="none" filter="url(#b2)"/>
${grass()}
${embers()}
<!-- log to sit on, kettle -->
<g transform="translate(-18 1)"><path fill="${hex(.25,.03,70)}" d="M176 641.500C187 639.400 203 639.600 215.500 640.700 217.500 642.500 217.400 646 215.300 648 202 649.200 187 649 176.500 647.800 174.600 646 174.500 643.200 176 641.500Z"/>
<path d="M177 641.500C189 639.700 203 639.900 214.500 640.900" stroke="${hex(.66,.115,64)}" stroke-width="1.100" fill="none" stroke-linecap="round"/><ellipse cx="215.600" cy="644.300" rx="2.100" ry="3.600" fill="${hex(.62,.10,66)}"/><path d="M215.400 642.500q1 1.700.2 3.400" stroke="${hex(.42,.07,60)}" stroke-width=".6" fill="none"/><path d="M184 644.500C191 643.500 196 644.700 204 644" stroke="${hex(.38,.05,65)}" stroke-width=".7" fill="none"/></g>
<g transform="translate(219 644.500) scale(.86)"><path d="M-4.300-5.600C-4.500-11.500 4-11.700 4.200-5.800" stroke="${hex(.34,.02,90)}" stroke-width=".9" fill="none"/><path fill="${hex(.27,.02,90)}" d="M-4.600 2C-5.800-1.500-5-4.600-2.800-5.800-1-6.700 1.400-6.700 3-5.800 4.200-5 4.800-4 5-2.800L8.300-5.400 9-4.600 5.300.1C5.200 1 5 1.600 4.700 2 1.500 2.700-1.600 2.700-4.600 2Z"/><path d="M3.200-5.500C4.800-4 5.300-1.600 4.800 1.400" stroke="${hex(.84,.12,78)}" stroke-width=".9" fill="none" stroke-linecap="round"/></g>
<!-- the fire: its middle is the exact place -->
${flame(X,631,1.16)}${sticks(X,631,1.05)}
<g fill="${hex(.84,.13,76)}"><circle cx="${X+6.500}" cy="601.500" r=".75"/><circle cx="${X-5}" cy="603" r=".55" opacity=".8"/><circle cx="${X+12}" cy="607" r=".5" opacity=".6"/></g>
<circle id="place" cx="237.9" cy="629" r="1" fill="none"/>
<!-- controls -->
<rect y="688" width="393" height="72" fill="${hex(.295,.030,178)}"/>
<path id="cross" d="M125.0 666.5Q133.5 658.0 145.5 658.0L247.5 658.0Q259.5 658.0 268.0 666.5L277.0 675.5Q285.5 684.0 285.5 696.0L285.5 752.0Q285.5 764.0 277.0 772.5L268.0 781.5Q259.5 790.0 247.5 790.0L145.5 790.0Q133.5 790.0 125.0 781.5L116.0 772.5Q107.5 764.0 107.5 752.0L107.5 696.0Q107.5 684.0 116.0 675.5Z" fill="${hex(.35,.032,172)}"/>
<path d="M150 658.600H247.500Q259.300 658.600 267.600 666.900L276.600 675.900Q284.900 684.200 284.900 696V720" fill="none" stroke="url(#rim)" stroke-width="1.200"/>
<path d="M196.500 672V699M196.500 757V776" stroke="${hex(.46,.03,165)}" stroke-width="2" stroke-linecap="round"/></svg>`;
let h=fs.readFileSync('middle.html','utf8');
h=h.replace(/<svg style="left:0;top:0"[\s\S]*?<\/svg>/,svg)
 .replace('height:500px;background:#212121;border-radius:0 0 22px 22px',`height:500px;background:linear-gradient(${hex(.272,.033,206)},${hex(.315,.036,190)});border-radius:0 0 22px 22px;box-shadow:0 1px 12px ${hex(.20,.03,205)}59;z-index:1`)
 .replace('</style>',`${fonts}
#screen{background:linear-gradient(${P.night} 600px,${hex(.245,.026,175)} 700px);color:${P.text};font-family:"Alegreya Sans",sans-serif}
#screen>.back,#screen>.chap,#screen>.head,#screen>.chn,#screen>.text{z-index:2}
.head h1{font-family:Alegreya,serif;font-size:24px}.head p{font-size:16px;color:${P.soft}}
.chn{font-size:16px;color:${P.soft}}.chn span{color:${P.dim}}
.text{font-family:Alegreya,serif;font-size:20.5px;color:${P.dim}}.text b{color:${P.text}}.text mark{padding:0 4px;line-height:1;display:inline-block;height:28px;line-height:28px;vertical-align:top;background:${hex(.85,.118,82)};color:${hex(.24,.03,70)}}
.word{z-index:2;font-family:Alegreya,serif;font-size:62px;letter-spacing:-.4px;color:${P.text}}
.sent{font-size:14.5px;color:${P.soft}}.sent svg{color:${P.text}}.speed{font-size:14px;color:${P.soft}}.speed b{font-family:Alegreya,serif;font-size:35px;color:${P.text};font-variant-numeric:lining-nums}
.stat{font-size:14px;color:${P.soft}}.stat b{font-size:19px;color:${P.text};font-variant-numeric:lining-nums}.one{font-size:17px;color:${P.text};font-variant-numeric:lining-nums}
</style>`);
fs.writeFileSync('../sketch.html',h);console.log(P);

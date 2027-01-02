import fs from "node:fs";
const B="../common/base/";
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const R=(a,b)=>a+rnd()*(b-a),f=(v)=>(+v).toFixed(1);
const gauss=()=>(rnd()+rnd()+rnd()-1.5)/0.75;
// A pool of thin glazes: the same outline, deformed anew for each layer.
function deform(p,n,v){for(let k=0;k<n;k++){const q=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]);const t=.5+gauss()*.15;q.push(a,[a[0]+(b[0]-a[0])*t+gauss()*d*v,a[1]+(b[1]-a[1])*t+gauss()*d*v*.8])}p=q;v*=.62}return p}
const P=(p)=>"M"+p.map(a=>f(a[0])+" "+f(a[1])).join("L")+"Z";
function pool(cx,cy,rx,ry,col,o,layers=7,v=.28){const base=[];for(let i=0;i<9;i++){const a=i/9*6.283;base.push([cx+Math.cos(a)*rx*R(.8,1.1),cy+Math.sin(a)*ry*R(.8,1.1)])}
 const b=deform(base,1,v);let s="";for(let i=0;i<layers;i++)s+=`<path d="${P(deform(b,3,v))}"/>`;return `<g fill="${col}" fill-opacity="${o}">${s}</g>`}
// A painted band between two wavering lines.
function wavy(x0,x1,y,amp,step){const a=[];for(let x=x0;x<=x1;x+=step)a.push([x,y+gauss()*amp]);return a}
const smooth=(pts)=>{let d=`M${f(pts[0][0])} ${f(pts[0][1])}`;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],m=(a[0]+b[0])/2;d+=`C${f(m)} ${f(a[1])} ${f(m)} ${f(b[1])} ${f(b[0])} ${f(b[1])}`}return d};

const petal=(r,c,o)=>`<path d="M0 0C${f(-r*.5)} ${f(-r*.25)} ${f(-r*.85)} ${f(-r*.75)} ${f(-r*.5)} ${f(-r*1.02)}C${f(-r*.3)} ${f(-r*1.14)} ${f(-r*.1)} ${f(-r*1.02)} 0 ${f(-r*.84)}C${f(r*.1)} ${f(-r*1.04)} ${f(r*.36)} ${f(-r*1.12)} ${f(r*.54)} ${f(-r)}C${f(r*.84)} ${f(-r*.72)} ${f(r*.46)} ${f(-r*.25)} 0 0Z" fill="${c}" fill-opacity="${o}"/>`;
const YEL=["#f0bf55","#e3a53d","#f4cc70","#d9973a"];
function flower(x,y,r,rot,sq,o=1){let s="";const k=Math.floor(R(0,4));
 for(let i=0;i<4;i++)s+=`<g transform="rotate(${f(i*90+R(-9,9))})">${petal(r*R(.92,1.06),YEL[(i+k)%4],.86)}<path d="M0 ${f(-r*.2)}L${f(R(-.6,.6))} ${f(-r*.62)}" stroke="#a9601f" stroke-opacity=".55" stroke-width=".7"/></g>`;
 return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(1 ${sq})" opacity="${o}">${s}<circle r="${f(r*.2)}" fill="#8a5a22" fill-opacity=".7"/><circle cy="${f(-r*.05)}" r="${f(r*.1)}" fill="#fff0bd"/></g>`}
const bud=(x,y,l,rot,tip)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><path d="M0 1C${f(-l*.3)} ${f(-l*.25)} ${f(-l*.2)} ${f(-l*.72)} 0 ${f(-l)}C${f(l*.24)} ${f(-l*.7)} ${f(l*.3)} ${f(-l*.25)} 0 1Z" fill="#9a82bf"/>${tip?`<path d="M${f(-l*.13)} ${f(-l*.62)}C0 ${f(-l*.8)} 0 ${f(-l*.85)} 0 ${f(-l)}C${f(l*.16)} ${f(-l*.8)} ${f(l*.1)} ${f(-l*.6)} ${f(l*.1)} ${f(-l*.55)}Z" fill="#c9a06a"/>`:""}</g>`;
const leaf=(x,y,l,w,rot,c,o)=>`<path transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" d="M0 0C${f(w)} ${f(-l*.25)} ${f(w*.9)} ${f(-l*.65)} ${f(w*.15)} ${f(-l)}C${f(-w*.6)} ${f(-l*.7)} ${f(-w*.8)} ${f(-l*.25)} 0 0Z" fill="${c}" fill-opacity="${o}"/>`;

// x, height above the line, lean, size of the blossom
const PLANTS=[[9,62,3,10],[45,17,-3,7.5],[78,18,2,8],[101,12,4,6.5],[137,19,-2,8],[163,14,3,7],[207,20,-3,8],[256,18,3,8],[276,12,-2,6.5],[309,18,-3,8],[333,14,3,7],[352,18,2,7.500],[384,74,-4,10]];
const TY=627.6;
function plant([x,h,lean,r],open){const top=TY-h,c=open?"#4a3a5e":"#4b3a6d";let s=`<path d="M${f(x-lean*1.5)} 668Q${f(x-lean)} ${f(TY-h*.2)} ${f(x+lean*.4)} ${f(top)}" fill="none" stroke="${c}" stroke-width="${r>9?2.2:1.6}" stroke-linecap="round"/>`;
 const n=h>50?6:2;for(let i=0;i<n;i++){const t=(i+.6)/(n+.4),y=TY-h*t*.8+2;s+=leaf(x-lean*(1-t)*.8,y,R(9,14)*(h>50?1.35:1),R(1.8,2.8),(i%2?1:-1)*R(38,66),c,.9)}
 const X=x+lean*.4;
 if(open){s+=bud(X-3,top+4,r*.8,-38,1)+flower(X,top,r,R(-25,25),R(.78,.95));if(h>50)s+=flower(X+5,top+19,r*.72,40,.7)}
 else s+=bud(X,top+2,r*1.35,lean*2,1)+bud(X-1,top+4,r*.95,-34,0)+bud(X+1,top+4.5,r*.9,36,0)+(h>50?bud(X+1,top+17,r*1,42,0)+bud(X-1,top+21,r*1,-44,1):"");
 return s}

function train(){const D="#21123a",D2="#2e1a4c",W="#ffd874";let s="";
 const win=(x,y,w,h,c=W)=>`<path d="M${x} ${y+.4}L${x+w-.3} ${y}L${x+w} ${y+h-.2}L${x+.2} ${y+h}Z" fill="${c}"/>`;
 // the light it carries, and its breath
 s+=`<ellipse cx="-34" cy="-7" rx="44" ry="13" fill="#f0a94a" fill-opacity=".34" filter="url(#soft)"/>`;
 s+=`<g filter="url(#wet)" fill="#e9d3d8"><path d="M-5.5 -15C-8 -20 -13 -17 -15 -20C-19 -25 -26 -20 -30 -23C-36 -27 -45 -24 -52 -25C-45 -21 -38 -19 -31 -18.500C-24 -16 -17 -16 -12 -15.500C-9 -15 -7 -14 -5.500 -14Z" fill-opacity=".42"/><path d="M-5.500 -15C-8 -20 -13 -17 -15 -20C-17 -22 -21 -20 -23 -19C-18 -17 -11 -15 -5.500 -14Z" fill-opacity=".4"/></g>`;
 s+=`<g filter="url(#fine)">`;
 // couplings
 s+=`<path d="M-50 -3.600H-20" stroke="${D}" stroke-width="1.600"/>`;
 // two carriages
 for(const [x,c,wins] of [[-67,D2,[1,1,0]],[-46.500,D,[1,2,1]]]){
  s+=`<path d="M${x} -10.800L${x+19} -11L${x+18.800} -2.400L${x+.3} -2.200Z" fill="${c}"/><path d="M${x-.8} -10.600Q${x+1} -13.400 ${x+5} -13.500L${x+15} -13.600Q${x+18.500} -13.400 ${x+19.900} -10.800Z" fill="#7d62a6"/>`;
  wins.forEach((k,i)=>{const X=x+1.700+i*5.500;s+=win(X,-9.300,4.300,4.600,k?W:"#c98a3f");if(k===2)s+=`<path d="M${X+.5} -4.800C${X+.5} -6.300 ${X+.9} -6.700 ${X+1.300} -6.800A1 1 0 1 1 ${X+2.100} -6.800L${X+3.500} -6L${X+3.300} -4.800Z" fill="#54305a"/>`});
  s+=`<path d="M${x+.5} -3.700H${x+18.500}" stroke="#8d70b5" stroke-width=".6" stroke-opacity=".8"/>`;
  for(const w of [3.600,15.200])s+=`<circle cx="${x+w}" cy="-1.700" r="1.800" fill="${D}"/><circle cx="${x+w}" cy="-1.700" r=".6" fill="#b79bd6"/>`}
 // engine: cab, boiler, dome, chimney
 s+=`<path d="M-25 -11.800H-16.800V-2.400H-25Z" fill="${D}"/><path d="M-26.300 -11.300Q-21 -14.600 -15.600 -11.500L-15.800 -10.700H-26.200Z" fill="#7d62a6"/>`+win(-23.700,-9.700,5,4.400);
 s+=`<path d="M-17 -9.200L-4.500 -9C-2.600 -8.800 -2 -7.600 -2 -6.200L-2.100 -2.600H-17Z" fill="${D}"/><path d="M-16 -8.300L-5 -8.100" stroke="#8d70b5" stroke-width=".9"/><path d="M-13.600 -9Q-13.400 -11.600 -11.700 -11.600T-9.900 -9Z" fill="${D2}"/><path d="M-7.400 -9L-7.800 -13.200L-8.500 -14.300H-3.300L-4 -13.200L-4.400 -9Z" fill="${D}"/>`;
 s+=`<path d="M-3 -3.800H-.2V-1.800L-1 -.6H-4Z" fill="${D}"/>`;
 for(const [x,r] of [[-21.200,2.500],[-14.800,2.500],[-9,2]])s+=`<circle cx="${x}" cy="${-r+.1}" r="${r}" fill="${D}"/><circle cx="${x}" cy="${-r+.1}" r="${r*.42}" fill="#b79bd6"/>`;
 s+=`<path d="M-21.200 -2H-9" stroke="#b79bd6" stroke-width=".7"/><circle cx="-1.900" cy="-6.800" r="1.500" fill="#fff0bd"/></g>`;
 return s}

const moth=(x,y,rot,k=1)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})" filter="url(#fine)"><path d="M0 0C-3 -6 -8 -8 -10 -7C-9 -3 -5 0 0 1.500Z" fill="#d9b3c9" fill-opacity=".9"/><path d="M0 0C3 -6 7 -8.500 9.500 -8C9 -4 5 0 0 1.500Z" fill="#b98bb0" fill-opacity=".9"/><path d="M0 -2.500C1.600 -1 1.300 3 0 6C-1.300 3 -1.600 -1 0 -2.500Z" fill="#e9c9a0"/></g>`;

function scene(place,start){seed=21;let s="";
 const defs=`<defs>
<filter id="wash" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="4" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.2" result="b"/><feComposite in="d" in2="b" operator="arithmetic" k2="1" k3="-.9" result="rim"/><feMerge><feMergeNode in="d"/><feMergeNode in="rim"/></feMerge></filter>
<filter id="run" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="5" seed="14" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="38" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="4" result="b"/><feComposite in="d" in2="b" operator="arithmetic" k2="1" k3="-.86"/></filter>
<filter id="wet" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.4 0 0 0 -.25" result="m"/><feComposite in="d" in2="m" operator="in" result="thin"/><feGaussianBlur in="d" stdDeviation=".9" result="b"/><feComponentTransfer in="d" result="half"><feFuncA type="linear" slope=".72"/></feComponentTransfer><feMerge><feMergeNode in="half"/><feMergeNode in="thin"/></feMerge></filter>
<filter id="fine" x="-10%" y="-20%" width="120%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.100" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="brush" x="-3%" y="-60%" width="106%" height="220%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".05 .12" numOctaves="3" seed="12" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.600" xChannelSelector="A" yChannelSelector="G"/></filter>
<filter id="soft" x="-60%" y="-120%" width="220%" height="340%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="bleed" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="4" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="3"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 .09  0 0 0 0 .04  0 0 0 0 .18  0 1.9 0 0 -.8"/></filter>
<filter id="pools" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".007 .011" numOctaves="4" seed="31"/><feColorMatrix values="0 0 0 0 .16  0 0 0 0 .08  0 0 0 0 .3  0 2.600 0 0 -1"/></filter>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46326f"/><stop offset=".3" stop-color="#4c3675"/><stop offset=".42" stop-color="#5a4182"/><stop offset=".55" stop-color="#3f2c63"/><stop offset="1" stop-color="#2b1c48"/></linearGradient>
<clipPath id="done"><rect x="0" y="600" width="${f(place)}" height="60"/></clipPath></defs>`;
 s+=`<rect y="480" width="393" height="372" fill="url(#sky)"/>`;
 // evening air, wet in wet
 s+=`<g filter="url(#bleed)">${pool(300,548,120,34,"#7a5aa0",.03)}${pool(70,610,110,18,"#8a5f9c",.045)}${pool(210,622,190,12,"#a06f9f",.06)}${place>60?pool(place*.5,630,place*.55,11,"#d48f5a",.055,8):pool(10,622,34,12,"#d48f5a",.06,8)}</g>`;
 // backruns, where a wetter brush touched the wash
 s+=`<g filter="url(#run)" fill="#a285cf" opacity=".22"><ellipse cx="338" cy="552" rx="66" ry="36"/><ellipse cx="52" cy="530" rx="58" ry="24"/></g>`;
 // dim stalks far behind, hardly there
 s+=`<g filter="url(#wet)" opacity=".5">`;
 for(const [x,h] of [[30,92],[66,58],[112,84],[176,52],[228,96],[270,64],[322,104],[362,80]]){s+=`<path d="M${x} 650Q${x+R(-4,4)} ${640-h*.5} ${x+R(-6,6)} ${636-h}" stroke="#3c2962" stroke-width="2.400" fill="none"/>`;for(let y=632;y>640-h;y-=11)s+=leaf(x+R(-2,2),y,R(13,20),R(2.400,3.600),(rnd()<.5?-1:1)*R(28,62),"#3c2962",.8)}
 s+=`</g>`;
 // plants
 s+=`<g filter="url(#wet)">${PLANTS.map(p=>plant(p,p[0]<place-4)).join("")}</g>`;
 // the bank
 const bank=wavy(-10,410,645,3.500,22);
 s+=`<g filter="url(#wash)"><path d="${smooth(bank)}L410 870L-10 870Z" fill="#36245a" fill-opacity=".9"/><path d="${smooth(wavy(-10,410,664,7,30))}L410 870L-10 870Z" fill="#2f1e50" fill-opacity=".55"/></g>`;
 s+=`<g filter="url(#run)" fill="#8467b3" opacity=".4"><ellipse cx="330" cy="822" rx="80" ry="24"/><ellipse cx="84" cy="838" rx="60" ry="20"/></g>`;
 // rosettes and a few leaves near the bottom edge
 s+=`<g filter="url(#wet)">`;
 for(let i=0;i<30;i++){const x=R(-8,400);s+=leaf(x,R(862,876),R(30,58),R(5,8),R(-42,42),rnd()<.5?"#4a3573":"#412d68",.75)}
 s+=`</g>`;
 // the sheet, one dark wash with a drying edge
 s+=`<g filter="url(#wash)"><path d="M-20 -20H413V${500}${smooth(wavy(-20,413,498,2.200,26).reverse()).replace("M","L")}Z" fill="#2a1a47"/></g>`;
 // sentence stroke and speed pool
 s+=`<g filter="url(#wash)"><path d="M-12 690Q100 685 200 689T405 688V760Q300 764 190 759T-12 761Z" fill="#442f6b" fill-opacity=".92"/></g><g filter="url(#wash)"><path d="M125 666.500Q133.500 658 145.500 658L247.500 658Q259.500 658 268 666.500L277 675.500Q285.500 684 285.500 696L285.500 752Q285.500 764 277 772.500L268 781.500Q259.500 790 247.500 790L145.500 790Q133.500 790 125 781.500L116 772.500Q107.500 764 107.500 752L107.500 696Q107.500 684 116 675.500Z" fill="#553d80"/></g><path d="M196.500 672V699M196.500 757V776" stroke="#9a80c2" stroke-width="1.600" stroke-linecap="round" filter="url(#brush)"/>`;
 s+=`<rect y="490" width="393" height="362" filter="url(#pools)" opacity=".62"/><rect width="393" height="852" filter="url(#grain)" opacity=".2"/>`;
 // the bar: a dry outline ahead, full paint behind
 const Y=627.4,H=8.400;
 s+=`<path d="M-4 ${Y+1}H26M367 ${Y+1}H397" stroke="#a58cc9" stroke-width="1.300" filter="url(#brush)"/>`;
 s+=`<g filter="url(#brush)"><rect x="24" y="${Y}" width="345" height="${H}" rx="4" fill="#231440" stroke="#b9a2da" stroke-width="1.100"/></g>`;
 s+=`<g clip-path="url(#done)"><g filter="url(#brush)"><rect x="23.600" y="${Y-.5}" width="345" height="${H+1}" rx="4" fill="#f3b63c"/><path d="M28 ${Y+H-.6}H366" stroke="#c77e25" stroke-width="1.700" stroke-opacity=".75"/><path d="${smooth(wavy(28,366,Y+2.200,.5,17))}" stroke="#ffe08c" stroke-width="1.600" stroke-opacity=".8" fill="none"/></g></g>`;
 s+=start?moth(308.500,604,0,.62):moth(286,607,-24,.7);
 s+=`<circle id="place" cx="${f(place)}" cy="629" r="1" fill="none"/>`;
 s+=`<g id="train" transform="translate(${f(place)} ${Y+.3})">${train()}<rect x="-67" y="-22" width="69" height="46" fill="transparent" pointer-events="all"/></g>`;
 return `<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852">${defs}${s}</svg>`}

const font=(fam,dir,w)=>`@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`fonts/${dir}/package/files/${dir}-latin-${w}-normal.woff2`).toString("base64")}) format("woff2")}`;
const css=font("Alegreya","alegreya",400)+font("Alegreya","alegreya",700)+font("Alegreya Sans","alegreya-sans",400)+font("Alegreya Sans","alegreya-sans",500)+`
#screen{background:#2a1a47;color:#fff1d2;font-family:"Alegreya Sans",sans-serif}
.head h1{font-family:Alegreya,serif;font-size:22px}.head p{font-size:15px;color:#c3b2da}
.head p,.chn,.stat,.sent{word-spacing:.08em}.chn{font-size:15px;color:#e6d9ee}.chn span{color:#b7a4d2}
.text{font-family:Alegreya,serif;font-size:19.5px;color:#a895c6}.text b{color:#fff1d2}.text mark{background:#f3b63c;color:#25143f;border-radius:7px 4px 8px 3px}
.word{font-family:Alegreya,serif;font-size:64px;color:#fff4da;letter-spacing:-.5px}
.speed{font-size:14px;color:#e2d5ee}.speed b{font-family:Alegreya,serif;color:#fff4da;font-size:34px;font-feature-settings:"lnum"}
.sent{font-size:14px;color:#e6dbef}.sent svg,.half svg{color:#ffe3a0}
.stat{font-size:13.5px;color:#c9badd}.stat b{font-size:18px;font-weight:500;color:#fff1d2}.stat b,.one{font-feature-settings:"lnum","tnum"}.one{font-size:17px;font-weight:500;color:#ffdc8c}`;
for(const [n,pl] of [["middle",237.9],["start",37.8]]){let h=fs.readFileSync(B+n+".html","utf8");
 h=h.replace("</style>",()=>css+"</style>").replace(/<div style="left:0;right:0;top:0;height:500px[^>]*><\/div>/,()=>scene(pl,n==="start")).replace(/<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852"><defs><clipPath id="r">.*?<\/svg>/,"");
 fs.writeFileSync(n+".html",h)}

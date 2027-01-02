import fs from "node:fs"; import { ok,mix,rng,curve,limb,blade,mass } from "./lib.mjs";
const X=p=>24+345*p/100;
// The palette, [L, C, h]. Hues from the painting: blue grass 232, green dusk 177, mauve 320, rose 30, lantern 55-85.
export const P={bg:[.25,.034,226],sheet:[.3,.036,222],band:[.272,.036,222],key:[.35,.042,218],grass:[.3,.04,215],grassHi:[.43,.045,200],
 far:[.44,.045,318],mid:[.37,.04,290],wood:[.29,.036,240],mauve:[.6,.06,325],rose:[.62,.1,30],peach:[.77,.08,45],
 fire:[.86,.135,80],core:[.965,.075,95],ember:[.68,.14,52],cream:[.95,.02,85],soft:[.79,.022,290],dim:[.69,.025,270]};
const c=(k)=>ok(...(typeof k=="string"?P[k]:k));
const near=(x,at,w)=>Math.exp(-(((x-at)/w)**2));

function child(px,py,s){ // origin: the ground below the child. The lantern hangs at (70,-82).
 const coat=[.6,.04,318],lit=[.86,.085,58],boot=[.33,.05,215],fold=c([.47,.045,308]);
 return `<g transform="translate(${px} ${py}) scale(${s})" stroke-linejoin="round" stroke-linecap="round">
 <path d="M-20 -64C-24 -50 -33 -38 -42 -27C-47 -21 -52 -15 -55 -9C-57 -3 -52 1 -47 -1C-41 -3 -36 -7 -30 -7C-26 -8 -26 -12 -23 -16C-14 -28 -4 -42 0 -60Z" fill="${c([.28,.045,225])}"/>
 <path d="M4 -62C9 -46 12 -32 11 -18C10 -9 9 -4 11 0L45 0C49 -7 44 -13 33 -16C31 -32 31 -46 28 -62Z" fill="${c(boot)}"/>
 <path d="M29 -48C31 -36 31 -26 33 -16C42 -13 47 -8 45 -2" fill="none" stroke="${c([.74,.09,58])}" stroke-width="4"/>
 <path d="M7 -49C14 -46 22 -46 30 -49" fill="none" stroke="${c([.45,.05,200])}" stroke-width="3"/>
 <path d="M-13 -148C-24 -130 -33 -104 -40 -82C-45 -68 -52 -60 -60 -54C-46 -46 -26 -47 -10 -50C6 -54 24 -52 38 -56C37 -74 33 -94 30 -110C28 -124 25 -138 20 -148Z" fill="url(#coat)"/>
 <path d="M-12 -126C-20 -104 -26 -82 -38 -56M2 -88C2 -74 -2 -64 -6 -52M18 -84C21 -74 22 -66 21 -56" fill="none" stroke="${fold}" stroke-width="3" opacity=".8"/>
 <path d="M-15 -140C-27 -146 -37 -158 -41 -172C-45 -186 -44 -196 -50 -206C-38 -205 -28 -210 -12 -210C10 -211 27 -199 30 -181C32 -168 31 -152 24 -139C12 -131 -4 -133 -15 -140Z" fill="url(#coat)"/>
 <path d="M-38 -190C-26 -184 -12 -182 2 -186M-14 -139C-6 -146 4 -147 12 -144" fill="none" stroke="${fold}" stroke-width="3" opacity=".7"/>
 <path d="M26 -184C31 -178 31 -171 32 -168C35 -164 36 -161 33 -159C33 -151 29 -146 24 -144C19 -154 20 -174 26 -184Z" fill="${c([.8,.09,50])}"/>
 <path d="M10 -206C25 -200 30 -188 28 -174C26 -160 27 -150 23 -140" fill="none" stroke="${c(lit)}" stroke-width="5"/>
 <path d="M31 -106C34 -88 37 -72 38 -57" fill="none" stroke="${c(lit)}" stroke-width="4"/>
 <path d="M12 -134C0 -114 -14 -98 -28 -90" fill="none" stroke="${c([.34,.045,45])}" stroke-width="4"/>
 <path d="M-47 -98C-37 -103 -24 -101 -16 -96C-15 -84 -17 -74 -22 -66C-34 -64 -45 -67 -53 -73C-53 -83 -51 -92 -47 -98Z" fill="${c([.45,.07,55])}"/>
 <path d="M-51 -90C-40 -82 -26 -80 -17 -84" fill="none" stroke="${c([.34,.045,45])}" stroke-width="3"/>
 <path d="M0 -130C10 -137 23 -132 34 -127C46 -121 58 -119 68 -121C73 -118 73 -111 68 -108C52 -101 34 -99 18 -106C6 -111 -6 -120 0 -130Z" fill="url(#arm)"/>
 <path d="M24 -102C40 -99 54 -102 67 -109" fill="none" stroke="${c([.9,.095,75])}" stroke-width="4.5"/>
 </g>`}
function lantern(x,y,k=1){return `<g transform="translate(${x} ${y}) scale(${k})">
 <circle r="46" fill="url(#halo)"/><circle r="19" fill="url(#halo2)"/>
 <path d="M-3.4 -6.4C-3 -10.6 3 -10.6 3.4 -6.4" fill="none" stroke="${c([.3,.04,40])}" stroke-width="1"/>
 <path d="M-4.3 -5.2C-6.4 -2.4 -6.2 2.8 -4.2 5.6L4.2 5.6C6.2 2.8 6.4 -2.4 4.3 -5.2Z" fill="url(#glass)"/>
 <path d="M.2 -3.6C2.6 -.8 3 1.4 1.9 3.2C1 4.6 -1.3 4.6 -2.1 3C-2.8 1 -.8 -.6 .2 -3.6Z" fill="#fffbe6"/>
 <path d="M-4.9 -5C-3.4 -7.6 3.4 -7.6 4.9 -5ZM-4.6 5.4L4.6 5.4L5 7.2L-5 7.2Z" fill="${c([.33,.045,40])}"/></g>`}

export function sceneA(pct,seed=7){
 const r=rng(seed),L=X(pct),ly=629,s=.262,gy=ly+82*s-.3+.6,cx=L-70*s;let o="";
 const defs=`<defs>
 <linearGradient id="coat" gradientUnits="userSpaceOnUse" x1="-54" y1="-120" x2="38" y2="-108"><stop stop-color="${c([.5,.05,318])}"/><stop offset=".5" stop-color="${c([.6,.045,325])}"/><stop offset="1" stop-color="${c([.77,.07,45])}"/></linearGradient>
 <linearGradient id="arm" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="68" y2="0"><stop stop-color="${c([.6,.045,325])}"/><stop offset="1" stop-color="${c([.82,.08,55])}"/></linearGradient>
 <linearGradient id="wet" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c([.5,.09,20])}" stop-opacity=".55"/><stop offset=".4" stop-color="${c([.5,.09,20])}" stop-opacity="0"/><stop offset="1" stop-color="${c([.42,.07,340])}" stop-opacity=".55"/></linearGradient>
 <radialGradient id="glass"><stop stop-color="${c("core")}"/><stop offset=".55" stop-color="${c("fire")}"/><stop offset="1" stop-color="${c([.79,.15,66])}"/></radialGradient>
 <radialGradient id="halo"><stop stop-color="${c("ember")}" stop-opacity=".5"/><stop offset=".4" stop-color="${c("ember")}" stop-opacity=".17"/><stop offset="1" stop-color="${c("ember")}" stop-opacity="0"/></radialGradient>
 <radialGradient id="halo2"><stop stop-color="${c("fire")}" stop-opacity=".75"/><stop offset=".45" stop-color="${c("fire")}" stop-opacity=".3"/><stop offset="1" stop-color="${c("fire")}" stop-opacity="0"/></radialGradient>
 <radialGradient id="dusk"><stop stop-color="${c("peach")}" stop-opacity=".62"/><stop offset=".35" stop-color="${c("rose")}" stop-opacity=".42"/><stop offset=".7" stop-color="${c("mauve")}" stop-opacity=".2"/><stop offset="1" stop-color="${c("mauve")}" stop-opacity="0"/></radialGradient>
 <linearGradient id="up" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".3" stop-color="#777"/><stop offset=".5" stop-color="#fff"/><stop offset=".82" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
 <mask id="fade" maskUnits="userSpaceOnUse" x="0" y="510" width="393" height="186"><rect y="510" width="393" height="186" fill="url(#up)"/></mask>
 <linearGradient id="read" gradientUnits="userSpaceOnUse" x1="0" x2="${L}" y1="0" y2="0"><stop stop-color="${c([.68,.1,38])}"/><stop offset=".6" stop-color="${c([.76,.11,52])}"/><stop offset="1" stop-color="${c([.86,.125,75])}"/></linearGradient>
 <filter id="b1" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="1"/></filter><filter id="b6" x="-30%" y="-150%" width="160%" height="400%"><feGaussianBlur stdDeviation="9 4"/></filter>
 <linearGradient id="end" gradientUnits="userSpaceOnUse" x1="${L-4}" x2="${L+4}" y1="0" y2="0"><stop stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="done" maskUnits="userSpaceOnUse" x="0" y="600" width="393" height="90"><rect y="600" width="393" height="90" fill="url(#end)"/></mask></defs>`;
 // sky and hills
 o+=`<ellipse cx="34" cy="617" rx="270" ry="66" fill="url(#dusk)"/>`;
 o+=`<path d="${curve([[-6,612],[26,606],[62,609],[96,602],[138,604],[176,597],[214,602],[262,596],[310,601],[352,592],[400,596]])}V660H-6Z" fill="${c("far")}" opacity=".7"/>`;
 let d="";[[6,611,9,6],[17,608,8,8],[30,612,10,5],[74,612,12,5],[90,609,9,8],[103,612,10,5],[146,609,12,7],[160,604,10,11],[173,609,11,7],[252,604,14,11],[268,597,14,17],[284,604,13,12]].forEach(t=>d+=mass(r,...t));
 o+=`<path d="${d}M-5 614C80 611 200 612 400 610V650H-5Z" fill="${c("mid")}" filter="url(#b1)" opacity=".85"/>`;
 o+=`<ellipse cx="150" cy="617" rx="210" ry="6" fill="${c([.58,.06,335])}" opacity=".34" filter="url(#b6)"/>`;
 const leafy=(list,k)=>{let q="";list.forEach(([x,y,a,b])=>{q+=mass(r,x,y,a,b,.1,15);for(let i=0;i<k;i++){const t=r()*6.28,u=.86+r()*.3,z=1.6+r()*3.4;q+=mass(r,x+Math.cos(t)*a*u,y+Math.sin(t)*b*u,z*1.25,z*.8,.3,7)}});return q};
 o+=`<g fill="${c([.335,.036,275])}"><path d="${leafy([[300,578,15,12],[284,592,10,8],[322,568,20,17],[346,580,20,18],[318,596,10,7]],16)}"/><path d="${limb([[308,640,6],[306,618,4.4],[309,598,3.4],[304,580,2]])}"/><path d="${limb([[336,640,5],[338,616,4],[334,594,3],[338,578,2]])}"/></g>`;
 // grass behind the path
 const seen={};const grass=(n,y0,y1,h0,h1,base,hi,al,fn)=>{let g="";for(let i=0;i<n;i++){const x=-6+r()*405,cl=.6+.4*Math.sin(x*.09+y0)+.25*Math.sin(x*.23),h=(h0+r()*(h1-h0))*Math.max(.5,cl)*(fn?fn(x):1),y=y0+r()*(y1-y0),warm=near(x,L-6,30)*.5;
  const k=Math.floor(r()**2*4),wm=Math.round(warm*(.3+.7*r())*4),id="g"+n+"_"+k+"_"+wm;if(!seen[id])seen[id]=`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".15" stop-color="${c(mix(mix(base,hi,.15+k/3*.85),P.ember,wm*.16))}"/><stop offset=".85" stop-color="${c(base)}"/></linearGradient>`;
  g+=`<path d="${blade(x,y,h,(.16+(r()-.5)*.85)*h*.8,.8+r()*1.1)}" fill="url(#${id})"/>`}return`<g opacity="${al}">${g}</g>`};
 o+=`<path d="M-5 634C60 630 120 634 190 631S330 634 400 630V700H-5Z" fill="${c("grass")}"/>`;
 o+=grass(520,636,646,10,24,P.grass,P.grassHi,1,x=>x>345?.45:1-.25*near(x,L+14,16));
 // the old tree at the end of the path, and what waits there: a low round door, a hand's breadth open
 o+=`<g fill="${c([.255,.034,240])}"><path d="${leafy([[392,560,20,24],[352,548,22,14],[326,560,13,9]],14)}"/><path d="${limb([[373,648,40],[370,634,29],[374,612,21],[369,588,17],[357,566,12],[339,550,7],[316,546,3]])}"/><path d="${limb([[371,600,13],[382,582,10],[396,566,8]])}"/><path d="${limb([[360,572,7],[348,577,4.2],[336,588,2.6],[331,598,1]])}"/><path d="${limb([[366,636,8],[354,645,7],[338,648.6,1.5]])}"/></g>`;
 o+=`<path d="M361 648C360 635 363.4 628 369 628C375 628 378.4 634 377.6 648Z" fill="${c([.345,.04,45])}"/><path d="M362.4 648C361.5 636 363.6 631 366.4 629.8C365.5 634 365.4 642 366 648Z" fill="${c([.72,.11,64])}"/><path d="M350 650C358 648.6 364 648 372 648.2L374 650.4Z" fill="${c([.6,.09,62])}" opacity=".6"/>`;
 // the path: wet, with the last daylight behind the child
 const path="M-6 646.4C14 644.2 30 646.8 52 645.4S84 643 104 645.6S140 647 160 645.2S206 643.4 232 645.4S272 645.8 292 644.9S340 646.4 372 647.6C364 649.8 350 650 338 650.8S300 653.6 276 652.2S236 654.6 210 653.6S176 656.4 150 654.2S104 655 84 656.8S30 653.8 -6 656Z";
 o+=`<path d="${path}" fill="${c([.41,.035,265])}"/><g mask="url(#done)"><path d="${path}" fill="url(#read)"/><path d="${path}" fill="url(#wet)"/>`;
 d="";for(let i=0;i<15;i++){const x=L*(.02+i/15*.95)+r()*6,y=648+r()*4,w=5+r()*12;d+=`M${(x-w).toFixed(1)} ${y.toFixed(1)}Q${x.toFixed(1)} ${(y-.8-r()*.8).toFixed(1)} ${(x+w).toFixed(1)} ${(y+.3).toFixed(1)}Q${x.toFixed(1)} ${(y+.6+r()*.6).toFixed(1)} ${(x-w).toFixed(1)} ${y.toFixed(1)}Z`}
 o+=`<path d="${d}" fill="${c([.9,.1,78])}" opacity=".6"/></g>`;
 o+=`<path d="M${L-9} 648.4C${L-5} 647.2 ${L+2} 647.3 ${L+6} 648.2C${L+2} 649 ${L-5} 649.3 ${L-9} 648.4ZM${L-5} 650.5C${L-2} 649.8 ${L+1} 650 ${L+3.5} 650.6C${L+1} 651.3 ${L-3} 651.3 ${L-5} 650.5Z" fill="${c([.95,.09,90])}"/>`;
 o+=child(cx,gy,s)+lantern(L,ly);
 // tall grass in front
 o+=`<path d="M-5 660C40 655 90 661 140 657S260 660 300 656S370 659 400 655V700H-5Z" fill="${c([.255,.036,225])}"/>`;
 o+=grass(700,656,680,13,25,[.26,.038,222],[.39,.045,205],1,x=>(1-.5*near(x,L-8,34))*(1+.75*near(x,300,26)+.35*near(x,86,18)));
 // drizzle
 d="";for(let i=0;i<30;i++){const x=r()*393,y=592+r()*50,l=5+r()*8;d+=`M${x.toFixed(1)} ${y.toFixed(1)}l${(-l*.2).toFixed(1)} ${l.toFixed(1)}`}
 o+=`<path d="${d}" stroke="${c([.8,.03,300])}" stroke-width=".55" stroke-linecap="round" opacity=".26" fill="none"/>`;
 return defs+`<defs>${Object.values(seen).join("")}</defs><g mask="url(#fade)">${o}</g><circle id="place" cx="${L}" cy="629" r="1" fill="none"/>`}

const font=(f,w,st="normal")=>`@font-face{font-family:"${f=="alegreya"?"Alegreya":"Alegreya Sans"}";font-weight:${w};font-style:${st};${f=="alegreya"?"ascent-override:86%;descent-override:27%;line-gap-override:0%;":""}src:url(data:font/woff2;base64,${fs.readFileSync(`fonts/${f}/package/files/${f}-latin-${w}-${st}.woff2`).toString("base64")})}`;
export function screen(base,pct,scene){
 let h=fs.readFileSync(base,"utf8");
 const css=`
${font("alegreya",400)}${font("alegreya",700)}${font("alegreya-sans",400)}${font("alegreya-sans",500)}
#screen{background:linear-gradient(${c([.25,.035,250])} 500px,${c([.3,.04,290])} 600px,${c("bg")} 690px);color:${c("cream")};font-family:"Alegreya Sans",sans-serif;font-variant-numeric:lining-nums tabular-nums}
.head h1{font-family:Alegreya,serif;font-size:23px}.head p{font-size:15px;color:${c("soft")}}.chn{font-size:15px;color:${c([.88,.022,85])}}.chn span{color:${c("dim")}}
.text{font-family:Alegreya,serif;font-size:20.5px;color:${c("dim")}}.text b{color:${c("cream")}}.text mark{background:${c("fire")};color:${c([.24,.035,245])}}
.word{font-family:Alegreya,serif;font-size:64px;letter-spacing:-.5px}
.speed{font-size:13.5px;color:${c("soft")}}.speed b{color:${c("cream")};font-weight:500;font-size:34px}.sent{font-size:14px;color:${c([.88,.02,85])}}.sent svg{color:${c("cream")}}
.stat{font-size:13.5px;color:${c("soft")}}.stat b{font-size:18px;color:${c([.9,.02,85])}}.one{font-size:16px;color:${c([.9,.02,85])}}
</style>`;
 h=h.replace("</style>",css).replace("background:#212121",`background:linear-gradient(${c([.27,.034,232])},${c("sheet")})`);
 h=h.replace(/<defs>.*?<\/defs>/,"").replace(/<rect x="24".*?\/><rect x="24".*?\/><circle.*?\/>/,"");
 h=h.replace('height="72" fill="#1d1d1d"',`height="72" fill="${c("band")}"`).replace('fill="#2b2b2b"',`fill="${c("key")}"`).replace('stroke="#4a4a4a"',`stroke="${c([.5,.045,215])}"`);
 if(scene)h=h.replace('<button class="word">','<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852">'+scene(pct)+'</svg><button class="word">');
 return h}
fs.writeFileSync("../sketch.html",screen("middle.html",62,sceneA));

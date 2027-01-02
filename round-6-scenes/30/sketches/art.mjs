import { ok,mix,rng,curve,limb,blade,mass } from "./lib.mjs";
export const X=p=>24+345*p/100;
// The palette, [L, C, h]. Hues from the painting: violet grey 286, mauve 320, rose 30, peach 45, blue grass 217-232.
export const P={bg:[.25,.042,284],sheet:[.335,.056,291],band:[.315,.052,288],key:[.385,.063,290],line:[.52,.06,295],
 grass:[.29,.036,232],grassHi:[.41,.042,218],far:[.43,.055,322],mid:[.375,.052,306],wood:[.335,.05,292],old:[.265,.045,284],
 mauve:[.6,.06,325],rose:[.62,.1,30],peach:[.77,.08,45],coat:[.64,.045,322],coatD:[.47,.055,308],coatL:[.86,.085,60],boot:[.3,.04,250],bag:[.46,.07,55],
 fire:[.86,.135,80],core:[.965,.075,95],ember:[.7,.14,55],cream:[.95,.02,85],soft:[.8,.028,305],dim:[.73,.035,298]};
export const c=(k)=>ok(...(typeof k=="string"?P[k]:k));
const near=(x,at,w)=>Math.exp(-(((x-at)/w)**2)), F=v=>v.toFixed(1);

export const artDefs=`
 <linearGradient id="coat" gradientUnits="userSpaceOnUse" x1="-52" y1="-112" x2="36" y2="-100"><stop stop-color="${c([.55,.055,314])}"/><stop offset=".55" stop-color="${c("coat")}"/><stop offset="1" stop-color="${c([.74,.06,20])}"/></linearGradient>
 <radialGradient id="glass"><stop stop-color="${c("core")}"/><stop offset=".55" stop-color="${c("fire")}"/><stop offset="1" stop-color="${c([.79,.15,66])}"/></radialGradient>
 <radialGradient id="halo"><stop stop-color="${c("ember")}" stop-opacity=".5"/><stop offset=".4" stop-color="${c("ember")}" stop-opacity=".17"/><stop offset="1" stop-color="${c("ember")}" stop-opacity="0"/></radialGradient>
 <radialGradient id="halo2"><stop stop-color="${c("fire")}" stop-opacity=".75"/><stop offset=".45" stop-color="${c("fire")}" stop-opacity=".3"/><stop offset="1" stop-color="${c("fire")}" stop-opacity="0"/></radialGradient>
 <filter id="b0" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation=".3"/></filter><filter id="b1" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation=".7"/></filter><filter id="b6" x="-30%" y="-150%" width="160%" height="400%"><feGaussianBlur stdDeviation="10 3.4"/></filter>`;

const COAT="M-12 -156C-22 -148 -29 -133 -33 -115C-38 -95 -46 -76 -58 -60C-46 -52 -28 -49 -10 -50C8 -51 26 -55 41 -62C40 -82 36 -101 32 -120C29 -136 24 -148 17 -156Z";
const HOOD="M-32 -138C-28 -145 -25 -151 -24 -158C-27 -166 -31 -174 -32 -183C-33 -190 -31 -195 -29 -198C-25 -204 -17 -209 -8 -212C4 -215 17 -211 26 -202C33 -195 36 -185 35 -175C34 -165 29 -157 25 -151C26 -146 29 -141 32 -137C23 -130 11 -127 0 -127C-12 -127 -24 -131 -32 -138Z";
const BACKLEG="M-27 -66C-29 -54 -36 -41 -45 -31C-50 -28 -56 -23 -59 -17C-60 -13 -58 -10 -54 -10C-48 -7 -43 -2 -36 0C-30 2 -23 1 -22 -4C-22 -9 -25 -12 -24 -18C-16 -30 -7 -45 -3 -64Z";
const FRONTLEG="M5 -64C9 -48 13 -32 13 -18C12 -11 11 -5 11 0L46 1C51 0 52 -5 49 -9C45 -14 39 -16 35 -19C35 -32 35 -47 34 -64Z";
// The child, seen from behind and to the side. The origin is the ground under them; the lantern hangs at (70, -82).
export function child(px,py,s,simple){
 const dark=c([.33,.05,40]),rose=c([.74,.085,30]),lit=c("coatL"),sh=c("coatD");
 return `<clipPath id="inCoat"><path d="${COAT}"/></clipPath><clipPath id="inHood"><path d="${HOOD}"/></clipPath><clipPath id="inBack"><path d="${BACKLEG}"/></clipPath><clipPath id="inFront"><path d="${FRONTLEG}"/></clipPath>
 <g transform="translate(${px} ${py}) scale(${s})" stroke-linejoin="round" stroke-linecap="round" fill="none">
 <ellipse cx="2" cy="1" rx="52" ry="5" fill="${c([.34,.06,330])}" opacity=".45"/>
 <path d="${BACKLEG}" fill="${c([.27,.038,268])}"/><path clip-path="url(#inBack)" d="M-64 -18C-54 -7 -44 0 -34 4L-64 6ZM-50 -30C-40 -38 -32 -52 -30 -70L-60 -60Z" fill="${c([.5,.06,350])}" opacity=".8"/>
 <path d="${FRONTLEG}" fill="${c([.31,.042,266])}"/><path clip-path="url(#inFront)" d="M32 -52C33 -40 31 -28 32.500 -19C37 -14.500 45 -12 48 2L60 0L50 -60Z" fill="${c([.66,.085,48])}"/><path clip-path="url(#inFront)" d="M2 -45C12 -42 24 -42 38 -45L38 -58L2 -58Z" fill="${c([.43,.05,290])}"/>
 <path d="${COAT}" fill="url(#coat)"/>
 <g clip-path="url(#inCoat)"><path d="M-36 -44C-26 -68 -20 -92 -18 -130C-13 -100 -13 -72 -17 -44ZM3 -44C9 -64 11 -84 9 -108C17 -88 20 -66 18 -44Z" fill="${sh}" opacity=".6"/>
  <path d="M-36 -136C-20 -118 14 -116 34 -132L34 -160L-36 -160Z" fill="${sh}" opacity=".7"/>
  <path d="M46 -52C31 -78 31 -104 26 -132L46 -132Z" fill="${lit}"/>
  <path d="M-62 -58C-45 -80 -38 -100 -30 -130L-42 -134L-70 -64Z" fill="${rose}" opacity=".75"/></g>
 <path d="M11 -140C2 -122 -10 -106 -25 -96" stroke="${dark}" stroke-width="4"/>
 <path d="M-47 -103C-38 -108 -26 -107 -17 -102C-15 -92 -16 -82 -20 -74C-31 -70 -44 -71 -54 -77C-55 -87 -52 -97 -47 -103Z" fill="${c("bag")}"/>
 <path d="M-47 -103C-38 -108 -26 -107 -17 -102C-16 -97 -16 -94 -17 -91C-28 -86 -42 -88 -53 -94C-51 -98 -49 -101 -47 -103Z" fill="${c([.54,.08,55])}"/>
 <path d="M-36 -88.500L-36 -83" stroke="${dark}" stroke-width="3.4"/>
 <path d="M2 -140C12 -143 23 -139 30 -131C41 -127 53 -126 67 -127C73 -126 74 -116 68 -113C52 -105 33 -104 18 -112C6 -119 -4 -131 2 -140Z" fill="${c([.69,.05,345])}"/>
 <path d="M18 -112C32 -115 52 -116 70 -125C74 -121 73 -115 68 -113C52 -105 33 -104 18 -112Z" fill="${lit}"/>
 <path d="M65 -126C71 -129 77 -125 76 -119C75 -114 70 -112 66 -115Z" fill="${c([.84,.085,55])}"/>
 <g transform="translate(1 -140) scale(.93) translate(0 140)"><path d="${HOOD}" fill="url(#coat)"/>
 <g clip-path="url(#inHood)"><path d="M-44 -196C-32 -180 -14 -168 -8 -156C-12 -144 -18 -136 -28 -130L-50 -140Z" fill="${sh}" opacity=".42"/><path d="M-20 -205C-8 -198 2 -184 5 -166" stroke="${sh}" stroke-width="2.4" opacity=".6"/>
  <path d="M-25 -160C-12 -152 10 -150 25 -154C14 -145 -10 -144 -25 -160Z" fill="${sh}" opacity=".75"/>
  <path d="M14 -216C29 -202 31 -176 19 -153C20 -146 23 -140 27 -131L46 -131L46 -216Z" fill="${lit}"/>
  <path d="M-38 -192L-29 -199C-31 -186 -26 -174 -21.5 -160L-26 -158L-40 -180Z" fill="${rose}" opacity=".45"/></g></g>
 </g>`}
export function lantern(x,y,k=1,halo=1){return `<g transform="translate(${x} ${y}) scale(${k})">
 ${halo?`<circle r="${46*halo}" fill="url(#halo)"/><circle r="19" fill="url(#halo2)"/>`:""}
 <path d="M-3.4 -6.4C-3 -10.6 3 -10.6 3.4 -6.4" fill="none" stroke="${c([.33,.05,40])}" stroke-width="1"/>
 <path d="M-4.3 -5.2C-6.4 -2.4 -6.2 2.8 -4.2 5.6L4.2 5.6C6.2 2.8 6.4 -2.4 4.3 -5.2Z" fill="url(#glass)"/>
 <path d="M.5 -4C.7 -2.300 2.3 -1 2.2 1.300C2.100 3.3 1.100 4.400 -.1 4.400C-1.500 4.400 -2.300 3.100 -2 1.600C-1.700 .2 -.9 -.1 -.7 -1.400C-.2 -1.900 .4 -2.700 .5 -4Z" fill="#fffbe6"/>
 <path d="M-4.9 -5C-3.4 -7.6 3.4 -7.6 4.9 -5ZM-4.6 5.4L4.6 5.4L5 7.2L-5 7.2Z" fill="${c([.33,.05,40])}"/></g>`}

// One far tree, built of many small uneven masses. kind 0 is round, 1 is tall and narrow.
export const tree=(r,x,y,w,h,kind)=>{let d=mass(r,x,y-h*.5,w*.36,h*.42,.12,11);const n=Math.round(9+w*.5);
 for(let i=0;i<n;i++){const t=r(),a=r()*6.28,up=kind?t:.5+Math.sin(a)*.44,half=kind?w*.42*(1-t*.86):w*.46*Math.cos(a);const q=w*(kind?.1+.1*(1-t):.11+r()*.09);d+=mass(r,x+(kind?(r()-.5)*2*half:half*(.75+r()*.35)),y-h*(.08+up*.88),q*1.2,q*.85,.25,7)}return d};
// A far wood: one uneven skyline, made of round, tall and pointed trees standing in front of each other.
export const line=(r,x0,x1,y,step,h0,h1,rise)=>{const T=[];for(let x=x0-6;x<x1+6;x+=step*(.5+r()*.9)){const h=(h0+r()*(h1-h0))*(r()<.16?1.3:r()<.35?.62:1)*(rise?rise(x):1),q=r(),t=q<.5?0:q<.72?1:2;T.push([x,h,h*[.24+r()*.1,.15+r()*.05,.24+r()*.08][t],t])}
 let d=`M${F(x0)} ${F(y)}`,w=0;for(let x=x0;x<=x1;x+=.55+r()*.6){let m=0;for(const[cx,h,a,t]of T){const u=Math.abs(x-cx)/a;if(u<1)m=Math.max(m,h*(t==2?(1-u)**.85:t==1?(1-u**2.6)**.5:.3+.7*(1-u**2.3)**.5))}
  w=w*.6+(r()-.5)*1.5;d+=`L${F(x)} ${F(y-m-(m>1?w:0))}`}return d+`L${F(x1)} ${F(y)}Z`};

export function scene(pct,place){
 const r=rng(11),L=X(pct),ly=629,C=place=="c",B=place=="b",s=C?.168:.262,k=C?.76:1,g=ly+82*s,cx=L-70*s,hz=g-(C?10:16);let o="",d="";
 const fade=(id,y0,y1,col,a=1)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0}" y2="${y1}"><stop stop-color="${c(col)}" stop-opacity="${a}"/><stop offset="1" stop-color="${c(col)}" stop-opacity="0"/></linearGradient>`;
 const mask=C?`<filter id="soft" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="7 3"/></filter><mask id="fade" maskUnits="userSpaceOnUse" x="0" y="604" width="393" height="52"><path d="M16 618C60 612 120 614 190 612S330 613 378 617C382 626 383 640 378 646C300 650 250 648 180 649S60 650 15 646C11 638 12 626 16 618Z" fill="#fff" stroke="#fff" stroke-width="3" filter="url(#soft)"/></mask>`
  :`<linearGradient id="up" x1="0" y1="0" x2="0" y2="1">${(B?[[0,.5],[.12,.75],[.28,1],[.5,1],[.62,.7],[1,.8]]:[[0,0],[.26,.4],[.48,1],[.8,1],[1,0]]).map(([a,v])=>`<stop offset="${a}" stop-color="#fff" stop-opacity="${v}"/>`).join("")}</linearGradient><mask id="fade" maskUnits="userSpaceOnUse" x="0" y="${B?500:512}" width="393" height="${B?352:180}"><rect y="${B?500:512}" width="393" height="${B?352:180}" fill="url(#up)"/></mask>`;
 const defs=`<defs>${artDefs}${mask}${fade("fFar",hz-30,hz+2,"far",.9)}${fade("fMid",hz-22,hz+9,"mid")}${fade("fWood",g-44,g+6,"wood")}
 <radialGradient id="dusk"><stop stop-color="${c("peach")}" stop-opacity=".66"/><stop offset=".3" stop-color="${c("rose")}" stop-opacity=".46"/><stop offset=".65" stop-color="${c("mauve")}" stop-opacity=".24"/><stop offset="1" stop-color="${c("mauve")}" stop-opacity="0"/></radialGradient>
 <linearGradient id="read" gradientUnits="userSpaceOnUse" x1="0" x2="${Math.max(L,120)}" y1="0" y2="0"><stop stop-color="${c([.74,.1,42])}"/><stop offset=".6" stop-color="${c([.8,.11,56])}"/><stop offset="1" stop-color="${c([.88,.125,76])}"/></linearGradient>
 <linearGradient id="wet" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c([.6,.1,20])}" stop-opacity=".5"/><stop offset=".3" stop-color="${c([.6,.1,20])}" stop-opacity="0"/><stop offset=".6" stop-color="${c([.55,.09,0])}" stop-opacity="0"/><stop offset="1" stop-color="${c([.5,.08,345])}" stop-opacity=".55"/></linearGradient>
 <linearGradient id="end" gradientUnits="userSpaceOnUse" x1="${L-3}" x2="${L+3}" y1="0" y2="0"><stop stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="done" maskUnits="userSpaceOnUse" x="0" y="600" width="393" height="90"><rect y="600" width="393" height="90" fill="url(#end)"/></mask>
 <linearGradient id="crack" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c("ember")}" stop-opacity=".15"/><stop offset=".55" stop-color="${c([.76,.13,62])}"/><stop offset="1" stop-color="${c([.86,.12,76])}"/></linearGradient><radialGradient id="slit"><stop stop-color="${c("ember")}" stop-opacity=".55"/><stop offset="1" stop-color="${c("ember")}" stop-opacity="0"/></radialGradient>`;
 // sky, and three depths of trees in mist
 o+=`<ellipse cx="30" cy="${hz+2}" rx="285" ry="${C?34:B?92:70}" fill="url(#dusk)"/>`;
 const u=C?.62:1;
 o+=`<path d="${line(r,-8,400,hz+2,5,13*u,23*u,x=>.85+.3*Math.sin(x*.021+1))}" fill="url(#fFar)" filter="url(#b1)"/>`;
 o+=`<ellipse cx="130" cy="${hz-1}" rx="220" ry="${5*u}" fill="${c([.62,.06,335])}" opacity=".3" filter="url(#b6)"/>`;
 o+=`<path d="${line(r,-10,74,hz+8,6.5,19*u,33*u,x=>1.12-Math.max(0,x)/115)}${line(r,112,214,hz+8,6.5,15*u,26*u,x=>1-(Math.abs(x-163)/58)**2)}${line(r,228,400,hz+8,7,20*u,36*u,x=>Math.min(1.1,.28+(x-228)/75))}" fill="url(#fMid)" filter="url(#b0)"/>`;
 o+=`<ellipse cx="210" cy="${hz+4}" rx="230" ry="${4*u}" fill="${c([.56,.06,325])}" opacity=".3" filter="url(#b6)"/>`;
 // the wood the path leads into
 const tk=(x,h,w,b)=>`<path d="${limb([[x,g-3,w*1.5],[x+b*.3,g-h*.35,w],[x+b*.5,g-h*.7,w*.8],[x+b,g-h,w*.4]])}"/>`;
 const H=C?.5:B?1.25:1;
 o+=`<g fill="url(#fWood)"><path d="${tree(r,300,g-26*H,34*H,46*H,0)}${tree(r,327,g-32*H,40*H,56*H,0)}${tree(r,352,g-40*H,40*H,50*H,0)}${tree(r,281,g-8*H,15*H,24*H,1)}"/></g><g fill="${c([.345,.05,294])}">${tk(301,40*H,3.4*u,-3)}${tk(325,50*H,4.2*u,4)}${tk(313,36*H,2.2*u,5)}${tk(342,44*H,3*u,-5)}</g>`;
 const seen={};const grass=(n,y0,y1,h0,h1,base,hi,al,fn,sway=1)=>{let q="";for(let i=0;i<n;i++){const x=-6+r()*405,cl=.6+.4*Math.sin(x*.09+y0)+.25*Math.sin(x*.23),f=fn?fn(x):1;const h=(h0+r()*(h1-h0))*Math.max(.5,cl)*f,y=y0+r()*(y1-y0),z=r(),le=(.16+(r()-.5)*.85)*h*.8*sway,w=(.8+r()*1.1)*(h1>40?2.2:1);if(f<.12)continue;
  const kk=Math.floor(z*z*4),wm=Math.round((y>720?0:near(x,L+3,26))*.5*(.3+.7*z)*4),id="g"+n+"_"+kk+"_"+wm;if(!seen[id])seen[id]=`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".15" stop-color="${c(mix(mix(base,hi,.15+kk/3*.85),P.ember,wm*.16))}"/><stop offset=".85" stop-color="${c(base)}"/></linearGradient>`;
  q+=`<path d="${blade(x,y,h,le,w)}" fill="url(#${id})"/>`}return`<g opacity="${al}">${q}</g>`};
 // meadow behind the path
 o+=`<path d="${curve([[-6,hz+1],[60,hz-1.5],[130,hz+.8],[200,hz-1.2],[280,hz+.4],[340,hz-1],[400,hz-.6]])}V${B?852:700}H-6Z" fill="${c("grass")}"/>`;
 o+=grass(C?380:480,hz+1,g-6,(C?5:9),(C?12:22),P.grass,P.grassHi,1,x=>(x>340?.5:1)*(1-.3*near(x,L+12,16)));
 // the old tree at the end. Between its roots, a slit of light.
 const t=(x,y)=>[371+(x-371)*(C?.74:1),g+(y-650.5)*(C?.74:1)],T=a=>limb(a.map(([x,y,w])=>[...t(x,y),w*(C?.74:1)]));
 d=`<path d="${T([[372,651,35],[370,640,29],[372,622,22],[370,602,18],[360,580,14],[344,562,8],[322,554,3]])}"/><path d="${T([[373,606,14],[383,586,11],[398,566,9]])}"/><path d="${T([[362,584,7],[350,588,4.4],[337,598,2.6],[331,608,.8]])}"/><path d="${T([[364,636,12],[354,645,7.5],[343,649.6,4],[331,651.4,1]])}"/><path d="${T([[380,636,12],[388,646,8],[399,651,5]])}"/><path d="${T([[366,640,6],[361,648,4.4],[356,653,1.2]])}"/>`;
 let lv="";[[394,562,20,24],[352,546,24,13],[326,556,13,8]].forEach(([x,y,a,b])=>{lv+=mass(r,x,y,a,b,.1,15);for(let i=0;i<20;i++){const q=r()*6.28,v=.86+r()*.3,z=1.6+r()*3.2;lv+=mass(r,x+Math.cos(q)*a*v,y+Math.sin(q)*b*v,z*1.25,z*.8,.3,7)}});
 o+=`<g fill="${c("old")}">${d}${C?"":`<path d="${lv}"/>`}</g>`;
 // the path: wet, with the last daylight behind the child
 const e=(a,x0=-6,x1=374)=>a.map((v,i)=>[x0+(x1-x0)*i/(a.length-1),g+v*(C?.8:1)]),top=e([-4.6,-5,-4.5,-4.9,-4.4,-4.8,-4.3,-4.5,-3.2]),bot=e([3.8,3.4,3.9,3.3,3.6,3,3.1,2.4,-.6]).reverse(),path=curve([...top,...bot],true);
 o+=`<path d="${path}" fill="${c([.4,.04,290])}"/><g mask="url(#done)"><path d="${path}" fill="url(#read)"/><path d="${path}" fill="url(#wet)"/>`;
 d="";for(let i=0;i<13;i++){const x=237*(.02+i/13*.97)+r()*8,y=g-2+r()*3.6,w=5+r()*13;d+=`M${F(x-w)} ${F(y)}Q${F(x)} ${F(y-.9)} ${F(x+w)} ${F(y+.2)}Q${F(x)} ${F(y+.9)} ${F(x-w)} ${F(y)}Z`}
 o+=`<path d="${d}" fill="${c([.93,.09,82])}" opacity=".55"/></g>`;
 // between the roots, a narrow gap with light in it. Its foot stands on the end of the path.
 const [sx]=t(369,650.5),z=C?.74:1;
 o+=`<g transform="translate(${F(sx)} ${F(g-4.3*(C?.8:1))}) scale(${z})"><ellipse cx="0" cy="-4" rx="6.5" ry="9" fill="url(#slit)" opacity=".8"/><path d="M-1.300 -13C-1 -10.800 -.1 -9 0 -6.800C.1 -4.800 -.7 -2.800 -.9 .5L.8 .5C1 -2.300 1.500 -4.600 1.300 -7C1.100 -9.400 .1 -11.200 -.3 -13.400Z" fill="url(#crack)"/><path d="M-.9 .4C-3 1.300 -9 2.200 -15 2.800C-9 3.600 -1.500 3 1.400 .4Z" fill="${c([.72,.11,58])}" opacity=".6"/></g>`;
 o+=`<g transform="translate(${L} ${g}) scale(${k})" fill="${c([.95,.09,90])}"><path d="M-9 -2C-5 -3 2 -3 6 -2C2 -1.2 -5 -1 -9 -2Z"/></g>`;
 // grass in front: low, so that the path stays a calm line
 const q=C?.7:1,fr=[.262,.042,262];
 o+=`<path d="${curve([[-6,g+5*q],[50,g+4.4*q],[110,g+5.2*q],[180,g+4.4*q],[250,g+4.6*q],[310,g+3.6*q],[350,g+3*q],[400,g+1.6*q]])}V${B?852:700}H-6Z" fill="${c(fr)}"/>`;
 o+=grass(C?200:420,g+7*q,g+(C?10:25),C?4:7,C?8:13,fr,[.36,.044,238],1,x=>(x<78&&!C?0:1)*(1-.97*near(x,L+14,30))*(1+(C?.4:.9)*near(x,306,24)+(C?.2:.5)*near(x,100,9)));
 if(B)o+=grass(170,790,880,45,120,[.262,.042,268],[.34,.045,245],.75,x=>.45+.55*(near(x,-6,40)+near(x,399,40)),.5);
 // drizzle
 d="";for(let i=0;i<30;i++){const x=r()*393,y=(C?608:593)+r()*(C?24:48),l=(C?3:5)+r()*7;d+=`M${F(x)} ${F(y)}l${F(-l*.2)} ${F(l)}`}
 o+=`<path d="${d}" stroke="${c([.84,.03,310])}" stroke-width=".55" stroke-linecap="round" opacity=".28" fill="none"/>`;
 return defs+Object.values(seen).join("")+`</defs><g mask="url(#fade)">${o}</g><g${C?' clip-path="inset(0)"':""}>${child(F(cx),F(g+.6*k),s)}${lantern(L,ly,k,C?.7:1)}</g><circle id="place" cx="${L}" cy="629" r="1" fill="none"/>`}

import {hex,rnd,f} from './lib.mjs';
export {hex,f};
const H=255;
export const C={ night:hex(.262,.052,258), sheetTop:hex(.272,.054,259), sheetLow:hex(.322,.056,256), button:hex(.365,.055,256), band:hex(.312,.052,257),
  low:hex(.405,.062,254), horizon:hex(.545,.036,266), far:hex(.425,.052,256), mid:hex(.365,.050,257), land:hex(.300,.044,258), deep:hex(.250,.050,256), ahead:hex(.475,.040,256),
  ember:hex(.58,.140,45), flame:hex(.71,.150,57), light:hex(.84,.130,78), heart:hex(.965,.060,95),
  text:hex(.95,.018,88), soft:hex(.815,.026,250), dim:hex(.725,.034,252), ink:hex(.25,.045,258)};
const mix=([L,c,h],[M,d,k],t)=>{const r=Math.PI/180,A=c*Math.cos(h*r)*(1-t)+d*Math.cos(k*r)*t,B=c*Math.sin(h*r)*(1-t)+d*Math.sin(k*r)*t;return [L+(M-L)*t,Math.hypot(A,B),Math.atan2(B,A)/r]};
// the ground line: nearly flat, never ruled
const gy=x=>629+.8*Math.sin(x/41+1.3)+.55*Math.sin(x/17+.4)+.25*Math.sin(x/6.1);
const smooth=p=>p.slice(1).map((q,i)=>`Q${f(p[i][0])} ${f(p[i][1])} ${f((p[i][0]+q[0])/2)} ${f((p[i][1]+q[1])/2)}`).join('');
// one stroke of a dry brush: thick and thin, and never quite on the line
function stroke(a,b,seed,w,off=0){const r=rnd(seed),top=[],bot=[];let x=a;
  while(x<b){const t=Math.min(1,(x-a)/10),e=Math.min(1,(b-x)/8),k=Math.min(t,e)*.85+.15,d=(r()-.5)*.9,h=w*(.34+r()*.86)*k/1.6;top.push([x,gy(x)+off+d-h]);bot.unshift([x,gy(x)+off+d+h*(.7+r()*.5)]);x+=5+r()*12}
  return top.length<2?'':`M${f(a)} ${f(gy(a)+off)}${smooth([[a,gy(a)+off],...top,[b,gy(b)+off]])}L${f(b)} ${f(gy(b)+off)}${smooth([[b,gy(b)+off],...bot,[a,gy(a)+off]])}Z`}
function stars({n,y0,y1,seed,bright=1,big=[],band}){const r=rnd(seed);let s='';
  for(let i=0;i<n;i++){const x=r()*393,y=y0+r()*(y1-y0),q=r()**5,c=r();
    const haze=band?Math.exp(-((band(x,y))**2)):0; if(r()>.35+.65*haze)continue;
    const word=y>509&&y<599&&x>23&&x<370; if(word&&y>575)continue;
    const edge=Math.min(1,(y-y0)/22), o=word?Math.min(.17,.07+.16*q)*(1-(y-510)/120):(.20+.62*q)*bright;
    s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(.38+.72*q+.15*c)}" fill="${c<.25?hex(.92,.045,85):hex(.93,.022,250)}" opacity="${f(o*edge)}"/>`}
  for(const [x,y,R,o,warm] of big)s+=`<circle cx="${x}" cy="${y}" r="${f(R*5)}" fill="url(#halo)" opacity="${f(o*.55)}"/><circle cx="${x}" cy="${y}" r="${R}" fill="${warm?hex(.94,.05,85):hex(.95,.02,250)}" opacity="${o}"/>`;
  return `<g>${s}</g>`}
// tufts of grass, in loose clumps; warm only where the fire reaches
function tufts(X,list,base,reach=95){const r=rnd(5);return `<g fill="none" stroke-linecap="round">`+list.map(([x,y,k=1])=>{let s='';const n=2+Math.floor(r()*r()*6),sz=.65+r()*.75,wind=(r()-.3)*2.6;k*=sz;
  for(let i=0;i<n;i++){const u=n>1?i/(n-1)-.45:0,dx=u*3.4*k+(r()-.5)*2.2,h=(1.6+r()*5)*k,l=(u*4.5+wind+(r()-.5)*2)*k,d=Math.hypot(x+dx-X,(y-631)*2.2),t=Math.max(0,1-d/reach)**1.5,[L,c,h2]=mix(base,[.66,.11,70],t);
    s+=`<path d="M${f(x+dx)} ${f(y+r()*.5)}q${f(l*.1)} ${f(-h*.65)} ${f(l)} ${f(-h)}" stroke="${hex(L,c,h2)}" stroke-width="${f(.45+r()*.4)}"/>`}return s}).join('')+'</g>'}
// a low fire: a bright heart on a bed of embers, a few uneven tongues, one loose lick
const fire=(X,k=1)=>`<g transform="translate(${f(X)} 631.200) scale(${k})">
<ellipse cx="0" cy="-4" rx="19" ry="14" fill="url(#heart)"/>
<path d="M-14 2.600C-9.500 1-5 1.700-.5 .9M-10.500 3.500C-5 2.300 4 3.300 12 1.700M14.500 2.600C11 1.800 8.500 .8 5.500 0" stroke="${hex(.27,.035,40)}" stroke-width="1.900" stroke-linecap="round" fill="none"/>
<g filter="url(#haze)" opacity=".7"><path fill="${C.flame}" d="M-12 1C-12.500-4.500-7-7-4.500-11.500-2.500-14-1-14.500 1.500-16 3.500-12 7-10.500 9-7.500 11-4.500 12-2 10.500 1 4 2.500-6 2.500-12 1Z"/></g>
<g filter="url(#soft)" fill="url(#tongue)">
<path d="M-11.800 1.100C-13-.5-12.200-2-10.900-3.500-10.700-1.900-9-1-8.400.9Z"/>
<path d="M-9.200.9C-11.200-2-9.300-4.200-9-6.400-8.800-7.900-8-9.100-6.300-10.100-7-7.500-4.400-6.300-4.200-3.600-4.100-1.600-4.300 0-5 1.200Z"/>
<path d="M-5 .9C-7-3.500-3.300-6.600-2.900-10.200-2.600-12.800-.9-15.300 2.700-17.400 1.300-14.300 3.700-12.300 3.300-8.900 2.900-5.500 4.700-2.900 3 1Z"/>
<path d="M2 1C2.300-1.700 4.900-3 5.100-5.800 5.200-7.500 6.300-8.700 8.300-9.700 7.500-7.400 9.300-6.300 8.900-3.900 8.600-2 8.700-.5 7.400 1.200Z"/>
<path d="M6.800 1.100C7.500-.8 9.500-1.200 10.700-3.100 11.800-1.600 11.600.1 10.400 1.200Z"/></g>
<path filter="url(#haze)" fill="${C.heart}" d="M-8.200 1C-8-1.700-5.300-1.600-3.800-4-2.500-6.600-.6-7.400.5-4.700 1.400-2.600 3.500-3.900 5-2.300 6.400-.9 7.500 0 7.100 1.100 2 2-4 2-8.200 1Z"/>
<path d="M-7 2.200C-4 1.400-1.500 2.100 1 1.600M4 1.900L7.500 1.200" stroke="${C.ember}" stroke-width=".8" stroke-linecap="round" fill="none"/>
<circle cx="6" cy="-15.500" r=".55" fill="${C.light}" opacity=".85"/><circle cx="3.200" cy="-21" r=".42" fill="${C.light}" opacity=".6"/></g>`;
// a canvas tent, a little slack, with a lamp inside. It opens towards the fire
const tent=(X,k=1)=>{const x=X-(k<1?76:82);if(x<-22)return '';return `<g transform="translate(${f(x)} 626.600) scale(${f(k*.86)})">
<ellipse cx="2" cy="0" rx="42" ry="11" fill="url(#lamp)" opacity=".5"/>
<g filter="url(#soft)"><path fill="url(#canvas)" d="M7.500-22.800C1.500-20.100-9.500-18-21.800-18.700-23.600-18.800-24.700-18.300-25.300-17-27.500-11.400-31-5-34.600-.2-35.300.8-34.4 1.3-33 1.2-25 .7-15.5 1.9-6.4 2.3-1-5.2 4.1-14.6 7.5-22.8Z"/>
<path fill="url(#front)" d="M7.500-22.800C4.100-14.600-1-5.200-6.400 2.300 2.200 3 12.500 2.700 21.700 1.300 22.600 1.100 22.700.6 22.200-.1 17-6.300 11.500-13.700 7.500-22.800Z"/>
<path fill="${hex(.77,.112,74)}" d="M7.200-16.500C6.100-9.500 3.800-3.200 1.100 2.600 5.200 2.800 9 2.700 12.800 2.400 11.400-4.200 9.400-10.400 7.200-16.500Z"/>
<path fill="${hex(.60,.100,62)}" d="M7.200-16.500C8-10 10.900-7.300 9.800-2.800 9.500-1 10.900.8 12.800 2.400 14 2.300 15.300 2.200 16.300 2 14-4 10.400-10.400 7.200-16.500Z"/>
<path d="M-21.800-18.700C-23-12-25.300-5.300-28.600 1M-7.500-18.700C-10-11.500-14-4.500-18.500 1.300" stroke="${hex(.44,.060,52)}" stroke-width=".55" opacity=".65" fill="none"/>
<path d="M7.500-22.800L7.800-25.200M21.900.8L27.500 2.200M-25.300-17L-38.500 1.800" stroke="${hex(.50,.040,250)}" stroke-width=".6" stroke-linecap="round" fill="none"/></g></g>`};
// an old log to sit on: bent, barky, lit on the side of the fire
const log=(X,k=1)=>{const x=X-36;return `<g transform="translate(${f(x)} ${k<1?641:642}) scale(${f(k*.84)})">
<ellipse cx="-4" cy="4.200" rx="25" ry="2.600" fill="${C.deep}" opacity=".8" filter="url(#haze)"/>
<g filter="url(#soft)"><path fill="${hex(.285,.030,45)}" d="M-23-.2C-22.600-2-20.700-2.300-18.500-2.300-14.500-2.500-12.500-3.700-9.500-3.700-8-3.700-6.800-3.300-5.200-3.400-5.600-4.700-6.700-5.600-7.900-6.100-8.200-6.900-7.200-7.300-6.300-6.700-4.700-5.900-3.400-4.900-2-3.800 2.500-3.600 6-4.900 10.500-4.800 13.500-4.700 15.500-4.400 16.900-3.600 18.500-2.400 18.800-.2 18.300 1.800 17.900 3.700 16.500 4.800 14.300 4.700 9 4.200 4.500 5.300-1.500 4.700-7 4-11.500 4.600-16.500 3.700-19 3.300-21.700 3.100-22.700 1.900-23.200 1.200-23.200.5-23-.2Z"/>
<path d="M-9.500-3.300C-7.500-3.400-6.300-2.800-4.500-3.100M-1.500-3.500C3-3.200 6.500-4.500 10.500-4.400 12.800-4.300 14.500-4.100 15.800-3.500" stroke="${hex(.72,.115,66)}" stroke-width=".8" stroke-linecap="round" fill="none"/><path d="M-20.500-1.900C-17-1.900-14.500-2.600-12-3.100" stroke="${hex(.50,.075,60)}" stroke-width=".6" stroke-linecap="round" fill="none"/>
<path fill="${hex(.57,.080,62)}" d="M15.700-3.300C17.600-3.400 18.300-1.100 17.900.9 17.600 2.800 16.500 4.100 15.100 3.900 13.700 3.500 13.500 1.300 13.800-.5 14.100-2.100 14.700-3.200 15.700-3.300Z"/><path d="M15.900-1.400C16.800-.5 16.500 1.500 15.500 2.100M15-.6C14.700.2 14.800 1 15.100 1.500" stroke="${hex(.43,.065,55)}" stroke-width=".45" stroke-linecap="round" fill="none"/>
<path d="M-17.500.6C-13 .1-9.500-.9-5.500-.4-3 0-1.500-.7 1-.9M2.500 2.100C5.500 1.200 8.500 1.700 11.500.7M-12 2.500C-9 2-7.500 2.500-5 2.300M4-1.800C6-2.400 8-2.300 10.500-2.500" stroke="${hex(.43,.055,52)}" stroke-width=".5" stroke-linecap="round" fill="none"/></g></g>`};
function way(X){const r=rnd(61);let s=`<path d="${stroke(24,369,8,2.300)}" fill="${C.ahead}"/>`;
  if(X>30)s+=`<path d="M24 631H${f(X)}" stroke="${C.flame}" stroke-width="7" opacity=".30" fill="none" filter="url(#blur3)"/><path d="${stroke(24,X,23,2.700)}" fill="url(#warm)"/><path d="${stroke(Math.max(30,X-120),X-3,37,1,-.3)}" fill="${hex(.90,.100,84)}" opacity=".55"/>`;
  for(const [a,b,o,q] of [[X-158,X-121,2.300,71],[X-62,X-31,2.500,72],[X-104,X-88,-1.900,73]])if(a>28)s+=`<path d="${stroke(a,b,q,.9,o)}" fill="${hex(.70,.110,68)}" opacity=".75"/>`;
  for(const d of [27,71,138]){const x=X-d;if(x<27)continue;const R=.6+r()*.4,y=gy(x)+(r()-.5)*2;s+=`<path d="M${f(x-R*1.4)} ${f(y+.1)}Q${f(x-R*.3)} ${f(y-R*1.2)} ${f(x+R)} ${f(y-R*.5)}Q${f(x+R*1.7)} ${f(y+R*.4)} ${f(x+R*.2)} ${f(y+R*.8)}Q${f(x-R)} ${f(y+R*.9)} ${f(x-R*1.4)} ${f(y+.1)}Z" fill="${C.heart}" opacity=".8"/>`}
  return s}
export const defs=(X,m)=>`<defs>
<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${{a:552,b:500,c:600}[m]}" y2="622"><stop offset="0" stop-color="${C.night}"/>${m=='b'?`<stop offset=".45" stop-color="${hex(.305,.058,256)}"/>`:''}<stop offset="${m=='b'?.76:.6}" stop-color="${hex(.385,.062,254)}"/><stop offset=".93" stop-color="${hex(.485,.054,255)}"/><stop offset="1" stop-color="${C.horizon}"/></linearGradient>
<linearGradient id="farG" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="600" y2="622"><stop offset="0" stop-color="${hex(.405,.056,256)}"/><stop offset="1" stop-color="${hex(.480,.050,256)}"/></linearGradient>
<linearGradient id="midG" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="610" y2="628"><stop offset="0" stop-color="${hex(.345,.050,257)}"/><stop offset="1" stop-color="${hex(.400,.050,256)}"/></linearGradient>
<linearGradient id="landG" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="622" y2="${m=='b'?852:695}"><stop offset="0" stop-color="${hex(.310,.046,257)}"/><stop offset="${m=='b'?.3:.55}" stop-color="${hex(.276,.048,258)}"/><stop offset="1" stop-color="${m=='b'?C.deep:C.night}"/></linearGradient>
<radialGradient id="air"><stop offset="0" stop-color="${C.light}" stop-opacity=".50"/><stop offset=".25" stop-color="${C.flame}" stop-opacity=".27"/><stop offset=".6" stop-color="${C.ember}" stop-opacity=".08"/><stop offset="1" stop-color="${C.ember}" stop-opacity="0"/></radialGradient>
<radialGradient id="pool"><stop offset="0" stop-color="${C.light}" stop-opacity=".62"/><stop offset=".35" stop-color="${C.flame}" stop-opacity=".32"/><stop offset=".7" stop-color="${C.ember}" stop-opacity=".10"/><stop offset="1" stop-color="${C.ember}" stop-opacity="0"/></radialGradient>
<radialGradient id="heart"><stop offset="0" stop-color="${C.heart}" stop-opacity=".85"/><stop offset=".45" stop-color="${C.light}" stop-opacity=".45"/><stop offset="1" stop-color="${C.flame}" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="${C.light}" stop-opacity=".55"/><stop offset="1" stop-color="${C.flame}" stop-opacity="0"/></radialGradient>
<radialGradient id="halo"><stop offset="0" stop-color="${hex(.93,.02,250)}" stop-opacity=".6"/><stop offset=".35" stop-color="${hex(.93,.02,250)}" stop-opacity=".15"/><stop offset="1" stop-color="${hex(.93,.02,250)}" stop-opacity="0"/></radialGradient>
<radialGradient id="canvas" gradientUnits="userSpaceOnUse" cx="-3" cy="0" r="33"><stop offset="0" stop-color="${hex(.55,.085,62)}"/><stop offset=".5" stop-color="${hex(.435,.055,52)}"/><stop offset="1" stop-color="${hex(.34,.024,10)}"/></radialGradient>
<linearGradient id="front" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${hex(.47,.065,52)}"/><stop offset="1" stop-color="${hex(.63,.098,64)}"/></linearGradient>
<linearGradient id="warm" gradientUnits="userSpaceOnUse" x1="24" x2="${f(Math.max(X,60))}"><stop offset="0" stop-color="${hex(.67,.110,64)}"/><stop offset="1" stop-color="${hex(.83,.130,77)}"/></linearGradient>
<radialGradient id="rim" gradientUnits="userSpaceOnUse" cx="${f(X)}" cy="650" r="74"><stop offset="0" stop-color="${C.light}" stop-opacity=".8"/><stop offset=".5" stop-color="${C.flame}" stop-opacity=".35"/><stop offset="1" stop-color="${C.flame}" stop-opacity="0"/></radialGradient>
<linearGradient id="tongue" gradientUnits="userSpaceOnUse" x1="0" x2="1.500" y1="-17" y2="0"><stop offset="0" stop-color="${C.flame}" stop-opacity=".75"/><stop offset=".45" stop-color="${hex(.77,.145,66)}"/><stop offset=".8" stop-color="${C.light}"/><stop offset="1" stop-color="${hex(.91,.10,86)}"/></linearGradient><filter id="haze" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation=".75"/></filter>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".28"/></filter>
<filter id="blur3" filterUnits="userSpaceOnUse" x="0" y="500" width="393" height="352"><feGaussianBlur stdDeviation="2.600"/></filter><filter id="blur9" filterUnits="userSpaceOnUse" x="-40" y="480" width="473" height="372"><feGaussianBlur stdDeviation="10"/></filter>
${m=='c'?`<linearGradient id="mv" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="604" y2="656"><stop offset="0" stop-color="#000"/><stop offset=".2" stop-color="#fff"/><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="mh" gradientUnits="userSpaceOnUse" x1="0" x2="393" y1="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".08" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="m1" maskUnits="userSpaceOnUse" x="0" y="604" width="393" height="52"><rect y="604" width="393" height="52" fill="url(#mv)"/></mask><mask id="m2" maskUnits="userSpaceOnUse" x="0" y="604" width="393" height="52"><rect y="604" width="393" height="52" fill="url(#mh)"/></mask>`:''}</defs>`;
const farL=(X)=>X>350?'':`<circle cx="367" cy="614.600" r="8.500" fill="url(#lamp)" opacity=".8"/><path d="M366 615.400C365.800 614.300 366.400 613.500 367.100 613.300 367.900 613.700 368.200 614.600 367.900 615.400Z" fill="${hex(.84,.12,76)}"/>`;
export function scene(p,m){const X=24+345*p; let s='';
  const hillsA=`<path fill="url(#farG)" d="M-2 612.500C11 611 21 608.600 36 608.200 55 607.700 66 610.300 88 609.700 113 609 126 603.600 147 602.300 158 601.600 164 604.200 175 606.300 196 610.200 219 609.300 243 609.800 268 610.300 284 607.400 306 607.600 331 607.800 352 611.300 395 609.300V640H-2Z"/>`;
  const mid=`<path fill="url(#midG)" d="M-2 618.300C26 615.600 61 617.600 96 618.700 141 620 176 616.700 214 617.400 262 618.300 289 614.800 327 615 353 615.200 371 616.900 395 616V645H-2Z"/>`;
  const landTop=`M-2 625.300C36 623.200 82 624.700 139 624 204 623.200 259 625 312 624.200 349 623.700 371 624.600 395 623.600`;
  const pool=`<ellipse cx="${f(X+4)}" cy="636" rx="${m=='c'?78:98}" ry="${m=='c'?13:19}" fill="url(#pool)"/><path d="M${f(X-46)} 636.500C${f(X-30)} 633.500 ${f(X+28)} 633 ${f(X+52)} 636 ${f(X+30)} 640.500 ${f(X-22)} 641.500 ${f(X-46)} 636.500Z" fill="${C.light}" opacity=".20" filter="url(#blur3)"/>`;
  const edgeTufts=[[9,630],[47,634],[71,633.5],[109,634.5],[X-58,635],[X+21,633],[X+33,635],[X+62,632.5],[316,633],[352,634],[384,631]];
  if(m=='a'){
    s+=`<rect y="545" width="393" height="90" fill="url(#sky)"/>`+stars({n:130,y0:548,y1:606,seed:90,bright:.85,big:[[7,583,.5,.45],[387,566,.5,.4],[373,594,.6,.5],[348,600,.5,.4],[281,601,.55,.4],[96,600.500,.55,.4],[15,569,1.1,.7],[379,578,1.25,.75,1],[20,599,.8,.5]]})+hillsA+mid+farL(X)+`<ellipse cx="${f(X)}" cy="623" rx="74" ry="33" fill="url(#air)"/>`
     +`<path fill="url(#landG)" d="${landTop}V700H-2Z"/>`+pool+tent(X)+way(X)+tufts(X,[...edgeTufts,[30,648],[88,650],[146,647],[X+15,646],[X+46,651],[338,648],[371,655]],[.375,.045,256])+log(X)+fire(X);
  } else if(m=='b'){
    const band=(x,y)=>((y-598)+(x-20)*.25)/22;
    s+=`<rect y="490" width="393" height="145" fill="url(#sky)"/><path d="M-30 612C50 594 110 580 190 560 262 542 330 524 430 498" stroke="${hex(.56,.050,255)}" stroke-width="21" opacity=".20" fill="none" filter="url(#blur9)"/>`
     +stars({n:560,y0:501,y1:611,seed:147,band,big:[[388,533,.6,.5],[373,541,.5,.45],[383,559,.65,.55,1],[390,566,.45,.4],[377,586,.6,.5],[388,581,.85,.65],[371,593.500,.5,.45],[384,599,.7,.5],[348,598.500,.55,.5],[333,605,.5,.4],[271,600,.6,.5,1],[246,597.500,.45,.4],[170,599.500,.6,.45],[122,603,.55,.45],[8,508,.6,.45],[21,514,.5,.4],[5,552,.5,.45],[14,536,1.35,.85],[379,520,1.15,.75,1],[375,571,1.5,.9],[19,583,.95,.6,1],[64,602.5,1.05,.7],[309,601.5,1.15,.75],[204,603,.8,.55],[386,548,.8,.5]]})
     +`<g transform="translate(0 4.500)">${hillsA}</g><g transform="translate(0 2)">${mid}</g>`+farL(X)+`<ellipse cx="${f(X)}" cy="624" rx="80" ry="33" fill="url(#air)"/>`
     +`<path fill="url(#landG)" d="${landTop}V852H-2Z"/>`
     +`<path fill="${hex(.262,.050,256)}" opacity=".7" filter="url(#blur3)" d="M-10 671C40 659 92 664 140 676 210 693 300 678 403 660V700C300 712 190 716 110 702 60 693 20 700-10 706Z"/><path fill="${hex(.300,.048,257)}" opacity=".6" filter="url(#blur3)" d="M-10 772C60 756 120 764 190 783 270 804 330 790 403 770V800C320 816 250 826 170 806 100 789 50 790-10 806Z"/><path fill="${hex(.238,.048,256)}" opacity=".75" filter="url(#blur3)" d="M-10 824C70 806 150 822 220 832 290 841 350 832 403 818V860H-10Z"/>`
     +pool+tent(X)+way(X)+tufts(X,[...edgeTufts,[30,649],[88,651],[146,647],[X+15,646],[X+46,651],[338,648],[371,656],[12,676],[92,680],[312,679],[379,684],[14,812,1.3],[52,826,1.4],[133,808,1.3],[196,829,1.5],[251,812,1.3],[331,832,1.5],[377,816,1.3]],[.365,.046,256])+log(X)+fire(X);
  } else {
    s+=`<g mask="url(#m2)"><g mask="url(#m1)"><rect y="600" width="393" height="40" fill="url(#sky)"/><g transform="translate(0 4)">${hillsA}</g>${mid}${farL(X)}<ellipse cx="${f(X)}" cy="626" rx="62" ry="24" fill="url(#air)"/><path fill="url(#landG)" d="${landTop}V700H-2Z"/>${pool}${tent(X,.8)}${tufts(X,edgeTufts,[.375,.045,256])}</g></g>`+way(X)+`<g mask="url(#m2)">${log(X,.78)}</g>`+fire(X,.92);
  }
  return s+`<circle id="place" cx="${f(X)}" cy="629" r="1" fill="none"/>`}
export const CROSS="M125 666.5Q133.5 658 145.5 658L247.5 658Q259.5 658 268 666.5L277 675.5Q285.5 684 285.5 696L285.5 752Q285.5 764 277 772.5L268 781.5Q259.5 790 247.5 790L145.5 790Q133.5 790 125 781.5L116 772.5Q107.5 764 107.5 752L107.5 696Q107.5 684 116 675.5Z";
// the fire's light on the top edge of the buttons. It stays, softer, while words play
export const rim=X=>`<radialGradient id="rim" gradientUnits="userSpaceOnUse" cx="${f(X)}" cy="650" r="74"><stop offset="0" stop-color="${C.light}" stop-opacity=".8"/><stop offset=".5" stop-color="${C.flame}" stop-opacity=".35"/><stop offset="1" stop-color="${C.flame}" stop-opacity="0"/></radialGradient>`;
export function controls(m){const lit=m!='c';return (m=='play'?'':`<rect y="688" width="393" height="72" fill="${C.band}"${m=='b'?' opacity=".9"':''}/>`)+(m=='a'||m=='b'?`<path d="M0 688.400H112M281 688.400H393" stroke="url(#rim)" stroke-width=".8" opacity=".7"/>`:'')
  +`<path d="${CROSS}" fill="${C.button}"/>`+(lit?`<path d="M108.100 720V696Q108.100 684.200 116.400 675.900L125.400 666.900Q133.700 658.600 145.500 658.600H247.500Q259.300 658.600 267.600 666.900L276.600 675.900Q284.900 684.200 284.900 696V720" fill="none" stroke="url(#rim)" stroke-width="1.200"${m=='play'?' opacity=".7"':''}/>`:'')
  +`<path d="M196.500 672V699M196.500 757V776" stroke="${hex(.49,.050,255)}" stroke-width="2" stroke-linecap="round"/>`}

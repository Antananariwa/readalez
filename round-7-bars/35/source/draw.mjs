import fs from "node:fs";
let s=7; const rnd=()=>((s=(s*16807)%2147483647)/2147483647);
const f=(n)=>+n.toFixed(1);
// smooth path through points
const smooth=(p,move=true)=>{let d=(move?"M":"L")+f(p[0][0])+" "+f(p[0][1]);for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;
 d+=`C${f(b[0]+(c[0]-a[0])/6)} ${f(b[1]+(c[1]-a[1])/6)} ${f(c[0]-(e[0]-b[0])/6)} ${f(c[1]-(e[1]-b[1])/6)} ${f(c[0])} ${f(c[1])}`}return d};
// a long band of cloud: tapered ends, flat belly, uneven back
const cloud=(x,y,w,h,tilt=0)=>{const n=9,top=[],bot=[];for(let i=0;i<=n;i++){const t=i/n,e=Math.sin(Math.PI*t)**.7,X=x+w*t,Y=y+tilt*t;
 top.push([X,Y-e*h*(.35+.65*rnd())]);bot.push([X+3,Y+e*h*(.1+.25*rnd())])}return smooth(top)+smooth(bot.reverse(),false)+"Z"};
const scene=(pct)=>{s=pct===62?41:97;const start=pct===4,gx=start?52:345,P="s"+pct;
 const m=(x)=>start?393-x:x; // the light lies on the other side at the start of the book
 const bg=start?"#241c33":"#211b34",land=start?"#1f1930":"#1d172c";
 const C=(x,y,w,h,t,c,o)=>{const X=start?393-x-w:x;return `<path d="${cloud(X,y,w,h,start?-t:t)}" fill="${c}" opacity="${o}"/>`};
 const far=[[0,620],[34,617.5],[70,619],[112,616],[150,617.4],[196,613],[222,610.4],[238,611.4],[262,608.2],[286,611.6],[312,614.6],[350,616.4],[393,618.6]].map(([x,y])=>[x,y]);
 const near=[[0,624.6],[40,623],[92,625],[150,622.4],[205,624.4],[258,625.6],[310,623.2],[352,624.6],[393,622.8]];
 const hill=(p)=>smooth(p)+"L393 640L0 640Z";
 return `<svg style="left:0;top:500px" width="393" height="352" viewBox="0 500 393 352"><defs>
<linearGradient id="${P}sky" gradientUnits="userSpaceOnUse" x1="0" y1="588" x2="0" y2="630"><stop offset="0" stop-color="${bg}"/><stop offset=".3" stop-color="#2d2441"/><stop offset=".65" stop-color="#43345a"/><stop offset="1" stop-color="#5d4768"/></linearGradient>
<radialGradient id="${P}glow" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${gx} 630) scale(215 31)"><stop offset="0" stop-color="#dd9c92" stop-opacity=".72"/><stop offset=".35" stop-color="#b97889" stop-opacity=".5"/><stop offset="1" stop-color="#96628a" stop-opacity="0"/></radialGradient>
<linearGradient id="${P}land" gradientUnits="userSpaceOnUse" x1="0" y1="626" x2="0" y2="654"><stop offset="0" stop-color="#2a213d"/><stop offset="1" stop-color="${land}"/></linearGradient>
<filter id="${P}b1" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="4 1"/></filter>
<filter id="${P}b2" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="2.4 .5"/></filter>
<filter id="${P}b3" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation=".5"/></filter></defs>
<path d="M0 588H393V640H0Z" fill="url(#${P}sky)"/><path d="M0 596H393V640H0Z" fill="url(#${P}glow)"/>
<g filter="url(#${P}b1)">${C(-30,606,190,5,1,"#2b2240",.75)}${C(120,602,190,4.4,-1,"#2b2240",.6)}${C(40,614,210,3.6,-1,"#6a5078",.5)}${C(215,608,200,4.4,-2,"#3a2c50",.75)}</g>
<g filter="url(#${P}b2)">${C(232,605.6,120,1.8,-1.4,"#b0768a",.55)}${C(286,610,125,2.4,-1.6,"#dc9c92",.62)}${C(190,612.6,110,1.5,-.6,"#a06c88",.5)}${C(312,601.5,90,1.4,-.8,"#a87088",.45)}</g>
<path d="${hill(far)}" fill="#57436a" filter="url(#${P}b3)"/>
<path d="${hill(near)}" fill="#3a2d50"/>
<path d="${smooth([[0,631],[90,630.4],[190,631.2],[290,630.5],[393,631]])}V660H0Z" fill="url(#${P}land)"/><path d="M0 654H393V852H0Z" fill="${land}"/>
</svg>\n`};
const bar=(pct)=>{const p=24+345*pct/100,P="b"+pct,y=39.4;
 // one coach, its front at x = 0; the leading one has a sloping cab
 const wheels=(x)=>`<path d="M${x-4.6} -2.9H${x+4.6}L${x+3.9} -1.5H${x-3.9}Z"/><circle cx="${x-2.7}" cy="-1.5" r="1.6"/><circle cx="${x+2.7}" cy="-1.5" r="1.6"/>`;
 const win=(x,w)=>`<path d="M${x} -11.3L${x+w} -11.4L${f(x+w-.05)} -7.5L${x+.1} -7.4Z"/>`;
 const body="M-27.2 -2.7L-27.4 -12.6C-27.4 -14.2 -26.6 -14.9 -25.2 -15L-7.6 -15.2C-4.6 -15.1 -2.9 -13.7 -1.9 -11.2L-.2 -6.4C.1 -5.2 .1 -4 -.3 -2.8Z";
 const back="M-55.6 -2.7C-55.9 -6 -55.9 -9.6 -55.5 -12.8C-55.3 -14.3 -54.6 -14.9 -53.2 -15L-31.2 -15.1C-29.8 -15 -29.1 -14.3 -29.1 -12.8L-28.9 -2.7Z";
 const stripe="M-55.8 -5.7L-28.9 -5.8V-2.7H-55.6ZM-27.3 -5.8L-.05 -5.9C.1 -4.8 0 -3.8 -.3 -2.7H-27.2Z";
 return `<svg role="slider" tabindex="0" aria-label="Place in the book" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" style="left:0;top:594px" width="393" height="64" viewBox="0 0 393 64"><defs><linearGradient id="${P}r" gradientUnits="userSpaceOnUse" x1="24" y1="0" x2="${f(Math.max(p,120))}" y2="0"><stop offset="0" stop-color="#f6b778"/><stop offset="1" stop-color="#ffd391"/></linearGradient></defs>
<path d="M26.4 36.9C90 36.6 150 37.2 214 36.9C270 36.7 320 37.1 366.6 36.9C369.8 37 369.9 41.8 366.6 41.9C310 42.1 250 41.7 190 42C130 42.1 80 41.8 26.4 41.9C23.2 41.8 23.2 37 26.4 36.9Z" fill="#6c5a80"/>
<path d="M26.4 36.9C${f(24+(p-24)*.35)} 36.6 ${f(24+(p-24)*.7)} 37.1 ${f(p)} 36.9V41.9C${f(24+(p-24)*.7)} 42.1 ${f(24+(p-24)*.35)} 41.7 26.4 41.9C23.2 41.8 23.2 37 26.4 36.9Z" fill="url(#${P}r)"/>
<g transform="translate(${f(p)} 36.9)"><g fill="#ab8b9a"><path fill="#6f5878" d="M-29.6 -12.5H-26.8V-3.4H-29.6Z"/>${[-49.5,-35,-21.5,-6.8].map(wheels).join("")}</g>
<path d="${back}${body}" fill="#ffecd0"/><path d="${stripe}" fill="#f0a566"/>
<g fill="#4a3358">${[-53.4,-48.7,-44,-39.3,-34.6].map(x=>win(x,3.3)).join("")}${[-25.2,-20.5,-15.8,-11.1].map(x=>win(x,3.3)).join("")}<path d="M-6.3 -11.5L-3.5 -11.5C-2.8 -10.3 -2.3 -8.9 -1.9 -7.5L-6.2 -7.4Z"/></g></g>
<circle id="place" cx="${f(p)}" cy="35" r="1" fill="none"/><rect x="${f(p-33)}" y="12" width="44" height="44" fill="transparent" style="cursor:grab"/></svg>\n`};
for(const p of [62,4]){fs.writeFileSync(`scene-${p}.svg`,scene(p));fs.writeFileSync(`bar-${p}.svg`,bar(p))}

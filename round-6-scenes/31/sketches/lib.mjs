// colours in OKLCH -> hex (chroma reduced until in gamut)
export function hex(L,C,h){
  const t=h*Math.PI/180;
  for(let c=C;;c-=.002){ const a=c*Math.cos(t),b=c*Math.sin(t);
    const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
    const v=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];
    if(c<=0||v.every(x=>x>=-.0005&&x<=1.0005)) return '#'+v.map(x=>{x=Math.min(1,Math.max(0,x));x=x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055;return Math.round(x*255).toString(16).padStart(2,'0')}).join('');
  }}
export const P={
  night:hex(.262,.032,200), sheet:hex(.298,.034,196), button:hex(.345,.034,192),
  skyLow:hex(.385,.040,184), horizon:hex(.50,.050,128),
  far:hex(.385,.034,182), mid:hex(.335,.030,172), land:hex(.290,.024,135), near:hex(.255,.020,105),
  path:hex(.46,.028,110),
  ember:hex(.55,.135,46), orange:hex(.70,.150,58), fire:hex(.85,.135,80), core:hex(.955,.065,95),
  text:hex(.945,.022,92), soft:hex(.80,.024,140), dim:hex(.70,.026,165),
};
export function rnd(seed){let s=seed;return()=>(s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,((s^s>>>14)>>>0)/4294967296)}
export const f=n=>(+n.toFixed(2));
export const flame=(x,y,k=1)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${k})">
<path fill="${P.orange}" d="M-7.6-.6C-10.4-5.4-8-10.2-5.3-13.8-5-11.4-4-10-2.7-10.3-4.2-16-1.2-21 2.5-26 1.9-20.8 4.5-18 6.1-14.4 7-15.6 7.1-17.2 6.8-18.8 10-13.8 10.4-5.8 7-.6 3 1.4-4 1.4-7.6-.6Z"/>
<path fill="${P.fire}" d="M-5.5-.7C-7.6-4.4-6-7.6-4.1-9.6-3.8-7.9-2.6-7.2-1.5-7.8-2.6-12.6-.6-16.4 1.9-20.2 1.7-16 4.2-13 5-9.6 5.6-10.2 5.9-11 6-12 7.6-8.4 7.4-3.4 5-.7 2 .6-3 .6-5.5-.7Z"/>
<path fill="${P.core}" d="M-3.2-.6C-4.6-3.4-2.9-5.6-1.3-7.4-.6-9.4-.2-11 .9-13.2 1-10.4 2.9-8.2 3.3-5.6 3.6-3.6 3.2-1.6 2.4-.6 1 .3-2 .3-3.2-.6Z"/></g>`;
// crossed sticks, drawn in front of the flame's foot
export const sticks=(x,y,k=1)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${k})" stroke-linecap="round" fill="none">
<path d="M-11.5 2.6C-7 1.2-1 .2 7.6-2.8" stroke="${hex(.30,.04,60)}" stroke-width="2.9"/><path d="M11.8 2.9C6.4 1.4 0 .3-7.2-3" stroke="${hex(.25,.03,60)}" stroke-width="2.7"/>
<path d="M-6.4.2C-2 -.6 2-1.5 6.2-3" stroke="${P.orange}" stroke-width=".8"/></g>`;
// far ridges: hand-set points, smooth curves
export const ridges=`<path fill="${P.far}" d="M0 611C14 608 24 601 39 600 52 599 60 606 74 606 92 606 101 595 121 593 137 591.500 146 600 160 603 178 607 190 604 206 606 229 609 244 603 262 598 277 594 287 596 301 601 318 607 333 604 349 600 366 596 380 598 393 602V660H0Z"/>
<path fill="${P.mid}" d="M0 617C22 613 38 612 58 615 84 619 103 614 128 612 155 610 168 616 196 617 226 618 246 613 275 612 300 611 318 617 345 616 365 615 379 611 393 612V665H0Z"/>`;
export function stars(seed,n,y0,y1,max=1){const r=rnd(seed);let s='';for(let i=0;i<n;i++){const x=r()*393,y=y0+(y1-y0)*r()**1.15,q=r()**3,rad=.45+.75*q,o=(.22+.6*q)*max;s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" opacity="${f(o)}"/>`}return `<g fill="${hex(.90,.03,110)}">${s}</g>`}

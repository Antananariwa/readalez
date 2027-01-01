import fs from "fs";import {yAt,down} from "./geo.mjs";
export const C={sky:"#1b140d",sheet:"#2e2b18",under:"#47411f",ink:"#f4e8cc",read:"#a59d79",soft:"#cfc4a2",dim:"#aba27f",
 far:"#38361d",fore:"#2a1f13",band:"#372b19",btn:"#434024",mark:"#dca64c",markInk:"#21160b"};
// knife lines
export const FAR="M-7 622 C8 621.6 20 620 35 618.8 C50 617.6 62 618.2 78 620.8 C100 624.4 119 627.4 143 626 C168 624.5 187 618.6 208 613.8 C223 610.4 236 606.6 249 606 C261 605.5 270 607.5 281 611 C300 617 314 622 335 623 C356 624 379 621 400 617.5";
const H=[ // back to front: [line, green, ripe]
 ["M250 664 C268 657 286 648 306 640.5 C327 632.6 347 627.2 366 626 C380 625.2 391 626.4 400 627.6","#56572c","#c08838"],
 ["M-7 635.5 C4 632 15 629.4 28 627.6 C44 625.4 58 625.6 71 628.6 C92 633.4 118 645 150 664","#5b5c2f","#c68f3b"],
 ["M66 664 C92 652 116 640.5 139 632.6 C158 626 177 622.8 195 623.2 C212 623.6 226 627.4 243 632.4 C276 642 312 652 350 664","#67683a","#d39c45"],
];
export const FORE="M-7 641.5 C14 645.5 36 648 62 647.4 C96 646.6 124 643 157 643.6 C190 644.2 214 649.6 246 650.2 C288 651 318 644.4 349 640 C368 637.3 384 637 400 637.6";
const env=x=>Math.min(...H.map(h=>yAt(h[0],x)).filter(y=>!isNaN(y)));
export const X=p=>24+345*p;
export const fore=C.fore;
const close=d=>{const n=d.match(/-?\d+(\.\d+)?/g).map(Number);return `${d} L${n[n.length-2]} 700 L${n[0]} 700Z`};
const mix=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,"0")).join("");
export const defs=`<filter color-interpolation-filters="sRGB" id="sh" x="-10%" y="-40%" width="120%" height="180%"><feDropShadow dx="0" dy="-1.2" stdDeviation="2.2" flood-color="#0a0603" flood-opacity=".6"/></filter>
<filter color-interpolation-filters="sRGB" id="dn" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#0a0603" flood-opacity=".6"/></filter>
<filter color-interpolation-filters="sRGB" id="rs" x="-10%" y="-40%" width="120%" height="180%"><feDropShadow dx="1.2" dy="0" stdDeviation="1.6" flood-color="#0a0603" flood-opacity=".5"/></filter>`;
// one sheet of paper: a light cut edge, then the face
const paper=(d,fill,edge,extra="")=>`<g filter="url(#sh)"><path d="${close(d)}" fill="${edge}"/><path d="${close(d)}" fill="${fill}" transform="translate(0 .8)"/>${extra}</g>`;
// three poplars, cut from the same sheet as the far hill
const TREES="M316.2 621 C315.6 617.6 314.4 614.6 315 610.8 C315.4 608.2 316.4 606 317.3 604.2 C318.2 606.6 319.2 609.2 319 612.2 C318.9 615.4 318 617.6 317.7 621Z M321.6 622 C321.2 619.4 320.2 617.4 320.6 614.4 C320.9 612.2 321.9 610.4 322.7 609 C323.6 611 324.3 613.2 324 615.6 C323.8 618 323.1 619.6 323 622Z M328.6 623 C328.2 619.6 326.8 616.8 327.3 613 C327.7 610.4 328.8 608.4 329.8 606.6 C330.8 609 331.7 611.8 331.4 614.8 C331.1 617.8 330.2 619.8 330 623Z";
export const sunAt=p=>[X(p),env(X(p))-2.5-6*Math.sin(Math.PI*p)];
export const hills=(p,{ground=C.fore,trees=false,k=""}={})=>{
 let x=X(p);const lift=Math.sin(Math.PI*p),y=env(x)-2.5-6*lift,sun=mix("#eba94f","#f6d588",lift),glow=mix("#e08a35","#e9b458",lift);
 const g=(id,r,o)=>`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${glow}" stop-opacity="${o}"/><stop offset=".3" stop-color="${glow}" stop-opacity="${o*.5}"/><stop offset=".65" stop-color="${glow}" stop-opacity="${o*.13}"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>`;
 // the ripe sheet ends in a slope of its own, just past the sun
 const cut=`M-20 580 H${x+=p>=1?60:0,x+2} C${x+3} 620 ${x+3} 627 ${x+8} 634 C${x+15} 643.5 ${x+27} 650 ${x+44} 664 V700 H-20Z`;
 return `<defs>${defs}${g("gf"+k,120,.62)}${g("gh"+k,80,.5)}<clipPath id="ripe${k}"><path d="${cut}"/></clipPath><clipPath id="fc${k}"><path d="${close(FAR)}"/></clipPath></defs>
${paper(FAR,C.far,"#454223",`${trees?`<path d="${TREES}" fill="${C.far}"/><path d="${TREES}" fill="url(#gf${k})"/>`:""}<path d="${close(FAR)}" fill="url(#gf${k})"/>`)}
<g filter="url(#dn)"><path transform="translate(${x} ${y}) scale(1.06)" d="M-.6 -12.2 C5.9 -12.5 11.8 -7.3 12.1 -.8 C12.5 6.1 7 12 .4 12.2 C-6.3 12.4 -11.9 7 -12.2 .5 C-12.4 -6.2 -7.2 -11.9 -.6 -12.2Z" fill="${sun}"/></g>
${H.map(([d,a,b])=>`<g filter="url(#sh)"><path d="${close(d)}" fill="${mix(a,"#c9b978",.16)}"/><path d="${close(d)}" fill="${a}" transform="translate(0 .8)"/><path d="${close(d)}" fill="url(#gh${k})" transform="translate(0 .8)"/></g><g filter="url(#rs)"><g clip-path="url(#ripe${k})"><path d="${close(d)}" fill="${mix(b,"#ffe3a0",.28)}"/><path d="${close(d)}" fill="${b}" transform="translate(0 .9)"/><path d="${close(d)}" fill="url(#gh${k})" transform="translate(0 .9)"/></g></g>`).join("")}
<g filter="url(#sh)"><path d="${down(FORE)}" fill="#3a2b1a"/><path d="${down(FORE)}" fill="url(#gh${k})"/><path d="${down(FORE)}" fill="${ground}" transform="translate(0 .8)"/></g>`};

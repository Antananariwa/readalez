import fs from "fs";import {yAt,down} from "./geo.mjs";
// crest lines, cut by hand: long pulls of the knife, with a corner where it turned
const far="M-7 625 C14 620 30 611 52 609 C70 607.5 82 613 97 617 C104 619 109 618 116 614 C139 601 158 598.5 176 602 C203 607 219 620 243 621 C262 621.5 272 612 291 607 C318 600.5 339 606 356 613 C371 619 386 621 400 620";
const field="M-7 637 C10 638.5 30 637 50 631 C71 624.5 88 622 107 626 C127 630.5 141 638 163 638.5 C171 638.6 176 637 183 634 C206 624 226 620.5 247 624.5 C271 629 288 640 311 640 C335 640 352 629 371 627 C382 626 392 627.5 400 629";
const fore="M-7 645 C22 652 47 646 76 641 C101 637 121 642 143 648 C171 655 196 651 218 643 C240 635.5 262 636 283 644 C303 651.5 322 654 345 649 C366 644.5 383 639 400 640";
const X=p=>24+345*p;
const defs=`<filter id="sh" x="-10%" y="-40%" width="120%" height="180%"><feDropShadow dx="0" dy="-1.5" stdDeviation="2.4" flood-color="#0b0704" flood-opacity=".75"/></filter>`;
const A=p=>{const x=X(p),y=yAt(field,x)-4-7*Math.sin(Math.PI*p);const id="a"+Math.round(p*100);
return `<defs>${defs}<radialGradient id="g${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="95"><stop offset="0" stop-color="#e9b65a" stop-opacity=".6"/><stop offset=".35" stop-color="#c98a35" stop-opacity=".25"/><stop offset="1" stop-color="#c98a35" stop-opacity="0"/></radialGradient>
<clipPath id="c${id}"><path d="M-7 590H${x+5} C${x+2} 625 ${x-3} 636 ${x-20} 662 L-7 690Z"/></clipPath></defs>
<g filter="url(#sh)"><path d="${down(far)}" fill="#3b3a1f"/><path d="${down(far)}" fill="url(#g${id})"/></g>
<circle cx="${x}" cy="${y}" r="12" fill="#f3cf7c"/>
<g filter="url(#sh)"><path d="${down(field)}" fill="#5f6030"/></g><g clip-path="url(#c${id})"><path d="${down(field)}" fill="#cb9440"/></g>
<g filter="url(#sh)"><path d="${down(fore)}" fill="#2b2115"/></g>`};
// B: one hill per chapter
const W=[7,4,9,3,5,4,6,8,3,7,5,6,4,8,5,4,6,6];const T=W.reduce((a,b)=>a+b);
const Bv=p=>{const x=X(p);let s="",c=24;const H=[];W.forEach((w,i)=>{const ww=w/T*345;H.push([c,ww,i]);c+=ww});
const h=([c,w,i],k)=>{const top=626-w*.28-(i*7%5),l=c-w*.55,r=c+w*1.5;return `<g filter="url(#sh)"><path d="M${l} 660 C${l+w*.5} ${645} ${c+w*.1} ${top} ${c+w*.45} ${top} C${c+w*.9} ${top} ${r-w*.45} 648 ${r} 660Z" fill="${c+w<x?"#c08a3a":c<x?"#d9a54c":["#4b4b27","#56572c","#45431f"][i%3]}"/></g>`};
H.filter((_,i)=>i%2==0).forEach(q=>s+=h(q));s+=`<circle cx="${x}" cy="617" r="11" fill="#f3cf7c"/>`;H.filter((_,i)=>i%2).forEach(q=>s+=h(q));
return `<defs>${defs}</defs>${s}<g filter="url(#sh)"><path d="${down(fore)}" fill="#2b2115"/></g>`};
// C: light through a tapered cut between two sheets
const C=p=>{const x=X(p),y=yAt(field,x)-9,id="c"+Math.round(p*100);
return `<defs>${defs}<linearGradient id="g${id}" gradientUnits="userSpaceOnUse" x1="0" x2="393" y1="0" y2="0"><stop offset="0" stop-color="#8a5b22"/><stop offset="${x/393}" stop-color="#f0c264"/><stop offset="${x/393+.003}" stop-color="#4d4c28"/><stop offset="1" stop-color="#45441f"/></linearGradient></defs>
<path d="${down(field.replace("M-7 637","M-7 637"))}" fill="url(#g${id})"/><circle cx="${x}" cy="${y}" r="12" fill="#f3cf7c"/>
<g filter="url(#sh)" transform="translate(0,3)"><path d="${down("M-7 640 C10 641 30 641 50 635.5 C71 629 88 627 107 630 C127 633 141 642 163 642.5 C174 642.6 180 641 189 637 C206 629 226 626 247 628.5 C271 632 288 642.5 311 643 C335 643.5 352 635 371 632 C382 630.5 392 630 400 632")}" fill="#2b2115"/></g>`};
let h="";for(const f of [A,Bv,C])for(const p of [.04,.62])h+=`<svg width="860" height="${860*110/393}" viewBox="0 588 393 110" style="background:#1d1610;margin:4px;display:block">${f(p)}</svg>`;
fs.writeFileSync("twist.html",`<div id=screen style="width:868px;background:#000">${h}</div>`);

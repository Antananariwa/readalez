import fs from "node:fs";import {f,rng,noise,spline,smooth,stroke,yAt,petal,place} from "./brush.mjs";import {ENDS,X,LEN,flower,side,bud} from "./plum.mjs";
const C={ground:"#101419",white:"#f1edea",edge:"#dcd6d6",blush:"#dfa3ac",gap:"#6d5d64",ink:"#4a2f38",pink:"#d98a98",calyx:"#8d5561",read:"#d3cec8",un:"#5d646d"};
const HX=237.9;
function clip(id,a,b){return`<clipPath id="${id}"><rect x="${a}" y="0" width="${b-a}" height="80"/></clipPath>`}
function two(d,id){return`<g clip-path="url(#${id}a)" fill="${C.read}"><path d="${d}"/></g><g clip-path="url(#${id}b)" fill="${C.un}"><path d="${d}"/></g>`}
const handle=(y,s=1)=>`<path d="${smooth(Array.from({length:12},(_,k)=>{const t=k/12*6.283;return[HX+Math.cos(t)*11.6,y+Math.sin(t)*(11.2)]}))}" fill="${C.white}" stroke="${C.ground}" stroke-width="4" paint-order="stroke"/>`;
// A: knotted old branch, washed blossoms standing off on short twigs
function A(){const M=[[-6,41,11],[14,38,10],[30,35,8.5],[52,37,8],[74,31,7.4],[100,33,7.6],[121,39,6.6],[150,36,6],[176,31,5.8],[205,35,5.4],[237,37,4.8],[262,33,4.4],[290,36,3.8],[318,31,3.2],[345,33,2.6],[369,28,1.4]];
 let o=clip("Aa",-5,HX)+clip("Ab",HX,400);let d=stroke(M,{seed:4,rough:.2,freq:.22,tight:.32});
 const off=[[0,-12],[3,12],[-1,-14],[0,3],[2,-15],[-2,12],[1,-10],[3,11],[4,-22],[3,12],[2,-12],[-1,11],[2,-13],[0,11],[3,-12],[1,10],[3,-10],[0,0]];let tw="",fl="";
 ENDS.forEach((e,i)=>{const x=X(e),b=yAt(M,x),[dx,dy]=off[i];const px=x+dx,py=b[1]+dy;tw+=stroke([[x-5,b[1],2.6],[x-1,b[1]+dy*.35,1.8],[px,py,1.1]],{seed:i+20});
  const r=8.2+Math.min(4,LEN[i]*.22);if(i<9)fl+=i==4||i==8?side({x:px,y:py,r:r*.95,a:dy<0?-1.2:1.3,seed:i+3,C}):flower({x:px,y:py,r,a:i*1.7,tilt:i,sq:.78+.2*((i*37%10)/10),seed:i+11,C});else fl+=bud({x:px,y:py,r:i==9?4:2.9,a:Math.atan2(dy,dx+.01),seed:i,C,fill:i==9?C.pink:"#a86f7c",cal:"#6d5a63"})});
 return o+two(d+tw,"A")+fl+handle(yAt(M,HX)[1])}
// B: outlined petals, long straight whip with angular breaks
function B(){const M=[[-6,50,7],[40,45,7],[64,46,6],[112,37,6.4],[120,39,5],[178,33,5],[190,35,4.6],[250,36,4],[262,33,4],[320,28,3],[330,30,2.4],[369,24,1.2]];
 let o=clip("Ba",-5,HX)+clip("Bb",HX,400);let d=stroke(M,{seed:9,rough:.14,freq:.3,tight:.12});let fl="";
 ENDS.forEach((e,i)=>{const x=X(e),b=yAt(M,x),dy=i%2?6:-6,r=8+Math.min(4,LEN[i]*.22);if(i<9)fl+=flower({x,y:b[1]+dy,r,a:i*1.3,tilt:i*.8,sq:.86,seed:i+41,mode:"line",C});else fl+=bud({x,y:b[1]+(i%2?-5:5),r:i==9?4:2.8,a:i%2?-1.4:1.4,seed:i,C,fill:"#a86f7c",cal:C.un})});
 return o+two(d,"B")+fl+handle(yAt(M,HX)[1])}
// C: one dry stroke, blossoms as five dabs
function C_(){const M=[[-6,38,9],[40,37,12],[110,35,10],[190,37,8.5],[260,36,7],[330,35,4],[369,34,1.6]];let o=clip("Ca",-5,HX)+clip("Cb",HX,400);let d=stroke(M,{seed:15,rough:.18,freq:.5});
 const R=rng(8);let dry="";for(let k=0;k<46;k++){const x=20+R()*340,b=yAt(M,x),y=b[1]+(R()-.5)*b[2]*.8,l=8+R()*34;dry+=stroke([[x,y,.1],[x+l*.5,y+(yAt(M,x+l*.5)[1]-b[1]),.3+R()*.9],[x+l,y+yAt(M,x+l)[1]-b[1],.1]],{seed:k,rough:.5})}
 let fl="";ENDS.forEach((e,i)=>{const x=X(e),b=yAt(M,x),r=8.5+Math.min(4,LEN[i]*.22),dy=[-9,9,-8,7,-10,9,-9,10,-12][i];if(i<9)fl+=flower({x,y:b[1]+dy,r,a:i*1.3,sq:.92,seed:i+61,mode:"dab",C});else fl+=bud({x,y:b[1]+(i%2?-7:7),r:i==9?3.8:2.6,a:i%2?-1.4:1.4,seed:i,C,fill:C.pink,cal:C.un})});
 return o+two(d,"C")+`<path d="${dry}" fill="${C.ground}"/>`+fl+handle(yAt(M,HX)[1])}
fs.writeFileSync("sk1.html",`<!DOCTYPE html><meta charset=utf-8><style>*{margin:0}body{background:#000}#s{width:980px;background:${C.ground}}svg{display:block;margin-bottom:14px}</style><div id=s>${[A,B,C_].map(g=>`<svg width="980" height="185" viewBox="0 0 393 74">${g()}</svg>`).join("")}</div>`);

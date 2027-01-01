import {thread,spline,rng,f,smooth} from './thread.mjs';
export const C={ground:'#0f172a',sheet:'#18243f',arm:'#1a2745',mid:'#213154',lip:'#3b5080',linen:'#eee4cd',tape:'#e0d4b8',ink:'#141d35',read:'#9aa3b5',soft:'#c3c0b8',dim:'#97a0b3',dark:'#080d1a'};
export const TH={deep:'#7e705a',shade:'#b4a485',body:'#dacdb0',light:'#f1e8d5'};
const T=(p,o)=>thread(p,{c:TH,shadow:C.dark,...o});
// a stout bookbinder's needle, point at 0,0, eye end at L
export const needle=(x,y,a,L=54)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${a})">
<path d="M8 3.4C18 4.600 30 5 ${L-9} 4.600" stroke="${C.dark}" stroke-width="2.6" opacity=".5" fill="none" stroke-linecap="round"/>
<path fill-rule="evenodd" d="M.2.3C4-1 9-1.75 15-1.95C24-2.15 31-2.05 ${L-17}-2.1C${L-11}-2.35 ${L-7}-2.75 ${L-3.4}-2.5C${L+.6}-2.1 ${L+.9} 1.7 ${L-3} 2.35C${L-7} 2.8 ${L-11} 2.3 ${L-17} 2C31 1.95 24 2.05 15 1.8C9 1.6 4 1 .2.3ZM${L-14.6}.05C${L-11.4} 1.15 ${L-7} 1.35 ${L-3.5} 1.05C${L-1.9}.7 ${L-2}-.9 ${L-3.7}-1.2C${L-7}-1.45 ${L-11.5}-1.05 ${L-14.6}.05Z" fill="#8494b6"/>
<path d="M.2.3C4-1 9-1.75 15-1.95C24-2.15 31-2.05 ${L-17}-2.1C${L-11}-2.35 ${L-7}-2.75 ${L-3.4}-2.5C${L-1.9}-2.35 ${L-.9}-1.7 ${L-.5}-.7C${L-1.7}-1.7 ${L-3}-1.75 ${L-6}-1.75C${L-11}-1.6 ${L-14}-.7 ${L-17}-.35C30 .1 12 .35 .2.3Z" fill="#f3f2ec"/></g>`;
export const eye=(x,y,a,L=54,k=L-6)=>{const t=a*Math.PI/180;return[x+Math.cos(t)*k,y+Math.sin(t)*k]};
export const hole=(x,y,r)=>{const j=(r()-.5)*1.1,a=-32+(r()-.5)*18,k=1+(r()-.5)*.16;y+=j;return`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${f(k)})"><path d="M-3.9.2C-2.400-2.500 2.300-2.700 4-.2C2.500 2.500-2.200 2.700-3.900.2Z" fill="#33456d"/><path d="M-3.700.6C-2 2.800 2.300 2.600 3.900-.1C2.600 1.500-1.800 1.900-3.700.6Z" fill="#a3b1d0"/><path d="M-2.900 0C-1.600-1.650 1.600-1.750 3-.2C1.600 1.300-1.500 1.450-2.900 0Z" fill="#03060d"/></g>`};
// Stitch ends, as px of the 345 px bar. They follow the real lengths of Walden's 18 chapters; long chapters take several stitches.
export const ENDS=[20,41.5,61.5,82,99,111,129,140.5,155,169,178,192,207,216.8,229.5,243,261,276,288,305,325,345];
// The bar. pct 0..1
export function bar(pct,{x=24,y=624,w=345,W=6.4,ends=ENDS}={}){const r=rng(11),p=x+w*pct,H=[0,...ends].map(v=>x+v*w/345),done=H.filter(h=>h<=p);let o='';
 H.filter(h=>h>p+3).forEach(h=>o+=hole(h,y,r));
 const r2=rng(5);
 o+=T(spline([[x+1,y+3],[x-3,y+5.5],[x-5.4,y+10],[x-3.6,y+14]]),{w:3.2,pitch:2.7,taper:[0,1],seed:2,fibres:4});
 for(let i=0;i<done.length-1;i++){const a=done[i],b=done[i+1],q=()=>(r2()-.5)*1.1;o+=T(spline([[a+.9,y+2.7+q()],[(a+b)/2,y-.2+q()],[b+.9,y-2.8+q()]]),{w:W*(1+(r2()-.5)*.1),pitch:4.3,seed:i+3,taper:[2.6,2.6],end:[.55,.55]})}
 let h=done.at(-1);
 if(pct>=1)return o+T(spline([[p-1,y-2],[p+2.600,y+1],[p+2,y+6],[p+5,y+10.500]]),{w:3.200,pitch:2.700,taper:[1,1],seed:8,fibres:4});
 // near the right edge the needle leans back over the finished stitches
 const flip=p+58>x+w+14;if(flip){o+=T(spline([[h+.8,y+2.400],[(h+p)/2,y+2.800],[p+.5,y+3]]),{w:3.300,pitch:2.700,taper:[2,0]});h=p-1;o+=`<g transform="translate(${f(2*p)} 0) scale(-1 1)">`}
 const A=-23,L=54,sl=1-pct,E=eye(p,y,A,L,L-5.5),[ex,ey]=E;
 // the working thread: the longer the book still is, the more of it hangs loose
 const loop=[[h+.8,y+2.4],[h*.4+p*.6+1,y+2.6],[p+7,y+5],[p+17+sl,y+10.5+4*sl],[p+31+4*sl,y+13.5+6*sl],[p+45+7*sl,y+7.5+6*sl],[p+51.5+7*sl,y-4+2*sl],[ex+5.5+2*sl,ey+4],[ex+1.5,ey-.3],[ex-1,ey+.2]];
 o+=T(spline(loop),{w:3.3,seed:9,pitch:2.7,taper:[2,1],fibres:2,sh:[.5,1.3]});
 o+=needle(p,y,A,L);
 // the thread comes back through the eye and leaves a short end
 o+=T(spline([[ex+3.4,ey+.6],[ex+.4,ey-.1],[ex-2.8,ey+2.6],[ex-4.2,ey+7],[ex-8,ey+10.5]]),{w:2.8,pitch:2.4,seed:4,taper:[1.5,1],fibres:3,so:.3});
 return flip?o+'</g>':o}

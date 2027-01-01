import {thread,spline,rng,f} from './thread.mjs';import fs from 'fs';
const NEEDLE=(x,y,a,L=54,flip=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(1 ${flip})">
<path d="M1 2.2C14 5 34 5.6 ${L} 5.4" stroke="#070a18" stroke-width="3.4" opacity=".4" fill="none" stroke-linecap="round"/>
<path d="M0 0C5-1 13-2 23-2.3C33-2.6 42-3 ${L-6}-3.1C${L-1}-3.1 ${L+1.4}-1.7 ${L+1.4} 0C${L+1.4} 1.8 ${L-1} 3 ${L-6} 2.9C42 2.7 33 2.4 23 2.1C13 1.8 5 .9 0 0Z" fill="#7f8bb0"/>
<path d="M0 0C5-1 13-2 23-2.3C33-2.6 42-3 ${L-6}-3.1C${L-1}-3.1 ${L+1.4}-1.7 ${L+1.4}-.4C${L-6}-1 32-.1 0 0Z" fill="#e9edf7"/>
<path d="M${L-15}-.1C${L-11}-1.6 ${L-6}-1.5 ${L-3.4}-.2C${L-6} 1.3 ${L-11} 1.3 ${L-15}-.1Z" fill="#141a35"/></g>`;
const X0=24,X1=369,Y=40;
const ends=[20,39,59,79,98,110,129,140,155,169,178,192,207,216,229,243,261,276,288,305,327,345].map(v=>v+X0);
const all=[X0,...ends];
const hole=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="2.1" ry="1.5" transform="rotate(-35 ${x} ${y})" fill="#060818"/><path d="M${x-1.9} ${y+1.5}q2.2 1.1 4-1.4" stroke="#7c87b4" stroke-width=".8" fill="none" stroke-linecap="round"/>`;
function A(p){let o='';all.filter(x=>x>p).forEach(x=>o+=hole(x,Y));
 const done=all.filter(x=>x<=p);const r=rng(5);for(let i=0;i<done.length-1;i++){const a=done[i],b=done[i+1];o+=thread(spline([[a+.8,Y+2.6+r()*.6],[(a+b)/2,Y-.6+r()*.8],[b+.6,Y-2.8-r()*.6]]),{w:6.6,seed:i+3,taper:[3,3]})}
 return o+loop(done.at(-1),p)}
function loop(h,p){const ex=p+44,ey=Y-20;return thread(spline([[h+.8,Y+2.4],[(h+p)/2+2,Y+1.5],[p+8,Y+7],[p+26,Y+17],[p+47,Y+10],[p+53,Y-8],[ex+2,ey-1],[ex-2,ey+2.5]]),{w:5,seed:9,taper:[3,2],fibres:5})+NEEDLE(p,Y,-25)}
function B(p){let o='';all.filter(x=>x>p).forEach(x=>o+=hole(x,Y));const done=all.filter(x=>x<=p);
 for(let i=done.length-2;i>=0;i--){}for(let i=0;i<done.length-1;i++){const a=done[i],b=done[i+1],d=b-a;o+=thread(spline([[a+1,Y],[a+d*.35,Y-4.6],[b-1,Y-4],[b+3.4,Y+.2],[b-1,Y+4.4],[a+d*.35,Y+4.6],[a+1,Y+.6]]),{w:4,seed:i,taper:[2,2],so:.4})}
 return o+loop(done.at(-1),p)}
function C(p){let o='';const pr=[];for(let i=0;i<all.length-1;i++)pr.push([all[i],all[i+1]]);all.filter(x=>x>p).forEach(x=>o+=hole(x,Y));
 pr.filter(q=>q[1]<=p).forEach(([a,b],i)=>{const m=i%2;if(m)o+=`<path d="M${a+3} ${Y}Q${(a+b)/2} ${Y+1} ${b-3} ${Y}" stroke="#39436f" stroke-width="5" fill="none" stroke-linecap="round"/>`;else o+=thread(spline([[a,Y+.5],[(a+b)/2,Y-1.8],[b,Y+.4]]),{w:8,seed:i+1,taper:[4,4]})});
 return o+`<g>${loop(all.filter(x=>x<=p).at(-1),p)}</g>`}
const row=(fn,p,y)=>`<g transform="translate(0 ${y})">${fn(p)}</g>`;let y=0,s='';for(const fn of[A,B,C])for(const p of[37.8,237.9]){s+=row(fn,p,y);y+=72}
fs.writeFileSync('sk1.html',`<body style="margin:0;background:#11162e"><svg id="s" width="980" height="${y*2.5}" viewBox="0 0 392 ${y}">${s}</svg>`);

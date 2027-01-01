import {f,rng,noise,spline,smooth,stroke,yAt,petal,place} from "./brush.mjs";
export const ENDS=[23.9,28.8,32,37.6,40.8,45.2,49.2,51.1,60.5,62.85,67,71.5,76.9,81.3,84.9,89.7,95.6,100];
export const X=p=>24+3.45*p;
export const LEN=ENDS.map((e,i)=>e-(ENDS[i-1]||0));
let uid=0;
export function flower({x,y,r,a=0,tilt=0,sq=1,seed=1,open=1,mode="wash",C}){
  const R=rng(seed),j=()=>R()*2-1;const id="p"+(++uid);let o="";
  const order=[0,2,4,1,3];const pet=[];
  for(const i of order){const an=a+i*Math.PI*2/5+j()*.13;const l=1+j()*.1,w=(1.12+j()*.12);pet.push(smooth(place(petal(j,l,w),{x,y,a:an,s:r*open,tilt,sq})))}
  if(mode=="line"){o+=pet.map(d=>`<path d="${d}" fill="${C.ground}" stroke="${C.white}" stroke-width=".85"/>`).join("")}
  else if(mode=="dab"){for(const i of order){const an=a+i*Math.PI*2/5+j()*.16,p=place([[.56,0]],{x,y,a:an,s:r,tilt,sq})[0];const q=rng(seed+i*7),n=10,pts=[];for(let k=0;k<n;k++){const t=k/n*6.283;const rr=r*.4*(1+(q()-.5)*.22);pts.push([p[0]+Math.cos(t)*rr,p[1]+Math.sin(t)*rr*sq])}o+=`<path d="${smooth(pts)}" fill="${C.white}" opacity="${f(.72+q()*.28)}"/>`}}
  else{o+=`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"><stop offset=".1" stop-color="${C.blush}"/><stop offset=".62" stop-color="${C.white}"/><stop offset="1" stop-color="${C.edge}"/></radialGradient>`;
    o+=pet.map(d=>`<path d="${d}" fill="url(#${id})" stroke="${C.gap}" stroke-width=".45"/>`).join("")}
  // stamens
  const n=mode=="dab"?5:9;const sc=mode=="wash"?C.ink:C.white;let lines="",dots="";
  for(let i=0;i<n;i++){const an=a+.3+i*6.283/n+j()*.25,l=.42+R()*.2;const p=place([[.06,0],[l*.55,j()*.05],[l,j()*.07]],{x,y,a:an,s:r,tilt,sq});
    if(mode!="dab")lines+=`M${f(p[0][0])} ${f(p[0][1])}Q${f(p[1][0])} ${f(p[1][1])} ${f(p[2][0])} ${f(p[2][1])}`;dots+=`<circle cx="${f(p[2][0])}" cy="${f(p[2][1])}" r="${f(r*(.05+R()*.025))}"/>`}
  if(mode=="dab")o+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r*.14)}" fill="${C.pink}"/>`;
  else o+=`<path d="${lines}" fill="none" stroke="${sc}" stroke-width="${f(r*.045)}" stroke-linecap="round"/><g fill="${sc}">${dots}</g><circle cx="${f(x)}" cy="${f(y)}" r="${f(r*.09)}" fill="${C.pink}"/>`;
  return o}
export function side({x,y,r,a=-1.57,seed=1,C}){ // flower seen from the side; a = direction it faces
  const R=rng(seed),j=()=>R()*2-1;const id="p"+(++uid);let o=`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(x)}" cy="${f(y)}" r="${f(r*1.3)}"><stop offset=".1" stop-color="${C.blush}"/><stop offset=".7" stop-color="${C.white}"/><stop offset="1" stop-color="${C.edge}"/></radialGradient>`;
  for(const [da,l,w] of [[-.35,1.12,.8],[.42,1.08,.8],[-.95,1.02,.92],[.98,.98,.95],[.06,.98,1.12]])o+=`<path d="${smooth(place(petal(j,l,w),{x,y,a:a+da,s:r}))}" fill="url(#${id})" stroke="${C.gap}" stroke-width=".45"/>`;
  // calyx
  const cal=[[-.18,-.14],[.02,-.34],[.2,-.3],[.3,-.12],[.34,.02],[.28,.17],[.16,.33],[0,.3],[-.2,.12]];
  o+=`<path d="${smooth(place(cal,{x,y,a,s:r}))}" fill="${C.calyx}"/>`;return o}
export function bud({x,y,r,a=-1.57,seed=1,C,fill,cal}){const R=rng(seed),k=v=>v*(1+(R()-.5)*.16);
  const b=[[-.7,-.45],[0,k(-.98)],[k(.75),k(-.72)],[k(1.1),k(.02)],[k(.72),k(.74)],[0,k(.95)],[-.7,.45]],c=[[-1.25,-.18],[-.75,-.8],[-.1,-1.02],[.16,-.55],[-.12,-.2],[.22,.05],[-.1,.35],[.12,.75],[-.2,1],[-.8,.75],[-1.25,.18]];
  return`<path d="${smooth(place(b,{x,y,a,s:r}))}" fill="${fill}"/><path d="${smooth(place(c,{x,y,a,s:r}))}" fill="${cal}"/>`}

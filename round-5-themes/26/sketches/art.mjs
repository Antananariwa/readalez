// The drawing: water, lanterns, reflections, reader's light.
export const C={night:'#180d1a',sheet:'#291929',panel:'#382238',arm:'#231423',crease:'#6d4a62',cream:'#f9ead6',read:'#a88fa0',soft:'#c9b0b6',amber:'#f2a94b',ember:'#c8642c',flame:'#ffe3a1',dark:'#6a4a69',darkSide:'#49304b',line:'#7d5b79'};
export const L=[28.9,6,3.9,6.4,3.9,5.2,4.7,2.4,10.5,2.75,4.6,4.9,5.7,5.6,3.9,5.9,7.6,5.9];
const T=L.reduce((a,b)=>a+b);let c=0;const ends=L.map(l=>(c+=l)/T);
export const rng=s=>{s=Math.imul(s,2654435761)|0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const f=n=>String(+(+n).toFixed(2)),wob=(r,a)=>(r()-.5)*2*a;
export const X0=24,W=345,Y=629;
export const defs=`<radialGradient id="lit" cx=".5" cy=".78" r=".95"><stop offset="0" stop-color="#fff1c2"/><stop offset=".3" stop-color="#ffd07a"/><stop offset=".68" stop-color="#f0a045"/><stop offset="1" stop-color="#cf6d30"/></radialGradient><linearGradient id="dim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#755273"/><stop offset="1" stop-color="#5a3e5a"/></linearGradient>`;
// one folded paper light: two faces, soft bulging sides, a sagging lip
export function lantern(x,y,w,h,seed,lit){const r=rng(seed),a=w*.055,hw=w/2,lean=wob(r,.07)*w,tp=.72+r()*.3,bt=.9+r()*.1;
 const p=(x,y)=>[x,y],TL=p(x-hw*tp+lean,y-h+wob(r,a*1.4)),TR=p(x+hw*tp+lean,y-h+wob(r,a*1.4)),BR=p(x+hw*bt,y+wob(r,a*.3)),BL=p(x-hw*bt,y+wob(r,a*.3));
 const bl=w*(.05+r()*.09),br=w*(.05+r()*.09),q=.42+r()*.2;
 const ctl=(A,B,d)=>[A[0]+(B[0]-A[0])*q+d,A[1]+(B[1]-A[1])*q],l=ctl(TL,BL,-bl),ri=ctl(TR,BR,br),P=v=>f(v[0])+' '+f(v[1]);
 const sag=w*(.05+r()*.05);
 const body=`M${P(TL)}Q${f((TL[0]+TR[0])/2)} ${f((TL[1]+TR[1])/2+sag)} ${P(TR)}Q${P(ri)} ${P(BR)}Q${f(x)} ${f(y+w*.13)} ${P(BL)}Q${P(l)} ${P(TL)}Z`;
 const left=r()<.45,k=.24+r()*.16,A=left?TL:TR,Z=left?BL:BR,m=left?l:ri,s=left?1:-1,wt=TR[0]-TL[0],wb=BR[0]-BL[0];
 const ft=[A[0]+s*wt*k,A[1]+sag*.75],fb=[Z[0]+s*wb*k,Z[1]+w*.055];
 const side=`M${P(A)}L${P(ft)}Q${f((ft[0]+fb[0])/2-s*w*.03)} ${f((ft[1]+fb[1])/2)} ${P(fb)}L${P(Z)}Q${P(m)} ${P(A)}Z`;
 return lit?`<path d="${body}" fill="url(#lit)"/><path d="${side}" fill="#b14c1f" opacity=".4"/>`:`<path d="${body}" fill="url(#dim)"/><path d="${side}" fill="#3a243d" opacity=".62"/>`}
const sliver=(x,y,l,t,tilt,sk)=>`M${f(x-l)} ${f(y+tilt)}C${f(x-l*.5)} ${f(y-t+tilt*.5)} ${f(x+l*(.2+sk))} ${f(y-t)} ${f(x+l)} ${f(y-tilt)}C${f(x+l*.4)} ${f(y+t-tilt*.4)} ${f(x-l*(.3-sk))} ${f(y+t)} ${f(x-l)} ${f(y+tilt)}Z`;
// the light on the water: a joined pool under the paper, then it breaks up
export function reflection(x,y,w,seed,cols=['#ffcf7d','#f2a94b','#dc8636','#bd652d','#95482c']){const r=rng(seed+500),k=w/11,sd=r()<.5?1:-1;let o='';
 const h=.9*k;
 let d=h+1.5*k;const n=w>13?6:w<9?4:5;
 for(let i=0;i<n;i++){const l=w*[.52,.36,.44,.27,.3,.12][i]*(.8+r()*.4),s=i%2?-sd:sd;o+=`<path d="${sliver(x+s*w*(.05+r()*.09),y+d,l,Math.max(.62,k*(1.15-i*.13)),wob(r,.28),wob(r,.2))}" fill="${cols[Math.min(4,i)]}" opacity="${f(1-i*.13)}"/>`;d+=k*(2.05+i*.5+r()*.8)}return o}
export const width=l=>3.6+Math.sqrt(l)*2.6;
export function place(p,gap=13.8){const x=X0+W*p,ws=L.map(width),pos=ends.map(e=>X0+W*e),n=pos.filter(v=>v<=x+.01).length,g=1.1;
 let lim=x-gap;for(let i=n-1;i>=0;i--){pos[i]=Math.min(pos[i],lim-ws[i]/2);lim=pos[i]-ws[i]/2-g}
 lim=x+gap;for(let i=n;i<18;i++){pos[i]=Math.max(pos[i],lim+ws[i]/2);lim=pos[i]+ws[i]/2+g}
 lim=Math.min(391,Math.max(X0+W+1,x+gap+ws[17]));for(let i=17;i>=n;i--){pos[i]=Math.min(pos[i],lim-ws[i]/2);lim=pos[i]-ws[i]/2-g}
 return{x,n,pos,ws}}
// a water line with slow swells; drawn whole and cut at the reader, so it never jumps
function surface(t,seed,grow){const r=rng(seed),pts=[];for(let q=X0;q<X0+W-14;q+=20+r()*24)pts.push(q);pts.push(X0+W);
 const th=pts.map((q,i)=>(i==0||i==pts.length-1?.06:.72+r()*.5)*t),dy=pts.map(()=>wob(r,.45));
 const run=(P,s)=>P.map((q,i)=>{if(!i)return s+f(q[0])+' '+f(q[1]);const b=P[i-1],m=(b[0]+q[0])/2;return`C${f(m)} ${f(b[1])} ${f(m)} ${f(q[1])} ${f(q[0])} ${f(q[1])}`}).join('');
 return run(pts.map((q,i)=>[q,Y+dy[i]-th[i]]),'M')+run(pts.map((q,i)=>[q,Y+dy[i]+th[i]]).reverse(),'L')+'Z'}
export function water(p,grab=true){const{x,n,pos,ws}=place(p,grab?13.8:1);let o=`<defs>${defs}<clipPath id="past"><rect x="0" y="560" width="${f(x)}" height="140"/></clipPath><clipPath id="ahead"><rect x="${f(x)}" y="560" width="400" height="140"/></clipPath><linearGradient id="wake" gradientUnits="userSpaceOnUse" x1="24" y1="0" x2="${f(Math.max(x,60))}" y2="0"><stop offset="0" stop-color="#b9592b"/><stop offset=".6" stop-color="#dc8437"/><stop offset="1" stop-color="#f6bb62"/></linearGradient><radialGradient id="pool"><stop offset="0" stop-color="#e08a3c" stop-opacity=".2"/><stop offset=".55" stop-color="#c8642c" stop-opacity=".08"/><stop offset="1" stop-color="#c8642c" stop-opacity="0"/></radialGradient></defs>`;
 if(n){const a=pos[0]-20,b=x;o+=`<ellipse cx="${f((a+b)/2)}" cy="${Y+4}" rx="${f((b-a)/2+34)}" ry="29" fill="url(#pool)"/>`}
 pos.forEach((q,i)=>{if(i<n)o+=reflection(q,Y+1.6,ws[i],i+3)});
 o+=`<path d="${surface(1.5,21)}" fill="${C.line}" clip-path="url(#ahead)"/>`;if(x>46||!grab)o+=`<path d="${surface(2.5,34)}" fill="url(#wake)" clip-path="url(#past)"/>`;
 pos.forEach((q,i)=>{const r=rng(i*7+2);const h=ws[i]*(1.1+r()*.3),t=wob(r,4.2),dy=wob(r,.7);o+=`<g transform="rotate(${f(t)} ${f(q)} ${Y})">${lantern(q,Y+1.2+dy,ws[i],h,i*13+4,i<n)}</g>`});
 if(!grab)return o;
 // the reader: the one round light
 o+=`<circle cx="${f(x)}" cy="${Y-1}" r="12.8" fill="${C.night}"/><circle cx="${f(x)}" cy="${Y-1}" r="10.8" fill="${C.cream}"/>`;
 o+=`<path d="${sliver(x-.6,Y+14.4,8.4,1.05,.2,.1)}" fill="${C.cream}" opacity=".7"/><path d="${sliver(x+.9,Y+18,5,.9,-.2,0)}" fill="${C.cream}" opacity=".45"/><path d="${sliver(x-.3,Y+21.2,2.3,.7,.1,.1)}" fill="${C.cream}" opacity=".28"/>`;
 return o}

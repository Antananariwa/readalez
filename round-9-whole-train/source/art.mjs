import {rng,curve,stroke,lerp,mix,ridge} from './lib.mjs';
const f=n=>+(+n).toFixed(2);
// the light through one book: dusk -> night -> first light -> dawn
const K=[
 {p:0,  top:'#241c33',a:'#35284a',b:'#5b4162',low:'#8f5f6d',far:'#74516c',hill:'#4c395c',mid:'#352a49',land:'#1f1930',cl:'#4a3859',gl:[1.12,0],star:0},
 {p:.42,top:'#201b33',a:'#2a233f',b:'#3a3053',low:'#4a3c5f',far:'#41355a',hill:'#362c4c',mid:'#2a2340',land:'#1b172b',cl:'#2d2748',gl:[.1,.12],star:1},
 {p:.68,top:'#211b34',a:'#312746',b:'#503d61',low:'#74536f',far:'#5a4369',hill:'#423356',mid:'#302745',land:'#1d172c',cl:'#3e3152',gl:[0,1.05],star:.55},
 {p:1,  top:'#2a2440',a:'#463a5c',b:'#7d6079',low:'#b98587',far:'#80647f',hill:'#5b4a69',mid:'#3f3453',land:'#221c34',cl:'#5f4c6b',gl:[0,1.25],star:0}];
export function hour(p){let i=0;while(i<K.length-2&&p>K[i+1].p)i++;const a=K[i],b=K[i+1],t=(p-a.p)/(b.p-a.p),o={};
 for(const k in a)o[k]=typeof a[k]=='string'?mix(a[k],b[k],t):Array.isArray(a[k])?a[k].map((v,j)=>lerp(v,b[k][j],t)):lerp(a[k],b[k],t);return o}
// chapter starts of Walden as shares of the book, from the times on the screen
export function water(r,x,y,l,w,c,o){const n=Math.round(l/8),t=[],b=[];for(let i=0;i<=n;i++){const u=i/n,e=Math.pow(Math.sin(Math.PI*u),1.25),xx=x+l*u+(i%n?(r()-.5)*3:0);t.push([xx,y-w*.5*e*(.6+.6*r())]);b.push([xx,y+w*.6*e*(.5+.8*r())])}return `<path d="${curve([...t,...b.reverse()],true)}" fill="${c}" opacity="${o}"/>`}
export const chapters=[0,.24,.29,.324,.382,.42,.465,.505,.524,.604,.6284,.67,.711,.759,.804,.836,.888,.954];
export const px=p=>24+345*p;
// a cloud: a spine of short dabs, dark above, lit from the glow below
function cloud(r,h,x,y,l,w,g){let a='',b='';const n=Math.round(l/7);
 for(let i=0;i<n;i++){const u=i/(n-1),e=Math.sin(Math.PI*(.08+.86*u)),xx=x+l*u+(r()-.5)*6,yy=y+Math.sin(u*5+x)*w*.25;
  a+=stroke(r,xx-9,yy-w*.25*r(),14+r()*16,w*e*(.55+.5*r()),mix(h.cl,h.a,r()*.45),.62);
  const cx=xx,q=Math.max(g[0]*Math.exp(-(((cx-52)/125)**2)),g[1]*Math.exp(-(((cx-372)/120)**2)))*(.45+.55*(y-6)/22);
  if(q>.12&&r()<.8)b+=stroke(r,xx-8,yy+w*e*.38+r()*.5,12+r()*17,.5+w*e*.28*r(),mix(g[0]>g[1]?'#c8766f':'#b8768a',g[0]>g[1]?'#f4b48a':'#efb3a0',Math.min(1,q*(.5+.7*r()))),Math.min(.9,q*1.05))}
 return a+b}
// things that stand at a chapter: farm, barn, trees. Lit window once the chapter is read.
const T1=(x,h)=>`M${f(x-.8)} .5C${f(x-1.1)} ${f(-h*.45)} ${f(x-.5)} ${f(-h*.85)} ${f(x+.1)} ${f(-h)}C${f(x+.7)} ${f(-h*.8)} ${f(x+1)} ${f(-h*.4)} ${f(x+.7)} .5Z`;
const B1=(x,w)=>`M${f(x-w)} .5C${f(x-w*1.15)} ${f(-w*.7)} ${f(x-w*.5)} ${f(-w*1.25)} ${f(x-w*.1)} ${f(-w*1.1)}C${f(x+w*.4)} ${f(-w*1.5)} ${f(x+w*1.1)} ${f(-w*.7)} ${f(x+w)} .5Z`;
const H1=(x,w,h,m)=>`M${f(x)} .5L${f(x+.05)} ${f(-h)}L${f(x+w*m)} ${f(-h*1.75)}L${f(x+w+.25)} ${f(-h*.95)}L${f(x+w)} .5Z`;
// [shapes, windows x,y,size]
const farm=[
 [H1(-4,5.4,2.5,.35)+H1(1,3.6,1.7,.6)+T1(6,6.6),[[-2.6,-1.9,1.15],[2.6,-1.2,.8]]],
 [B1(-3.2,1.9)+H1(-1.2,3.3,1.9,.5),[[.1,-1.4,1]]],
 [H1(-2,4.6,2,.55),[[.9,-1.5,1]]],
 [T1(-3.2,5)+T1(-1.9,6.1)+H1(-.8,3,1.7,.4),[[.6,-1.2,.9]]],
 [H1(-3.4,3.1,2.2,.5)+B1(1.6,1.5),[[-2.3,-1.6,1]]],
 [H1(-5,6.4,1.8,.28)+B1(3.2,2.2),[[-3.6,-1.2,.85],[-.7,-1.2,.85]]],
 [H1(-1.4,3.6,2.7,.45)+T1(3.6,4.2),[[.3,-2,1]]],
 [B1(-2.4,1.3)+H1(-.9,2.7,1.6,.6),[[.2,-1.1,.85]]],
 [H1(-2.6,4.2,2.1,.4),[[-1.4,-1.5,.95]]],
 [T1(-4.4,4.6)+H1(-3,5,2.3,.6)+B1(4,1.6),[[-.3,-1.7,1.05]]],
 [B1(-2,1.7)+B1(1,2.1)+H1(2.6,2.8,1.7,.5),[[3.5,-1.2,.9]]],
 [H1(-2,3.4,2.4,.5)+T1(-3.4,5.8),[[-.8,-1.7,1]]],
 [H1(-3,4.4,1.8,.7),[[-1.9,-1.3,.9],[-.2,-1.3,.8]]],
 [T1(-2.4,3.8)+H1(-1.2,3,2,.4)+T1(3,6.4),[[0,-1.4,.95]]],
 [B1(-3,2.3)+H1(-.8,3.8,2.2,.5),[[.9,-1.6,1]]],
 [H1(-1.6,3,1.7,.5),[[-.3,-1.2,.85]]],
 [H1(-4,5.2,2.3,.4)+T1(2.8,5.2)+T1(4.1,6.3),[[-2.4,-1.7,1.05]]],
 [B1(-3.4,1.6)+H1(-1.6,4.4,2.6,.5)+H1(2.6,2.4,1.5,.5),[[.4,-1.9,1.15]]]];
const FX=[-14,1.5,-2,2.5,-1.5,1,-2.4,2,0,-1,2.4,-2,1.5,-2.8,1,-1.6,3,0],FY=[.5,-.2,.35,-.5,.4,0,-.55,.3,-.3,.45,-.1,-.6,.4,0,-.4,.35,-.2,.4],FS=[1.12,.8,.98,.72,.95,.85,.7,1,.8,.95,.86,.7,1,.82,.74,1,.85,1.05];

const B='#130f1f',L='#ffc48e',H='#ffe2bd';
// one coach of draft 22's train, of any length; nose = the front of the train
function coach(r,a,b,rim,lit,nose){const m=(a+b)/2,e=nose?b-5.6:b-1.7;let s='',w='';
 const end=nose?`C${f(b-3)} -9.8 ${f(b-1.5)} -8.9 ${f(b-.7)} -6.8C${f(b-.1)} -5.1 ${f(b+.1)} -3.2 ${f(b)} -1.9Z`:`C${f(b-.5)} -9.9 ${f(b-.1)} -9.3 ${f(b)} -8.2C${f(b+.2)} -6.4 ${f(b+.2)} -4 ${f(b)} -1.9Z`;
 s+=`<path d="M${f(a)} -1.9C${f(a-.3)} -4 ${f(a-.2)} -6.6 ${f(a+.1)} -8.1C${f(a+.4)} -9.4 ${f(a+1)} -9.9 ${f(a+2.2)} -10C${f(lerp(a,m,.7))} -10.4 ${f(lerp(b,m,.7))} -10.4 ${f(e)} -10${end}" fill="${B}"/>`;
 s+=`<path d="M${f(a+1.8)} -9.95C${f(lerp(a,m,.7))} -10.5 ${f(lerp(b,m,.7))} -10.45 ${f(e-.2)} -9.95C${f(lerp(b,m,.7))} -10.15 ${f(lerp(a,m,.7))} -10.2 ${f(a+1.8)} -9.95Z" fill="${rim}"/>`;
 const x0=a+1.7,x1=b-(nose?4.2:1.7),n=Math.max(1,Math.round((x1-x0+.8)/3.72)),p=(x1-x0+.8)/n;
 for(let i=0;i<n;i++){const q=x0+i*p+(r()-.5)*.25,ww=p-.8+(r()-.5)*.2,k=r(),on=k<.2?H:k<.68?L:k<.85?mix(L,H,.5):k<.94?mix(L,B,.3):mix(L,B,.55),l=lit(q+ww/2);
  w+=`<path d="M${f(q)} -7.6C${f(q)} -8 ${f(q+.2)} -8.2 ${f(q+.6)} -8.2L${f(q+ww-.6)} -8.25C${f(q+ww-.2)} -8.2 ${f(q+ww)} -8 ${f(q+ww)} -7.6L${f(q+ww+.04)} -5.05L${f(q+.04)} -5Z" fill="${l?on:'#3a2f4c'}"/>`}
 if(nose)w+=`<path d="M${f(b-3.9)} -8.1C${f(b-2.8)} -7.9 ${f(b-2.3)} -7.2 ${f(b-1.9)} -6.3L${f(b-1.5)} -5.1L${f(b-3.9)} -5Z" fill="${lit(b-3)?mix(L,B,.45):'#3a2f4c'}"/>`;
 for(const c of b-a<15?[m]:[a+5.2,b-(nose?6:5.2)])s+=`<path d="M${f(c-2.9)} -2.2H${f(c+2.9)}L${f(c+2.4)} -.75H${f(c-2.4)}Z" fill="${B}"/><circle cx="${f(c-1.7)}" cy="-.95" r=".95" fill="${B}"/><circle cx="${f(c+1.7)}" cy="-.95" r=".95" fill="${B}"/>`;
 return[s,w]}
// the whole train: 'long' comes in from the left and ends at the place; 'book' is one coach per chapter
export function wholeTrain(p,h,mode){const r=rng(7),x=px(p),rim=mix(h.low,'#ffd0ac',.45),cs=[];
 if(mode=='book'){chapters.forEach((c,i)=>cs.push([px(c)+(i?.6:0),px(chapters[i+1]??1)-.6]));cs.push([px(1)+.6,px(1)+19,1])}
 else{let b=x;for(let i=0;b>-70;i++){cs.push([b-30.6,b,!i]);b-=31.8}}
 const lit=mode=='book'?q=>q<x:()=>1;let s='',w='';
 cs.forEach(([a,b,n])=>{const[c,d]=coach(r,a,b,rim,lit,n);s+=c;w+=d});
 const t=[...cs].sort((a,b)=>a[0]-b[0]);for(let i=1;i<t.length;i++)s+=`<path d="M${f(t[i-1][1]-.4)} -3H${f(t[i][0]+.4)}" stroke="${B}" stroke-width="1.4"/>`;
 const nose=mode=='book'?px(1)+19:x;
 return{body:s+w+`<ellipse cx="${f(nose-.7)}" cy="-3.3" rx=".55" ry=".7" fill="#fff0d8"/>`,wins:w,nose}}
// the whole strip, 393 x 64; it starts on the plain colour of the page and ends on the plain colour of the land
export function art(p,mode,water2=false,{id='a',land}={}){const h=hour(p),r=rng(23),x=px(p),T=42,g=h.gl;
 let o=`<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${h.top}"/><stop offset=".18" stop-color="${mix(h.top,h.a,.7)}"/><stop offset=".42" stop-color="${mix(h.a,h.b,.55)}"/><stop offset=".62" stop-color="${h.b}"/><stop offset=".95" stop-color="${h.low}"/></linearGradient>`;
 const gl=(n,cx,c1,c2,op)=>`<radialGradient id="${id}${n}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${cx} 37) scale(205 27)"><stop offset="0" stop-color="${c1}" stop-opacity="${f(Math.min(1,op))}"/><stop offset=".22" stop-color="${mix(c1,c2,.45)}" stop-opacity="${f(Math.min(1,op*.86))}"/><stop offset=".55" stop-color="${c2}" stop-opacity="${f(Math.min(1,op*.42))}"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient>`;
 o+=gl('w',52,'#f3b48c','#b9666f',g[0])+gl('e',372,'#f0b6a2','#a96a86',g[1])
 +`<linearGradient id="${id}r"><stop offset="0" stop-color="#e9a47c"/><stop offset="1" stop-color="#ffcf9f"/></linearGradient><radialGradient id="${id}l"><stop offset="0" stop-color="#ffbd85" stop-opacity=".5"/><stop offset="1" stop-color="#ffbd85" stop-opacity="0"/></radialGradient><filter id="${id}b" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="1.1 .42"/></filter></defs>`;
 o+=`<rect width="393" height="50" fill="url(#${id}s)"/>`;
 if(g[0]>.02)o+=`<rect width="393" height="50" fill="url(#${id}w)"/>`;if(g[1]>.02)o+=`<rect width="393" height="50" fill="url(#${id}e)"/>`;
 if(h.star>.05)for(const[a,b,c]of[[31,12,.55],[74,17.5,.4],[88,9.5,.7],[143,14,.45],[171,20,.35],[196,8.5,.5],[262,12.5,.6],[318,9.6,.4]])o+=`<circle cx="${a}" cy="${b}" r="${c}" fill="#f3dfe0" opacity="${f(h.star*.8)}"/>`;
 // clouds, placed by hand: a long bank, a broken one, small ones low by the horizon
 o+=`<g filter="url(#${id}b)">`+[[-20,16,120,3.2],[70,21,96,3.6],[186,14.5,70,2.2],[232,19.5,182,3.8],[330,13,96,2.4],[8,26.5,74,2.2],[118,28,60,1.6],[296,26.5,118,2.4],[205,27.5,44,1.4]].map(c=>cloud(r,h,...c,g)).join('')+`</g>`;
 o+=`<path d="${ridge(r,[[-5,33.4],[34,32.4],[70,33.6],[104,32],[150,33],[186,30.6],[214,27.4],[231,26.2],[250,27.6],[282,31],[322,32.6],[352,31.2],[400,33]],50,.18)}" fill="${h.far}"/>`;
 o+=`<path d="${ridge(r,[[-5,33.8],[26,34.6],[58,36.4],[110,35],[142,33.6],[176,35.2],[240,35.8],[290,34.4],[330,33.4],[362,35],[400,34.2]],50,.2)}" fill="${h.hill}"/>`;
 // mist lying between the hill and the plain
 o+=`<g filter="url(#${id}b)">`+[[10,36.6,90],[150,37,120],[250,36.4,110]].map(([a,b,l])=>stroke(r,a,b,l,1.5,mix(h.far,h.low,.6),.55)).join('')+`</g>`;
 o+=`<path d="${ridge(r,[[-5,38.6],[60,38.2],[130,38.9],[210,38.1],[300,38.7],[400,38.3]],52,.22,6)}" fill="${h.mid}"/>`;
 const dark=mix(h.mid,'#120e1c',.55);
 const tr=wholeTrain(p,h,mode),nx=tr.nose;
 if(mode!='book')chapters.forEach((c,i)=>{const e=chapters[i+1]??1,X=px((c+e)/2)+FX[i],Y=39.3+FY[i],read=p>=e,s=FS[i],[d,w]=farm[i];if(X<nx+9)return;
  o+=`<g transform="translate(${f(X)} ${f(Y)}) scale(${s})"><path d="${d}" fill="${dark}"/>${read?w.map(([a,b,z],j)=>(j?'':`<circle cx="${f(a+z/2)}" cy="${f(b+z/2)}" r="4.4" fill="url(#${id}l)"/>`)+`<path d="M${a} ${b}L${f(a+z)} ${f(b-.05)}L${f(a+z*.98)} ${f(b+z*1.1)}L${a} ${f(b+z*1.15)}Z" fill="${j?'#f3b27f':'#ffd5a4'}"/>`).join(''):''}</g>`});
 const L=land||h.land;
 o+=`<path d="${ridge(r,[[-5,43.2],[70,42.6],[150,43],[250,42.5],[330,43],[400,42.7]],64,.1,16)}" fill="${L}"/>`;
 if(water2){o+=`<linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(h.b,L,.25)}"/><stop offset=".45" stop-color="${mix(h.a,L,.5)}"/><stop offset="1" stop-color="${L}"/></linearGradient><linearGradient id="${id}f" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="43" y2="60"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}k" maskUnits="userSpaceOnUse" x="-9" y="43" width="411" height="21"><rect x="-9" y="43" width="411" height="21" fill="url(#${id}f)"/></mask><filter id="${id}q" x="-5%" y="-60%" width="110%" height="220%"><feGaussianBlur stdDeviation=".7 1.5"/></filter>`;
  o+=`<rect y="42.3" width="393" height="21.7" fill="url(#${id}m)"/>`;
  for(const s of['w','e'])if(g[s=='w'?0:1]>.02)o+=`<g mask="url(#${id}k)"><rect y="43" width="393" height="21" fill="url(#${id}${s})" opacity=".5"/></g>`}
 // water lying in the fields keeps a little of the sky
 for(const[a,b,l,w]of[[14,49.2,62,1.1],[52,52.4,84,1.5],[92,47.6,40,.7],[168,50.6,58,.9],[246,48.4,46,.8],[286,52,92,1.5],[338,49,44,1]]){const q=Math.max(g[0]*Math.exp(-(((a+l/2-52)/110)**2)),g[1]*Math.exp(-(((a+l/2-372)/110)**2)));
  o+=water(r,a,b,l,w*1.15,mix(mix(L,h.b,.55),g[0]>g[1]?'#d98f7c':'#c98e95',Math.min(.75,q*.7)),.8)}
 // the line: bright where you have been, waiting where you have not
 const y=u=>T+.35*Math.sin(u/47)+.2*Math.sin(u/19);const seg=(a,b)=>{const q=[];for(let u=a;u<b;u+=14)q.push([u,y(u)]);q.push([b,y(b)]);return curve(q)};
 o+=`<path d="${mode=='book'?seg(-5,24.5):''}${seg(x,393)}" stroke="${mix(h.low,'#8c7490',.75)}" stroke-width="1.5" fill="none"/>`;
 o+=`<linearGradient id="${id}t" gradientUnits="userSpaceOnUse" x1="${f(x-1.5)}" x2="${f(x+.5)}" y1="0" y2="0"><stop offset="0" stop-color="#ffc794"/><stop offset="1" stop-color="#ffc794" stop-opacity="0"/></linearGradient><linearGradient id="${id}h" gradientUnits="userSpaceOnUse" x1="${f(nx)}" x2="${f(nx+44)}" y1="0" y2="0"><stop offset="0" stop-color="#ffe0bb" stop-opacity=".34"/><stop offset="1" stop-color="#ffe0bb" stop-opacity="0"/></linearGradient>`;
 {const up=[],dn=[],e=x;for(let u=mode=='book'?24:-9;u<e+9;u+=9){if(u>e)u=e;const w=u<x-4?1.15+.14*Math.sin(u/13)+.1*Math.sin(u/5.3):1.15;up.push([u,y(u)-w]);dn.push([u,y(u)+w])}o+=`<path d="${curve([...up,...dn.reverse()],true)}" fill="url(#${id}t)"/>`}
 const beam=`<path d="M${f(nx)} ${f(T-4.4)}C${f(nx+14)} ${T-4.2} ${f(nx+29)} ${T-3} ${f(nx+43)} ${T-1.6}L${f(nx+43)} ${T-.7}L${f(nx)} ${T-3.2}Z" fill="url(#${id}h)"/>`;
 const refl=water2?`<g mask="url(#${id}k)"><g transform="translate(0 ${f(2*T-.5)}) scale(1 -1)"><g transform="translate(0 ${f(y(x)-1)})" filter="url(#${id}q)" opacity=".75">${tr.wins}</g></g></g>`:'';
 return o+`<g id="train">${refl}${beam}<g transform="translate(0 ${f(y(x)-1)})">${tr.body}</g></g><circle id="place" cx="${f(x)}" cy="36" r="1" fill="none"/>`}

s=open('art.mjs').read()
a=s.index('export function train'); b=s.index('// the whole strip')
s=s[:a]+r'''export function train(x,y,h,k=1){const B='#130f1f',L='#ffc48e',H='#ffe2bd';
 const rim=mix(h.low,'#ffd0ac',.3);let s='';
 // a little branch-line set of two: long, low, soft roofs, not quite straight
 s+=`<path d="M-31.2 -1.9C-31.5 -4 -31.4 -6.6 -31.1 -8.1C-30.8 -9.4 -30 -9.9 -28.4 -10C-19 -10.4 -9 -10.4 -2.4 -10C-1.1 -9.9 -.7 -9.3 -.6 -8.2C-.4 -6.4 -.4 -4 -.6 -1.9Z" fill="${B}"/>`;
 s+=`<path d="M.6 -1.9C.4 -4 .4 -6.4 .6 -8.2C.7 -9.3 1.1 -9.9 2.4 -10C10 -10.4 19 -10.4 25.6 -10C28.2 -9.8 29.7 -8.9 30.5 -6.8C31.1 -5.1 31.3 -3.2 31.2 -1.9Z" fill="${B}"/>`;
 s+=`<path d="M-1 -3H1" stroke="${B}" stroke-width="1.4"/>`;
 s+=`<path d="M-29 -9.95C-20 -10.5 -9 -10.45 -2.2 -9.95C-9 -10.15 -20 -10.2 -29 -9.95ZM2.2 -9.95C10 -10.5 19 -10.45 26 -9.9C19 -10.15 10 -10.2 2.2 -9.95Z" fill="${rim}"/>`;
 const W=[[-29.2,2.7,L],[-25.7,3,H],[-21.9,2.9,L],[-18.2,3,L],[-14.4,2.9,mix(L,H,.4)],[-10.7,2.9,mix(L,B,.55)],[-6.9,2.8,L],[-3.5,1.5,mix(L,B,.2)],[2.1,1.5,mix(L,B,.2)],[4.4,2.9,H],[8.1,3,L],[11.9,2.9,L],[15.6,3,mix(L,H,.5)],[19.4,2.9,L],[23,2.6,L]];
 for(const[a,w,c]of W)s+=`<path d="M${a} -7.6C${a} -8 ${f(a+.2)} -8.2 ${f(a+.6)} -8.2L${f(a+w-.6)} -8.25C${f(a+w-.2)} -8.2 ${f(a+w)} -8 ${f(a+w)} -7.6L${f(a+w+.04)} -5.05L${f(a+.04)} -5Z" fill="${c}"/>`;
 s+=`<path d="M27.3 -8.1C28.4 -7.9 28.9 -7.2 29.3 -6.3L29.7 -5.1L27.3 -5Z" fill="${mix(L,B,.45)}"/><ellipse cx="30.5" cy="-3.3" rx=".55" ry=".7" fill="#fff0d8"/>`;
 for(const a of[-26,-7.4,6.6,25.2])s+=`<path d="M${a-2.9} -2.2H${a+2.9}L${a+2.4} -.75H${a-2.4}Z" fill="${B}"/><circle cx="${a-1.7}" cy="-.95" r=".95" fill="${B}"/><circle cx="${a+1.7}" cy="-.95" r=".95" fill="${B}"/>`;
 return `<g transform="translate(${f(x)} ${f(y)}) scale(${k})">${s}</g>`}
'''+s[b:]
# farms: each house keeps a window place; trees are only trees
a=s.index('const farm=['); b=s.index('export function train')
s=s[:a]+r'''const T1=(x,h)=>`M${f(x-.8)} .5C${f(x-1.1)} ${f(-h*.45)} ${f(x-.5)} ${f(-h*.85)} ${f(x+.1)} ${f(-h)}C${f(x+.7)} ${f(-h*.8)} ${f(x+1)} ${f(-h*.4)} ${f(x+.7)} .5Z`;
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
'''+s[b:]
a=s.index(" chapters.forEach"); b=s.index(" const L=land")
s=s[:a]+r''' chapters.forEach((c,i)=>{const e=chapters[i+1]??1,X=px((c+e)/2)+FX[i],Y=39.3+FY[i],read=p>=e,s=FS[i],[d,w]=farm[i];
  o+=`<g transform="translate(${f(X)} ${f(Y)}) scale(${s})"><path d="${d}" fill="${dark}"/>${read?w.map(([a,b,z],j)=>(j?'':`<circle cx="${f(a+z/2)}" cy="${f(b+z/2)}" r="4.4" fill="url(#${id}l)"/>`)+`<path d="M${a} ${b}L${f(a+z)} ${f(b-.05)}L${f(a+z*.98)} ${f(b+z*1.1)}L${a} ${f(b+z*1.15)}Z" fill="${j?'#f3b27f':'#ffd5a4'}"/>`).join(''):''}</g>`});
'''+s[b:]
# track end and beam
a=s.index(' o+=`<path d="${seg(0,x)}"'); b=s.index(' return o+train')
s=s[:a]+r''' o+=`<linearGradient id="${id}t" gradientUnits="userSpaceOnUse" x1="${f(x-4)}" x2="${f(x+30)}" y1="0" y2="0"><stop offset="0" stop-color="#ffc794"/><stop offset="1" stop-color="#ffc794" stop-opacity="0"/></linearGradient><linearGradient id="${id}h" gradientUnits="userSpaceOnUse" x1="${f(x+30)}" x2="${f(x+74)}" y1="0" y2="0"><stop offset="0" stop-color="#ffe0bb" stop-opacity=".34"/><stop offset="1" stop-color="#ffe0bb" stop-opacity="0"/></linearGradient>`;
 {const up=[],dn=[],e=Math.min(393,x+30);for(let u=0;u<=e;u+=9){const w=u<x-4?1.15+.14*Math.sin(u/13)+.1*Math.sin(u/5.3):lerp(1.15,.5,(u-x+4)/34);up.push([u,y(u)-w]);dn.push([u,y(u)+w])}o+=`<path d="${curve([...up,...dn.reverse()],true)}" fill="url(#${id}t)"/>`}
 o+=`<path d="M${f(x+30.6)} ${f(T-4.4)}C${f(x+45)} ${T-4.2} ${f(x+60)} ${T-3} ${f(x+74)} ${T-1.6}L${f(x+74)} ${T-.7}L${f(x+30.6)} ${T-3.2}Z" fill="url(#${id}h)"/>`;
'''+s[b:]
s=s.replace("y(x)-.9,h)}","y(x)-1,h)}").replace('stroke-width="1.7" fill="none"','stroke-width="1.5" fill="none"')
open('art.mjs','w').write(s)

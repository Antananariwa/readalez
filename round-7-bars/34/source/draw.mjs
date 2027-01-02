import fs from "node:fs";
let s=34; const R=()=>((s=(s*16807)%2147483647)/2147483647), j=a=>(R()-.5)*2*a, f=v=>+v.toFixed(1);
// a smooth curve through points
const curve=p=>{let d="";for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;
 d+=`C${f(b[0]+(c[0]-a[0])/6)} ${f(b[1]+(c[1]-a[1])/6)} ${f(c[0]-(e[0]-b[0])/6)} ${f(c[1]-(e[1]-b[1])/6)} ${f(c[0])} ${f(c[1])}`}return d};
// a painted band: thin ends, uneven belly, flatter underside
const band=(x0,x1,y,h,tilt=0)=>{const n=7,t=[],b=[];for(let i=0;i<=n;i++){const u=i/n,x=x0+(x1-x0)*u,w=Math.pow(Math.sin(Math.PI*u),.7),m=y+tilt*(u-.5)+j(.5);
 t.push([x,m-h*w*(.6+R()*.5)]);b.push([x+j(4),m+h*w*(.2+R()*.3)])}b[0]=t[0];b[n]=t[n];
 return `M${f(t[0][0])} ${f(t[0][1])}`+curve(t)+curve(b.reverse())+"Z"};
const P=(l,c,o)=>l.map(a=>`<path d="${band(...a)}" fill="${c}" opacity="${o}"/>`).join("");
const hill=[[-6,606.5],[30,604.6],[62,605.8],[98,603.2],[128,601.6],[163,603.4],[205,606.2],[243,605.4],[282,602.7],[312,603.6],[350,606.4],[399,605.2]];
const H=614; // the edge of the plain
const plain=[[-6,H-.3],[60,H+.3],[130,H-.2],[200,H+.3],[270,H],[330,H+.2],[399,H-.3]];
// train: three carriages, drawn in the colour of the land, with small warm windows
const X=291,T=H-4.3;let train="";
for(let c=0;c<3;c++){const x=X+c*13.2,last=c==2;
 train+=`<path d="M${f(x)} ${H}V${f(T+.7)}Q${f(x)} ${f(T)} ${f(x+.8)} ${f(T)}H${f(x+(last?10:12))}${last?`Q${f(x+12.6)} ${f(T+.4)} ${f(x+13.4)} ${H}`:`Q${f(x+12.7)} ${f(T)} ${f(x+12.7)} ${f(T+.7)}V${H}`}Z" fill="#2a2040"/>`;
 for(let w=0;w<5;w++)if(!(c==1&&w==3))train+=`<rect x="${f(x+1.2+w*2.25)}" y="${f(T+1.1)}" width="1.5" height="1.4" fill="#ffd3a0" opacity="${[.95,.8,.9,.85,.9][w]}"/>`}
const house=`<path d="M93.2 614.2V610.4L92.5 610.5L96.6 607.1L97.9 608.1V606.9H99V609L101.2 610.6L100.5 610.6V614.2ZM100.4 614.2V611.6L104.6 611.3L105.8 612.4V614.2Z" fill="#2c2243"/><path d="M84.6 614.3C84.2 611 85.3 607.6 86.3 605.8C87.5 607.9 88.3 611 87.8 614.3ZM79 614.3C79.2 612.3 80.6 611.2 82 611.5C83.6 611.4 84.6 612.8 84.5 614.3Z" fill="#2c2243"/><rect x="95" y="610.9" width="1.5" height="1.7" fill="#ffcf98"/><rect x="98" y="611" width="1.3" height="1.6" fill="#ffcf98" opacity=".75"/>`;
const scene=`<svg aria-hidden="true" style="left:0;top:500px" width="393" height="352" viewBox="0 500 393 352"><defs>
<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="562" x2="0" y2="614"><stop offset="0" stop-color="#211b34"/><stop offset=".35" stop-color="#2c2341"/><stop offset=".7" stop-color="#43345a"/><stop offset="1" stop-color="#5c4568"/></linearGradient>
<radialGradient id="dusk" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(330 613) scale(190 24)"><stop offset="0" stop-color="#d9988c" stop-opacity=".56"/><stop offset=".45" stop-color="#a87083" stop-opacity=".36"/><stop offset="1" stop-color="#6b4d70" stop-opacity="0"/></radialGradient>
<linearGradient id="hills" gradientUnits="userSpaceOnUse" x1="0" y1="601" x2="0" y2="615"><stop offset="0" stop-color="#4b3a60"/><stop offset="1" stop-color="#574468"/></linearGradient>
<linearGradient id="land" gradientUnits="userSpaceOnUse" x1="0" y1="613" x2="0" y2="648"><stop offset="0" stop-color="#31274a"/><stop offset=".45" stop-color="#251d38"/><stop offset="1" stop-color="#1d172c"/></linearGradient>
<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" y1="566" x2="0" y2="594"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>
<mask id="soft" maskUnits="userSpaceOnUse" x="0" y="500" width="393" height="160"><rect y="500" width="393" height="160" fill="url(#fade)"/></mask>
<filter id="b1" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5 1.5"/></filter><filter id="b2" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="2.6 .55"/></filter></defs>
<g mask="url(#soft)"><rect y="560" width="393" height="56" fill="url(#sky)"/><rect y="576" width="393" height="40" fill="url(#dusk)"/>
<g filter="url(#b1)">${P([[-30,190,588,6,2],[120,330,583,5,-2],[-20,120,598,4,-1]],"#31274a",.75)}${P([[215,410,601,3,-1.5],[70,240,601,2.6,1]],"#8a6079",.5)}</g>
<g filter="url(#b2)">${P([[20,150,593.5,1.9,1],[170,300,590,2,-1.5],[262,400,593,1.7,-1]],"#3a2d52",.8)}${P([[236,350,599.6,1.2,-.8],[304,412,601.8,1.3,-.8],[190,276,602.2,1,-.5]],"#d3968e",.5)}${P([[36,128,597.6,1,.6]],"#8a6a86",.45)}</g></g>
<path d="M-6 616V606.5${curve(hill)}V616Z" fill="url(#hills)"/>
<path d="M-6 652V${H-.3}${curve(plain)}V652Z" fill="url(#land)"/>
${house}${train}</svg>`;
fs.writeFileSync("scene-62.svg",scene);fs.writeFileSync("scene-4.svg",scene);
for(const [p,x] of [[62,237.9],[4,37.8]])fs.writeFileSync(`bar-${p}.svg`,`<svg role="slider" tabindex="0" aria-label="Place in the book" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}" style="left:0;top:594px" width="393" height="64" viewBox="0 0 393 64"><rect x="24" y="32" width="345" height="6" rx="3" fill="#6a5a80"/><rect x="24" y="32" width="${f(x-24)}" height="6" rx="3" fill="#ffc98f"/><circle cx="${x}" cy="35" r="9" fill="#ffe3c2"/><circle id="place" cx="${x}" cy="35" r="1" fill="none"/><rect x="${f(x-22)}" y="13" width="44" height="44" fill="transparent"/></svg>`);

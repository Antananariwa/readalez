import fs from "fs";import {sample,outline,line,cutX,cut,pool} from "./crack.mjs";
export const D={main:[[24,625,3],[45,629,3.6],[69,631.5,4.6,1],[93,627,3.8],[121,624.5,5.2,1],[133,633,5.4,1],[160,638,4],[187,639.5,4.8,1],[203,628.5,4.4,1],[226,623.5,3.6],[252,621.5,4.8,1],[270,628,4],[285,636.5,4.8,1],[312,633,3.8],[336,626.5,4.6,1],[353,627.5,3.4],[369,631,2.4]],
 br:[ [[69,631.5,3.4],[84,640,2],[94,649,1]],
  [[121,624.5,3.6],[127,615,2.2],[139,604.5,1]],
  [[133,633,3.4],[121,641,1.8],[116,651,.8]],
  [[187,639.5,3.2],[199,645,1.8],[208,652,.8]],
  [[203,628.5,3],[197,618,1.8],[194,608,.8]],
  [[252,621.5,3.4],[270,614,2],[289,611.5,.9]],
  [[285,636.5,3.4],[292,645,1.8],[305,652,.8]],
  [[336,626.5,3],[343,616,1.7],[356,609,.8]] ]};
export function build(K,x){
  const M=sample(K.main),Bs=K.br.map(b=>sample(b));const gm=cutX(M,x);
  const all=[M,...Bs].map(line).join("");
  let g=gm.length>2?outline(gm):"";
  K.br.forEach((b,i)=>{const j=b[0];if(j[0]>x-3)return;const c=cut(Bs[i],Math.min(1,(x-j[0])/22));if(c.length<4)return;
    g+=outline(c);const at=M.findIndex(p=>p[0]==j[0]&&p[1]==j[1]);
    for(const s of[-9,9]){const q=M[at+s];g+=pool(j,b[1],q,b[0][2]*.8,q[2],K.r||5)}});
  return{all,g,y:(gm.at(-1)||M[0])[1]}}
export const C0={hair:"#54807f",groove:"#041112",lac:"#5f2d20",gold:"#c4994d"};
export function paint({all,g},c=C0){return `<path d="${all}" fill="none" stroke="${c.groove}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 -.6)"/><path d="${all}" fill="none" stroke="${c.hair}" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="${g}" fill="${c.lac}" stroke="${c.lac}" stroke-width="1.2" stroke-linejoin="round"/><path d="${g}" fill="${c.gold}"/>`}
if(process.argv[2]=="go"){let h="";for(const x of [37.8,237.9,369]){const b=build(D,x);h+=`<svg width="1000" height="190" viewBox="14 598 366 62">${paint(b)}<circle cx="${x}" cy="${b.y}" r="${x<369?10:0}" fill="#d0a65a"/></svg>`}
fs.writeFileSync("d.html",`<meta charset=utf-8><style>*{margin:0}svg{display:block}#screen{width:1000px;background:#0a1f22}</style><div id=screen>${h}</div>`)}

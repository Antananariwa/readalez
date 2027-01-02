import fs from "node:fs";
const colors=JSON.parse(fs.readFileSync(process.argv[2]));
const ok=h=>{let [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459085*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
const L=.2104542553*l+.793617785*m-.0040720468*s,a=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;
return [L,Math.hypot(a,B),(Math.atan2(B,a)*180/Math.PI+360)%360]};
const combos={};
for(const c of colors) for(const k of c.combinations)(combos[k]??=[]).push({n:c.name,h:c.hex,o:ok(c.hex)});
for(const [k,v] of Object.entries(combos)){
 const yellow=v.some(c=>c.o[0]>.84&&c.o[1]>.05&&c.o[2]>65&&c.o[2]<108);
 const dark=v.some(c=>c.o[0]<.5&&(c.o[2]>270||c.o[2]<30));
 if(yellow&&dark)console.log(k,v.map(c=>`${c.n} ${c.h} [${c.o[0].toFixed(2)} ${c.o[1].toFixed(2)} ${c.o[2].toFixed(0)}]`).join(" · "));
}

import fs from "node:fs"; import { c,scene,X } from "./art.mjs";
export const font=(f,w)=>`@font-face{font-family:"${f=="alegreya"?"Alegreya":"Alegreya Sans"}";font-weight:${w};${f=="alegreya"?"ascent-override:86%;descent-override:27%;line-gap-override:0%;":""}src:url(data:font/woff2;base64,${fs.readFileSync(`fonts/${f}/package/files/${f}-latin-${w}-normal.woff2`).toString("base64")})}`;
export function screen(base,pct,place){
 let h=fs.readFileSync(base,"utf8");
 const css=`
${pct==null?"":font("alegreya",400)}${font("alegreya",700)}${font("alegreya-sans",400)}${font("alegreya-sans",500)}
#screen{background:linear-gradient(${c([.25,.042,284])},${c([.259,.045,285])} 440px,${c([.277,.049,290])} 540px,${c([.296,.053,297])} 612px,${c([.272,.047,288])} 690px,${c("bg")} 790px);color:${c("cream")};font-family:"Alegreya Sans",sans-serif;font-variant-numeric:lining-nums tabular-nums}
.head h1{font-family:Alegreya,serif;font-size:23px}.head p{font-size:15px;color:${c("soft")}}.chn{font-size:15px;color:${c([.89,.022,85])}}.chn span{color:${c("dim")}}
.text{font-family:Alegreya,serif;font-size:20.5px;color:${c("dim")}}.text b{color:${c("cream")}}.text mark{background:${c("fire")};color:${c([.25,.045,285])}}
.word{font-family:Alegreya,serif;font-size:64px;letter-spacing:-.5px}
.speed{font-size:13.5px;color:${c("soft")}}.speed b{color:${c("cream")};font-weight:500;font-size:34px}.sent{font-size:14px;color:${c([.89,.02,85])}}.sent svg{color:${c("cream")}}
.stat{font-size:13.5px;color:${c("soft")}}.stat b{font-size:18px;color:${c([.91,.02,85])}}.one{font-size:16px;color:${c([.91,.02,85])}}
.grab{top:607px;width:44px;height:44px;cursor:grab;touch-action:none}
</style>`;
 h=h.replace("</style>",css).replace("background:#212121",`background:linear-gradient(${c([.295,.049,286])},${c("sheet")})`);
 h=h.replace(/<defs>.*?<\/defs>/,"").replace(/<rect x="24".*?\/><rect x="24".*?\/><circle.*?\/>/,"");
 h=h.replace('height="72" fill="#1d1d1d"',`height="72" fill="${c("band")}"${place=="b"?' opacity=".72"':""}`).replace(/fill="#2b2b2b"/g,`fill="${c("key")}"`).replace('stroke="#4a4a4a"',`stroke="${c("line")}"`);
 if(place)h=h.replace('<button class="word">','<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852">'+scene(pct,place)+'</svg><button class="word">').replace(/<\/div><\/html>\s*$/,`<div class="grab" role="slider" aria-label="Place in the book" aria-valuenow="${pct}" tabindex="0" style="left:${(X(pct)-22).toFixed(1)}px"></div></div></html>`);
 return h}
const out=(n,h)=>fs.writeFileSync("../"+n+".html",h);
for(const p of"abc")out("middle-"+p,screen("middle.html",62,p));
out("start",screen("start.html",4,"a"));out("playing",screen("playing.html",null,null));
fs.writeFileSync("end.html",screen("middle.html",95,"a"));

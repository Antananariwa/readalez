import fs from "fs";
const F=[["alegreya",400,700],["piazzolla",400,700],["grenze",400,600],["vollkorn",400,700],["alegreya-sans",400,700]];
let css="",h="";
for(const [f,a,b] of F){for(const w of [a,b]){const p=`fonts/${f}/files/${f}-latin-${w}-normal.woff2`;if(!fs.existsSync(p)){console.log("no",p);continue}
css+=`@font-face{font-family:"${f}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(p).toString("base64")})}`}
h+=`<div style="font-family:'${f}';border-top:1px solid #554"><small>${f}</small><div style="font-size:62px;font-weight:${b};line-height:70px">deliberately,</div><div style="font-size:20px;line-height:28px;width:345px">I went to the woods because I wished to live deliberately, to front only the essential facts of life</div><b style="font-weight:${b};font-size:32px">300</b> wpm 62% 1:20:15 6:27:09 Previous sentence <b style="font-weight:${b};font-size:30px">Readalez</b></div>`}
fs.writeFileSync("spec.html",`<style>${css}#screen{width:900px;columns:2;background:#1d1610;color:#f3e7cb;padding:10px}#screen>div{break-inside:avoid}</style><div id=screen>${h}</div>`)

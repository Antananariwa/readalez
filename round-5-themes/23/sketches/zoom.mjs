import { createRequire } from "node:module";
const { chromium } = createRequire("/workspace/package.json")("@playwright/test");
const b=await chromium.launch(),p=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:5});
for(const [n,y,h] of [["middle",588,204],["start",470,190]]){await p.goto("file://"+new URL(`../${n}.html`,import.meta.url).pathname);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:new URL(`zoom-${n}.png`,import.meta.url).pathname,clip:{x:0,y,width:393,height:h}});
console.log(n,await p.evaluate(()=>{const r=document.createRange();const w=document.querySelector(".word");r.selectNodeContents(w);const q=r.getBoundingClientRect();return{word:[q.left,q.right],small:[...document.querySelectorAll("button")].filter(e=>{const r=e.getBoundingClientRect();return r.width<44||r.height<44}).length,text:[...document.querySelectorAll(".text,.head,.chn")].map(e=>e.scrollWidth>e.clientWidth)}}))}
await b.close();

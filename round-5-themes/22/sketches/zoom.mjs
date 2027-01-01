import { createRequire } from "node:module";
const { chromium } = createRequire("/workspace/package.json")("@playwright/test");
const [f,out,x,y,w,h]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:1000},deviceScaleFactor:5});
await p.goto('file://'+f);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:out,clip:{x:+x,y:+y,width:+w,height:+h}});await b.close();

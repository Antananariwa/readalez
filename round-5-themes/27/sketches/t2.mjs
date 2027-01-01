import fs from "fs";import {hills} from "./scene.mjs";
let h="";for(const p of [.04,.3,.62,.95])h+=`<iframe style="border:0;display:block;margin:4px" width="860" height="230" srcdoc='<body style="margin:0"><svg width="860" height="230" viewBox="0 592 393 105" style="background:#1b140d;display:block">${hills(p)}</svg>'></iframe>`;
fs.writeFileSync("t2.html",`<div id=screen style="width:868px;background:#000">${h}</div>`);

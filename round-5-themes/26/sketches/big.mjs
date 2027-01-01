import fs from 'fs';import{water,C}from'./art.mjs';
const ids=(s,k)=>s.replace(/id="(\w+)"/g,`id="$1${k}"`).replace(/url\(#(\w+)\)/g,`url(#$1${k})`);
fs.writeFileSync('big.html',`<meta charset=utf-8><body style="margin:0"><div id=screen style="width:982px;background:${C.night}">${[.04,.3,.62,.97].map((p,i)=>ids(`<svg width="982" height="165" viewBox="0 596 393 66">${water(p)}</svg>`,i)).join('')}</div>`);

import {bar,C} from './art.mjs';import fs from 'fs';let s='',y=0;for(const p of[.01,.35,.85,.93,1]){s+=`<g transform="translate(0 ${y-584})">${bar(p)}</g>`;y+=74}
fs.writeFileSync('sk3.html',`<body style="margin:0;background:${C.ground}"><svg id="s" width="980" height="${y*2.5}" viewBox="0 0 392 ${y}">${s}</svg>`);

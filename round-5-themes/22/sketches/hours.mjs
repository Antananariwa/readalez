import {art} from './art.mjs';import {writeFileSync} from 'node:fs';
const P=[0.04,.25,.45,.62,.8,.99];
writeFileSync(process.argv[2],`<!DOCTYPE html><meta charset="utf-8"><body style="margin:0;background:#000"><div id="screen" style="width:980px">${P.map((p,i)=>`<svg width="980" height="160" viewBox="0 0 393 64" style="display:block;margin-bottom:6px">${art(p,{id:'h'+i})}</svg>`).join('')}</div>`);

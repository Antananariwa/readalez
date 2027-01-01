import {screen,SETS} from './build.mjs';import {writeFileSync} from 'node:fs';
for(const k in SETS)writeFileSync(new URL(`t-${k}.html`,import.meta.url),screen('start',k));

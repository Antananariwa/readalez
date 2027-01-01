import {screen} from './build.mjs';import {writeFileSync} from 'node:fs';
for(const k of['start','middle','playing'])writeFileSync(new URL(`../${k}.html`,import.meta.url),screen(k));

import {art,px} from './art.mjs'; import fs from 'node:fs'; import {execFile} from 'node:child_process'; import {promisify} from 'node:util';
const run=promisify(execFile),fonts=fs.readFileSync('base/fonts.css','utf8');
const D={42:['long',false],43:['book',false],44:['long',true]},jobs=[];
// Tap the word: the train leaves, then only the word and the speed stay. Tap again: it comes back.
const css=`#train{transition:transform 2.4s cubic-bezier(.2,.6,.3,1)}.pause{transition:opacity .5s .9s}.go #train{transform:translateX(var(--d));transition:transform 2.6s cubic-bezier(.55,.02,.9,.55)}.go .pause{opacity:0;pointer-events:none;transition:opacity .7s 2.2s}.go .pause.soon{transition:opacity .5s}@media(prefers-reduced-motion:reduce){#train,.go #train{transition:none}}`;
for(const[n,[mode,w]]of Object.entries(D))for(const[name,p]of[['middle',.62],['start',.04]]){
 const bar=`<svg class="pause" role="slider" tabindex="0" aria-label="Place in the book" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p*100}" style="left:0;top:594px" width="393" height="64" viewBox="0 0 393 64">${art(p,mode,w)}</svg>`;
 let h=fs.readFileSync(`base/${name}.html`,'utf8').replace('{{FONTS}}',()=>fonts+css).replace('{{SCENE}}','').replace('{{BAR}}',()=>bar);
 h=h.replace('<div id="screen">',`<div id="screen" style="--d:${mode=='long'?px(p)+460:470}px">`)
  .replace(/class="(back|head|chap|chn|text|sent prev|sent next|stat|one)"/g,'class="$1 pause soon"')
  .replace('<div style="left:0;right:0;top:640px','<div class="pause land" style="left:0;right:0;top:640px')
  .replace('<svg style="left:0;top:0" width="393" height="502"','<svg class="pause soon sheet" style="left:0;top:0" width="393" height="502"')
  .replace('<path d="M0 688.2','<path class="pause soon band" d="M0 688.2')
  .replace('</div></html>','</div><script>document.querySelector(".word").onclick=()=>document.getElementById("screen").classList.toggle("go")</script></html>');
 fs.writeFileSync(`${n}/${name}.html`,h);jobs.push(run('node',['shoot.mjs',n,name+'.html']))}
await Promise.all(jobs);

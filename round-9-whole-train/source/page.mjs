import fs from 'node:fs';
const fonts=fs.readFileSync('base/fonts.css','utf8'),strip=f=>fs.readFileSync(f,'utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'');
// the screen without its fonts, its script and its bar; the bar is drawn live
const src=fs.readFileSync('42/middle.html','utf8').replace(/@font-face\{.*?\}/g,'').replace(/<script>.*?<\/script>/s,'');
const css=src.match(/<style>(.*?)<\/style>/s)[1].replace('body{background:#000}',''),body=src.slice(src.indexOf('<div id="screen"'),src.lastIndexOf('</html>')).replace(/<svg class="pause" role="slider".*?<\/svg>(?=<svg|<div|\n)/s,'<div class="pause bar" style="left:0;top:594px"></div>');
if(!body.includes('class="pause bar"'))throw Error('no bar');
fs.writeFileSync('page/index.html',`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Readalez round 9</title>
<meta name="claude:search" content="Round 9 of the design drafts for a reading app's screen. A lamp-lit evening train is the progress bar, in three versions. Drag a slider to move through the book, and press a button to see the train ride away.">
<style>${fonts}
*{box-sizing:border-box;min-width:0}
body{color-scheme:dark;margin:0;background:#14101e;color:#f7ebe1;font:17px/1.45 U,system-ui,sans-serif;overflow-x:clip}
main{max-width:1280px;margin:auto;padding:28px 16px 64px}
h1{font:700 36px/1.1 W,serif;margin:0 0 16px}h2{font:700 25px/1.2 W,serif;margin:52px 0 14px}
.ctl{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;background:#14101e;padding:10px 0;margin-bottom:10px}
.ctl label{flex:1 1 220px;display:flex;gap:12px;align-items:center}.ctl output{width:3.2em;font-size:20px;font-variant-numeric:tabular-nums}
input{flex:1;height:44px;accent-color:#ffc794;margin:0}
.ctl button{font:700 17px U,sans-serif;min-height:46px;padding:0 20px;border:0;border-radius:23px;background:#ffcf9f;color:#2a1a2b;cursor:pointer}
:focus-visible{outline:3px solid #f7ebe1;outline-offset:3px}
.row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.scr{overflow:hidden;border-radius:14px;aspect-ratio:393/852}.l{margin:8px 0 0}.l b{font-size:21px;margin-right:4px}
.near{display:grid;gap:20px}.near svg,.near img{display:block;width:100%;height:auto;border-radius:10px}
a{color:#ffcf9f}
@media(max-width:760px){.row{grid-template-columns:minmax(0,1fr)}.scr{max-width:393px}}
</style>
</head>
<body>
<main>
<h1>Round 9: the whole train</h1>
<div class="ctl"><label>In the book <input id="p" type="range" min="0" max="100" value="62"></label><output id="o" for="p">62%</output><button id="go">Start reading</button></div>
<div class="row" id="row"></div>
<h2>Up close, with 22</h2>
<div class="near" id="near"><div><img src="22.png" width="1572" height="256" alt="Draft 22's train"><p class="l"><b>22</b> Round 5</p></div></div>
<p style="margin-top:36px"><a href="https://github.com/Antananariwa/readalez/tree/design/round-9-whole-train">Files and how they're made</a></p>
</main>
<template id="t"><style>${css}</style>${body}</template>
<script>
{
// Draft 22's painting kit and drawing, with the train changed
${strip('lib.mjs')}
${strip('art.mjs').replace("const f=n=>+(+n).toFixed(2);","")}
const $=i=>document.getElementById(i);
const drafts=[[42,'As long as you have read','long',false],[43,'One coach per chapter','book',false],[44,'Along the water','long',true]];
const names=['Economy','Where I Lived, and What I Lived For','Reading','Sounds','Solitude','Visitors','The Bean-Field','The Village','The Ponds','Baker Farm','Higher Laws','Brute Neighbors','House-Warming','Former Inhabitants','Winter Animals','The Pond in Winter','Spring','Conclusion'];
const clock=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60,z=String(s%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+z:m+':'+z};
const shown=drafts.map(([n,name,mode,wet])=>{
  const d=document.createElement('div');d.innerHTML='<div class="scr"><div></div></div><p class="l"><b>'+n+'</b> '+name+'</p>';$('row').append(d);
  const box=d.querySelector('.scr'),host=box.firstChild,root=host.attachShadow({mode:'open'});root.append($('t').content.cloneNode(true));
  const near=document.createElement('div');near.innerHTML='<svg viewBox="0 0 393 64" aria-hidden="true"></svg><p class="l"><b>'+n+'</b> '+name+'</p>';$('near').append(near);
  root.querySelector('.word').onclick=toggle;
  return{n,mode,wet,box,host,root,near:near.querySelector('svg')}});
const fit=()=>shown.forEach(s=>{s.host.style.cssText='width:393px;height:852px;transform-origin:0 0;transform:scale('+s.box.clientWidth/393+')'});
let going=false;
function toggle(){going=!going;shown.forEach(s=>s.root.getElementById('screen').classList.toggle('go',going));$('go').textContent=going?'Pause':'Start reading'}
function draw(){const p=$('p').value/100,h=hour(p);$('o').textContent=$('p').value+'%';
  let c=chapters.length-1;while(c&&p<chapters[c])c--;
  const left=(chapters[c+1]??1)-p;
  for(const s of shown){const q=x=>s.root.querySelector(x),scr=q('#screen');
    q('.bar').innerHTML='<svg width="393" height="64" viewBox="0 0 393 64">'+art(p,s.mode,s.wet)+'</svg>';
    s.near.innerHTML=art(p,s.mode,s.wet,{id:'n'+s.n});
    scr.style.setProperty('--d',(s.mode=='long'?px(p)+460:470)+'px');scr.style.background=h.top;
    q('.land').style.background=h.land;q('.sheet path').setAttribute('fill',mix(h.a,h.top,.2));q('.band').setAttribute('fill',mix(h.land,h.hill,.34));
    q('.one').textContent=$('p').value+'%';q('.chn').innerHTML='<span>Chapter '+(c+1)+'</span>'+names[c];
    const b=s.root.querySelectorAll('.stat b');b[0].textContent=clock(left*24197);b[1].textContent=clock((1-p)*24197)}}
let due=0;
$('p').oninput=()=>{if(!due)due=requestAnimationFrame(()=>{due=0;draw()})};
$('go').onclick=toggle;const sized=new ResizeObserver(fit);sized.observe($('row'));fit();draw();
}
</script>
</body>
</html>
`);

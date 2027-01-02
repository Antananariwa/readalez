import {C,hex,f,scene,controls,defs,rim} from './scene.mjs'; import fs from 'fs';
const b64=p=>fs.readFileSync(new URL('./fonts/'+p,import.meta.url)).toString('base64');
export const face=(n,w,p)=>`@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${b64(p)}) format("woff2")}`;
const V='vollkorn/package/files/vollkorn-latin-',K='cabin/package/files/cabin-latin-';
const fonts=face('Vollkorn',400,V+'400-normal.woff2')+face('Vollkorn',700,V+'700-normal.woff2')+face('Cabin',400,K+'400-normal.woff2')+face('Cabin',500,K+'500-normal.woff2');
const css=`${fonts}
#screen{background:${C.night};color:${C.text};font-family:Cabin,sans-serif}
#screen>.back,#screen>.chap,#screen>.head,#screen>.chn,#screen>.text,#screen>.word{z-index:2}
.head h1{font-family:Vollkorn,serif;font-size:22px}.head p{font-size:15px;color:${C.soft}}
.chn{font-size:15px;color:${C.soft}}.chn span{color:${C.dim}}
.text{font-family:Vollkorn,serif;font-size:19px;word-spacing:.07em;text-rendering:geometricPrecision;color:${C.dim}}.text b{color:${C.text}}.text mark{display:inline-block;height:28px;line-height:29.5px;vertical-align:top;padding:0 4px;background:${hex(.84,.118,80)};color:${C.ink}}
.word{font-family:Vollkorn,serif;font-size:59px;letter-spacing:-.6px;color:${C.text}}
.sent{font-size:14px;color:${C.soft}}.sent svg{color:${C.text}}.speed{font-size:13px;color:${C.soft}}.speed b{font-family:Vollkorn,serif;font-size:33px;position:relative;top:2px;color:${C.text};font-variant-numeric:lining-nums}
.stat{font-size:13px;color:${C.soft}}.stat b{font-size:18px;color:${C.text}}.one{font-size:16px;color:${C.text}}
.drag{touch-action:none}`;
function make(base,out,p,m){let h=fs.readFileSync(base,'utf8');const X=24+345*(p??.62);
  const svg=`<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852">${m=='play'?`<defs>${rim(X)}</defs>`:defs(X,m)+scene(p,m)}${controls(m)}</svg>`+(m=='play'?'':`<div class="drag" role="slider" tabindex="0" aria-label="Place in the book" aria-valuenow="${p*100}" style="left:2px;top:607px;width:389px;height:44px"></div>`);
  h=h.replace(/<svg style="left:0;top:0"[\s\S]*?<\/svg>/,()=>svg).replace('height:500px;background:#212121;border-radius:0 0 22px 22px',`height:500px;background:linear-gradient(${C.sheetTop},${C.sheetLow});border-radius:0 0 22px 22px;box-shadow:0 1px 12px ${hex(.18,.04,260)}66;z-index:1`).replace('</style>',()=>css+'</style>');
  fs.writeFileSync('../'+out,h)}
const B=process.argv[2]||'b';
make('middle.html','middle-a.html',.62,'a');make('middle.html','middle-b.html',.62,'b');make('middle.html','middle-c.html',.62,'c');make('start.html','start.html',.04,B);make('playing.html','playing.html',null,'play');

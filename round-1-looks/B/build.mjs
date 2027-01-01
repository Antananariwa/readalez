import fs from "node:fs";import path from "node:path";
const dir=path.dirname(new URL(import.meta.url).pathname);
const font=(n)=>fs.readFileSync(`${dir}/fonts/${n}.woff2`).toString("base64");
const face=(fam,w,n)=>`@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${font(n)}) format("woff2")}`;

const books={
 dracula:{
  title:"Dracula",author:"Bram Stoker",word:"impression",pct:0.1,ch:"21:22",bk:"10:24:46",shift:-155,
  c:{wall:"#641623",tone:"#7d2130",night:"#17070a",ink:"#f8e5ca",light:"#e2805a",patch:"#8f2a35"},
  text:`<p>3 May. Bistritz.—Left Munich at 8:35 p.m., on 1st May, arriving at Vienna early next morning; should have arrived at 6:46, but train was an hour late. Budapest seems a wonderful place, from the glimpse which I got of it from the train and the little I could walk through the streets. I feared to go very far from the station, as we had arrived late and would start as near the correct time as possible. The <mark>impression</mark> I had was that we were leaving the West and entering the East; the most western of splendid bridges over the Danube, which is here of noble width and depth, took us among the traditions of Turkish rule.</p><p>We left in pretty good time, and came after nightfall to Klausenburgh. Here I stopped for the night at the Hotel Royale.</p>`,
  art:(c)=>`<circle cx="196.5" cy="264" r="172" fill="${c.tone}"/>
   <path d="M120.500 400.200A156 156 0 1 1 272.500 400.200L396.500 546V762H-3.500V546Z" fill="${c.night}"/>`,
  token:(c)=>`<circle cx="15" cy="15" r="15" fill="${c.light}"/><path d="M12.4 15.6a5 5 0 1 1 5.2 0L19.4 23H10.6Z" fill="${c.night}"/>`
 },
 alice:{
  title:"Alice in Wonderland",author:"Lewis Carroll",word:"considering",pct:0.3,ch:"7:02",bk:"1:50:41",shift:-103,
  c:{wall:"#8f6012",tone:"#ad7a1b",night:"#0f1b1b",ink:"#fbeec6",light:"#f0b93a",patch:"#8a2f14"},
  text:`<p>Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, “and what is the use of a book,” thought Alice “without pictures or conversations?”</p><p>So she was <mark>considering</mark> in her own mind (as well as she could, for the hot day made her feel very sleepy and stupid), whether the pleasure of making a daisy-chain would be worth the trouble of getting up and picking the daisies, when suddenly a White Rabbit with pink eyes ran close by her.</p>`,
  art:(c)=>`<circle cx="196.5" cy="264" r="172" fill="${c.tone}"/><circle cx="196.5" cy="264" r="156" fill="${c.night}"/>
   <path d="M0 372C60 330 140 346 214 372S340 372 393 336V600H0Z" fill="#8a2f14"/>
   <path d="M0 524C90 466 180 476 256 500S352 516 393 498V762H0Z" fill="${c.night}"/>`,
  token:(c)=>`<circle cx="15" cy="15" r="15" fill="${c.light}"/><path d="M.6 19C8 13 14 17 20 19.500S27 20 29.200 19.200A15 15 0 0 1 .6 19Z" fill="#8a2f14"/>`
 }};

const chev=(d)=>`<svg width="10" height="16" viewBox="0 0 10 16"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>`;
const L="M8.500 1L1.500 8L8.500 15",R="M1.500 1L8.500 8L1.500 15";
const reader=(b,id="")=>{const c=b.c;return `<div class="reader" ${id} style="--wall:${c.wall};--night:${c.night};--ink:${c.ink};--light:${c.light};--patch:${c.patch}">
 <svg class="art" width="393" height="852" viewBox="0 0 393 852">${b.art(c)}</svg>
 <div class="back">${chev(L)}Back</div><div class="title"><b>${b.title}</b><span>${b.author} · Chapter I</span></div><div class="chapters">Chapters</div>
 <div class="word">${b.word}</div>
 <div class="speed"><i><svg width="16" height="16"><path d="M1 8H15" stroke="currentColor" stroke-width="2.400"/></svg></i><span>300 wpm</span><i><svg width="16" height="16"><path d="M1 8H15M8 1V15" stroke="currentColor" stroke-width="2.400"/></svg></i></div>
 <div class="prev">${chev(L)}<span>Previous<br>sentence</span></div><div class="next">${chev(R)}<span>Next<br>sentence</span></div>
 <div class="page"><div style="transform:translateY(${b.shift}px)">${b.text}</div></div>
 <div class="track"></div><svg class="token" width="30" height="30" viewBox="0 0 30 30">${b.token(c)}</svg>
 <div class="times"><span>${b.ch} left in chapter</span><span>${b.pct}%</span><span>${b.bk} left in book</span></div>
</div>`};

// The sign: an R whose two openings are the round one (the word) and the flared one (the text).
const sign=(solid,open)=>`<path fill="${solid}" d="M0 0H62A33 33 0 0 1 79 61.300L100 100H0Z"/><g fill="${open}"><circle cx="54" cy="33" r="17"/><path d="M38 63H57L73 100H38Z"/></g>`;

const swatches=(name,list,b)=>`<div class="sw"><em><svg width="22" height="22" viewBox="0 0 30 30">${b.token(b.c)}</svg>${name}</em><div>${list.map(([h])=>`<i style="background:${h}"></i>`).join("")}</div></div>`;
const D=books.dracula.c,A=books.alice.c;
const html=`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Readalez</title><style>
${face("Alegreya",500,"alegreya-500")}${face("Alegreya",800,"alegreya-800")}${face("Alegreya Sans",500,"alegreya-sans-500")}${face("Alegreya Sans",700,"alegreya-sans-700")}
*{box-sizing:border-box;margin:0}body{background:#000;padding:20px}
.reader{position:relative;width:393px;height:852px;overflow:hidden;background:var(--wall);color:var(--ink);font:700 15px/18px "Alegreya Sans";font-variant-numeric:lining-nums tabular-nums;word-spacing:1px}
.reader>*{position:absolute}.art{inset:0}
.back,.chapters{top:42px;height:44px;display:flex;align-items:center;gap:9px;font-size:16px}.back{left:24px}.chapters{right:24px}
.title{top:44px;left:90px;right:90px;text-align:center}.title b{display:block;font:800 20px/22px Alegreya}.title span{font-weight:500;font-size:14px}
.word{left:0;right:0;top:224px;text-align:center;font:500 54px/72px Alegreya;white-space:nowrap}
.speed{left:96px;right:96px;top:432px;height:44px;display:flex;justify-content:center;align-items:center;font-size:17px;white-space:nowrap}.speed i{width:44px;height:44px;display:grid;place-items:center;color:var(--light)}
.prev,.next{top:378px;font-size:14px;line-height:16px;display:flex;flex-direction:column;gap:7px}.prev{left:24px}.next{right:24px;align-items:flex-end;text-align:right}
.page{left:24px;right:24px;top:510px;height:252px;overflow:hidden;font:500 17.5px/26px Alegreya;word-spacing:.4px;font-variant-numeric:oldstyle-nums;-webkit-mask:linear-gradient(transparent 4px,#000 56px)}
.page p+p{text-indent:1.4em}
mark{background:var(--patch);color:inherit;padding:1px 2px 2px;margin:0 -2px}
.track{left:24px;right:24px;top:793px;height:4px;background:var(--night)}.token{left:20px;top:780px}
.times{left:24px;right:24px;top:817px;display:flex;justify-content:space-between;font-weight:500;font-size:14px}
#screen{width:393px;height:852px}
#strip{position:relative;width:786px;height:420px;margin-top:20px;background:#141110;color:#f6ecdb;overflow:hidden;font:500 14px/18px "Alegreya Sans";word-spacing:1px}
#strip>*{position:absolute}
.icon{left:32px;top:32px;width:112px;height:112px;border-radius:26px;overflow:hidden}
.name{left:168px;top:44px;font:800 66px/80px Alegreya;letter-spacing:-.5px}
.cols{left:32px;top:180px;width:500px;display:flex;gap:28px}.sw em{font-style:normal;display:flex;gap:8px;align-items:center;font-size:16px;margin-bottom:8px}.sw div{display:flex}.sw i{width:46px;height:46px}
.type{left:32px;top:290px;width:520px;display:flex;gap:36px;}.type p{margin-top:6px}
.mini{right:0;top:0;width:194px;height:420px;overflow:hidden}.mini .reader{transform:scale(.4936);transform-origin:0 0}
</style><body><div id="screen">${reader(books.dracula)}</div>
<div id="strip"><svg class="icon" viewBox="0 0 112 112"><rect width="112" height="112" fill="#f6ecdb"/><g transform="translate(24 22) scale(.68)">${sign("#141110","#f6ecdb")}</g></svg>
<div class="name">Readalez</div>
<div class="cols">${swatches("Dracula",[[D.wall],[D.patch],[D.night],[D.light],[D.ink]],books.dracula)}${swatches("Alice",[[A.wall],[A.patch],[A.night],[A.light],[A.ink]],books.alice)}</div>
<div class="type"><div><div style="font:500 60px/64px Alegreya">Aa Gg</div><p>Alegreya: the book’s words</p></div><div><div style="font:700 60px/64px 'Alegreya Sans';font-variant-numeric:lining-nums">Aa 300</div><p>Alegreya Sans: the controls</p></div></div>
<div class="mini">${reader(books.alice)}</div></div></body></html>`;
fs.writeFileSync(`${dir}/index.html`,html);

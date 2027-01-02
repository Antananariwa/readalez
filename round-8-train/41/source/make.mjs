import fs from "node:fs";
const B = "../common/base/";
const font = (fam, w, dir, f) => `@font-face{font-family:${fam};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`fonts/${dir}/package/files/${f}-latin-${w}-normal.woff2`).toString("base64")}) format("woff2")}`;
const fonts = [font("Literata",400,"fontsource-literata-6.0.4","literata"),font("Literata",600,"fontsource-literata-6.0.4","literata"),font("Figtree",400,"fontsource-figtree-6.0.1","figtree"),font("Figtree",600,"fontsource-figtree-6.0.1","figtree")].join("");

const css = `
#screen{background:#271c43;color:#f8eed9;font-family:Figtree,sans-serif}
.head h1,.text,.word{font-family:Literata,serif}.head h1{font-weight:600}.head p{color:#b9add6}
.chn{color:#ddd3ee}.chn span{color:#b3a6d2}
.text{color:#b0a3cf}.text b{color:#f8eed9}.text mark{background:#f4c363;color:#2a1d48}
.word{font-weight:600;letter-spacing:-1.5px;color:#fff6e2}
.speed{color:#c9bde2}.speed b{color:#fff6e2;font-weight:600}
.sent{color:#d6cbea}.sent svg{color:#f8eed9}.stat{color:#b9add6}.stat b,.one{color:#f0e6d6}.one{font-weight:600}
#train .hit{pointer-events:all}`;

const svg = (x, eye) => {
  const tr = x - 66; // the railcar is drawn from 0 to 66, nose at 66
  const win = (a, n, step, skip = -1) => Array.from({ length: n }, (_, i) => `<rect x="${a + i * step}" y="3.7" width="3.5" height="4.3" rx=".7" fill="${i === skip ? "#c98f45" : "#ffdc86"}"/>`).join("");
  return `<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852"><defs>
<filter id="pastel" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="3.4" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".75 .6" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.6 0 0 0 -.55" result="g"/><feComposite in="d" in2="g" operator="in" result="t"/><feComponentTransfer in="d" result="s"><feFuncA type="linear" slope=".6"/></feComponentTransfer><feMerge><feMergeNode in="s"/><feMergeNode in="t"/></feMerge></filter>
<filter id="wood" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".7 .5" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 0 0 0 -.4" result="g"/><feComposite in="SourceGraphic" in2="g" operator="in" result="t"/><feComponentTransfer in="SourceGraphic" result="s"><feFuncA type="linear" slope=".75"/></feComponentTransfer><feMerge><feMergeNode in="s"/><feMergeNode in="t"/></feMerge></filter>
<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="halo" x="-40%" y="-150%" width="180%" height="400%"><feGaussianBlur stdDeviation="5"/></filter>
<linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#231939"/><stop offset=".7" stop-color="#2a1e47"/><stop offset="1" stop-color="#352651"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33264f"/><stop offset=".35" stop-color="#2b1f48"/><stop offset="1" stop-color="#261b41"/></linearGradient>
<linearGradient id="beam"><stop offset="0" stop-color="#ffdc86" stop-opacity=".42"/><stop offset="1" stop-color="#ffdc86" stop-opacity="0"/></linearGradient>
<linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a48cdc"/><stop offset="1" stop-color="#7358b0"/></linearGradient></defs>
<g id="room"><rect y="490" width="393" height="118" fill="url(#wall)"/><rect y="606" width="393" height="246" fill="url(#floor)"/>
<path d="M358 606L382 606L334 690L218 690Z" fill="#b98a55" opacity=".17" filter="url(#soft)"/>
<g filter="url(#pastel)"><path d="M-5 596H356V606H-5Z" fill="#33264f"/>
<path d="M-5 617Q120 615 400 618M-5 643Q160 641 400 644" fill="none" stroke="#3a2c5b" stroke-width="1.3"/></g><g filter="url(#wood)"><path d="M382 480H400V607H382Z" fill="#3a2b58"/><path d="M375 480H382V607H375Z" fill="#70543f"/><path d="M356 480H375V607H356Z" fill="#3d2e5c"/>
<path d="M258.420 490H275.580V507H258.420Z" fill="#3a2c58"/><path transform="translate(267 131) scale(.78)" d="M-11 480H11V524H-11ZM-8 526H8Q11 529 8 532H-8Q-11 529-8 526ZM-6 534H6C11 546 8 562 4.500 594H-4.500C-8 562-11 546-6 534ZM-6 596H6Q8 598.500 6 601H-6Q-8 598.500-6 596ZM-4 602H4L6 609Q6 614 0 614T-6 609Z" fill="#3a2c58"/>
<path transform="translate(30 4)" d="M-11 480H11V524H-11ZM-8 526H8Q11 529 8 532H-8Q-11 529-8 526ZM-6 534H6C11 546 8 562 4.500 594H-4.500C-8 562-11 546-6 534ZM-6 596H6Q8 598.500 6 601H-6Q-8 598.500-6 596ZM-4 602H4L6 609Q6 614 0 614T-6 609Z" fill="#443468"/><path d="M36 500V526M35.500 541C38 552 36 566 33.500 594" stroke="#57457c" stroke-width="1.800" fill="none" stroke-linecap="round"/></g>
<g id="cat"><path d="M284 621C281 608 292 600 307 600C315 600 320 602 324 605L326 599L331 604L337 603L339 598L343 606C347 612 344 620 336 621Z" fill="#483768" filter="url(#pastel)"/><path d="M288 617C296 622 312 623 325 619" fill="none" stroke="#5b487e" stroke-width="2.4" stroke-linecap="round"/><path d="M288 609C293 603 301 601 309 602" fill="none" stroke="#5f4c83" stroke-width="1.2" stroke-linecap="round"/>
<path d="M327.5 611.5q2 1.4 4 0" fill="none" stroke="#8a76ad" stroke-width="1" stroke-linecap="round"/>${eye ? `<ellipse cx="337.6" cy="611.3" rx="1.9" ry="1.3" fill="#f0c065"/><path d="M337.3 610.2v2.2" stroke="#2a1d48" stroke-width=".8"/>` : `<path d="M335.5 611.5q2 1.4 4 0" fill="none" stroke="#8a76ad" stroke-width="1" stroke-linecap="round"/>`}</g></g>
<path id="cloth" d="M0 0H393V511Q386 513 378 508Q368 501 350 500Q270 497 196 499Q110 501 42 500Q26 501 15 508Q7 513 0 511Z" fill="#37295d"/><path d="M0 505Q7 507 14 502Q25 495 42 494.500Q110 495 196 493Q270 491 350 494Q368 495 379 502Q386 507 393 505" fill="none" stroke="#56457f" stroke-width="1.1" stroke-dasharray="4 3.500"/>
<rect y="688" width="393" height="72" fill="#32255a"/><path d="M125.0 666.5Q133.5 658.0 145.5 658.0L247.5 658.0Q259.5 658.0 268.0 666.5L277.0 675.5Q285.5 684.0 285.5 696.0L285.5 752.0Q285.5 764.0 277.0 772.5L268.0 781.5Q259.5 790.0 247.5 790.0L145.5 790.0Q133.5 790.0 125.0 781.5L116.0 772.5Q107.5 764.0 107.5 752.0L107.5 696.0Q107.5 684.0 116.0 675.5Z" fill="#45366f"/><path d="M196.5 672.0V699M196.5 757V776.0" stroke="#66558f" stroke-width="2" stroke-linecap="round"/>
<g id="line"><rect x="24" y="625.500" width="345" height="7" rx="3.500" fill="#69589a"/><path d="M${x} 625.500V632.500H27.500A3.500 3.500 0 0 1 27.500 625.500Z" fill="#f4c058"/></g>
<g id="train"><rect x="${tr}" y="612" width="66" height="14" rx="6" fill="#f4c058" opacity=".38" filter="url(#halo)"/><path d="M${x - 1} 620L${x + 44} 615V625.500H${x - 1}Z" fill="url(#beam)"/>
<g transform="translate(${tr} 612)">
<path d="M1 7H-2.500M-2.500 7C-3 3.500-6.500 3.500-6.300 6C-6.500 7-6.500 7-6.300 8C-6.500 10.500-3 10.500-2.500 7Z" fill="none" stroke="#f4c058" stroke-width="1.3"/>
<path d="M29 9.500H36" stroke="#4b3a78" stroke-width="2"/>
<g fill="#1f1536"><circle cx="6.500" cy="11.700" r="1.900"/><circle cx="11.500" cy="11.700" r="1.900"/><circle cx="21" cy="11.700" r="1.900"/><circle cx="26" cy="11.700" r="1.900"/><circle cx="40" cy="11.700" r="1.900"/><circle cx="45" cy="11.700" r="1.900"/><circle cx="54" cy="11.700" r="1.900"/><circle cx="59" cy="11.700" r="1.900"/></g>
<path d="M1 11.200V3.500Q1 .8 4 .8H28.500Q31 .8 31 3.500V11.200Z" fill="url(#body)"/><path d="M34 11.200V3.500Q34 .8 36.500 .8H55.500C60 .8 63.500 4 66 9.200Q66.200 11.200 64.500 11.200Z" fill="url(#body)"/>
<path d="M1.600 2.400Q2.300 .5 4.300 .4H28Q30 .5 30.500 2.400ZM34.500 2.400Q35 .5 37 .4H55.500Q58.300 .5 60.300 2.400Z" fill="#e4d6f7"/>
<path d="M1 9.400H31M34 9.400H66" stroke="#f4c058" stroke-width=".9"/>
${win(3, 5, 5.5, 3)}${win(36, 4, 5.2)}<path d="M57.300 3.700H59.400Q61.400 5.300 62.800 8H57.300Z" fill="#fff0bd"/>
<path d="M43 8V6.700Q43 5.300 44 5.300T45 6.700V8Z" fill="#4b3a78"/><circle cx="64.400" cy="9.600" r="1" fill="#fff8dc"/></g>
<rect class="hit" x="${x - 68}" y="600" width="72" height="46" fill="none"/></g>
<circle id="place" cx="${x}" cy="629" r="1" fill="none"/></svg>`;
};
for (const [f, x, eye] of [["middle", 237.9, true], ["start", 37.8, false]]) {
  let h = fs.readFileSync(B + f + ".html", "utf8");
  h = h.replace("</style>", css + fonts + "</style>");
  const drawing = svg(x, eye);
  // the grey sheet goes; the drawing moves to the back, under all text
  h = h.replace(/<div style="left:0;right:0;top:0;height:500px[^>]*><\/div>/, () => drawing);
  h = h.replace(/<svg style="left:0;top:0"[^>]*><defs><clipPath[\s\S]*?<\/svg>/, "");
  fs.writeFileSync(f + ".html", h);
}

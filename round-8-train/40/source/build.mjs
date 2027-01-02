// node build.mjs: writes middle.html and start.html from the grey base screens.
import fs from "node:fs";
const b64 = (f) => fs.readFileSync(f).toString("base64");
const face = (n, w, f) => `@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${b64(f)}) format("woff2")}`;
const V = (w) => `fonts/vollkorn/files/vollkorn-latin-${w}-normal.woff2`, F = (w) => `fonts/fira-sans/files/fira-sans-latin-${w}-normal.woff2`;
const fonts = [face("Vollkorn", 400, V(400)), face("Vollkorn", 600, V(600)), face("Fira Sans", 400, F(400)), face("Fira Sans", 500, F(500))].join("");
const Y = "#f4c256";
const css = `${fonts}
#screen>*{z-index:1}#screen>svg{z-index:0}
#screen{background:#1c1430;color:#f6efe2;font-family:"Fira Sans",sans-serif}
.head h1{font-family:Vollkorn,serif;font-weight:600;font-size:22px}.head p{color:#b6a8cc}
.chn{color:#dccfe8}.chn span{color:#a697bf}
.text{font-family:Vollkorn,serif;color:#a697bf}.text b{color:#f6efe2}.text mark{background:${Y};color:#241836;border-radius:3px;padding:0 4px}
.word{font-family:Vollkorn,serif;font-weight:600;color:#fbf4e6;letter-spacing:-.5px}
.speed{color:#c3b5d9}.speed b{color:#f6efe2;font-weight:500;font-size:30px}
.sent{color:#d6c9e6}.sent svg{color:#f6efe2}
.stat{color:#c6b9db}.stat b,.one{color:#f0e6ee}.one{font-weight:500}
`;
let s = 7; const R = (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); };
const n1 = (v) => v.toFixed(1);

const train = (x) => {
  const win = [-34.2, -29.4, -24.6, -14.6, -9.8].map((a, i) => `<rect x="${a}" y="-10.5" width="3.7" height="4.2" rx=".6" fill="${["#ffd67a", "#f4c256", "#ffdd8e", "#f4c256", "#ffd67a"][i]}"/>`).join("");
  const wheel = (a) => `<circle cx="${a}" cy="-1.8" r="1.8" fill="#150d24"/><circle cx="${a}" cy="-1.8" r=".6" fill="#a593c8"/>`;
  return `<g id="train" transform="translate(${x} 626)">
<path d="M-1 -4.6L30 -9V0L-1 -2.6Z" fill="url(#beam)"/>
<ellipse cx="-32" cy="16" rx="33" ry="3.2" fill="${Y}" opacity=".2" filter="url(#soft)"/>
<g><path d="M-65 -2.4H-40V-3.8H-65Z" fill="#150d24"/>
<path d="M-59.4 -3V-10.2H-41.4V-3Z" fill="#7a5aa6"/><path d="M-59.4 -3V-5H-41.4V-3Z" fill="#5f4388"/>
<path d="M-66 -9.9Q-65 -11.9 -61 -11.9H-43Q-40.4 -11.9 -40 -9.9Z" fill="#cdbde6"/><path d="M-46 -11.6V-13.8" stroke="#a593c8" stroke-width="1.5"/>
<path d="M-64.6 -10V-3M-64.6 -6H-59.6" stroke="#a593c8" stroke-width=".7" fill="none"/>
<circle cx="-62" cy="-8.3" r="1" fill="#efd9b4"/><path d="M-63.1 -3.4V-6.2Q-62 -8 -60.9 -6.2V-3.4Z" fill="#1d1230"/>
<g fill="#ffd67a"><rect x="-57.6" y="-9" width="3.6" height="3.7"/><rect x="-52.3" y="-9" width="3.6" height="3.7" fill="#f4c256"/><rect x="-47" y="-9" width="3.6" height="3.7"/></g>
<path d="M-55.8 -9V-5.3M-50.5 -9V-5.3M-45.2 -9V-5.3" stroke="#7a5aa6" stroke-width=".5"/>${wheel(-60)}${wheel(-45)}</g>
<path d="M-41 -3.2H-36" stroke="#150d24" stroke-width="1.2"/>
<g><path d="M-36 -2V-11Q-36 -12.4 -34.6 -12.4H-7C-3.4 -12.4 -2 -9.6 -.7 -6.2Q0 -4.4 0 -2Z" fill="#8a67b8"/>
<path d="M-36 -2V-5.3H-.4Q0 -4 0 -2Z" fill="#5f4388"/><path d="M-36 -5.3H-.4" stroke="#e6d6f2" stroke-width=".6"/>
<path d="M-36.4 -11.6Q-36 -13 -34.4 -13H-7Q-3.6 -13 -2 -10.6L-4.6 -11.5H-36Z" fill="#dccdf0"/>
<path d="M-31 -13.8H-25M-17 -13.8H-11" stroke="#a593c8" stroke-width="1.3" stroke-linecap="round"/>
${win}<path d="M-5 -10.5H-4.2Q-3 -9.3 -2 -6.3H-5Z" fill="#ffe6a8"/>
<rect x="-19.9" y="-10.6" width="4.1" height="8" rx=".4" fill="#4c3470"/><rect x="-19" y="-9.9" width="2.3" height="3" fill="#f4c256"/>
<path d="M-28.6 -6.3Q-28.6 -8 -27.5 -8Q-26.5 -8 -26.4 -6.3Z" fill="#3a2458"/><circle cx="-27.5" cy="-8.6" r=".8" fill="#3a2458"/>
<circle cx="-1" cy="-3.9" r="1.1" fill="#fff3cf"/>${wheel(-31.5)}${wheel(-26.5)}${wheel(-10.5)}${wheel(-5.5)}</g>
<rect id="touch" x="-72" y="-22" width="84" height="48" fill="none" pointer-events="all"/></g>`;
};

const world = (start) => {
  s = 7;
  // The creek: a winding middle line with a width that grows towards the reader.
  const mid = [[250, 604, 3], [282, 609, 5], [300, 617, 8], [303, 632, 13], [322, 648, 20], [352, 672, 30], [345, 712, 42], [300, 760, 50], [250, 800, 58], [205, 856, 74]];
  const w = start ? 1.75 : 0.8;
  const side = (k) => mid.map(([x, y, d]) => [x + k * d * w * 0.5 + R(-1, 1), y]);
  const curve = (p) => p.slice(1).map(([x, y], i) => { const [a, b] = p[i], m = (b + y) / 2; return `C${n1(a)} ${n1(m)} ${n1(x)} ${n1(m)} ${n1(x)} ${n1(y)}`; }).join("");
  const L = side(-1), Q = side(1).reverse();
  const creek = `M${n1(L[0][0])} ${L[0][1]}${curve(L)}L${n1(Q[0][0])} ${Q[0][1]}${curve(Q)}Z`;
  // Puddles left by the water, flat and uneven.
  const pools = [[64, 611, 26, 1], [150, 616, 18, 1], [38, 646, 24, 2.2], [88, 652, 15, 1.4], [46, 826, 44, 5], [118, 842, 30, 3.5], [338, 832, 32, 4]]
    .map(([x, y, a, b]) => { const k = start ? 1.35 : 1; return `<path d="M${x - a * k} ${y}Q${x - a * 0.4} ${y - b * 1.6 * k} ${x + a * 0.3} ${y - b * k}T${x + a * k} ${y + b * 0.3}Q${x + a * 0.5} ${y + b * 1.2 * k} ${x - a * 0.1} ${y + b * k}T${x - a * k} ${y}Z"/>`; }).join("");
  // Ripples in the sand, short strokes of the chalk.
  let rip = "";
  for (let i = 0; i < 46; i++) { const y = 808 + R() ** 1.3 * 42, x = R(-10, 390), l = R(10, 26); rip += `M${n1(x)} ${n1(y)}q${n1(l / 2)} ${n1(R(-2.4, -0.8))} ${n1(l)} ${n1(R(-0.6, 0.8))}`; }
  const boat = `<g transform="translate(270 ${start ? 833 : 837}) scale(.85) rotate(${start ? 0 : -11})"><path d="M-17 -6Q-15 1 -9 2H10Q16 0 19 -8Q8 -4 -17 -6Z" fill="#150e25"/><path d="M-17 -6Q8 -4 19 -8" stroke="#8d78b4" stroke-width="1" fill="none"/><path d="M2 -5V-27M2 -25L-13 -6" stroke="#150e25" stroke-width="1.2" fill="none"/></g>`;
  const bird = `<g transform="translate(${start ? 372 : 366} 671)" stroke="#120b20" fill="none" stroke-linecap="round"><path d="M-1 0L-.6 -4M1.6 0L1.2 -4" stroke-width=".7"/><path d="M5.6 -4.6Q2 -8 -2 -7Q-3 -8.6 -3.2 -10.4Q-4.6 -11.4 -5.4 -10.2Q-4.6 -8 -3.6 -5.6Q-1 -3 5.6 -4.6Z" fill="#120b20" stroke="none"/><path d="M-5 -10.4Q-8.4 -10 -9.4 -7.2" stroke-width=".7"/></g>`;
  return `<g filter="url(#chalk)"><rect x="-10" y="480" width="413" height="126" fill="url(#sky)"/><rect x="-10" y="560" width="413" height="45" fill="url(#last)"/>
<rect x="-10" y="604" width="413" height="260" fill="url(#mud)"/><path d="M-10 604.6H403" stroke="#8b76b3" stroke-width="1.3" opacity=".4"/></g>
<g filter="url(#edge)"><path d="${creek}" fill="url(#creek)"/><path d="${creek}" fill="none" stroke="#150e25" stroke-width="1.4" opacity=".45"/><g fill="#43345f" opacity=".6">${pools}</g><path d="${rip}" stroke="#3f315c" stroke-width="1" stroke-linecap="round" fill="none" opacity=".6"/></g>
<rect y="480" width="393" height="372" filter="url(#sheen)" mask="url(#low)"/>${boat}${bird}`;
};

const defs = (x) => `<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="#1f1636"/><stop offset=".6" stop-color="#2b2045"/><stop offset="1" stop-color="#433360"/></linearGradient>
<radialGradient id="last" cx=".2" cy="1" r=".6" gradientTransform="matrix(1 0 0 1 0 0)"><stop offset="0" stop-color="${Y}" stop-opacity=".2"/><stop offset="1" stop-color="${Y}" stop-opacity="0"/></radialGradient>
<linearGradient id="mud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2d57"/><stop offset=".25" stop-color="#2a2042"/><stop offset="1" stop-color="#1c1430"/></linearGradient>
<linearGradient id="creek" gradientUnits="userSpaceOnUse" x1="0" y1="604" x2="0" y2="852"><stop offset="0" stop-color="#77639f"/><stop offset=".2" stop-color="#4b3b6e"/><stop offset=".65" stop-color="#33274e"/><stop offset="1" stop-color="#3a2d58"/></linearGradient>
<linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="30" y2="0"><stop offset="0" stop-color="#ffe6a8" stop-opacity=".5"/><stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/></linearGradient>
<linearGradient id="lowg" x1="0" y1="0" x2="0" y2="1"><stop offset=".34" stop-color="#000"/><stop offset=".4" stop-color="#fff"/><stop offset="1" stop-color="#999"/></linearGradient><mask id="low"><rect y="480" width="393" height="372" fill="url(#lowg)"/></mask>
<filter color-interpolation-filters="sRGB" id="soft" x="-20%" y="-300%" width="140%" height="700%"><feGaussianBlur stdDeviation="4 2"/></filter>
<filter color-interpolation-filters="sRGB" id="edge" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".06 .2" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".35"/></filter>
<filter color-interpolation-filters="sRGB" id="chalk" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".5 .8" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .75  0 0 0 0 .65  0 0 0 0 .95  .18 0 0 0 -.07"/><feComposite in2="SourceGraphic" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter>
<filter color-interpolation-filters="sRGB" id="sheen" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004 .07" numOctaves="3" seed="21"/><feColorMatrix values="0 0 0 0 .62  0 0 0 0 .52  0 0 0 0 .82  .8 0 0 0 -.36"/></filter>
<filter color-interpolation-filters="sRGB" id="rough" x="-2%" y="-20%" width="104%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".25" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
<clipPath id="r"><rect width="${x}" height="852"/></clipPath><clipPath id="bar"><rect x="24" y="626" width="345" height="6" rx="3"/></clipPath></defs>`;

const DIAL = /<path d="M125\.0 666\.5[^>]*Z"/;
for (const [f, x, start] of [["middle", 237.9, false], ["start", 37.8, true]]) {
  let h = fs.readFileSync(`../common/base/${f}.html`, "utf8");
  h = h.replace("</style>", css + "</style>").replace("background:#212121;border-radius:0 0 22px 22px", "background:#2a1f40;border-radius:0 0 14px 14px;box-shadow:0 1px 0 #3c2e58");
  const dial = h.match(DIAL)[0];
  const art = `${defs(x)}${world(start)}
<g id="causeway"><g filter="url(#rough)"><path d="M344 631Q356 619 372 617H400V634H340Z" fill="#241a3a"/><path d="M-6 630H399V637Q300 641 200 638T-6 639Z" fill="#150e25"/></g>
<path d="M374 618V610.5H391V618Z" fill="#1a1230"/><path d="M371.5 611.5L377 604H389L394 611.5Z" fill="#191129"/><path d="M386 604V601.5" stroke="#191129" stroke-width="2"/><rect x="379" y="612.6" width="3" height="3.2" fill="#d9a74a"/>
<ellipse cx="${n1((24 + x) / 2)}" cy="643" rx="${n1((x - 24) / 2)}" ry="2.6" fill="${Y}" opacity=".16" filter="url(#soft)"/>
<g clip-path="url(#bar)"><rect x="24" y="626" width="345" height="6" fill="#7c68a3"/><rect x="24" y="626" width="${n1(x - 24)}" height="6" fill="${Y}"/></g></g>
${train(x)}<circle id="place" cx="${x}" cy="629" r="1" fill="none"/>
<rect y="688" width="393" height="72" fill="#1a122b" opacity=".86"/>${dial} fill="#392b56"/><path d="M196.5 672V699M196.5 757V776" stroke="#5d4b80" stroke-width="2" stroke-linecap="round"/></svg>`;
  h = h.replace(/<defs>[\s\S]*?<\/svg>(?=<button class="sent prev")/, () => art);
  fs.writeFileSync(`${f}.html`, h);
}

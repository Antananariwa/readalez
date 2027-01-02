import fs from "node:fs"; import { C, P } from "./scene.mjs"; import { B7, Y5 } from "./pages.mjs";
const dir = new URL(".", import.meta.url).pathname;
// icon: the lit train comes in from the left, its lamp on the wet ground
const icon = (id, size) => `<svg width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true"><defs>
<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C(.36, .03, 285)}"/><stop offset=".55" stop-color="${C(.42, .055, 340)}"/><stop offset=".69" stop-color="${C(.60, .085, 28)}"/></linearGradient>
<linearGradient id="${id}g" x1="0" y1="82" x2="0" y2="120" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C(.36, .045, 335)}"/><stop offset="1" stop-color="${C(.28, .04, 328)}"/></linearGradient>
<linearGradient id="${id}w" x1="0" y1="50" x2="0" y2="65" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C(.95, .06, 93)}"/><stop offset="1" stop-color="${P.lampDeep}"/></linearGradient>
<linearGradient id="${id}r" x1="0" y1="84" x2="0" y2="112" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.lampDeep}" stop-opacity=".75"/><stop offset="1" stop-color="${P.lampDeep}" stop-opacity="0"/></linearGradient>
<radialGradient id="${id}h"><stop offset="0" stop-color="${P.lampPale}"/><stop offset=".25" stop-color="${P.lamp}" stop-opacity=".65"/><stop offset="1" stop-color="${P.lampDeep}" stop-opacity="0"/></radialGradient>
<clipPath id="${id}c"><rect width="120" height="120" rx="27"/></clipPath><filter id="${id}b"><feGaussianBlur stdDeviation="1.1"/></filter></defs>
<g clip-path="url(#${id}c)"><rect width="120" height="120" fill="url(#${id}s)"/>
<path d="M-2 66C20 60 36 58 58 63C80 68 98 67 122 62V84H-2Z" fill="${C(.45, .055, 350)}"/>
<path d="M-2 81.5C40 81 80 82 122 81.4V122H-2Z" fill="url(#${id}g)"/>
<g stroke="${P.haze}" stroke-linecap="round" opacity=".34"><path d="M31 11L27.6 27M66 16L62 35M97 9L94.4 21M104 34L100.3 52M13 28L10.6 39M49 30.5L46.9 41" stroke-width="1.5"/></g>
<g fill="url(#${id}r)" filter="url(#${id}b)"><path d="M3 84H19L17 110H5ZM25 84H41L40 107H26.4ZM47 84H55L54 101H48Z"/></g>
<path d="M-4 77.5V42.6Q0 41.4 8 41.2L52 41.5C68 42 77 51 82.6 62.4C86 68.4 86.4 73 84.6 76.4Q83.6 78.4 80 78.6L-4 78Z" fill="${C(.26, .055, 336)}"/>
<path d="M-4 68.8L56 68.4Q72 67.6 83.2 63.9Q85.3 67.6 85.6 71.4L-4 72.8Z" fill="${C(.48, .095, 352)}"/>
<path d="M-2 42.6L52 42.5C66 43 75 50.6 80.4 59.6" fill="none" stroke="${C(.76, .06, 28)}" stroke-width="1.6" stroke-linecap="round"/>
<path d="M4.6 50.2L16.8 50Q18.4 50 18.5 51.6L18.6 62.2Q18.6 64 16.8 64L4.8 64.2Q3 64.2 3 62.4L2.8 52Q2.8 50.2 4.6 50.2ZM26.6 50L39 50.2Q40.6 50.2 40.6 51.8L40.4 62.4Q40.4 64.1 38.6 64.1L26.8 63.9Q25 63.9 25 62.2L24.9 51.6Q24.9 50 26.6 50Z" fill="url(#${id}w)"/>
<path d="M49.8 50H56C64 50.4 70.4 54.4 74.6 60.8Q64 64 49.8 63.8Q48.2 63.8 48.2 62L48.1 51.8Q48.1 50 49.8 50Z" fill="${C(.66, .085, 55)}"/>
<path d="M-2 80.6L84 80.2" stroke="${P.lampDeep}" stroke-width="2.2"/><path d="M84 80.2L122 80.6" stroke="${C(.58, .05, 5)}" stroke-width="2"/>
<circle cx="83" cy="69.6" r="27" fill="url(#${id}h)"/><circle cx="83" cy="69.6" r="5" fill="${C(.995, .015, 95)}"/>
<path d="M80 85C81.6 92 79.4 98 82.6 109C87 99 84.6 92 86.4 85Z" fill="${P.lamp}" opacity=".8" filter="url(#${id}b)"/></g></svg>`;
// the cover: one lit window by the water, in the rain
const cover = `<svg width="92" height="134" viewBox="0 0 92 134" aria-hidden="true"><defs>
<linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C(.47, .035, 262)}"/><stop offset=".62" stop-color="${C(.62, .045, 345)}"/></linearGradient>
<linearGradient id="cw" x1="0" y1="92" x2="0" y2="134" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C(.56, .045, 340)}"/><stop offset="1" stop-color="${C(.38, .04, 285)}"/></linearGradient><filter id="cb"><feGaussianBlur stdDeviation=".8"/></filter><radialGradient id="ch"><stop offset="0" stop-color="${P.lamp}" stop-opacity=".7"/><stop offset="1" stop-color="${P.lamp}" stop-opacity="0"/></radialGradient></defs>
<rect width="92" height="134" fill="url(#cs)"/>
<path d="M0 74C9 70 15 73 22 67C31 62 38 69 47 66C58 60 66 66 74 63C82 61 87 65 92 63V94H0Z" fill="${C(.53, .045, 335)}" filter="url(#cb)"/>
<path d="M0 84C6 81 10 76 13 79C17 73 21 79 25 78C29 82 33 80 37 84C50 86 60 84 66 80C70 74 73 79 77 76C81 72 86 78 92 76V94H0Z" fill="${C(.40, .05, 330)}"/>
<path d="M0 92.4C20 91.2 40 93 60 91.8C74 91.2 84 92.2 92 91.6V134H0Z" fill="url(#cw)"/>
<path d="M43.6 92.2L43.8 82.2L41.4 82.4L50.4 74.8L60.2 74.6L66.2 82L64.2 82.1L64.4 92Z" fill="${C(.27, .05, 335)}"/><path d="M57.4 74.8L57.3 71.6L60 71.5L60.2 77Z" fill="${C(.27, .05, 335)}"/>
<circle cx="52.2" cy="86" r="12" fill="url(#ch)"/><path d="M49.6 83.7L54.9 83.5L55 88.6L49.7 88.7Z" fill="${C(.94, .075, 90)}"/><path d="M52.2 83.6V88.6M49.6 86.1H55" stroke="${C(.5, .07, 40)}" stroke-width=".5"/>
<path d="M50 94.5C51 101 48.8 107 51.4 118C55.6 108 53.6 101 55 94.5Z" fill="${P.lamp}" opacity=".62" filter="url(#cb)"/>
<g stroke="${C(.84, .025, 340)}" stroke-linecap="round" stroke-width=".55" opacity=".45"><path d="M9 40L7 50M20 58L18.4 66M30 44L27.6 56M41 52L39.6 59M70 42L67.7 53.5M82 50L80 60M76 60L75 65.5M59 54L57.8 60M87 32L85.5 39.5"/></g>
<text x="46" y="24" text-anchor="middle" font-family="Text" font-weight="700" font-size="17" fill="${P.ink}">Walden</text></svg>`;
const sw = [["slate", C(.30, .024, 285)], [0, C(.325, .042, 338)], [0, P.cross], [0, C(.45, .09, 350)], [0, C(.68, .09, 40)], [0, P.haze], [0, P.lamp]];
const h = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Readalez: the mood outside the reading screen</title><style>${B7}${Y5}
*{box-sizing:border-box;margin:0;padding:0}body{background:#000}
#strip{position:relative;width:786px;height:300px;overflow:hidden;background:linear-gradient(${P.sheetTop},${C(.315, .04, 335)});color:${P.ink};font-family:Small,sans-serif;font-weight:500}#strip>*{position:absolute}svg{display:block}
.name{left:190px;top:88px;font:700 52px/64px Text;letter-spacing:-.8px}
.sw{left:48px;top:198px;display:flex;gap:10px}.sw i{width:41px;height:40px;border-radius:9px;box-shadow:inset 0 0 0 1px ${C(.55, .03, 335)}55}
.card{left:436px;top:62px;width:302px;height:176px;border-radius:20px;background:linear-gradient(${C(.375, .046, 336)},${C(.345, .044, 330)});display:flex;gap:17px;padding:21px 20px}
.cv{flex:none;width:92px;height:134px;border-radius:5px 8px 8px 5px;overflow:hidden;box-shadow:0 5px 14px ${C(.20, .03, 325)}}
.card h2{font:700 22px/26px Text}.card p{font-size:14.5px;line-height:19px;color:${C(.79, .03, 345)};white-space:nowrap}
.pr{display:flex;align-items:center;gap:9px;margin-top:9px;font-size:15px;color:${P.lamp}}
.go{margin-top:9px;height:44px;width:128px;border:0;border-radius:13px;background:linear-gradient(${C(.945, .06, 93)},${C(.885, .088, 84)});color:${C(.27, .06, 336)};font:500 17px/44px Small}
</style><div id="strip"><div style="left:48px;top:62px">${icon("i", 120)}</div><div class="name">Readalez</div>
<div class="sw">${sw.map(([, c]) => `<i style="background:${c}"></i>`).join("")}</div>
<div class="card"><div class="cv">${cover}</div><div><h2>Walden</h2><p>Henry David Thoreau</p><div class="pr"><svg width="106" height="14.4" viewBox="0 0 118 16" aria-hidden="true"><defs><radialGradient id="ph"><stop offset="0" stop-color="${P.lamp}" stop-opacity=".8"/><stop offset="1" stop-color="${P.lampDeep}" stop-opacity="0"/></radialGradient></defs><path d="M2 8H116" stroke="${C(.55, .05, 345)}" stroke-width="2" stroke-linecap="round"/><path d="M2 8H72.7" stroke="${P.lampDeep}" stroke-width="3" stroke-linecap="round"/><circle cx="72.7" cy="8" r="8" fill="url(#ph)"/><circle cx="72.7" cy="8" r="3" fill="${C(.99, .02, 95)}"/></svg>62%</div><button class="go">Continue</button></div></div></div></html>`;
fs.writeFileSync(`${dir}../strip.html`, h);

import fs from "node:fs";
const dir = new URL(".", import.meta.url).pathname;
// OKLCH to hex, so equal L means equal brightness
const C = (L, c, h) => { const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return "#" + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]
    .map(v => Math.max(0, Math.min(1, v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055))).map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join(""); };
let seed = 41; const R = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const f = (n) => +n.toFixed(2);
const P = {
  bg: C(.255, .034, 325), sheetTop: C(.30, .024, 285), sheetLow: C(.325, .042, 338),
  side: C(.305, .036, 328), cross: C(.365, .046, 334), tick: C(.52, .045, 340),
  ink: C(.945, .022, 80), soft: C(.755, .03, 345), mid: C(.85, .025, 20),
  lamp: C(.91, .085, 88), lampDeep: C(.82, .105, 74), lampPale: C(.96, .05, 95),
  haze: C(.76, .03, 350), plum: C(.31, .07, 336), slate: C(.38, .022, 250),
};
// ---------- the train, drawn from its front (x = 0) backwards
const Y = 629.6; // rail
const win = (x, w, o = {}) => { const t = 616.9 + (o.t ?? 0), h = o.h ?? 5.5, r = .9, b = t + h, j = o.j ?? .12;
  const d = `M${f(x + r)} ${f(t)}L${f(x + w - r)} ${f(t + j)}Q${f(x + w)} ${f(t + j)} ${f(x + w)} ${f(t + r + j)}L${f(x + w - j)} ${f(b - r * .6)}Q${f(x + w - j)} ${f(b)} ${f(x + w - r * .7)} ${f(b)}L${f(x + r * .7)} ${f(b - j)}Q${f(x)} ${f(b - j)} ${f(x + j)} ${f(b - r)}L${f(x)} ${f(t + r)}Q${f(x)} ${f(t)} ${f(x + r)} ${f(t)}Z`;
  return { d, x, w, t, b, ...o }; };
// every wagon has its own windows: k = what you find inside on a second look
const cars = [
  { a: -79.5, z: 0, front: true, w: [[-76.6, 2.5, { h: 8.6, door: 1 }], [-71.6, 6.2, { k: "seats" }], [-63.7, 6.4, { k: "curtainL" }], [-55.5, 6.2], [-47.6, 6.5, { k: "lamp" }], [-39.3, 6.2, { k: "seats" }], [-31.4, 6.3], [-23.4, 6.1, { k: "curtainR" }], [-14.9, 2.6, { h: 8.6, door: 1 }]] },
  { a: -163.2, z: -82.3, w: [[-160.4, 2.5, { h: 8.6, door: 1 }], [-155.2, 8.9, { k: "table" }], [-144.2, 8.6, { k: "table" }], [-133.4, 9, { k: "curtainB" }], [-122.2, 8.7, { k: "table" }], [-111.4, 8.8, { k: "lamp" }], [-100.7, 8.4, { k: "table" }], [-88.2, 2.6, { h: 8.6, door: 1 }]] },
  { a: -246.6, z: -166, w: [[-243.8, 2.5, { h: 8.6, door: 1 }], [-238.3, 6.1, { k: "seats" }], [-230.3, 6.3, { k: "curtainR" }], [-222.1, 6.1], [-214.1, 6.3, { k: "seats" }], [-205.9, 6.2], [-197.9, 6.4, { k: "lamp" }], [-189.6, 6.1, { k: "seats" }], [-181.6, 6], [-171.9, 2.6, { h: 8.6, door: 1 }]] },
];
function train(X) {
  let s = "", lights = "", refl = "";
  const g = (x) => f(X + x);
  for (const c of cars) {
    const a = c.a, z = c.z;
    // gangway
    if (!c.front) s += `<path d="M${g(z - .5)} 616.4L${g(z + 3.4)} 616.5L${g(z + 3.3)} 627L${g(z - .5)} 627Z" fill="${C(.22, .04, 335)}"/>`;
    // wheels and what hangs under the floor
    const wh = (x) => `<circle cx="${g(x)}" cy="628.2" r="1.35"/>`;
    s += `<g fill="${C(.19, .03, 330)}">${[a + 7, a + 12.4, z - 18.5, z - 13].map(wh).join("")}<path d="M${g(a + 4.5)} 626.4H${g(a + 15)}L${g(a + 14)} 628.3H${g(a + 5.6)}ZM${g(z - 21)} 626.4H${g(z - 10.6)}L${g(z - 11.5)} 628.3H${g(z - 20)}ZM${g(a + 24)} 626.4H${g(a + 36.5)}L${g(a + 35.6)} 628.5Q${g(a + 30)} 628.9 ${g(a + 25)} 628.4Z"/></g>`;
    const body = c.front
      ? `M${g(a + .4)} 626.7L${g(a)} 616Q${g(a + .3)} 613.7 ${g(a + 3)} 613.3L${g(-40)} 612.9L${g(-11)} 613.1C${g(-6.2)} 613.3 ${g(-3.6)} 615 ${g(-2.3)} 618.2C${g(-1)} 621.4 ${g(0)} 622.9 ${g(0)} 625.2C${g(0)} 626.6 ${g(-.5)} 627.5 ${g(-1.6)} 627.9L${g(-6)} 627.7L${g(-7.2)} 626.8Z`
      : `M${g(a + .4)} 626.7L${g(a)} 616Q${g(a + .3)} 613.7 ${g(a + 3)} 613.3L${g((a + z) / 2)} 612.9L${g(z - 3)} 613.2Q${g(z - .4)} 613.6 ${g(z)} 616.1L${g(z - .3)} 626.8Z`;
    s += `<path d="${body}" fill="url(#body)"/>`;
    // lower panel, and the wet roof with the last of the sky on it
    s += c.front
      ? `<path d="M${g(a + .2)} 623.7L${g(-1)} 623.5Q${g(0)} 624.6 ${g(0)} 625.4L${g(-1)} 625.5L${g(a + .3)} 625.4Z" fill="${C(.45, .09, 350)}"/><path d="M${g(a + 2.2)} 613.6L${g(-40)} 613.1L${g(-11)} 613.3Q${g(-5.6)} 613.6 ${g(-3.3)} 616.6" fill="none" stroke="url(#roofwet)" stroke-width=".65" stroke-linecap="round"/>`
      : `<path d="M${g(a + .2)} 623.7L${g(z - .1)} 623.6L${g(z - .2)} 625.3L${g(a + .3)} 625.4Z" fill="${C(.43, .085, 348)}"/><path d="M${g(a + 2.2)} 613.6L${g((a + z) / 2)} 613.1L${g(z - 2.6)} 613.5" fill="none" stroke="${C(.66, .045, 5)}" stroke-width=".7" stroke-linecap="round"/>`;
    // vents
    for (const v of c.front ? [a + 15, a + 41] : [a + 22, a + 57]) s += `<path d="M${g(v)} 613.2L${g(v + .6)} 612.1L${g(v + 5.2)} 612L${g(v + 5.8)} 613.1Z" fill="${C(.36, .05, 340)}"/>`;
    for (const [x, w, o = {}] of c.w) {
      const q = win(X + x, w, { j: R(-.16, .16), ...o }), x0 = X + x;
      lights += `<path d="${q.d}"/>`;
      s += `<path d="${q.d}" fill="url(#${o.door ? "pane2" : "pane"})"/>`;
      const dk = C(.60, .09, 50), am = C(.76, .11, 66);
      if (o.k === "seats") s += `<path d="M${f(x0 + .5)} ${f(q.b-.1)}l.2-1.3q.1-.5.6-.5h.5q.4 0 .4.5l.1 1.3ZM${f(x0 + 2.9)} ${f(q.b-.1)}l.2-1.2q.1-.5.6-.5h.5q.4 0 .4.5l.1 1.2Z" fill="${dk}"/>`;
      if (o.k === "table") s += `<path d="M${f(x0 + .5)} ${f(q.b-.1)}l-.1-1.8q0-.4.5-.4q.5 0 .6.4l.4 1.8ZM${f(x0 + w - 1.9)} ${f(q.b-.1)}l.4-1.9q.1-.4.6-.4q.5 0 .5.4l-.1 1.9ZM${f(x0 + 3)} ${f(q.b - .8)}h${f(w - 6)}v.4h${f(w > 8.8 ? -1 : -.8)}v.4h-.5v-.4h-1.2Z" fill="${dk}"/>`;
      if (o.k === "curtainL" || o.k === "curtainB") s += `<path d="M${f(x0 + .2)} 617.1h1.9q.2 2.6-1.3 4.6l-.6.2Z" fill="${am}"/>`;
      if (o.k === "curtainR" || o.k === "curtainB") s += `<path d="M${f(x0 + w - .2)} 617.1h-1.9q-.2 2.6 1.3 4.6l.6.2Z" fill="${am}"/>`;
      if (o.k === "lamp") s += `<path d="M${f(x0 + w / 2 - .9)} 620.5l.5-1.2h.9l.5 1.2Z" fill="${C(.99, .03, 95)}"/><path d="M${f(x0 + w / 2)} 620.5v1.9" stroke="${dk}" stroke-width=".35"/>`;
      // its light on the wet ground: a smear that falls apart as it comes nearer
      const cx = x0 + w / 2, hw = w / 2;
      const end = o.door ? R(643, 647) : R(650, 656), b1 = R(-1, 1), b2 = R(-1.4, 1.4), wd = R(1.05, 1.35);
      const l = `M${f(cx - hw * .9)} 631C${f(cx - hw * .7 + b1)} 636 ${f(cx - hw * wd + b2)} 642 ${f(cx - hw * .6 + b1)} ${f(end)}L${f(cx + hw * .5 + b2)} ${f(end - R(0, 3))}C${f(cx + hw * wd + b1)} 644 ${f(cx + hw * .7 + b2)} 637 ${f(cx + hw * .92)} 631Z`;
      refl += `<path d="${l}"/>`;
    }
  }
  // the driver's window and the lamp at the front
  s += `<path d="M${g(-9.6)} 616.6L${g(-5.6)} 616.8Q${g(-4.4)} 617.2 ${g(-3.3)} 619.8L${g(-2.6)} 621.7L${g(-9.5)} 621.8Z" fill="url(#pane)"/><path d="M${g(-6.4)} 616.7L${g(-5.9)} 621.8" stroke="${C(.27, .05, 335)}" stroke-width=".5"/>`;
  lights += `<path d="M${g(-9.6)} 616.6L${g(-5.6)} 616.8L${g(-2.6)} 621.7L${g(-9.5)} 621.8Z"/>`;
  return { s, lights, refl };
}
function rain(n, y0, y1, lo, hi, th, x0 = -5, x1 = 400) { let d = ""; for (let i = 0; i < n; i++) { const x = R(x0, x1), y = y0 + (y1 - y0) * R(), l = R(lo, hi), k = .2 + R(-.02, .02), w = th * R(.6, 1.15); d += `M${f(x)} ${f(y)}L${f(x - l * k * .8 + w / 2)} ${f(y + l * .8)}L${f(x - l * k)} ${f(y + l)}L${f(x - l * k * .78 - w / 2)} ${f(y + l * .74)}Z`; } return d; }
// grass: uneven blades in loose tufts along a line
function grass(list) { let d = ""; for (const [x0, x1, y, n, h] of list) d += `M${x0 - 6} ${y + .5}C${f(x0 + 2)} ${f(y - .5)} ${f((x0 + x1) / 2)} ${f(y - .9)} ${f(x1 - 3)} ${f(y - .3)}Q${f(x1 + 4)} ${f(y)} ${x1 + 9} ${f(y + .4)}C${f(x1)} ${f(y + 1.3)} ${f(x0 + 6)} ${f(y + 1.5)} ${x0 - 6} ${f(y + .5)}Z`; for (const [x0, x1, y, n, h] of list) for (let i = 0; i < n; i++) { const x = R(x0, x1), e = 1 - Math.abs((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) * .6, l = h * e * R(.45, 1.1), b = R(-.9, .6) * l * .5, yy = y + R(-.3, .5), w = R(.18, .34); d += `M${f(x - w)} ${f(yy)}Q${f(x - w * .4)} ${f(yy - l * .6)} ${f(x + b)} ${f(yy - l)}Q${f(x + w)} ${f(yy - l * .5)} ${f(x + w)} ${f(yy)}Z`; } return d; }
const pools = `M-5 634.6C10 633 31 634.2 48 633.6C66 633 83 634.1 97 635.4C86 637.3 72 636.4 61 638.3C44 640.6 18 638.7 -5 640.2Z
M109 636.1C124 633.4 149 634.8 166 633.7C184 632.7 206 633.5 219 634.9C209 636 203 637.4 188 637.3C170 637.2 160 639.4 142 638.7C130 638.2 117 638 109 636.1Z
M31 645.6C47 642.3 71 644 88 642.8C109 641.4 133 643.4 151 642.6C162 642.2 171 643.6 177 645C163 646.8 149 646 135 648C115 650.6 92 647.8 74 649.4C57 650.5 43 648 31 645.6Z
M187 642.2C202 639.7 219 641.1 232 640C244 639.1 259 640.2 268 641.7C259 643 252 642.8 244 644.6C231 647 216 645 205 645.4C197 645.5 191 644 187 642.2Z
M283 636.2C297 634.6 312 635.5 326 634.7C336 634.2 347 635 354 636C343 637.4 334 636.8 323 638.3C309 639.7 293 638.3 283 636.2Z
M291 647.4C308 643.7 331 645.4 349 643.9C366 642.6 384 643.3 400 642.4L400 650.6C380 649.6 366 652.2 345 651.4C325 650.8 303 650.6 291 647.4Z
M-5 651.2C12 649.8 28 651.2 44 652.4C29 654.3 12 653.8 -5 654.6Z`;
function streaks(n, x0, x1, y0, y1, lo, hi) { let d = ""; for (let i = 0; i < n; i++) { const t = R() ** .8, y = y0 + (y1 - y0) * t, w = R(lo, hi) * (.5 + t), x = R(x0, x1), h = R(.35, .8) * (.6 + t); d += `M${f(x)} ${f(y)}C${f(x + w * .2)} ${f(y - h)} ${f(x + w * .6)} ${f(y - h * R(.3, 1.1))} ${f(x + w)} ${f(y + R(-.2, .2))}C${f(x + w * .7)} ${f(y + h * .8)} ${f(x + w * .3)} ${f(y + h * R(.4, 1))} ${f(x)} ${f(y)}Z`; } return d; }
function scene(X) {
  const t = train(X);
  return `<svg class="scene" style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852" aria-hidden="true"><defs>
<linearGradient id="sky" x1="0" y1="540" x2="0" y2="626" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.bg}"/><stop offset=".46" stop-color="${C(.285, .04, 330)}"/><stop offset=".76" stop-color="${C(.385, .05, 342)}"/><stop offset="1" stop-color="${C(.46, .055, 356)}"/></linearGradient>
<radialGradient id="last" cx="0" cy="0" r="1" gradientTransform="matrix(185 0 0 20 322 617)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C(.72, .095, 52)}"/><stop offset=".3" stop-color="${C(.63, .09, 34)}" stop-opacity=".8"/><stop offset=".65" stop-color="${C(.52, .07, 8)}" stop-opacity=".4"/><stop offset="1" stop-color="${C(.46, .06, 355)}" stop-opacity="0"/></radialGradient>
<linearGradient id="land" x1="0" y1="628" x2="0" y2="657" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C(.335, .04, 335)}"/><stop offset=".6" stop-color="${C(.285, .036, 328)}"/><stop offset="1" stop-color="${P.bg}"/></linearGradient>
<linearGradient id="body" x1="0" y1="613" x2="0" y2="627" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C(.33, .055, 340)}"/><stop offset=".4" stop-color="${C(.245, .05, 336)}"/><stop offset="1" stop-color="${C(.27, .06, 340)}"/></linearGradient>
<linearGradient id="pane" x1="0" y1="616.8" x2="0" y2="622.6" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.lampPale}"/><stop offset=".55" stop-color="${P.lamp}"/><stop offset="1" stop-color="${P.lampDeep}"/></linearGradient>
<linearGradient id="pane2" x1="0" y1="616.8" x2="0" y2="625.6" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.lamp}"/><stop offset="1" stop-color="${C(.72, .1, 66)}"/></linearGradient>
<linearGradient id="fall" x1="0" y1="631" x2="0" y2="655" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C(.86, .1, 80)}" stop-opacity=".8"/><stop offset=".45" stop-color="${C(.76, .1, 66)}" stop-opacity=".45"/><stop offset="1" stop-color="${C(.66, .09, 50)}" stop-opacity="0"/></linearGradient>
<linearGradient id="wet" x1="0" y1="630" x2="0" y2="652" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C(.80, .1, 72)}" stop-opacity=".42"/><stop offset="1" stop-color="${C(.6, .09, 45)}" stop-opacity="0"/></linearGradient>
<linearGradient id="pool" x1="0" y1="632" x2="0" y2="654" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C(.50, .055, 358)}"/><stop offset="1" stop-color="${C(.42, .05, 345)}"/></linearGradient>
<radialGradient id="pool2" cx="0" cy="0" r="1" gradientTransform="matrix(95 0 0 26 326 634)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C(.66, .085, 36)}"/><stop offset=".6" stop-color="${C(.56, .07, 18)}" stop-opacity=".5"/><stop offset="1" stop-color="${C(.5, .06, 0)}" stop-opacity="0"/></radialGradient>
<linearGradient id="veil" x1="0" y1="585" x2="0" y2="634" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}" stop-opacity="0"/><stop offset=".3" stop-color="${P.haze}"/><stop offset=".8" stop-color="${P.haze}" stop-opacity=".8"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>
<linearGradient id="roofwet" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C(.6, .045, 0)}"/><stop offset="1" stop-color="${C(.76, .06, 32)}"/></linearGradient>
<clipPath id="inpool"><path d="${pools}"/></clipPath>
<radialGradient id="halo"><stop offset="0" stop-color="${P.lampPale}"/><stop offset=".22" stop-color="${P.lamp}" stop-opacity=".62"/><stop offset=".55" stop-color="${P.lampDeep}" stop-opacity=".2"/><stop offset="1" stop-color="${P.lampDeep}" stop-opacity="0"/></radialGradient>
<linearGradient id="edge" x1="0" y1="560" x2="0" y2="657" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000"/><stop offset=".25" stop-color="#333"/><stop offset=".46" stop-color="#fff"/><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<mask id="soft" maskUnits="userSpaceOnUse" x="0" y="540" width="393" height="120"><rect y="540" width="393" height="120" fill="url(#edge)"/></mask>
<filter id="b1" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="1"/></filter><filter id="b3" filterUnits="userSpaceOnUse" x="-20" y="560" width="440" height="110"><feGaussianBlur stdDeviation="2.6"/></filter><filter id="b7" filterUnits="userSpaceOnUse" x="-40" y="540" width="480" height="130"><feGaussianBlur stdDeviation="7 2"/></filter><filter id="b05" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation=".45 .3"/></filter>
</defs>
<rect y="540" width="393" height="90" fill="url(#sky)"/><rect y="560" width="393" height="70" fill="url(#last)" mask="url(#soft)"/>
<!-- low cloud across the last light -->
<g filter="url(#b1)" fill="${C(.37, .05, 340)}"><path d="M176 609C212 605.4 243 608.6 283 605.9C318 603.6 352 606.9 400 603.6L400 607.4C362 609.8 330 607.7 294 609.8C254 612 214 610 176 609Z" opacity=".75"/><path d="M262 599.5C296 596 334 599 400 595.4L400 598.4C352 601 306 601.8 262 599.5Z" opacity=".55"/><path d="M-4 603C40 599 90 603.4 148 600.6C112 606.2 52 606 -4 607Z" opacity=".5"/></g>
<g filter="url(#b05)"><path d="M236 611.9C262 610.6 281 611.6 306 610.4C331 609.5 352 610.9 398 609.2L398 611.1C366 612.4 345 611.7 322 612.6C296 613.5 262 612.7 236 611.9Z" fill="${C(.77, .095, 60)}" opacity=".6"/><path d="M282 615.3C304 614.3 322 615.2 341 614.3C360 613.6 380 614.5 398 613.9L398 615.2C374 616.1 350 615.6 331 616.3C312 616.8 296 616.2 282 615.3Z" fill="${C(.80, .095, 68)}" opacity=".55"/><path d="M206 604.1C240 602.6 272 603.5 318 601.8C292 604.2 250 605.3 206 604.1Z" fill="${C(.62, .08, 25)}" opacity=".45"/></g>
<!-- far hills, nearly gone in the rain -->
<path d="M-5 617C24 612.4 44 606.8 78 606C112 605.4 128 611.5 161 612.8C192 614 212 609.6 243 611.4C268 612.8 282 617.4 312 617.6C344 617.8 366 612.6 398 610.6L398 631L-5 631Z" fill="${C(.455, .05, 352)}" opacity=".85" filter="url(#b05)"/>
<path d="M150 630C184 628.6 208 623.8 232 623.2C240 623 247 622.6 254 622.2C259 620.4 262 621.4 266 621.8C272 619.6 277 620.3 281 621.9C301 622.4 318 623 332 621.8C337 619.8 341 620.4 345 621.6C361 621.9 378 620.9 398 621.6L398 632L150 632Z" fill="${C(.395, .05, 344)}" filter="url(#b05)"/>
<!-- rain hanging from the cloud -->
<g filter="url(#b7)" fill="url(#veil)"><path d="M262 585L330 585L318 634L250 634Z" opacity=".17"/><path d="M344 585L372 585L362 634L330 634Z" opacity=".2"/><path d="M196 585L232 585L222 634L182 634Z" opacity=".12"/><path d="M36 585L112 585L100 634L22 634Z" opacity=".13"/><path d="M140 585L160 585L150 634L128 634Z" opacity=".09"/></g>
<ellipse cx="262" cy="625" rx="46" ry="5" fill="${C(.60, .05, 5)}" opacity=".5" filter="url(#b3)"/>
<!-- wet meadow -->
<path d="M-2 629C60 628.4 128 629.4 196 628.8C262 628.3 330 629.2 395 628.7L395 660L-2 660Z" fill="url(#land)" mask="url(#soft)"/>
<g mask="url(#soft)"><path d="${streaks(7, -10, 380, 639, 652, 30, 70)}" fill="${C(.39, .045, 345)}" opacity=".5"/><path d="${pools}" fill="url(#pool)"/><path d="${pools}" fill="url(#pool2)"/></g>
<!-- the little halt at the end of the line -->
<path d="M352.6 629.2L353.3 627.3L384 627L385.4 629.2Z" fill="${C(.30, .045, 335)}"/><path d="M365.6 627.3L365.5 622.9L363.8 622.7Q363.9 621.7 365 621.4L376.4 620.9L377.6 621.5L376.3 622.6L376.5 627.3L375.6 627.3L375.5 622.9L366.4 623L366.4 627.3Z" fill="${C(.27, .045, 335)}"/><path d="M366.4 623L375.5 622.9L375.6 627.2L366.4 627.3Z" fill="${C(.53, .07, 45)}"/><path d="M368.3 627.2v-1.2h4.6v1.2h-.5v-.7h-3.5v.7Z" fill="${C(.33, .05, 340)}"/><ellipse cx="371" cy="625.4" rx="11" ry="6.5" fill="url(#halo)" opacity=".28"/><path d="M369.4 623.1h3.2l-.4.7h-2.4Z" fill="${C(.78, .09, 72)}"/>
<!-- the line ahead: a wet rail -->
<path d="M${f(X)} 629.5C${f(X + (396 - X) * .4)} 629.9 ${f(X + (396 - X) * .7)} 629.1 396 629.5L396 630.5C330 630.3 280 630.9 ${f(X)} 630.5Z" fill="${C(.59, .045, 5)}"/>
<!-- the train, with its light in the wet air and on the ground -->
<path d="M-4 630.6L${f(X + 3)} 630.4L${f(X + 12)} 652L-4 654Z" fill="url(#wet)" filter="url(#b3)"/>
<g filter="url(#b3)" fill="${P.lampDeep}" opacity=".7">${t.lights}</g>
<path d="M-4 629.6L${f(X + .2)} 629.5L${f(X + .2)} 630.6L-4 630.8Z" fill="${C(.70, .09, 62)}"/>
<g fill="url(#fall)" filter="url(#b05)"><g opacity=".3">${t.refl}</g><g clip-path="url(#inpool)"><path d="M-5 630H${f(X + 4)}V656H-5Z" opacity=".34"/><g opacity="1">${t.refl}</g></g></g>
<path d="${grass([[8, 40, 640.3, 52, 3.3], [104, 128, 639.4, 40, 3.8], [176, 204, 638, 40, 2.8], [60, 104, 650.2, 64, 4], [150, 186, 647.6, 54, 4.2], [226, 262, 645.4, 56, 3.6], [300, 322, 640, 32, 3], [268, 300, 650.4, 44, 4], [352, 386, 652.2, 46, 4]])}" fill="${C(.235, .04, 332)}" mask="url(#soft)"/>
<g fill="none" stroke="${C(.82, .07, 62)}" stroke-width=".22" opacity=".6"><ellipse cx="127" cy="645.3" rx="2.8" ry=".6"/><ellipse cx="129.4" cy="645.2" rx="1.2" ry=".25"/><ellipse cx="338" cy="647.4" rx="2.6" ry=".55"/></g>
${t.s}
<circle cx="${f(X - .8)}" cy="624.7" r="11" fill="url(#halo)"/><ellipse cx="${f(X - .9)}" cy="624.7" rx="1.6" ry="1.5" fill="${C(.985, .025, 95)}"/>
<g filter="url(#b05)"><path d="M${f(X - 2.2)} 632C${f(X - 1.2)} 637 ${f(X - 3)} 642 ${f(X - .8)} 651C${f(X + 2.6)} 643 ${f(X + .6)} 638 ${f(X + 1.6)} 632Z" fill="${P.lamp}" opacity=".3"/><g clip-path="url(#inpool)"><path d="M${f(X - 2.6)} 638C${f(X - 1)} 640 ${f(X - 3.4)} 643 ${f(X - .8)} 647C${f(X + 2.9)} 643.6 ${f(X + .9)} 641 ${f(X + 2)} 638Z" fill="${P.lampPale}"/></g></g><ellipse cx="${f(X)}" cy="632.6" rx="7" ry="1.1" fill="${P.lampDeep}" opacity=".55" filter="url(#b05)"/>
<!-- rain -->
<g mask="url(#soft)"><path d="${rain(520, 572, 634, 3, 9, .3)}" fill="${P.haze}" opacity=".2"/><path d="${rain(120, 574, 640, 7, 15, .42)}" fill="${C(.82, .03, 15)}" opacity=".27"/><path d="${rain(16, 578, 626, 14, 21, .6)}" fill="${C(.88, .03, 40)}" opacity=".34"/><path d="${rain(26, 612, 628, 3, 7, .45, X - 3, X + 13)}" fill="${P.lampPale}" opacity=".42"/></g>
<circle id="place" cx="${f(X)}" cy="629" r="1" fill="none"/></svg>`;
}
export { C, P, scene };
const font = (fam, file, w) => `@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${dir}fonts/${file}`).toString("base64")}) format("woff2")}`;
const S = process.env.SERIF ?? "brygada-1918";
const fonts = font("Text", `${S}/files/${S}-latin-400-normal.woff2`, 400) + font("Text", `${S}/files/${S}-latin-700-normal.woff2`, 700) + font("Small", "ysabeau-office/files/ysabeau-office-latin-500-normal.woff2", 500);
let h = fs.readFileSync(`${dir}base-middle.html`, "utf8");
const css = `${fonts}
#screen{background:${P.bg};color:${P.ink};font-family:Small,sans-serif;font-weight:500}
.head h1{font-family:Text;font-weight:700;font-size:21px}.head p,.stat,.speed,.chn span{color:${P.soft}}.chn{color:${P.mid};font-size:14.5px}.head p{font-size:14.5px}
.text{font-family:Text;font-weight:400;font-size:19px;color:${P.soft}}.text b{color:${P.ink}}.text mark{background:linear-gradient(${C(.945, .06, 93)},${C(.885, .088, 84)});color:${C(.27, .06, 336)};border-radius:5px}
.word{font-family:Text;color:${P.ink};letter-spacing:-.6px;font-size:${process.env.WS ?? 56}px}
.speed b{font-family:Text;font-weight:700;color:${P.ink}}.sent{color:${P.mid};font-size:14px}.sent svg,.half svg,.back svg,.chap svg{color:${C(.89, .065, 84)};stroke-width:1.8}
.stat{font-size:13px}.stat b{font-weight:500;color:${P.ink};font-size:18px}.one{color:${C(.91, .07, 86)};font-size:16px}`;
h = h.replace("</style>", css + "</style>")
  .replace(/height:500px;background:#212121/, `height:500px;background:linear-gradient(${P.sheetTop},${P.sheetLow})`)
  .replace('<button class="word">', scene(+(process.env.X ?? 237.9)) + '<button class="word">')
  .replace(/<defs><clipPath id="r">.*?<\/defs>/, "").replace(/<rect x="24" y="624".*?stroke-width="4"\/>/, "")
  .replace('fill="#1d1d1d"', `fill="${P.side}"`).replace('fill="#2b2b2b"', `fill="${P.cross}"`).replace('stroke="#4a4a4a" stroke-width="2"', `stroke="${P.tick}" stroke-width="1.4"`);
fs.writeFileSync(`${dir}../${process.env.OUT ?? "sketch"}.html`, h);
console.log(P);

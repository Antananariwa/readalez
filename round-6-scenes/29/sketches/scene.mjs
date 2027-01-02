// The drawing: one rainy evening in three placements. OKLCH in, hex out.
export const C = (L, c, h) => { const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return "#" + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]
    .map(v => Math.max(0, Math.min(1, v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055))).map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join(""); };
let seed = 7; const sow = (n) => { seed = n * 7919 + 11; for (let i = 0; i < 5; i++) R(); };
const R = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const f = (n) => +n.toFixed(2);
export const P = {
  bg: C(.255, .034, 325), sheetTop: C(.30, .024, 285), sheetLow: C(.325, .042, 338), side: C(.305, .036, 328), cross: C(.365, .046, 334), tick: C(.52, .045, 340),
  ink: C(.945, .022, 80), soft: C(.765, .03, 345), mid: C(.85, .025, 20), lamp: C(.91, .085, 88), lampDeep: C(.82, .105, 74), lampPale: C(.97, .045, 95), haze: C(.76, .03, 350),
};
// a closed, rounded line through points placed by hand
const loop = (p) => { const n = p.length; let d = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n], k = 5.4;
  d += `C${f(b[0] + (c[0] - a[0]) / k)} ${f(b[1] + (c[1] - a[1]) / k)} ${f(c[0] - (e[0] - b[0]) / k)} ${f(c[1] - (e[1] - b[1]) / k)} ${f(c[0])} ${f(c[1])}`; } return d + "Z"; };
const pts = (s) => s.trim().split(/\s+/).map((q) => q.split(",").map(Number));
// torn cloud: many flat slivers over each other, so the edges fray sideways as wind does it
function torn(n, x0, x1, y, th, spread, count, tilt = -.014) { sow(n); let d = ""; const W = x1 - x0;
  for (let i = 0; i < count; i++) { const u = (R() + R()) / 2, c = x0 + W * (.5 + (u - .5) * 1.15), w = W * R(.1, .42) * (1 - Math.abs(u - .5) * .9), v = (R() + R() - 1) * spread * (1 - Math.abs(u - .5) * 1.2), yy = y + v + tilt * (c - x0), h = th * R(.35, 1) * (.4 + w / W * 1.6), k = R(.2, .75), a = c - w / 2, b = c + w / 2, e = -w * tilt * -.5;
    d += `M${f(a)} ${f(yy - e)}C${f(a + w * k * .5)} ${f(yy - h * R(.5, 1))} ${f(a + w * k)} ${f(yy - h)} ${f(a + w * (k + 1) / 2)} ${f(yy - h * R(.3, .8))}Q${f(b - w * .08)} ${f(yy - h * .1)} ${f(b)} ${f(yy + e)}C${f(b - w * .2)} ${f(yy + h * R(.1, .5))} ${f(a + w * k)} ${f(yy + h * R(.4, 1))} ${f(a)} ${f(yy - e)}Z`; }
  return d; }
const win = (x, w, o = {}) => { const t = 616.9, h = o.h ?? 5.5, r = .9, b = t + h, j = o.j ?? .12;
  return { x, w, b, d: `M${f(x + r)} ${t}L${f(x + w - r)} ${f(t + j)}Q${f(x + w)} ${f(t + j)} ${f(x + w)} ${f(t + r + j)}L${f(x + w - j)} ${f(b - r * .6)}Q${f(x + w - j)} ${f(b)} ${f(x + w - r * .7)} ${f(b)}L${f(x + r * .7)} ${f(b - j)}Q${f(x)} ${f(b - j)} ${f(x + j)} ${f(b - r)}L${f(x)} ${f(t + r)}Q${f(x)} ${t} ${f(x + r)} ${t}Z` }; };
const cars = [
  { a: -80.5, z: 0, front: 1, w: [[-77.4, 2.5, { door: 1 }], [-72.2, 5.9, { k: "seats" }], [-64.5, 6.2, { k: "curtainL" }], [-56.6, 6], [-48.9, 6.2, { k: "lamp" }], [-41, 6.1, { k: "seats" }], [-33.2, 6.2], [-25.3, 6, { k: "curtainR" }], [-17.1, 2.5, { door: 1 }]] },
  { a: -164.2, z: -83.3, w: [[-161.4, 2.5, { door: 1 }], [-156.2, 8.9, { k: "table" }], [-145.2, 8.6, { k: "table" }], [-134.4, 9, { k: "curtainB" }], [-123.2, 8.7, { k: "table" }], [-112.4, 8.8, { k: "lamp" }], [-101.7, 8.4, { k: "table" }], [-89.2, 2.6, { door: 1 }]] },
  { a: -247.6, z: -167, w: [[-244.8, 2.5, { door: 1 }], [-239.3, 6.1, { k: "seats" }], [-231.3, 6.3, { k: "curtainR" }], [-223.1, 6.1], [-215.1, 6.3, { k: "seats" }], [-206.9, 6.2], [-198.9, 6.4, { k: "lamp" }], [-190.6, 6.1, { k: "seats" }], [-182.6, 6], [-172.9, 2.6, { door: 1 }]] },
];
function train(X) {
  sow(3); let s = "", lights = "", refl = "", far = ""; const g = (x) => f(X + x);
  cars.forEach((c, ci) => { const { a, z } = c; if (X + z < -2) return; const dim = [1, .82, .66][ci];
    if (!c.front) s += `<path d="M${g(z - .5)} 616.4L${g(z + 3.4)} 616.5L${g(z + 3.3)} 627L${g(z - .5)} 627Z" fill="${C(.23, .04, 335)}"/>`;
    const zz = c.front ? z - 3 : z, wh = (x) => `<circle cx="${g(x)}" cy="628.2" r="1.35"/>`;
    s += `<g fill="${C(.20, .03, 330)}">${[a + 7, a + 12.4, zz - 18.5, zz - 13].map(wh).join("")}<path d="M${g(a + 4.5)} 626.4H${g(a + 15)}L${g(a + 14)} 628.3H${g(a + 5.6)}ZM${g(zz - 21)} 626.4H${g(zz - 10.6)}L${g(zz - 11.5)} 628.3H${g(zz - 20)}ZM${g(a + 24)} 626.4H${g(a + 36.5)}L${g(a + 35.6)} 628.5Q${g(a + 30)} 628.9 ${g(a + 25)} 628.4Z"/></g>`;
    const m = (a + z) / 2, back = `M${g(a + .4)} 626.7L${g(a)} 616Q${g(a + .3)} 613.7 ${g(a + 3)} 613.3L${g(m)} 612.9`;
    s += `<path d="${back}${c.front
      ? `L${g(-14.5)} 613.1C${g(-9)} 613.3 ${g(-5.4)} 614.9 ${g(-3.2)} 618C${g(-1.4)} 620.6 ${g(0)} 622.6 ${g(0)} 625C${g(0)} 626.9 ${g(-.9)} 628 ${g(-2.4)} 628.3L${g(-8.4)} 628L${g(-9.8)} 626.8Z`
      : `L${g(z - 3)} 613.2Q${g(z - .4)} 613.6 ${g(z)} 616.1L${g(z - .3)} 626.8Z`}" fill="url(#body)"/>`;
    s += c.front
      ? `<path d="M${g(a + .2)} 623.7L${g(-12)} 623.6C${g(-8)} 623.5 ${g(-5)} 622.6 ${g(-1.2)} 621.7Q${g(-.1)} 623.4 ${g(0)} 625.2L${g(-9)} 625.5L${g(a + .3)} 625.4Z" fill="url(#stripe)"/><path d="M${g(a + 2.2)} 613.6L${g(m)} 613.1L${g(-14.5)} 613.3C${g(-9.2)} 613.5 ${g(-6)} 615 ${g(-3.8)} 617.7" fill="none" stroke="${C(.74, .055, 25)}" stroke-width=".65" stroke-linecap="round"/>`
      : `<path d="M${g(a + .2)} 623.7L${g(z - .1)} 623.6L${g(z - .2)} 625.3L${g(a + .3)} 625.4Z" fill="${C(.42, .08, 348)}"/><path d="M${g(a + 2.2)} 613.6L${g(m)} 613.1L${g(z - 2.6)} 613.5" fill="none" stroke="${C(.68 - ci * .04, .045, 5)}" stroke-width=".65" stroke-linecap="round"/>`;
    for (const v of c.front ? [a + 15, a + 47.5] : [a + 22, a + 57]) s += `<path d="M${g(v)} 613.2L${g(v + .6)} 612.1L${g(v + 5.2)} 612L${g(v + 5.8)} 613.1Z" fill="${C(.36, .05, 340)}"/>`;
    for (const [x, w, o = {}] of c.w) { const x0 = X + x; if (x0 + w < -4) continue; const q = win(x0, w, { j: R(-.16, .16), h: o.door ? 8.6 : 5.5 }), dk = C(.56, .085, 48), am = C(.70 - ci * .02, .105, 62);
      lights += `<path d="${q.d}" opacity="${dim}"/>`;
      s += `<path d="${q.d}" fill="url(#${o.door ? "door" : "pane" + ci})"/>`;
      if (o.k === "seats") s += `<path d="M${f(x0 + .5)} ${f(q.b - .1)}l.2-1.3q.1-.5.6-.5h.5q.4 0 .4.5l.1 1.3ZM${f(x0 + 2.9)} ${f(q.b - .1)}l.2-1.2q.1-.5.6-.5h.5q.4 0 .4.5l.1 1.2Z" fill="${dk}"/>`;
      if (o.k === "table") s += `<path d="M${f(x0 + .5)} ${f(q.b - .1)}l-.1-1.8q0-.4.5-.4q.5 0 .6.4l.4 1.8ZM${f(x0 + w - 1.9)} ${f(q.b - .1)}l.4-1.9q.1-.4.6-.4q.5 0 .5.4l-.1 1.9ZM${f(x0 + 3)} ${f(q.b - .9)}h${f(w - 6)}v.4h${f(-(w - 6) / 2 + .25)}v.5h-.5v-.5h${f(-(w - 6) / 2 + .25)}Z" fill="${dk}"/>`;
      if (/L|B/.test(o.k ?? "")) s += `<path d="M${f(x0 + .2)} 617.1h1.9q.2 2.6-1.3 4.6l-.6.2Z" fill="${am}"/>`;
      if (/R|B/.test(o.k ?? "")) s += `<path d="M${f(x0 + w - .2)} 617.1h-1.9q-.2 2.6 1.3 4.6l.6.2Z" fill="${am}"/>`;
      if (o.k === "lamp") s += `<path d="M${f(x0 + w / 2 - .9)} 620.5l.5-1.2h.9l.5 1.2Z" fill="${C(.97, .04, 95)}"/><path d="M${f(x0 + w / 2)} 620.5v1.9" stroke="${dk}" stroke-width=".35"/>`;
      const cx = x0 + w / 2, h = w / 2, e = o.door ? R(642, 645) : R(648, 655), p = R(-1, 1), r = R(-1.4, 1.4), k = R(1.05, 1.3);
      refl += `<path opacity="${dim}" d="M${f(cx - h * .9)} 631C${f(cx - h * .7 + p)} 636 ${f(cx - h * k + r)} 642 ${f(cx - h * .5 + p)} ${f(e)}Q${f(cx)} ${f(e + 1)} ${f(cx + h * .5 + r)} ${f(e - R(0, 3))}C${f(cx + h * k + p)} 644 ${f(cx + h * .7 + r)} 637 ${f(cx + h * .92)} 631Z"/>`;
      if (!o.door) { const q2 = R(740, 845), v = R(-3, 3); far += `<path d="M${f(cx - h)} 648C${f(cx - h + v)} 690 ${f(cx - h * 1.7 - v)} 730 ${f(cx - h * .8 + v)} ${f(q2)}Q${f(cx + v)} ${f(q2 + 5)} ${f(cx + h * .9 + v)} ${f(q2 - R(0, 20))}C${f(cx + h * 1.7)} 725 ${f(cx + h + v)} 690 ${f(cx + h)} 648Z" opacity="${f(R(.35, 1) * dim)}"/>`; }
    } });
  // the dark cab: glass with the sky in it, and a little of the light behind
  s += `<path d="M${g(-12.2)} 616.7L${g(-7.9)} 616.7C${g(-6.2)} 616.9 ${g(-4.6)} 618.6 ${g(-3)} 621.1Q${g(-7)} 622.1 ${g(-12.1)} 622Z" fill="url(#cab)"/><path d="M${g(-8.5)} 616.4L${g(-7.9)} 622.1" stroke="${C(.26, .05, 335)}" stroke-width=".55"/>`;
  return { s, lights, refl, far };
}
function strokes(n, x0, x1, y0, y1, lo, hi, th, k0 = .2) { let d = ""; for (let i = 0; i < n; i++) { const x = R(x0, x1), y = R(y0, y1), l = R(lo, hi), k = k0 + R(-.02, .02), w = th * R(.6, 1.15); d += `M${f(x)} ${f(y)}L${f(x - l * k * .8 + w / 2)} ${f(y + l * .8)}L${f(x - l * k)} ${f(y + l)}L${f(x - l * k * .78 - w / 2)} ${f(y + l * .74)}Z`; } return d; }
// a curtain of rain: many wide, soft, slanted streaks side by side, some longer than others
function curtain(n, x0, x1, y0, y1, count, op, k = .42) { sow(n); let s = ""; for (let i = 0; i < count; i++) { const u = (R() + R()) / 2, x = x0 + (x1 - x0) * u, w = R() < .6 ? R(3, 9) : R(12, 26), a = y0, b = y1, dx = (b - a) * k;
  s += `<path d="M${f(x - w / 2)} ${f(a)}H${f(x + w / 2)}L${f(x + w * .55 - dx)} ${f(b)}H${f(x - w * .55 - dx)}Z" opacity="${f(op * R(.5, 1.2) * (w < 10 ? 1.35 : .8))}"/>`; } return s; }
// loose tufts, no two alike
function grass(list) { let d = ""; for (const [x0, x1, y, n, h] of list) for (let i = 0; i < n; i++) { const u = .12 + .76 * (R() + R()) / 2, x = x0 + (x1 - x0) * u, e = 1 - Math.abs(u - .5) * 1.5, l = h * e * R(.4, 1.15), b = R(-.8, .6) * l * .5, yy = y + R(-.25, .6), w = R(.2, .4);
  d += `M${f(x - w)} ${f(yy)}Q${f(x - w * .4)} ${f(yy - l * .6)} ${f(x + b)} ${f(yy - l)}Q${f(x + w)} ${f(yy - l * .5)} ${f(x + w)} ${f(yy)}Z`; } return d; }
// pools, point by point
const near = [
  loop(pts("-9,635 12,634.2 31,634.7 55,633.7 84,634.1 106,635.2 121,635 131,636.3 122,637.6 104,637.9 97,639.2 79,639.3 64,640.9 45,640.3 27,641.9 8,641.2 -9,642")),
  loop(pts("143,640.6 153,639 171,639.4 186,637.9 207,638.3 224,637.4 243,638 257,639.1 266,640.6 262,642.2 250,643.1 234,643.8 219,645.6 198,645 181,646 166,644.4 155,643.9 152,642")),
  loop(pts("26,648.9 41,647.2 60,647.8 83,646.6 101,647.6 117,647.9 121,649.2 108,650.5 92,650.2 74,652 54,651.3 38,651.2")),
];
const ahead = loop(pts("308,637.6 321,636.5 339,636.9 357,636 374,636.7 385,637.9 376,639.1 360,639 346,640.3 327,639.6 314,639.4"));
const wide = [ // only in placement b, nearer to us and nearly the colour of the ground
  loop(pts("-12,676 20,672 62,675 98,671 116,677 104,683 70,682 38,687 4,684 -12,688")), loop(pts("286,668 318,664 352,667 406,663 406,679 372,677 344,682 312,678 292,676")),
  loop(pts("-12,806 30,799 78,803 130,797 188,801 232,808 214,817 170,815 128,826 74,821 28,829 -12,824")), loop(pts("262,826 300,818 342,822 406,815 406,838 360,836 326,843 284,838"))];

export function scene(X, mode = "a") {
  const t = train(X), b = mode === "b", c = mode === "c";
  const top = b ? 500 : c ? 604 : 540, bot = b ? 852 : c ? 656.5 : 660;
  const stops = { a: [[.0, 0], [.3, .2], [.52, 1], [.84, 1], [.98, 0]], b: [[0, 1], [1, 1]], c: [[0, 0], [.13, .75], [.22, 1], [.72, 1], [1, 0]] }[mode];
  sow(21); const S = { blades: grass([[40, 80, 641.6, 70, 3.8], [196, 238, 645.9, 74, 4.2]]),
    few: strokes(b ? 26 : 20, -5, 400, c ? 604 : 588, 630, 8, 16, .45), some: strokes(7, 40, 390, c ? 603 : 590, 622, 14, 20, .55), lit: strokes(9, X + 2, X + 30, 613, 628, 2.5, 5.5, .36), fine: strokes(c ? 80 : 120, -5, 400, c ? 604 : 578, 632, 4, 9, .28) };
  const sky = b ? `<linearGradient id="sky" x1="0" y1="500" x2="0" y2="628" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C(.262, .034, 320)}"/><stop offset=".62" stop-color="${C(.295, .04, 328)}"/><stop offset=".82" stop-color="${C(.38, .05, 340)}"/><stop offset="1" stop-color="${C(.46, .058, 355)}"/></linearGradient>`
    : `<linearGradient id="sky" x1="0" y1="540" x2="0" y2="628" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.bg}"/><stop offset=".46" stop-color="${C(.285, .04, 330)}"/><stop offset=".74" stop-color="${C(.375, .05, 340)}"/><stop offset="1" stop-color="${C(.46, .058, 355)}"/></linearGradient>`;
  const U = 'gradientUnits="userSpaceOnUse"', F = (id, dev) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-50" y="480" width="500" height="390"><feGaussianBlur stdDeviation="${dev}"/></filter>`;
  const st = (o, col, op = 1) => `<stop offset="${o}" stop-color="${col}"${op < 1 ? ` stop-opacity="${op}"` : ""}/>`;
  const pane = (i, L) => `<linearGradient id="pane${i}" x1="0" y1="616.8" x2="0" y2="622.6" ${U}>${st(0, C(L + .035, .06 + i * .008, 92))}${st(.55, C(L, .088, 85))}${st(1, C(L - .09, .105, 72))}</linearGradient>`;
  return `<svg class="scene" style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852" aria-hidden="true"><defs>${sky}
<radialGradient id="last" cx="0" cy="0" r="1" gradientTransform="matrix(190 0 0 ${c ? 15 : 24} 338 618)" ${U}>${st(0, C(.64, .09, 38))}${st(.4, C(.56, .08, 22), .75)}${st(.75, C(.49, .065, 5), .3)}${st(1, C(.46, .06, 355), 0)}</radialGradient>
<linearGradient id="torn" x1="226" y1="0" x2="400" y2="0" ${U}>${st(0, C(.64, .085, 32), .15)}${st(.35, C(.73, .095, 50))}${st(.7, C(.765, .095, 60))}${st(1, C(.68, .09, 42), .6)}</linearGradient>
<linearGradient id="land" x1="0" y1="628" x2="0" y2="${b ? 720 : 657}" ${U}>${st(0, C(.335, .04, 335))}${st(b ? .35 : .6, C(.285, .036, 328))}${st(1, P.bg)}</linearGradient>
<linearGradient id="body" x1="0" y1="613" x2="0" y2="628" ${U}>${st(0, C(.33, .055, 340))}${st(.4, C(.25, .05, 336))}${st(1, C(.27, .06, 340))}</linearGradient>
<linearGradient id="stripe" x1="${f(X - 40)}" y1="0" x2="${f(X)}" y2="0" ${U}>${st(0, C(.44, .085, 349))}${st(.7, C(.47, .095, 356))}${st(1, C(.66, .1, 40))}</linearGradient>
<linearGradient id="cab" x1="${f(X - 12)}" y1="616" x2="${f(X - 3)}" y2="622" ${U}>${st(0, C(.66, .085, 62))}${st(.5, C(.50, .06, 20))}${st(1, C(.60, .05, 10))}</linearGradient>
${pane(0, .885)}${pane(1, .845)}${pane(2, .80)}<linearGradient id="door" x1="0" y1="616.8" x2="0" y2="625.6" ${U}>${st(0, C(.80, .09, 78))}${st(1, C(.63, .095, 58))}</linearGradient>
<linearGradient id="fall" x1="0" y1="631" x2="0" y2="655" ${U}>${st(0, C(.84, .1, 78), .3)}${st(.22, C(.84, .1, 78), .9)}${st(.5, C(.76, .1, 66), .55)}${st(1, C(.66, .09, 50), .05)}</linearGradient>
<linearGradient id="wet" x1="0" y1="630" x2="0" y2="653" ${U}>${st(0, C(.78, .1, 68), .4)}${st(1, C(.6, .09, 45), 0)}</linearGradient>
<linearGradient id="pool" x1="0" y1="632" x2="0" y2="654" ${U}>${st(0, C(.435, .052, 352))}${st(1, C(.35, .044, 340))}</linearGradient>
<radialGradient id="halo">${st(0, P.lampPale)}${st(.16, C(.93, .07, 88), .72)}${st(.45, P.lampDeep, .24)}${st(1, P.lampDeep, 0)}</radialGradient>
<linearGradient id="drop" x1="0" y1="631" x2="0" y2="651" ${U}>${st(0, P.lampPale, 0)}${st(.35, P.lampPale)}${st(.7, P.lamp, .8)}${st(1, P.lampDeep, 0)}</linearGradient><linearGradient id="beam" x1="${f(X - 1)}" y1="0" x2="${f(X + 46)}" y2="0" ${U}>${st(0, P.lampPale, .8)}${st(.3, P.lamp, .34)}${st(1, P.lampDeep, 0)}</linearGradient>
<linearGradient id="veil" x1="0" y1="${b ? 572 : 588}" x2="0" y2="633" ${U}>${st(0, P.haze, 0)}${st(.5, P.haze)}${st(.85, P.haze, .7)}${st(1, P.haze, 0)}</linearGradient>
<linearGradient id="edge" x1="0" y1="${top}" x2="0" y2="${bot}" ${U}>${stops.map(([o, v]) => st(o, `rgb(${[v, v, v].map((q) => Math.round(q * 255))})`)).join("")}</linearGradient>
${c ? `<linearGradient id="ends" x1="0" y1="0" x2="393" y2="0" ${U}>${st(0, "#000", .55)}${st(.1, "#000", 0)}${st(.9, "#000", 0)}${st(1, "#000", 1)}</linearGradient>` : ""}
<mask id="soft" maskUnits="userSpaceOnUse" x="0" y="${top}" width="393" height="${bot - top}"><rect y="${top}" width="393" height="${bot - top}" fill="url(#edge)"/>${c ? `<rect y="${top}" width="393" height="${bot - top}" fill="url(#ends)"/>` : ""}</mask>
${b ? `<linearGradient id="deep" x1="0" y1="648" x2="0" y2="850" ${U}>${st(0, C(.66, .095, 55), .2)}${st(.3, C(.6, .09, 48), .115)}${st(1, C(.55, .08, 40), .03)}</linearGradient>` : ""}
<clipPath id="inpool"><path d="${near.join("")}"/></clipPath>
${F("b05", ".4 .3")}${F("b1", ".9 .7")}${F("b2", "1.7 1.2")}${F("b3", "2.6")}${b ? F("far", "9 3.4") : ""}${F("b6", "1.3 1")}</defs>
<g mask="url(#soft)">
<rect y="500" width="393" height="130" fill="url(#sky)"/><rect y="560" width="393" height="70" fill="url(#last)"/>
<!-- the last light, seen through torn cloud -->
<g filter="url(#b1)" fill="${C(.60, .085, 30)}"><path d="${torn(5, 236, 420, 614.5, 3.2, 4.5, 20)}" opacity=".32"/></g>
<g filter="url(#b05)" fill="url(#torn)"><path d="${torn(4, 246, 352, 614.6, 1.5, 1.7, 15)}" opacity=".62"/><path d="${torn(9, 312, 420, 612.6, 1.9, 2, 16)}" opacity=".62"/><path d="${torn(12, 280, 372, 618.2, 1, 1, 9)}" opacity=".45"/><path d="${torn(15, 330, 410, 607.2, .9, 1.2, 8)}" opacity=".4"/></g>
<g filter="url(#b1)" fill="${C(.385, .05, 342)}"><path d="${torn(31, 180, 350, 606.6, 4, 3.4, 20)}" opacity=".42"/><path d="${torn(33, 286, 440, 603.4, 4.6, 3.4, 20)}" opacity=".42"/><path d="${torn(35, 296, 366, 611.4, 1.2, .9, 7)}" opacity=".6"/><path d="${torn(37, 346, 420, 615.8, 1.1, .8, 7)}" opacity=".5"/><path d="${torn(39, -40, 190, 602.5, 4.4, 4, 18, .004)}" opacity=".3"/></g>
<!-- hills, nearly gone in the rain -->
<path d="M-5 617C24 612.4 44 606.8 78 606C112 605.4 128 611.5 161 612.8C192 614 212 611.6 243 613.4C268 615 282 619.4 312 619.6C344 619.8 366 617 398 616L398 631L-5 631Z" fill="${C(.45, .05, 352)}" opacity=".7" filter="url(#b1)"/>
<path d="M150 630C184 628.6 208 624.8 232 624.2C240 624 247 623.8 254 623.5C259 621.9 262 622.8 266 623.1C272 621.2 277 621.8 281 623.2C301 623.6 318 624 332 622.9C337 621.3 341 621.8 345 622.9C361 623.1 378 622.4 398 622.9L398 632L150 632Z" fill="${C(.395, .05, 344)}" filter="url(#b05)"/>
<!-- rain, mostly as curtains -->
<g filter="url(#b6)" fill="url(#veil)">${curtain(51, 250, 380, b ? 566 : 586, 636, 26, .06) + curtain(53, -10, 150, b ? 566 : 586, 636, 24, .05) + curtain(57, 130, 250, b ? 570 : 588, 636, 15, .042) + curtain(59, 360, 440, b ? 562 : 586, 636, 12, .062)}</g>
<ellipse cx="${f(X + 26)}" cy="626" rx="44" ry="4.5" fill="${C(.57, .05, 5)}" opacity=".45" filter="url(#b3)"/>
<!-- the soaked meadow -->
<path d="M-2 629C60 628.4 128 629.4 196 628.8C262 628.3 330 629.2 395 628.7V${bot}H-2Z" fill="url(#land)"/>
${b ? `<g filter="url(#far)"><path d="${wide.join("")}" fill="${C(.315, .04, 340)}" opacity=".6"/></g><g filter="url(#b2)" fill="url(#deep)">${t.far}</g>` : ""}
<g filter="url(#b05)"><path d="${near.join("")}" fill="url(#pool)"/><path d="${ahead}" fill="${C(.46, .06, 12)}" opacity=".5"/></g>
<!-- the halt at the end of the line -->
<path d="M352.6 629.2L353.3 627.3L384 627L385.4 629.2Z" fill="${C(.30, .045, 335)}"/><path d="M365.6 627.3L365.5 622.9L363.8 622.7Q363.9 621.7 365 621.4L376.4 620.9L377.6 621.5L376.3 622.6L376.5 627.3Z" fill="${C(.27, .045, 335)}"/><path d="M366.4 623L375.5 622.9L375.6 627.2L366.4 627.3Z" fill="${C(.54, .075, 48)}"/><path d="M368.3 627.2v-1.2h4.6v1.2h-.5v-.7h-3.5v.7Z" fill="${C(.33, .05, 340)}"/><ellipse cx="371" cy="625.4" rx="11" ry="6.5" fill="url(#halo)" opacity=".24"/><path d="M369.4 623.1h3.2l-.4.7h-2.4Z" fill="${C(.78, .09, 72)}"/>
<!-- the line ahead: a wet rail -->
<path d="M${f(X)} 629.5C${f(X + (396 - X) * .4)} 629.9 ${f(X + (396 - X) * .7)} 629.1 396 629.5L396 630.4C330 630.2 280 630.8 ${f(X)} 630.4Z" fill="${C(.57, .045, 5)}"/>
<!-- the train's light in the air and on the ground -->
<path d="M-4 630.6L${f(X + 1)} 630.4L${f(X + 7)} 650L-4 653Z" fill="url(#wet)" filter="url(#b3)"/><g filter="url(#b3)" fill="${P.lampDeep}" opacity=".55">${t.lights}</g>
<path d="M-4 629.6L${f(X + .2)} 629.5L${f(X + .2)} 630.6L-4 630.8Z" fill="${C(.70, .09, 62)}"/>
<g fill="url(#fall)" filter="url(#b1)"><g opacity=".2">${t.refl}</g><g clip-path="url(#inpool)"><path d="M-5 630H${f(X + 3)}V656H-5Z" opacity=".3"/>${t.refl}</g></g>
<g filter="url(#b05)" fill="${C(.25, .038, 330)}"><path d="M38 642.4C46 640.9 56 640.7 64 641C73 640.8 79 641.5 85 642.2C76 643.4 50 643.6 38 642.4ZM194 646.4C203 645.2 214 645 222 645.1C231 645 238 645.5 244 646.2C232 647.6 206 647.6 194 646.4Z"/></g><path d="${S.blades}" fill="${C(.24, .04, 332)}"/></g>
${c || mode === "a" ? "" : ""}<g${c ? ' mask="url(#soft)"' : ""}>${t.s}</g>
<!-- the lamp: the exact place, and the brightest thing here -->
<path d="M${f(X - 1)} 623.8L${f(X + 46)} 616Q${f(X + 49)} 625 ${f(X + 46)} 633.4L${f(X - 1)} 625.8Z" fill="url(#beam)" filter="url(#b1)" opacity=".8"/>
<circle cx="${f(X - .6)}" cy="624.8" r="16" fill="url(#halo)"/><ellipse cx="${f(X - .6)}" cy="624.8" rx="2.15" ry="2.05" fill="${C(.995, .015, 95)}"/>
<g filter="url(#b05)" mask="url(#soft)"><path d="M${f(X - 1.8)} 632C${f(X - .8)} 637 ${f(X - 2.6)} 642 ${f(X - .6)} 651C${f(X + 2.4)} 643 ${f(X + .8)} 638 ${f(X + 1.6)} 632Z" fill="url(#drop)" opacity=".55"/><g clip-path="url(#inpool)"><path d="M${f(X - 1.9)} 633C${f(X - .6)} 638 ${f(X - 2.8)} 643 ${f(X - .6)} 648C${f(X + 2.6)} 643.6 ${f(X + .9)} 638 ${f(X + 1.7)} 633Z" fill="url(#drop)" opacity=".55"/></g></g>
<g mask="url(#soft)"><path d="${S.fine}" fill="${P.haze}" opacity=".13"/><path d="${S.few}" fill="${C(.82, .03, 15)}" opacity=".2"/><path d="${S.some}" fill="${C(.88, .03, 40)}" opacity=".3"/><path d="${S.lit}" fill="${P.lampPale}" opacity=".5"/></g>
<circle id="place" cx="${f(X)}" cy="629" r="1" fill="none"/></svg>`;
}

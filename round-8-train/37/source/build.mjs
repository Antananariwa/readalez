import fs from "node:fs"; import path from "node:path";
const D = path.resolve(process.argv[2]);
let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const rr = (a, b) => a + (b - a) * R(), pick = (a) => a[Math.floor(R() * a.length)], f1 = (v) => +v.toFixed(1);
const bez = (p, t) => { let q = p; while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * t, q[i][1] + (b[1] - q[i][1]) * t]); return q[0]; };
const poly = (pts) => "M" + pts.map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z";
// One loaded-brush stroke: uneven sides, a blunt start, a ragged lift-off.
function brush(c, w, fill, o = {}) {
  const n = o.n || 9, L = [], Rt = []; let wob = 0;
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = bez(c, t), q = bez(c, Math.min(1, t + .01)), r = bez(c, Math.max(0, t - .01));
    let dx = q[0] - r[0], dy = q[1] - r[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const prof = o.taper ? Math.pow(1 - t, .6) * .9 + .12 : Math.min(1, .72 + t * 2.4) * (1 - .35 * t * t);
    const h = (w / 2) * prof * rr(.88, 1.1); wob = wob * .5 + rr(-.04, .04) * w;
    L.push([p[0] - dy * (h + wob), p[1] + dx * (h + wob)]); Rt.push([p[0] + dy * (h - wob), p[1] - dx * (h - wob)]);
    if (i === n && !o.taper) for (let k = 1; k < 5; k++) { const s = 1 - k / 2.5, j = k % 2 ? rr(.1, .5) * w : -rr(0, .25) * w; L.push([p[0] - dy * h * s + dx * j, p[1] + dx * h * s + dy * j]); }
  }
  return `<path d="${poly([...L, ...Rt.reverse()])}" fill="${fill}"${o.a ? ` opacity="${o.a}"` : ""}/>`;
}
const P = { night: "#251737", sheet: "#33214c", soil: "#1f122e" };
let leafN = 0;
// A cabbage leaf: patches laid along the side veins, then veins, then a broken light edge.
function leaf(sp, W, pal, o = {}) {
  const a = o.a || .8, at = (t, u) => {
    const p = bez(sp, t), q = bez(sp, Math.min(1, t + .01)), r = bez(sp, Math.max(0, t - .01));
    let dx = q[0] - r[0], dy = q[1] - r[1]; const l = Math.hypot(dx, dy) || 1;
    const h = W * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t)) ** a), .62);
    return [p[0] + (dy / l) * h * u, p[1] - (dx / l) * h * u];
  };
  const E = (s) => Array.from({ length: 30 }, (_, i) => { const t = .02 + .97 * i / 29; return at(t, s * (1 + (o.frill ?? .07) * Math.sin(i * 1.25 + s * 2) * rr(.5, 1.4))); });
  const up = E(1), dn = E(-1), shape = poly([...up, ...dn.slice().reverse()]), id = "l" + leafN++;
  let s = `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${pal.base}"/><g clip-path="url(#${id})">`;
  const lit = o.lit ?? 1, n = o.n || 11;
  for (const side of [1, -1]) for (let i = 0; i < n; i++) {
    const t = .01 + .86 * i / n, c = [at(t, 0), at(t + .07, side * .45), at(Math.min(.99, t + .2), side * 1.02)];
    const z = side === lit ? pal.light : pal.dark;
    s += brush(c, W * rr(.3, .42), pick(z));
  }
  for (const side of [1, -1]) for (let i = 0; i < 6; i++) {
    const t = .08 + .125 * i, c = [at(t, 0), at(t + .06, side * .45), at(Math.min(.98, t + .2), side * .9)];
    s += brush(c, W * .07, pal.vein, { taper: 1 });
  }
  s += brush([at(0, 0), at(.33, 0), at(.66, 0), at(.97, 0)], W * .13, pal.rib, { taper: 1, n: 14 }) + "</g>";
  const e = lit > 0 ? up : dn;
  for (let i = 1; i < 26; i += 1) if (R() > .28) s += brush([e[i], e[i + 1], e[i + 2]], W * rr(.035, .075), pick(pal.edge), { n: 4 });
  return s;
}
const pal = {
  back: { base: "#2f1b45", light: ["#3a2254", "#402659", "#35204d"], dark: ["#291739", "#2d1940", "#321d48"], vein: "#4d3168", rib: "#56396f", edge: ["#5b3e78", "#4f346b"] },
  side: { base: "#412459", light: ["#5a3474", "#4b2a65", "#633b7d", "#523070"], dark: ["#391f50", "#45275c", "#3f2358", "#4d2c67"], vein: "#664080", rib: "#704a88", edge: ["#a783b8", "#8d68a4", "#b894c0"] },
};
function world() {
  let s = "";
  // Evening air, broad strokes, close values.
  s += `<rect width="393" height="852" fill="${P.night}"/><rect y="570" width="393" height="50" fill="#3c2658"/><g filter="url(#rough)">`;
  const sky = [[508, ["#281a3d", "#2b1b41"]], [530, ["#2d1d45", "#2a1b41"]], [552, ["#332050", "#2f1e49"]], [574, ["#3a2456", "#362252"]], [592, ["#442a60", "#3e2759"]], [606, ["#53336b", "#4b2e64"]]];
  for (const [y, c] of sky) for (let x = -40; x < 400; x += rr(50, 85)) { const l = rr(90, 170), dy = rr(-7, 7); s += brush([[x, y + dy], [x + l / 2, y + dy + rr(-5, 5)], [x + l, y + dy + rr(-3, 3)]], rr(17, 25), pick(c)); }
  for (const [x, l, y] of [[-10, 90, 609], [118, 60, 611], [205, 110, 608], [330, 80, 611]]) s += brush([[x, y], [x + l / 2, y - 2], [x + l, y]], 5, "#6b4379", { a: .8 });
  s += "</g>";
  // The far end of the garden: bean poles on the left, onions gone to seed on the right, a hedge between.
  s += `<g filter="url(#edge)">`;
  for (const x of [20, 52, 86]) for (const d of [-11, -4, 4, 11]) s += `<path d="M${x + d} 624L${f1(x - d * .28)} 595" stroke="#2c1a40" stroke-width="1.5"/>`;
  s += `<path d="M14 602.500Q36 606 52 602Q70 606 90 602" stroke="#2c1a40" stroke-width="1.300" fill="none"/>`;
  for (const [x, y, r] of [[306, 607, 4], [322, 601, 5.5], [342, 606, 4.5], [356, 599, 6]]) s += `<path d="M${x + 1.5} 625Q${x - 1} 614 ${x} ${y}" stroke="#2c1a40" stroke-width="1.600" fill="none"/><circle cx="${x}" cy="${y}" r="${r}" fill="#38224f"/><path d="M${x - r * .6} ${y - r * .3}Q${x} ${y - r * 1.1} ${x + r * .6} ${y - r * .3}" stroke="#6b4a84" stroke-width="1.500" stroke-dasharray="1.500 1" fill="none"/>`;
  for (let x = -6; x < 400; x += rr(9, 17)) s += brush([[x, 624], [x + 4, 617 + rr(-3, 3)], [x + rr(10, 17), 622]], rr(6, 9), pick(["#2b1a3e", "#301d45", "#271739"]), { n: 5 });
  s += `</g><g filter="url(#rough)"><rect x="-5" y="619" width="403" height="240" fill="${P.soil}"/>`;
  // Dug earth.
  for (let y = 626; y < 860; y += 11) for (let x = -30; x < 400; x += rr(45, 90)) { const l = rr(50, 120); s += brush([[x, y + rr(-3, 3)], [x + l / 2, y + rr(-6, 2)], [x + l, y + rr(-3, 3)]], rr(8, 14), pick(["#1f122e", "#231535", "#26173a", "#211332"])); }
  s += `</g>`;
  // The cabbage. Its lower leaves are the two sentence buttons, its heart is the speed.
  s += `<g filter="url(#edge)">`;
  s += leaf([[190, 770], [120, 800], [60, 850], [-10, 872]], 30, pal.back, { lit: -1 }) + leaf([[205, 770], [270, 805], [330, 850], [405, 868]], 30, pal.back);
  s += leaf([[196, 760], [193, 800], [200, 838], [190, 880]], 44, pal.back, { a: .7 });
  s += leaf([[150, 740], [128, 690], [122, 660], [104, 646]], 20, pal.back, { lit: -1 }) + leaf([[245, 740], [268, 690], [274, 660], [294, 645]], 20, pal.back);
  s += leaf([[168, 728], [90, 729], [30, 721], [-34, 727]], 45, pal.side, { lit: -1, a: .74, frill: .06 });
  s += leaf([[225, 728], [300, 729], [360, 721], [428, 727]], 45, pal.side, { lit: 1, a: .74, frill: .06 });
  s += "</g>";
  // The heart, in the shape of the plate.
  const plate = "M125 666.5Q133 659 146 657.5Q172 655.5 197 656.5Q226 655 247.5 658Q260 659 268 666.5L277 675.5Q286 684 285.5 696L286.5 726L285.5 752Q285 764 277 772.5L268 781.5Q259.5 790 247.5 790L196 792L145.5 790Q133 789.5 125 781.5L116 772.5Q107.5 764 107.5 752L106.5 722L107.5 696Q107.5 684 116 675.5Z";
  s += `<g filter="url(#edge)"><path d="${plate}" fill="#150b20" opacity=".55" transform="translate(0 4)"/><path d="${plate}" fill="#5a3274"/><clipPath id="h"><path d="${plate}"/></clipPath><g clip-path="url(#h)">`;
  const head = (u) => [[196.5 + u * 10, 798], [196.5 + u * 122, 758], [196.5 + u * 104, 690], [196.5 + u * 52, 652]];
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= 22; i++) { const u = -1.05 + 2.1 * i / 22 + rr(-.03, .03); s += brush(head(u), rr(11, 18), pick(u < -.45 ? ["#643a7d", "#6b4085", "#5f3778"] : u < .35 ? ["#5a3274", "#5f3779", "#562f6f"] : ["#4c2964", "#47265e", "#522d6b"])); }
  for (const u of [-.86, -.62, -.4, .38, .6, .84]) s += brush(head(u), 2.6, u < 0 ? "#8a61a0" : "#754c8c", { taper: 1, n: 14, a: .75 });
  // one leaf folded over the other
  const fold = [[121, 655], [190, 676], [262, 672], [290, 742]];
  s += brush(fold, 7, "#3f2156", { n: 16 }) + brush(fold.map(([x, y]) => [x - .5, y - 4]), 3.2, "#b592c2", { n: 16 });
  s += brush([[102, 742], [120, 790], [160, 790], [196, 797]], 3, "#8a61a0", { n: 12 });
  s += brush([[196.5, 794], [197, 776], [196, 756]], 3.6, "#b08abd", { taper: 1 }) + brush([[196.5, 682], [197, 692], [196.5, 702]], 2.4, "#8a61a0", { taper: 1 });
  s += "</g>";
  for (const [a, b, c] of [[[119, 672], [132, 659], [152, 657]], [[150, 657], [180, 655], [205, 657]], [[212, 656], [236, 655], [256, 660]], [[262, 662], [276, 672], [284, 688]], [[108, 704], [108, 686], [118, 674]]]) s += brush([a, b, c], 3, pick(["#c9a9cf", "#b592c2"]));
  s += "</g>";
  // Found later: a snail on the right-hand leaf, heading the same way as the train.
  s += `<g filter="url(#fine)" id="snail"><path d="M303 684.500Q310 681.500 318 681.500Q322.500 681 323.500 676.500Q325 673.500 327.600 675Q329 677 327 680.500Q325.500 684.500 320 684.800Z" fill="#c9a9cf"/><path d="M325.500 675L324.800 671.300M327.300 675.300L328.800 672" stroke="#c9a9cf" stroke-width=".9"/><circle cx="313.500" cy="676.800" r="5.600" fill="#b98232"/><path d="M309.500 674Q312.500 670.500 316.500 672.800" stroke="#e8b95a" stroke-width="1.300" fill="none"/><path d="M317 680Q310 681.500 310.300 676.500Q311 673.500 314.300 674.600Q316.300 676.300 314 677.800" stroke="#5f3d3f" stroke-width="1.100" fill="none"/></g>`;
  // The sheet.
  const edge = [[398, -5], [398, 497]]; for (let x = 393; x >= -5; x -= 13) edge.push([x, 499.5 + Math.sin(x * .03) * 1.6 + rr(-.7, .7)]); edge.push([-5, -5]);
  s += `<g filter="url(#rough)"><path d="${poly(edge)}" fill="#150b20" opacity=".5" transform="translate(0 3)"/><path d="${poly(edge)}" fill="${P.sheet}"/>`;
  for (let y = 8; y < 490; y += 17) for (let x = -50; x < 400; x += rr(70, 120)) { const l = rr(110, 210), d = rr(-5, 5); s += brush([[x, y + d], [x + l / 2, y + d + rr(-5, 5)], [x + l, y + d]], rr(18, 26), pick(["#33214c", "#35234f", "#312049", "#372452"])); }
  for (let x = -12; x < 395; x += rr(55, 100)) { const l = rr(45, 95); s += brush([[x, 497.5 + Math.sin(x * .03) * 1.6], [x + l / 2, 498.5 + Math.sin((x + l / 2) * .03) * 1.6], [x + l, 497.5 + Math.sin((x + l) * .03) * 1.6]], 2.4, pick(["#6a4788", "#5d3d7a"])); }
  return s + "</g>";
}
// Front at x = 0, rail top at y = 0.
function train() {
  seed = 99; let s = "";
  const wheel = (x, r = 2) => `<circle cx="${x}" cy="${-r}" r="${r}" fill="#160c22"/><circle cx="${x - .3}" cy="${-r - .3}" r=".8" fill="#b592c2"/>`;
  s += `<ellipse cx="-34" cy="-6" rx="48" ry="17" fill="url(#glow)"/>`;
  s += `<path d="M1-7.500L27-10.500L30-3L24-.6L1-4.500Z" fill="#ffd978" opacity=".26"/><path d="M1-6.800L15-8L16-3.500L1-5Z" fill="#ffe59a" opacity=".38"/>`;
  s += `<g filter="url(#fine)">`;
  // couplings
  s += `<path d="M-67-3.800H-2" stroke="#160c22" stroke-width="1.800"/>`;
  // market wagon with a squash and a cabbage
  s += `<path d="M-64.500-7.500Q-65-12.800-60.500-13Q-55.800-13-55.600-7.500Z" fill="#eda82e"/><path d="M-62.800-8Q-63-11.800-60.800-12.400M-59.600-8L-59.300-12.300" stroke="#b4701f" stroke-width=".9" fill="none"/><path d="M-60.500-12.800L-59.600-14.600" stroke="#c9a9cf" stroke-width="1.100"/><path d="M-56.800-7.500Q-57-11.600-53.600-11.800Q-50.300-11.500-50.600-7.500Z" fill="#9a6cb0"/><path d="M-55-8Q-54.800-10.500-52.300-10.800" stroke="#d9bedd" stroke-width=".8" fill="none"/>`;
  s += `<path d="M-66.400-8.300L-49-8.100L-49.700-3.200L-65.600-3Z" fill="#b592c2"/><path d="M-66-5.700L-49.500-5.600" stroke="#6b4085" stroke-width=".9"/>`;
  // coach
  s += `<path d="M-47-11.600L-24.400-11.700L-24.300-3L-47.100-3Z" fill="#d8922b"/><path d="M-47-4.900L-24.300-5L-24.300-3L-47.100-3Z" fill="#a9661f"/><path d="M-48.300-11.300Q-47.500-13.900-44.500-14L-27-14.100Q-24-13.900-23.200-11.400Z" fill="#c9a9cf"/><path d="M-48.300-11.400L-23.200-11.500" stroke="#7a4f92" stroke-width=".8"/>`;
  for (const x of [-45.400, -40, -34.600, -29.200]) s += `<path d="M${x}-10.400L${x + 3.500}-10.500L${x + 3.600}-6.100L${x - .1}-6Z" fill="#fff3bf"/>`;
  s += `<path d="M-38.900-6Q-39-8-38.300-8.200Q-38.900-9.800-37.900-9.900Q-36.800-9.700-37.300-8.200Q-36.700-7.700-36.600-6Z" fill="#6b3f5c"/>`;
  // engine
  s += `<path d="M-13-9.700L-3.200-9.600Q-1-9.300-1-6.500L-1.100-3L-13-3Z" fill="#f0b135"/><path d="M-13-5L-1-5L-1.100-3L-13-3Z" fill="#b4701f"/><path d="M-9.600-9.600L-9.500-3.200" stroke="#b4701f" stroke-width=".9"/><path d="M-5.800-9.300L-6.400-14.400L-2.600-14.400L-3.300-9.300Z" fill="#9a6cb0"/><path d="M-7-14.200H-2" stroke="#d9bedd" stroke-width="1.300"/><path d="M-10.700-9.500Q-10.500-11.700-9-11.700Q-7.600-11.600-7.500-9.500Z" fill="#ffd978"/>`;
  s += `<path d="M-21.800-12L-12.600-12L-12.500-3L-21.800-3Z" fill="#d8922b"/><path d="M-20.200-10.800L-14.300-10.900L-14.200-6.300L-20.200-6.200Z" fill="#fff3bf"/><path d="M-23-11.800Q-22.500-13.800-20-13.900L-14-13.900Q-11.800-13.700-11.300-11.800Z" fill="#c9a9cf"/>`;
  s += `<path d="M-2.200-3.600L0-3.200L0-1L-2.600-1.600Z" fill="#c9a9cf"/><circle cx="-.9" cy="-6.700" r="1.500" fill="#fffbe0"/></g>`;
  for (const x of [-62.500, -53, -43.500, -28, -18.500]) s += wheel(x);
  return s + wheel(-10.500, 2.300) + wheel(-5, 2.300);
}
// The bar: a broad painted band. Gold where the train has been, dusty mauve where it hasn't.
function bar(x) {
  seed = 41;
  const Y = 629.5, H = 7, top = (a, b) => { const p = []; for (let k = a; k < b; k += 9) p.push([k, Y + rr(-.25, .25)]); p.push([b, Y]); return p; }, bot = (a, b) => { const p = []; for (let k = b; k > a; k -= 9) p.push([k, Y + H + rr(-.35, .35)]); p.push([a, Y + H]); return p; };
  let s = `<path d="M-5 ${Y + 1.2}H400" stroke="#6c4c84" stroke-width="1.600"/>`;
  for (let k = -2; k < 400; k += 9) if (k < 20 || k > 372) s += `<path d="M${k} ${Y + 3.6}h4" stroke="#4d3069" stroke-width="2"/>`;
  s += `<path d="${poly([...top(21, 372), ...bot(21, 372)])}" fill="#140a1f"/>`;
  s += `<path d="${poly([[23.5, Y + 1.5], ...top(24, 369), [369.8, Y + 3], ...bot(24, 369)])}" fill="#7f6399"/>`;
  for (let k = x + 9; k < 364; k += 11.5) s += `<path d="M${f1(k)} ${Y + 1.3}l.4 ${H - 2.6}" stroke="#5a3f74" stroke-width="1.700"/>`;
  s += `<path d="${poly([[23.4, Y + 1.5], ...top(24, x), ...bot(24, x)])}" fill="#f4b932"/>`;
  s += `<path d="M24.500 ${Y + 1.2}H${x}" stroke="#ffe08a" stroke-width="1.800"/><path d="M24.500 ${Y + H - .8}H${x}" stroke="#d28f24" stroke-width="1.300"/>`;
  // a seed label marks the end of the row
  s += `<g filter="url(#fine)"><path d="M371.400 637L371.200 617.500L374.600 614.800L378 617.300L377.700 637Z" fill="#c9a9cf"/><path d="M375.600 637L375.400 616L378 617.300L377.700 637Z" fill="#8a61a0"/><path d="M372.800 620.500H375.600M372.800 623.200H375" stroke="#4b2a63" stroke-width=".9"/></g>`;
  return s;
}
const font = (fam, w, pkg) => `@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${D}/fonts/${pkg}/files/${pkg}-latin-${w}-normal.woff2`).toString("base64")}) format("woff2")}`;
const css = [font("Vollkorn", 400, "vollkorn"), font("Vollkorn", 700, "vollkorn"), font("Alegreya Sans", 500, "alegreya-sans")].join("\n") + `
#screen{background:#251737;color:#f8eed6;font-family:"Alegreya Sans",sans-serif;font-weight:500;font-variant-numeric:lining-nums;text-rendering:geometricPrecision}
.head h1,.text,.word,.speed b,.chn{font-family:"Vollkorn",serif}.head h1{font-weight:700;font-size:21px}.head p{font-size:15px;color:#bda9cb}
.chn{color:#e6d9e4;font-weight:400}.chn span{color:#b09bc0;font-family:"Alegreya Sans",sans-serif;font-weight:500;font-size:15px}
.text{color:#b3a1c2;font-weight:400}.text b{color:#f8eed6}.text mark{background:#f4b932;color:#241336;border-radius:3px 7px 4px 8px/8px 3px 7px 4px}
.word{color:#fbf2dc;letter-spacing:-.8px}
.speed{color:#ead9ea;font-size:14px}.speed b{color:#fbf2dc;font-weight:700;letter-spacing:0}
.sent{color:#f3e6ea;font-size:14.5px}.sent svg,.half svg{color:#fbf2dc}.i{stroke-width:2.3}
.stat{color:#c6b4d2;font-size:13.5px}.stat b{color:#f0e3e0;font-weight:500;font-size:18.5px}.one{color:#ffd978;font-size:17px}
`;
const defs = `<defs><radialGradient id="glow"><stop offset="0" stop-color="#ffcf66" stop-opacity=".34"/><stop offset=".55" stop-color="#e79a4a" stop-opacity=".13"/><stop offset="1" stop-color="#e79a4a" stop-opacity="0"/></radialGradient>
<filter id="rough" x="0" y="0" width="393" height="852" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".03 .11" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="n" values="0 0 0 0 .1  0 0 0 0 .04  0 0 0 0 .16  0 0 .9 0 -.38" result="g"/><feComposite in="g" in2="d" operator="in" result="k"/><feMerge><feMergeNode in="d"/><feMergeNode in="k"/></feMerge></filter>
<filter id="edge" x="0" y="0" width="393" height="852" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.600" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="n" values="0 0 0 0 .12  0 0 0 0 .05  0 0 0 0 .2  0 0 .9 0 -.38" result="g"/><feComposite in="g" in2="d" operator="in" result="k"/><feMerge><feMergeNode in="d"/><feMergeNode in="k"/></feMerge></filter>
<filter id="fine" x="-10%" y="-20%" width="120%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale=".9" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
const W = world();
for (const [f, pct] of [["middle", 62], ["start", 4]]) {
  const x = +(24 + 345 * pct / 100).toFixed(1);
  let h = fs.readFileSync(`${D}/scratch/base-${f}.html`, "utf8");
  const svg = `<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852">${defs}<g id="world">${W}</g><g id="bar">${bar(x)}</g><circle id="place" cx="${x}" cy="629" r="1" fill="none"/><g id="train" role="slider" tabindex="0" aria-label="Place in the book" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><g transform="translate(${x} 629.700)">${train()}</g><rect x="${f1(x - 68)}" y="602" width="76" height="46" fill="none" pointer-events="all"/></g></svg>`;
  h = h.replace("</style>", css + "</style>").replace(/<div style="left:0;right:0;top:0;height:500px[^>]*><\/div>/, () => svg).replace(/<svg style="left:0;top:0" width="393"(?![\s\S]*id="place")[\s\S]*?<\/svg>/, "");
  fs.writeFileSync(`${D}/${f}.html`, h);
}

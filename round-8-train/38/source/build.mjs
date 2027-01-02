import { readFileSync, writeFileSync } from "node:fs";
const dir = new URL(".", import.meta.url).pathname;
const base = (f) => readFileSync(dir + "../common/base/" + f, "utf8");
const font = (n, w) => `@font-face{font-family:"${n === "alegreya" ? "Aleg" : "AlegSans"}";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(`${dir}fonts/${n}/files/${n}-latin-${w}-normal.woff2`).toString("base64")}) format("woff2")}`;
let seed = 1;
const R = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rr = (a, b) => a + R() * (b - a), pick = (a) => a[Math.floor(R() * a.length)], n = (v) => +v.toFixed(1);
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
const line = (d, c, w, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${n(w)}" opacity="${+o.toFixed(2)}"/>`;

// A sky of slanting side-of-the-stick strokes, dark behind the word, mauve at the horizon.
const skyAt = (y) => { const s = [[490, "#291b44"], [560, "#33224f"], [590, "#3e2a5e"], [604, "#6d5293"], [614, "#957ab8"], [626, "#a98dc2"]]; for (let i = 1; i < s.length; i++) if (y <= s[i][0]) return mix(s[i - 1][1], s[i][1], Math.max(0, (y - s[i - 1][0]) / (s[i][0] - s[i - 1][0]))); return s.at(-1)[1]; };
function sky() {
  let o = "";
  for (let i = 0; i < 520; i++) {
    const y = rr(494, 626), x = rr(-30, 393), l = rr(18, 70), c = mix(skyAt(y), pick(["#1f1438", "#4a3570"]), y < 594 ? rr(0, 0.35) : 0.05), k = y > 592 ? 1.5 : 6;
    o += line(`M${n(x)} ${n(y)}q${n(l / 2)} ${n(rr(-3, 1))} ${n(l)} ${n(-rr(0, k))}`, c, y > 596 ? rr(2, 4) : rr(4, 9), rr(0.3, 0.7));
  }
  for (const [x, y, l] of [[20, 611, 74], [118, 606, 60], [262, 609, 80], [330, 604, 50]]) o += line(`M${x} ${y}q${l / 2} -2.5 ${l} 0`, "#c2a6cf", 2.2, 0.55);
  return o;
}
// Pollard willows, far away.
function willow(x, h) {
  let o = line(`M${x} 625q${n(rr(-1, 1))} ${-h / 2} 0 ${-h * 0.55}`, "#3d2a5f", h * 0.17);
  for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.23 + rr(-0.06, 0.06), l = h * rr(0.38, 0.55); o += line(`M${x} ${n(625 - h * 0.53)}l${n(Math.cos(a) * l)} ${n(Math.sin(a) * l)}`, "#4a346e", 0.9, 0.85); }
  return o;
}
// One red cabbage: ruffled outer leaves with pale ribs around a tight heart.
function cabbage(x, y, r, lit, dim) {
  const q = 0.66, d = (c) => mix(c, "#1f1438", dim), far = Math.min(1, Math.max(0, (13 - r) / 9));
  let o = `<ellipse cx="${n(x)}" cy="${n(y + r * 0.3)}" rx="${n(r * 1.15)}" ry="${n(r * 0.62)}" fill="#170d2b" opacity=".75"/>`;
  const count = r > 11 ? 8 : 5, turn = rr(0, 6.28), leaves = [];
  for (let i = 0; i < count; i++) leaves.push(turn + (i / count) * 6.283 + rr(-0.15, 0.15));
  leaves.sort((a, b) => Math.sin(a) - Math.sin(b));
  for (const a of leaves) {
    const L = r * rr(0.98, 1.2), W = r * rr(0.5, 0.62), ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => `${n(x + (ca * u - sa * v))} ${n(y + (sa * u + ca * v) * q)}`;
    const col = d(pick(["#4a3a7c", "#54418a", "#5d4488", "#443472", "#664a90"]));
    if (r > 11) {
      const pts = []; for (let k = 0; k <= 12; k++) { const t = -1 + k / 6, j = k % 2 ? 1.07 : 0.95; pts.push([L * (0.55 + 0.45 * Math.cos(t * 1.45)) * j, W * Math.sin(t * 1.5) * j]); }
      let p = `M${P(0, 0)}`; pts.forEach(([u, v], k) => { p += k % 2 ? `Q${P(u * 1.04, v * 1.04)} ` : k ? P(u, v) : `L${P(u, v)}`; });
      o += `<path d="${p}Z" fill="${col}" stroke="${d(mix(col, "#a48cd0", 0.45))}" stroke-width="${n(Math.max(0.6, r * 0.035))}"/>`;
      const v = d("#a98fd0");
      o += line(`M${P(r * 0.3, 0)}L${P(L * 0.88, 0)}`, v, r * 0.06, 0.85);
      for (const s of [-1, 1]) for (const u of [0.45, 0.66]) o += line(`M${P(L * u, 0)}Q${P(L * (u + 0.14), s * W * 0.25)} ${P(L * (u + 0.2), s * W * 0.56)}`, v, r * 0.028, 0.6);
    } else o += `<ellipse cx="${n(x + ca * r * 0.6)}" cy="${n(y + sa * r * 0.6 * q)}" rx="${n(r * 0.55)}" ry="${n(r * 0.42)}" fill="${mix(col, "#6a5299", far * 0.3)}"/>`;
  }
  const hr = r * 0.56, hy = y - r * 0.2, hc = d(pick(["#74468c", "#6b4390", "#7d4b90"]));
  o += `<ellipse cx="${n(x)}" cy="${n(hy)}" rx="${n(hr)}" ry="${n(hr * 0.86)}" fill="${hc}"/>`;
  if (r > 11) {
    for (let i = 0; i < 9; i++) { const t = rr(-0.75, 0.75); o += line(`M${n(x + t * hr)} ${n(hy - hr * 0.62 * Math.cos(t * 1.3))}q${n(t * hr * 0.3)} ${n(hr * 0.25)} ${n(t * hr * 0.25)} ${n(hr * rr(0.4, 0.8))}`, d(pick(["#9468ab", "#8459a2", "#5b3880"])), r * 0.06, 0.6); }
    o += line(`M${n(x - hr * 0.8)} ${n(hy + hr * 0.25)}Q${n(x - hr * 0.1)} ${n(hy - hr * 0.95)} ${n(x + hr * 0.62)} ${n(hy - hr * 0.5)}`, d("#c0a0d6"), r * 0.055, 0.9);
    o += line(`M${n(x + hr * 0.1)} ${n(hy - hr * 0.72)}Q${n(x + hr * 0.3)} ${n(hy)} ${n(x - hr * 0.1)} ${n(hy + hr * 0.7)}`, d("#b08fcc"), r * 0.04, 0.7);
  } else o += line(`M${n(x - hr * 0.6)} ${n(hy - hr * 0.35)}q${n(hr * 0.6)} ${n(-hr * 0.55)} ${n(hr * 1.2)} 0`, d("#a684c4"), Math.max(0.7, r * 0.14), 0.8);
  if (lit > 0) o += line(`M${n(x - hr * 0.7)} ${n(hy - hr * 0.45)}q${n(hr * 0.7)} ${n(-hr * 0.6)} ${n(hr * 1.4)} 0`, "#f0b950", Math.max(0.9, r * 0.2), lit);
  return o;
}
const VX = 306, VY = 612;
function field(X) {
  let o = "";
  for (let i = 0; i < 260; i++) { const k = rr(-9, 4), a = rr(26, 200), b = a * rr(1.08, 1.4); o += line(`M${n(VX + k * a)} ${n(VY + a)}L${n(VX + k * b)} ${n(VY + b)}`, pick(["#2b1c47", "#241640", "#382556", "#190f2e"]), a * 0.05, 0.7); }
  for (let i = 30; i >= 0; i--) {
    const h = 500 / (2.05 + 0.45 * i), y = VY + h, r = h * 0.2, step = h * 0.57;
    for (let k = Math.ceil((-50 - VX) / step); VX + (k + 0.5) * step < 440; k++) {
      const x = VX + (k + 0.5) * step + rr(-0.06, 0.06) * r, yy = y + rr(-0.05, 0.05) * r;
      const lit = x < X - 2 && y < 682 ? 0.85 * (1 - (y - 640) / 46) : 0;
      o += cabbage(x, yy, r * rr(0.9, 1.08), Math.min(0.85, lit), 0.05 + Math.max(0, (y - 740) / 420));
    }
  }
  return o;
}
const hareAt = (x, s, flip) => (y) => `<g transform="translate(${x} ${n(y)}) scale(${flip ? -s : s} ${s})" fill="#9a80b8"><path d="M-7 2C-9-4-5-9 0-10 1-13 3-15 6-15 9-15 11-13 11-11 10-9 8-9 7-8 8-4 7 0 7 2Z"/><path d="M4-14C1-19-1-24 1-26 4-25 6-19 6.500-14ZM6.500-14C6-20 7-25 9.500-26.500 11-24 10-18 8.500-14Z"/><path d="M-6-3C-4-8-1-9.500 1-10.500M2.500-23C3-19 5-16 5-15M9-24C9-20 8-17 8-15M10.500-12.500C10-11 9-10 8-9.500" stroke="#e3cbe8" stroke-width="1.100"/><circle cx="7.500" cy="-12.300" r="1" fill="#24153c"/></g>`;

// The bar: two thick strokes of the stick, laid beside each other.
function bar(X) {
  const Y = 629;
  let o = `<g fill="none" stroke-linecap="round">`;
  o += `<path d="M28.500 ${Y}L364.500 ${Y}" stroke="#1b1030" stroke-width="14"/>`;
  o += `<g filter="url(#edge)"><path d="M28.500 ${Y}L364.500 ${Y}" stroke="#725c98" stroke-width="9"/>`;
  for (let x = X + 4; x < 356; x += rr(7, 15)) o += line(`M${n(x)} ${n(Y + rr(-2.5, 2.5))}l${n(rr(5, 9))} ${n(rr(-0.4, 0.4))}`, pick(["#8670ab", "#614b86"]), 1.6, 0.6);
  o += `</g><g filter="url(#edge)" clip-path="url(#r)"><path d="M28.500 ${Y}L${X + 6} ${Y}" stroke="#f4bf4f" stroke-width="9"/>`;
  for (let x = 29; x < X; x += rr(7, 15)) { o += line(`M${n(x)} ${n(Y - rr(1, 3))}l${n(rr(6, 12))} ${n(rr(-0.4, 0.4))}`, "#ffe09a", 1.7, 0.75); o += line(`M${n(x + 4)} ${n(Y + rr(1.5, 3.2))}l${n(rr(5, 10))} 0`, "#dc9a3a", 1.5, 0.6); }
  return o + "</g></g>";
}
// Engine, two lit carriages and a wagon of cabbages. Drawn with its front at 0 and the rail at 0.
function train(X) {
  const wheel = (x, r = 1.7) => `<circle cx="${x}" cy="${-r}" r="${r}" fill="#1d1133" stroke="#8d72b0" stroke-width=".5"/>`;
  const coach = (x, w, k) => { let o = `<path d="M${x} -3V-10.600H${x + w}V-3Z" fill="#37224f"/><path d="M${x - 0.6} -10.400Q${x} -12.800 ${x + 3} -13H${x + w - 3}Q${x + w} -12.800 ${x + w + 0.6} -10.400Z" fill="#241539"/><path d="M${x + 2.500} -12.700H${x + w - 3}" stroke="#d9bfe2" stroke-width=".7"/>`; const s = (w - 1.6) / k; for (let i = 0; i < k; i++) o += `<rect x="${n(x + 1.3 + i * s)}" y="-9.400" width="${n(s - 1.1)}" height="3.900" rx=".7" fill="${["#ffd873", "#ffe7a2", "#fbc75a"][(i + k) % 3]}"/>`; return o + `<path d="M${x} -3.700H${x + w}" stroke="#7e5f9f" stroke-width=".6"/>` + [3, 6.400, w - 6.400, w - 3].map((v) => wheel(x + v, 1.5)).join(""); };
  return `<g id="train"><g transform="translate(${X} 624.700)">
<rect x="-72" y="-28" width="76" height="46" fill="#000" fill-opacity="0" style="pointer-events:all"/>
<ellipse cx="-34" cy="-7" rx="35" ry="7" fill="#ffc95c" opacity=".5" filter="url(#b4)"/><ellipse cx="3" cy="-6" rx="9" ry="4" fill="#ffdf8e" opacity=".7" filter="url(#b2)"/>
<g filter="url(#smudge)" fill="none" stroke-linecap="round"><path d="M-5-15.500C-8-20-14-18.500-19-19.500" stroke="#e5d0e6" stroke-width="3.600" opacity=".85"/><path d="M-18-19.500C-26-21.500-33-18.500-43-20.500" stroke="#cdb3d8" stroke-width="3" opacity=".6"/><path d="M-44-20.500C-52-21.500-58-19.500-66-21" stroke="#b89cc9" stroke-width="2" opacity=".4"/></g>
<g filter="url(#tiny)"><path d="M-68-3.600H-1" stroke="#1d1133" stroke-width="1.200"/>
<path d="M-69-3V-7H-58.500V-3Z" fill="#37224f"/><path d="M-69-7H-58.500" stroke="#8d72b0" stroke-width=".7"/><g fill="#8d5aa6" stroke="#2a1842" stroke-width=".4"><circle cx="-66.800" cy="-8.300" r="1.900"/><circle cx="-60.800" cy="-8.300" r="1.900"/><circle cx="-63.800" cy="-9.300" r="2.200"/></g><circle cx="-69.200" cy="-5" r="1" fill="#ffd873"/>${wheel(-66.5, 1.5)}${wheel(-61, 1.5)}
${coach(-56.8, 16, 4)}${coach(-39.2, 17.4, 4)}
<path d="M-20-2.800V-11.300H-13V-9H-3.500Q-1.500-9-1.500-6.500V-3.800H0V-2.400H-20Z" fill="#2b193f"/><path d="M-21-11.200Q-16.500-13.400-12-11.200Z" fill="#241539" stroke="#d9bfe2" stroke-width=".5"/><rect x="-18.600" y="-9.900" width="4.200" height="3.900" rx=".7" fill="#ffe08a"/>
<path d="M-6.400-9L-6.900-14.200H-2.900L-3.500-9Z" fill="#2b193f"/><path d="M-7.300-14.200H-2.500" stroke="#d9bfe2" stroke-width=".8"/><path d="M-11.200-9Q-9.700-12-8.300-9Z" fill="#f0b950"/><path d="M-12.500-8.300H-3.500" stroke="#a88bc4" stroke-width=".7"/>
<circle cx="-1.400" cy="-6.600" r="1.400" fill="#fff0bd"/>${wheel(-17, 1.7)}${wheel(-11.5, 2.3)}${wheel(-6, 2.3)}</g></g></g>`;
}
const oct = "M125 666.500Q133.500 658 145.500 658L247.500 658Q259.500 658 268 666.500L277 675.500Q285.500 684 285.500 696L285.500 752Q285.500 764 277 772.500L268 781.500Q259.500 790 247.500 790L145.500 790Q133.500 790 125 781.500L116 772.500Q107.500 764 107.500 752L107.500 696Q107.500 684 116 675.500Z";
function picture(X, hare) {
  seed = 38;
  let dial = ""; for (let i = 0; i < 90; i++) { const x = rr(100, 285), y = rr(656, 800); dial += line(`M${n(x)} ${n(y)}l${n(rr(12, 26))} ${n(-rr(9, 18))}`, pick(["#3d2a5d", "#473268", "#352352"]), rr(3, 7), 0.55); }
  const s = sky(), f = field(X);
  const tooth = (id, f2, k, c, disp) => `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="${disp}" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".35" result="m"/><feTurbulence type="fractalNoise" baseFrequency="${f2}" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${k} 0 0 0 ${c}"/><feComposite in="m" operator="in"/></filter>`;
  return `<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852" aria-hidden="true"><defs>
<clipPath id="r"><rect width="${X}" height="852"/></clipPath><clipPath id="o"><path d="${oct}"/></clipPath>
${tooth("tooth", ".5 .7", 2.6, -0.5, 4)}${tooth("leaf", ".55 .75", 2.5, -0.38, 2.6)}
<filter id="edge" filterUnits="userSpaceOnUse" x="10" y="615" width="373" height="28" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="2.200" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".3" result="m"/><feColorMatrix in="w" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.800 0 .05"/><feComposite in="m" operator="in"/></filter>
<filter id="tiny" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".6" seed="2"/><feDisplacementMap in="SourceGraphic" scale=".7" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="smudge" x="-10%" y="-100%" width="120%" height="300%"><feTurbulence type="fractalNoise" baseFrequency=".25" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".8"/></filter>
<filter id="b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.500"/></filter><filter id="b4" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="4"/></filter><filter id="b9" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="9"/></filter>
<linearGradient id="s" x1="0" y1="490" x2="0" y2="626" gradientUnits="userSpaceOnUse"><stop stop-color="#291b44"/><stop offset=".72" stop-color="#3a2759"/><stop offset=".85" stop-color="#6d5293"/><stop offset="1" stop-color="#a387be"/></linearGradient></defs>
<rect y="480" width="393" height="150" fill="url(#s)"/><g fill="none" stroke-linecap="round" filter="url(#tooth)">${s}</g>
<g fill="none" stroke-linecap="round" filter="url(#tiny)">${willow(58, 20)}${willow(87, 15)}${willow(278, 17)}${willow(296, 13)}${willow(322, 22)}</g>
<g filter="url(#tiny)"><path d="M354 625V615.500L361.500 609.500 370 615.500V625Z" fill="#2c1b45"/><path d="M352.500 616.200L361.500 608.800 371.500 616" fill="none" stroke="#cdb0dc" stroke-width="1"/><rect x="359.500" y="616.500" width="3.800" height="4" fill="#f4bf4f"/></g>
<path d="M0 623.500Q100 621.500 200 623T393 622.500V852H0Z" fill="#1f1336"/>
<g stroke-linecap="round" fill="none" filter="url(#leaf)">${f}</g><g stroke-linecap="round" filter="url(#tiny)">${hare}</g>
<path d="M0 622.500Q100 621.500 200 622.500T393 622V640Q300 642 200 640T0 641Z" fill="#1f1336" filter="url(#tooth)"/>
<g fill="#1b1030" filter="url(#b9)"><rect x="-10" y="650" width="76" height="32" rx="12" opacity=".8"/><rect x="0" y="766" width="112" height="44" rx="14" opacity=".86"/><rect x="290" y="766" width="110" height="44" rx="14" opacity=".86"/></g>
<path d="M-4 689Q100 686.500 200 688T397 687.500V760Q290 761.500 200 760T-4 760.500Z" fill="#281a43" opacity=".86" filter="url(#tiny)"/>
<path d="${oct}" fill="#3a2859" stroke="#1b1030" stroke-width="5" stroke-opacity=".6"/><g clip-path="url(#o)"><g fill="none" stroke-linecap="round" filter="url(#tooth)">${dial}</g></g>
<path d="M112 682Q114 677 125 666.500Q133.500 659 145.500 659L247.500 659Q259.500 659 268 667L277 676" fill="none" stroke="#a58bc6" stroke-width="1.800" stroke-linecap="round" filter="url(#leaf)" opacity=".8"/>
<path d="M196.500 672V699M196.500 757V776" stroke="#6b5290" stroke-width="2" stroke-linecap="round"/>
${bar(X)}${train(X)}<circle id="place" cx="${X}" cy="629" r="1" fill="none"/></svg>`;
}
const css = `<style>${font("alegreya", 400)}${font("alegreya", 700)}${font("alegreya-sans", 400)}${font("alegreya-sans", 500)}
#screen{background:#1f1336;color:#f8ecd4;font-family:"AlegSans",sans-serif;font-variant-numeric:lining-nums;word-spacing:1px}
.head h1{font-family:"Aleg",serif;font-size:23px}.head p{font-size:15.5px;color:#b9a8d2}.chn{font-size:15.5px;color:#e6d8ee}.chn span{color:#b09ecb}
.text{font-family:"Aleg",serif;font-size:20px;color:#b3a3cd}.text b{color:#f8ecd4}.text mark{background:#f4c55c;color:#261638;border-radius:5px 7px 4px 8px}
.word{font-family:"Aleg",serif;font-size:66px;letter-spacing:-.5px;color:#fff3d8}
.i{stroke-width:2.1}.half svg{color:#f4c55c}.sent{font-size:14.5px;color:#e0d2ea}.sent svg{color:#f4c55c}
.speed{font-size:14px;color:#cbbadf}.speed b{font-family:"Aleg",serif;color:#fff3d8;font-size:35px}
.stat{font-size:14px;color:#cdbde0}.stat b{font-size:19px;font-weight:500;color:#f8ecd4}.one{font-size:17px;font-weight:500;color:#f8d98e}</style>`;
const sheet = `<svg style="left:0;top:0" width="393" height="520" viewBox="0 0 393 520" aria-hidden="true"><defs><filter id="paper" x="0" y="0" width="100%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="3" seed="6" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 .75 0 0 0 0 .62 0 0 0 0 .95 1.200 0 0 0 -.5"/></filter><clipPath id="sh"><path d="M0 0H393V478Q392 499 371 499L24 500Q1 500 0 478Z"/></clipPath></defs>
<g filter="url(#paper)"><path d="M-6-6H399V480Q396 503 372 502L22 503Q-3 502-6 480Z" fill="#180e2b" opacity=".55"/><path d="M-6-6H399V476Q395 500 371 499.500L24 500.500Q-2 500-6 476Z" fill="#32224f"/></g>
<rect width="393" height="498" clip-path="url(#sh)" filter="url(#grain)" opacity=".16"/></svg>`;
const screens = { "middle.html": [237.9, hareAt(343, 0.8, true)(679)], "start.html": [37.8, hareAt(306, 0.72, false)(672)] };
for (const [f, [X, hare]] of Object.entries(screens)) {
  let h = base(f).replace("</style>", "</style>" + css);
  h = h.replace(/<div style="left:0;right:0;top:0;height:500px[^>]*><\/div>/, "@@");
  h = h.replace(/<svg style="left:0;top:0"[\s\S]*?<\/svg>/, "").replace("@@", () => picture(X, hare) + sheet);
  writeFileSync(dir + f, h);
}

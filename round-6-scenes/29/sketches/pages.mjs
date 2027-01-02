import fs from "node:fs"; import { C, P, scene } from "./scene.mjs";
const dir = new URL(".", import.meta.url).pathname;
const font = (fam, file, w) => `@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${dir}fonts/${file}`).toString("base64")}) format("woff2")}`;
export const B4 = font("Text", "brygada-1918/files/brygada-1918-latin-400-normal.woff2", 400), B7 = font("Text", "brygada-1918/files/brygada-1918-latin-700-normal.woff2", 700), Y5 = font("Small", "ysabeau-office/files/ysabeau-office-latin-500-normal.woff2", 500);
const css = (mode) => `${mode === "playing" ? "" : B4}${B7}${Y5}
#screen{background:${P.bg};color:${P.ink};font-family:Small,sans-serif;font-weight:500}
.head h1{font-family:Text;font-weight:700;font-size:21px}.head p,.stat,.speed,.chn span{color:${P.soft}}.chn{color:${P.mid};font-size:14.5px}.head p{font-size:14.5px}
.text{font-family:Text;font-weight:400;font-size:19px;color:${P.soft}}.text b{color:${P.ink}}.text mark{background:linear-gradient(${C(.945, .06, 93)},${C(.885, .088, 84)});color:${C(.27, .06, 336)};border-radius:5px}
.word{font-family:Text;color:${P.ink};letter-spacing:-.6px;font-size:56px}
.speed b{font-family:Text;font-weight:700;color:${P.ink}}.sent{color:${P.mid};font-size:14px}.sent svg,.half svg,.back svg,.chap svg{color:${C(.89, .065, 84)};stroke-width:1.8}
.stat{font-size:13px}.stat b{font-weight:500;color:${P.ink};font-size:18px}.one{color:${C(.91, .07, 86)};font-size:16px}
.grab{left:0;width:393px;top:604px;height:52px}`;
const make = (base, out, X, mode) => { let h = fs.readFileSync(`${dir}base-${base}.html`, "utf8").replace("</style>", css(mode) + "</style>")
  .replace("height:500px;background:#212121", `height:500px;background:linear-gradient(${P.sheetTop},${P.sheetLow})`)
  .replace(/<defs><clipPath id="r">.*?<\/defs>/, "").replace(/<rect x="24" y="624".*?stroke-width="4"\/>/, "")
  .replace('fill="#1d1d1d"', `fill="${mode === "b" ? C(.325, .04, 332) : P.side}"${mode === "b" ? ' opacity=".8"' : ""}`)
  .replace('fill="#2b2b2b"', `fill="url(#key)"`).replace('<path d="M125.0', `<linearGradient id="key" x1="0" y1="658" x2="0" y2="790" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C(.385, .05, 340)}"/><stop offset=".5" stop-color="${P.cross}"/><stop offset="1" stop-color="${C(.345, .044, 330)}"/></linearGradient><path d="M125.0`)
  .replace('stroke="#4a4a4a" stroke-width="2"', `stroke="${P.tick}" stroke-width="1.4"`);
  if (X) h = h.replace('<button class="word">', scene(X, mode) + `<div class="grab" role="slider" tabindex="0" aria-label="Place in the book" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${X > 99 ? 62 : 4}"></div><button class="word">`);
  fs.writeFileSync(`${dir}../${out}.html`, h); };
make("middle", "middle-a", 237.9, "a"); make("middle", "middle-b", 237.9, "b"); make("middle", "middle-c", 237.9, "c");
make("start", "start", 37.8, process.env.BEST ?? "a"); make("playing", "playing", 0, "playing");

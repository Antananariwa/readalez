// node check.mjs FOLDER FILE.html...: measures each screen. Prints only problems, then a summary per file.
// - contrast of every piece of text against the least favourable pixel behind it
// - where the element id="place" stands on the bar
// - where the word stands, and whether it's the same in every file
// - anything loaded from outside the file
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";
const { chromium } = createRequire("/workspace/package.json")("@playwright/test");
const [d, ...files] = process.argv.slice(2), dir = path.resolve(d);
const PLACE = { 4: 24 + 345 * 0.04, 62: 24 + 345 * 0.62 };
const browser = await chromium.launch();
let word, bad = 0;
const fail = (m) => { bad++; console.log("  PROBLEM:", m); };
for (const f of files) {
  console.log(f);
  const page = await browser.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
  page.on("request", (r) => { if (!/^(file|data|blob):/.test(r.url())) fail("loads " + r.url()); });
  page.on("pageerror", (e) => fail("script error: " + e.message));
  await page.goto(pathToFileURL(path.join(dir, f)).href);
  await page.evaluate(() => document.fonts.ready);
  const size = await page.locator("#screen").boundingBox();
  if (size.width !== 393 || size.height !== 852) fail(`#screen is ${size.width} x ${size.height}, not 393 x 852`);
  const info = await page.evaluate(() => {
    const s = document.querySelector("#screen"), o = s.getBoundingClientRect(), texts = [];
    const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode()); ) {
      const p = n.parentElement;
      if (!n.data.trim() || p.closest("style,script,title,desc,defs")) continue;
      const c = getComputedStyle(p);
      if (c.visibility === "hidden") continue;
      let alpha = 1;
      for (let e = p; e && e !== s.parentElement; e = e.parentElement) alpha *= +getComputedStyle(e).opacity;
      const r = document.createRange();
      r.selectNodeContents(n);
      const clip = p.closest(".text")?.getBoundingClientRect();
      const rects = [...r.getClientRects()].map((b) => ({ x: b.x - o.x + 4, y: b.y - o.y + 3, w: b.width - 8, h: b.height - 6 }))
        .filter((b) => b.w > 0 && (!clip || b.y + o.y >= clip.y + 24));
      if (!rects.length) continue;
      const word = !!p.closest(".word"), now = !!p.closest(".text b");
      texts.push({ t: n.data.trim().slice(0, 24), color: p.closest("svg") ? c.fill : c.color, alpha, rects, need: word || now ? 7 : 4.5 });
    }
    const wr = document.createRange(), we = document.querySelector(".word");
    wr.selectNodeContents(we);
    const b = wr.getBoundingClientRect(), p = document.querySelector("#place")?.getBoundingClientRect();
    return { texts, word: [b.x + b.width / 2 - o.x, b.y - o.y, b.width, b.height].map((v) => Math.round(v * 10) / 10), place: p && p.x + p.width / 2 - o.x };
  });
  // The same screen without its letters: what stands behind them.
  await page.addStyleTag({ content: "#screen *{color:transparent!important;text-shadow:none!important;-webkit-text-stroke-color:transparent!important}#screen svg text,#screen svg tspan{fill:transparent!important;stroke:transparent!important}#screen *{transition:none!important}" });
  const shot = (await page.locator("#screen").screenshot()).toString("base64");
  const helper = await browser.newPage();
  const worst = await helper.evaluate(async ({ shot, texts }) => {
    const img = new Image();
    img.src = "data:image/png;base64," + shot;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const k = img.width / 393, one = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const lum = (r, gr, b) => [r, gr, b].map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
    return texts.map((t) => {
      one.clearRect(0, 0, 1, 1); one.fillStyle = t.color; one.fillRect(0, 0, 1, 1);
      const [R, G, B, A] = one.getImageData(0, 0, 1, 1).data, a = (A / 255) * t.alpha;
      let min = 99;
      for (const b of t.rects) {
        const d = g.getImageData(Math.round(b.x * k), Math.round(b.y * k), Math.max(1, Math.round(b.w * k)), Math.max(1, Math.round(b.h * k))).data;
        for (let i = 0; i < d.length; i += 4) {
          const q = lum(d[i], d[i + 1], d[i + 2]);
          const f = lum(...[R, G, B].map((v, j) => v * a + d[i + j] * (1 - a)));
          min = Math.min(min, (Math.max(f, q) + 0.05) / (Math.min(f, q) + 0.05));
        }
      }
      return min;
    });
  }, { shot, texts: info.texts });
  let low = 99;
  info.texts.forEach((t, i) => { low = Math.min(low, worst[i]); if (worst[i] < t.need) fail(`"${t.t}" has contrast ${worst[i].toFixed(2)}, needs ${t.need}`); });
  const wi = info.texts.findIndex((t) => t.need === 7 && t.rects[0].h > 50);
  console.log(`  lowest contrast ${low.toFixed(2)}, the big word ${wi < 0 ? "not found" : worst[wi].toFixed(2)}`);
  const pct = /playing/.test(f) ? null : /start/.test(f) ? 4 : 62;
  if (pct) {
    if (info.place == null) fail('no element with id="place"');
    else {
      const off = info.place - PLACE[pct];
      console.log(`  place at ${info.place.toFixed(1)}, ${off.toFixed(1)} px from ${pct}%`);
      if (Math.abs(off) > 2) fail(`the place is more than 2 px from ${pct}% (${PLACE[pct].toFixed(1)})`);
    }
  }
  if (!word) word = info.word;
  else if (word.some((v, i) => Math.abs(v - info.word[i]) > 0.5)) fail(`the word stands at ${info.word}, not at ${word} as in ${files[0]}`);
  await page.close(); await helper.close();
}
console.log(bad ? `${bad} problem(s)` : "All checks pass");
await browser.close();

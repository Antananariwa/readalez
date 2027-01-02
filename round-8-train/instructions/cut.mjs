// Makes the page's pictures: whole screens, and the strip around the bar at 4 times its size.
import { createRequire } from "node:module"; import { pathToFileURL } from "node:url"; import fs from "node:fs"; import path from "node:path";
const { chromium } = createRequire("/workspace/package.json")("@playwright/test");
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 4 });
const h = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3 });
for (const n of ["22", "36", "37", "38", "39", "40", "41"]) for (const s of ["middle", "start"]) {
  const dir = n === "22" ? "../design/round-5-themes/22" : n;
  if (!fs.existsSync(`${dir}/${s}.html`)) { console.log("missing", n, s); continue; }
  fs.copyFileSync(`${dir}/${s}.png`, `page/img/${n}-${s}.png`);
  await p.goto(pathToFileURL(path.resolve(dir, s + ".html")).href); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `page/img/${n}-${s}-bar.png`, clip: { x: 0, y: 590, width: 393, height: 70 } });
  if (s === "middle") await h.goto(p.url()).then(() => h.evaluate(() => document.fonts.ready)).then(() => h.screenshot({ path: `page/img/${n}-half.png`, clip: { x: 0, y: 500, width: 393, height: 352 } }));
}
await b.close();

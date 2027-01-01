// Turns a draft's index.html into screen.png and strip.png.
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";
const { chromium } = createRequire("/workspace/package.json")("@playwright/test");
const dir = path.resolve(process.argv[2]);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 1400 }, deviceScaleFactor: 2 });
const outside = [];
page.on("request", (r) => { if (!/^(file|data|blob):/.test(r.url())) outside.push(r.url()); });
await page.goto(pathToFileURL(path.join(dir, "index.html")).href);
await page.evaluate(() => document.fonts.ready);
for (const id of ["screen", "strip"]) {
  const el = page.locator("#" + id);
  const box = await el.boundingBox();
  console.log(id, Math.round(box.width) + " x " + Math.round(box.height));
  await el.screenshot({ path: path.join(dir, id + ".png") });
}
if (outside.length) console.log("Not self-contained, it loads:", outside);
await browser.close();

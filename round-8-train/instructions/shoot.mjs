// node shoot.mjs FOLDER FILE.html [ID]: saves the element (default "screen") as FILE.png, twice its size.
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";
const { chromium } = createRequire("/workspace/package.json")("@playwright/test");
const [d, file, id = "screen"] = process.argv.slice(2), dir = path.resolve(d);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 2 });
const outside = [];
page.on("request", (r) => { if (!/^(file|data|blob):/.test(r.url())) outside.push(r.url()); });
page.on("pageerror", (e) => console.log("script error:", e.message));
await page.goto(pathToFileURL(path.join(dir, file)).href);
await page.evaluate(() => document.fonts.ready);
const el = page.locator("#" + id), box = await el.boundingBox();
const out = path.join(dir, file.replace(/\.html$/, ".png"));
await el.screenshot({ path: out });
console.log(id, box.width + " x " + box.height, "saved", out);
if (outside.length) console.log("Not self-contained, it loads:", outside);
await browser.close();

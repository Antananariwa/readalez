// node build.mjs FOLDER: puts fonts, scene and bar into the screens, and takes a picture of each.
// Reads FOLDER/{middle,start}.src.html with {{FONTS}}, {{SCENE}} and {{BAR}},
// and FOLDER/{scene,bar}-{62,4}.svg. Writes middle.html, start.html and their PNGs.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const here = import.meta.dirname, dir = path.resolve(process.argv[2]);
const read = (f) => fs.readFileSync(path.join(dir, f), "utf8");
const fonts = fs.readFileSync(path.join(here, "base/fonts.css"), "utf8");
for (const [name, pct] of [["middle", 62], ["start", 4]]) {
  const html = read(name + ".src.html").replace("{{FONTS}}", () => fonts)
    .replace("{{SCENE}}", () => read(`scene-${pct}.svg`)).replace("{{BAR}}", () => read(`bar-${pct}.svg`));
  fs.writeFileSync(path.join(dir, name + ".html"), html);
  process.stdout.write(execFileSync("node", [path.join(here, "shoot.mjs"), dir, name + ".html"]));
}

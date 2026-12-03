// Links and mentions in tracked files that point at nothing. docs/reviews.md is
// left out: it quotes old PRs as they were.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type Found = { line: number; target: string };

const root = new URL("../../", import.meta.url);

const files = execFileSync("git", ["ls-files", "-z"], {
  cwd: root,
  encoding: "utf8",
})
  .split("\0")
  .filter((path) => path !== "" && path !== "docs/reviews.md")
  // `git ls-files` lists the index (https://git-scm.com/docs/git-ls-files), so
  // it still lists a file deleted without `git rm`.
  .filter((path) => existsSync(new URL(path, root)));

const texts = files.flatMap((path) => {
  const bytes = readFileSync(new URL(path, root));
  // Binary files, such as the EPUBs and images, hold NUL bytes.
  return bytes.includes(0) ? [] : [{ path, text: bytes.toString("utf8") }];
});

const linkTarget = new RegExp(
  [
    String.raw`\]\(\s*<([^>]*)>`, // [text](<target>)
    String.raw`\]\(\s*([^\s)<][^\s)]*)`, // [text](target) and ![alt](target)
    String.raw`^ {0,3}\[[^\]]+\]:\s*<?([^\s>]+)`, // [label]: target
    String.raw`\b(?:href|src)="([^"]*)"`, // HTML
  ].join("|"),
  "g",
);

// Each candidate in a srcset is a URL, then an optional size such as 2x, with
// commas between candidates:
// https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img#srcset
const srcset = /\bsrcset="([^"]*)"/g;

/** A link to a repo file, not a URL with a scheme or a heading in this file. */
const isRelative = (target: string) =>
  target !== "" && !/^[a-z][a-z\d+.-]*:|^#/i.test(target);

/**
 * The relative links in a Markdown text, outside code. Leaves out URLs with a
 * scheme, such as https: and mailto:, and links to a heading in the same file.
 */
function relativeLinks(markdown: string): Found[] {
  const links: Found[] = [];
  let fence: string | undefined;
  markdown.split("\n").forEach((line, index) => {
    const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence !== undefined) {
      // A fence closes with as many of its characters or more, alone on the line:
      // https://spec.commonmark.org/0.31.2/#fenced-code-blocks
      if (mark?.startsWith(fence) && line.trim() === mark) fence = undefined;
      return;
    }
    if (mark !== undefined) {
      fence = mark;
      return;
    }
    const prose = line.replace(/(`+).*?\1/g, "");
    const targets = [
      ...[...prose.matchAll(linkTarget)].map(
        (match) => match.slice(1).find((group) => group !== undefined) ?? "",
      ),
      ...[...prose.matchAll(srcset)].flatMap((match) =>
        (match[1] ?? "")
          .split(",")
          .map((part) => part.trim().split(/\s+/)[0] ?? ""),
      ),
    ];
    for (const target of targets.filter(isRelative)) {
      links.push({ line: index + 1, target });
    }
  });
  return links;
}

function exists(target: string, from: string) {
  // GitHub reads a link that starts with / from the repository root:
  // https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#relative-links
  const path = target.replace(/[?#].*$/, "");
  const url = path.startsWith("/")
    ? new URL(`.${path}`, root)
    : new URL(path, new URL(from, root));
  return existsSync(url);
}

// A code comment can wrap a mention onto its next line, after //, * or #.
const gap = String.raw`\s+(?:(?:\/\/|\*|#)\s+)?`;
const list = (n: string) =>
  String.raw`${n}(?:,${gap}${n})*,?${gap}(?:and|or|to)${gap}${n}`;
const adrMention = new RegExp(
  String.raw`\bADR${gap}(\d{4})\b|\bADRs${gap}(${list(String.raw`\d{4}`)})\b`,
  "g",
);
const featureMention = new RegExp(
  String.raw`\bSPEC\.md${gap}(?:feature${gap}(\d+)\b|features${gap}(${list(String.raw`\d+`)})\b)`,
  "g",
);

/** Each number a mention names, with the line the mention starts on. */
function mentions(text: string, pattern: RegExp): Found[] {
  return [...text.matchAll(pattern)].flatMap((match) => {
    const line = text.slice(0, match.index).split("\n").length;
    const numbers = match.slice(1).join(" ").match(/\d+/g) ?? [];
    return numbers.map((target) => ({ line, target }));
  });
}

const adrs = new Set(
  files.flatMap((path) => /^docs\/adr\/(\d{4})-.*\.md$/.exec(path)?.[1] ?? []),
);
const features = new Set(
  Array.from(
    readFileSync(new URL("SPEC.md", root), "utf8").matchAll(/^### (\d+)\. /gm),
    ([, number]) => number,
  ),
);

const links = texts
  .filter(({ path }) => path.endsWith(".md"))
  .flatMap(({ path, text }) =>
    relativeLinks(text).map((link) => ({ path, ...link })),
  );
const adrMentions = texts.flatMap(({ path, text }) =>
  mentions(text, adrMention).map((mention) => ({ path, ...mention })),
);
const featureMentions = texts.flatMap(({ path, text }) =>
  mentions(text, featureMention).map((mention) => ({ path, ...mention })),
);

const named =
  (prefix = "") =>
  ({ path, line, target }: Found & { path: string }) =>
    `${path}:${line}: ${prefix}${target}`;

describe("references in tracked files", () => {
  it("finds links, ADR mentions and SPEC.md feature mentions", () => {
    expect(links.length).toBeGreaterThan(0);
    expect(adrMentions.length).toBeGreaterThan(0);
    expect(featureMentions.length).toBeGreaterThan(0);
  });

  it("each relative link in Markdown points at a file that exists", () => {
    const broken = links.filter(({ path, target }) => !exists(target, path));
    expect(broken.map(named())).toEqual([]);
  });

  it("each ADR NNNN mention matches a file docs/adr/NNNN-*.md", () => {
    const broken = adrMentions.filter(({ target }) => !adrs.has(target));
    expect(broken.map(named("ADR "))).toEqual([]);
  });

  it("each SPEC.md feature N mention matches a heading ### N. in SPEC.md", () => {
    const broken = featureMentions.filter(
      ({ target }) => !features.has(target),
    );
    expect(broken.map(named("feature "))).toEqual([]);
  });
});

describe("relativeLinks", () => {
  it("leaves out web URLs, mailto: and links to a heading in the same file", () => {
    const markdown = "[a](https://example.com) [b](mailto:a@b.c) [c](#top)";
    expect(relativeLinks(markdown)).toEqual([]);
  });

  it("reads inline links, images, definitions and HTML src, href and srcset", () => {
    const markdown =
      '[a](a.md#x) ![b](<b c.png> "B")\n[d]: d.md\n<img src="e.svg"> <a href="f/">\n<source srcset="g.png, h.png 2x">';
    expect(relativeLinks(markdown).map(({ target }) => target)).toEqual([
      "a.md#x",
      "b c.png",
      "d.md",
      "e.svg",
      "f/",
      "g.png",
      "h.png",
    ]);
  });

  it("leaves out code spans and fenced code blocks", () => {
    const markdown =
      "`[a](a.md)`\n````md\n[b](b.md)\n```\n[c](c.md)\n````\n~~~\n[d](d.md)\n~~~\n[e](e.md)";
    expect(relativeLinks(markdown)).toEqual([{ line: 10, target: "e.md" }]);
  });
});

// Each sample breaks its mentions at a \n, so that the checks above don't read
// them in this file.
describe("mentions", () => {
  it("reads each number of a list, on the line where the mention starts", () => {
    const text = "x\nSPEC.md features 2, 4 and\n// 7, SPEC.md\n * feature 12.";
    expect(mentions(text, featureMention)).toEqual([
      { line: 2, target: "2" },
      { line: 2, target: "4" },
      { line: 2, target: "7" },
      { line: 3, target: "12" },
    ]);
  });

  it("reads four-digit ADR numbers, wrapped after //, * or #", () => {
    const text = "ADR\n// 0003, ADRs 0001 to\n# 0014, ADR 3";
    expect(mentions(text, adrMention).map(({ target }) => target)).toEqual([
      "0003",
      "0001",
      "0014",
    ]);
  });
});

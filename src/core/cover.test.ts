import { describe, expect, it } from "vitest";
import { BUILT_IN_BOOKS } from "./builtInBooks.ts";
import {
  PALETTES,
  PATTERNS,
  TITLE_LINE_HEIGHT,
  coverFor,
  fitTitle,
  random,
  type Face,
  type Layout,
} from "./cover.ts";

/** WCAG 2.2's contrast ratio: https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio */
function contrast(one: string, other: string): number {
  const luminance = (colour: string) => {
    const [r, g, b] = [1, 3, 5]
      .map((at) => parseInt(colour.slice(at, at + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const [light, dark] = [luminance(one), luminance(other)].sort(
    (x, y) => y - x,
  );
  return (light! + 0.05) / (dark! + 0.05);
}

const builtInCovers = BUILT_IN_BOOKS.map((book) =>
  coverFor(book.id, book.title, book.genres),
);

describe("coverFor", () => {
  it("gives a book the same cover every time", () => {
    expect(coverFor("own", "My notes")).toEqual(coverFor("own", "My notes"));
  });

  it("keeps the pattern and colours when a book is renamed", () => {
    const before = coverFor("own", "My notes");
    const after = coverFor("own", "A much longer new title");
    expect(after.pattern).toBe(before.pattern);
    expect(after.palette).toBe(before.palette);
    expect(after.seed).toBe(before.seed);
  });

  it("sets a very long title in the narrow face", () => {
    for (let i = 0; i < 50; i++) {
      expect(coverFor(`book ${i}`, "word ".repeat(80)).face).toBe("narrow");
    }
  });

  it("gives no two built-in books the same pattern in the same colours", () => {
    const looks = builtInCovers.map((c) => `${c.pattern} ${c.palette}`);
    expect(new Set(looks).size).toBe(BUILT_IN_BOOKS.length);
  });

  it("takes the first genre in its own order, not in the book's", () => {
    expect(coverFor("a", "T", ["Fiction", "Horror"])).toEqual(
      coverFor("a", "T", ["Horror"]),
    );
  });

  it("uses every pattern and palette for books without genres", () => {
    const covers = Array.from({ length: 1000 }, (_, i) =>
      coverFor(`book ${i}`, "Title"),
    );
    expect(new Set(covers.map((c) => c.pattern)).size).toBe(
      Object.keys(PATTERNS).length,
    );
    expect(new Set(covers.map((c) => c.palette)).size).toBe(
      Object.keys(PALETTES).length,
    );
  });

  it("falls back to the ID for genres it doesn't know", () => {
    expect(coverFor("a", "T", ["Cookery"])).toEqual(coverFor("a", "T"));
  });
});

describe("PALETTES", () => {
  it.each(Object.entries(PALETTES))(
    "%s has a readable title",
    (_, { ground, ink }) => {
      expect(contrast(ground, ink)).toBeGreaterThanOrEqual(4.5);
    },
  );
});

describe("fitTitle", () => {
  const faces: Face[] = ["serif", "italic", "grotesque", "narrow"];
  const layouts: Layout[] = ["top", "bottom", "plate"];
  const every = faces.flatMap((face) =>
    layouts.map((layout) => [face, layout] as const),
  );

  it.each(every)("sets longer titles smaller: %s, %s", (face, layout) => {
    const sizes = [
      "Emma",
      "The Scarlet Pimpernel",
      "The Strange Case of Dr. Jekyll and Mr. Hyde",
      "Notes from the Tuesday planning meeting, with everything we said about the summer trip",
    ].map((title) => fitTitle(title, face, layout).size);
    expect(sizes).toEqual(sizes.toSorted((a, b) => b - a));
    expect(sizes[0]).toBeGreaterThan(sizes[3]!);
  });

  it.each(every)("stays readable and inside: %s, %s", (face, layout) => {
    for (const title of ["", "I", "x".repeat(300), "word ".repeat(80)]) {
      const { size, maxLines } = fitTitle(title, face, layout);
      expect(size).toBeGreaterThanOrEqual(15);
      expect(maxLines).toBeGreaterThanOrEqual(1);
      expect(maxLines * size * TITLE_LINE_HEIGHT).toBeLessThanOrEqual(104);
    }
  });

  it("sets a long word smaller than a short one, to keep it whole", () => {
    expect(fitTitle("Frankenstein", "serif", "top").size).toBeLessThan(
      fitTitle("Walden", "serif", "top").size,
    );
  });
});

describe("random", () => {
  it("repeats its numbers for a seed, from 0 up to 1", () => {
    const one = random(7);
    const other = random(7);
    for (let i = 0; i < 1000; i++) {
      const value = one();
      expect(value).toBe(other());
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
    expect(random(8)()).not.toBe(random(7)());
  });
});

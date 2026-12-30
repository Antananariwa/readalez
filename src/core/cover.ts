// The generated cover of each book in the library (#101): which pattern,
// colours and typeface it gets, and how large its title is set. A book keeps
// its pattern and colours; its typeface can change with its title.
// `src/ui/BookCover.tsx` draws it.

/** Lengths on a cover are in units of 1/200 of its width; it's 300 high. */
export const COVER_WIDTH = 200;

/** The colours of a cover. The title and the author are `ink` on `ground`. */
export interface Palette {
  ground: string;
  ink: string;
  /** The pattern's colours, the strongest first. */
  accents: readonly [string, string, string];
}

/** Flat print colours: deep, middle and pale grounds, so the wall is varied. */
export const PALETTES = {
  navy: p("#16264a", "#f6ead0", "#e3a53d", "#345591", "#c8553d"),
  bone: p("#eadfc8", "#201b17", "#b3361e", "#c5ac80", "#2e4a52"),
  oxblood: p("#641623", "#f8e5ca", "#e2805a", "#8f2a35", "#2c0810"),
  bottle: p("#143b31", "#f1e8d1", "#d9ab4d", "#2a6b57", "#a9c4a0"),
  mustard: p("#dba531", "#241a0a", "#8a2f14", "#f3d68a", "#2f4b4a"),
  teal: p("#0f4f59", "#f5ecd8", "#f0946a", "#23808a", "#f0d49a"),
  plum: p("#40224c", "#f6e2ea", "#e58ca3", "#6b437c", "#f0c987"),
  brick: p("#a84224", "#fff3e0", "#f4bd78", "#74260f", "#2b3f4c"),
  slate: p("#2c3743", "#eaf0f2", "#8fbccd", "#4c6076", "#e2b36a"),
  sage: p("#a9bc9b", "#18261c", "#3d6a4d", "#dfe7cf", "#b5562f"),
  sky: p("#9dc6d1", "#0f252d", "#1d5e75", "#e8f0e8", "#dc7a4c"),
  blush: p("#e9bba8", "#2f1512", "#a83c33", "#f8e2d5", "#54596b"),
  black: p("#131215", "#f3efe7", "#cc2a36", "#46434d", "#e4d3b0"),
  lilac: p("#c5b7da", "#211934", "#5c4490", "#efe8f6", "#d98a4e"),
} as const satisfies Record<string, Palette>;

export type PaletteName = keyof typeof PALETTES;

function p(
  ground: string,
  ink: string,
  ...accents: [string, string, string]
): Palette {
  return { ground, ink, accents };
}

/**
 * Where the title and the author stand: above the pattern, below it, or on a
 * plate in its middle. Their ground there is plain, so they stay readable.
 */
export type Layout = "top" | "bottom" | "plate";

export const PATTERNS = {
  moon: "bottom",
  fangs: "bottom",
  eye: "bottom",
  keyhole: "bottom",
  orbits: "bottom",
  compass: "bottom",
  horizon: "top",
  rays: "top",
  hills: "top",
  leaves: "top",
  blocks: "top",
  waves: "top",
  peaks: "top",
  arches: "top",
  steps: "top",
  ripple: "top",
  petals: "plate",
  deco: "plate",
  stripes: "plate",
} as const satisfies Record<string, Layout>;

export type PatternName = keyof typeof PATTERNS;

/** The typefaces: styles.css names the system fonts of each. */
export type Face = "serif" | "italic" | "grotesque" | "narrow";

export interface Cover {
  palette: PaletteName;
  pattern: PatternName;
  layout: Layout;
  face: Face;
  /** Varies the pattern's details, through `random`. */
  seed: number;
  title: TitleType;
}

/** How a title is set. */
export interface TitleType {
  /** The type size, in units of 1/200 of the cover's width. */
  size: number;
  /** The lines that fit; a longer title is cut off there. */
  maxLines: number;
}

interface Style {
  patterns: readonly PatternName[];
  palettes: readonly PaletteName[];
  faces: readonly Face[];
}

/**
 * The look of the genres in `builtInBooks.ts` that have one. A book takes the
 * first of its genres in this order, so the ones that say most come first. With
 * none of them, it takes `ANY`.
 */
const GENRES: readonly (readonly [string, Style])[] = [
  [
    "Horror",
    {
      patterns: ["moon", "fangs", "eye", "keyhole"],
      palettes: ["black", "oxblood", "plum", "bone"],
      faces: ["narrow", "serif"],
    },
  ],
  [
    "Mystery",
    {
      patterns: ["keyhole", "moon", "steps"],
      palettes: ["slate", "mustard", "black"],
      faces: ["narrow", "grotesque"],
    },
  ],
  [
    "Science Fiction",
    {
      patterns: ["orbits", "horizon", "rays"],
      palettes: ["navy", "teal", "brick", "plum"],
      faces: ["grotesque", "narrow"],
    },
  ],
  [
    "Comedy",
    {
      patterns: ["waves", "stripes", "blocks"],
      palettes: ["sky", "mustard", "brick"],
      faces: ["serif", "grotesque"],
    },
  ],
  [
    "Adventure",
    {
      patterns: ["waves", "peaks", "compass", "rays"],
      palettes: ["teal", "brick", "sky", "navy", "bone"],
      faces: ["grotesque", "narrow", "serif"],
    },
  ],
  [
    "Shorts",
    {
      patterns: ["leaves", "blocks"],
      palettes: ["bottle", "mustard", "brick"],
      faces: ["serif", "narrow"],
    },
  ],
  [
    "Children’s",
    {
      patterns: ["hills", "leaves", "blocks", "petals"],
      palettes: ["sage", "sky", "blush", "lilac", "mustard"],
      faces: ["serif", "italic"],
    },
  ],
  [
    "Philosophy",
    {
      patterns: ["ripple", "arches", "steps"],
      palettes: ["bone", "slate", "sage", "bottle"],
      faces: ["italic", "serif"],
    },
  ],
  [
    "Fiction",
    {
      patterns: ["deco", "arches", "stripes", "petals", "rays"],
      palettes: ["bottle", "blush", "navy", "oxblood", "lilac", "bone"],
      faces: ["italic", "serif", "narrow"],
    },
  ],
];

/** Your own books have no genre, so they take from everything. */
const ANY: Style = {
  patterns: Object.keys(PATTERNS) as PatternName[],
  palettes: Object.keys(PALETTES) as PaletteName[],
  faces: ["serif", "italic", "grotesque", "narrow"],
};

/**
 * Mixed into every book's ID. Chosen by trying values until the built-in
 * books got covers that differ most from their neighbours'. Changing it
 * changes every cover.
 */
const SALT = 11100;

/**
 * The cover of the book with this ID: from its genres when it has any, and
 * from its ID alone otherwise.
 */
export function coverFor(
  id: string,
  title: string,
  genres: readonly string[] = [],
): Cover {
  const seed = hash(`${SALT}:${id}`);
  const next = random(seed);
  const style = GENRES.find(([genre]) => genres.includes(genre))?.[1] ?? ANY;
  const pattern = pick(style.patterns, next());
  const palette = pick(style.palettes, next());
  const layout = PATTERNS[pattern];
  let face = pick(style.faces, next());
  // A title too long for its face even in the smallest type.
  if (fitTitle(title, face, layout).size === SMALLEST) face = "narrow";
  return {
    palette,
    pattern,
    layout,
    face,
    seed,
    title: fitTitle(title, face, layout),
  };
}

function pick<T>(list: readonly T[], share: number): T {
  return list[Math.floor(share * list.length)]!;
}

const LARGEST = 42;
const SMALLEST = 15;

/** The plain area for the title in each layout, without the author's line. */
const TITLE_AREA: Record<Layout, { width: number; height: number }> = {
  top: { width: 160, height: 86 },
  bottom: { width: 160, height: 92 },
  plate: { width: 132, height: 104 },
};

/** The title's line height, as styles.css sets it. */
export const TITLE_LINE_HEIGHT = 1.08;

/**
 * The largest type in which a title fits its area without breaking a word.
 * The widths are estimates, since each device has its own fonts.
 */
export function fitTitle(title: string, face: Face, layout: Layout): TitleType {
  const { width, height } = TITLE_AREA[layout];
  const words = title.split(/\s+/).map((word) => wordWidth(word, face));
  const space = WIDTHS[face].space;
  for (let size = LARGEST; size > SMALLEST; size--) {
    const maxLines = Math.floor(height / (size * TITLE_LINE_HEIGHT));
    if (
      words.every((word) => word * size <= width) &&
      countLines(words, space, width / size) <= maxLines
    ) {
      return { size, maxLines };
    }
  }
  return {
    size: SMALLEST,
    maxLines: Math.floor(height / (SMALLEST * TITLE_LINE_HEIGHT)),
  };
}

/** How many lines `words` fill when each line takes all that fit. */
function countLines(
  words: readonly number[],
  space: number,
  width: number,
): number {
  let lines = 1;
  let used = 0;
  for (const word of words) {
    if (used > 0 && used + space + word > width) {
      lines++;
      used = word;
    } else {
      used += (used > 0 ? space : 0) + word;
    }
  }
  return lines;
}

/**
 * Estimated widths of characters, as a share of the type size, on the wide
 * side of the fonts styles.css names. The grotesque and the narrow face are
 * set in capitals.
 */
const WIDTHS: Record<
  Face,
  { thin: number; lower: number; upper: number; wide: number; space: number }
> = {
  serif: { thin: 0.38, lower: 0.6, upper: 0.76, wide: 1, space: 0.26 },
  italic: { thin: 0.34, lower: 0.54, upper: 0.72, wide: 0.92, space: 0.26 },
  grotesque: { thin: 0.32, lower: 0.72, upper: 0.72, wide: 0.92, space: 0.28 },
  narrow: { thin: 0.27, lower: 0.58, upper: 0.58, wide: 0.76, space: 0.23 },
};

function wordWidth(word: string, face: Face): number {
  const widths = WIDTHS[face];
  const capitals = face === "grotesque" || face === "narrow";
  let width = 0;
  for (const character of capitals ? word.toUpperCase() : word) {
    if (/[MWmw—…]/.test(character)) width += widths.wide;
    else if (/[Iijlt.,:;'’!|()]/.test(character)) width += widths.thin;
    else if (/\p{Lu}/u.test(character)) width += widths.upper;
    // Chinese, Japanese and Korean characters are as wide as they are high.
    else if (/[\u2E80-\u9FFF\uAC00-\uD7AF\uFF00-\uFFEF]/.test(character))
      width += 1;
    else width += widths.lower;
  }
  return width;
}

/** FNV-1a, 32 bits: http://www.isthe.com/chongo/tech/comp/fnv/ */
function hash(text: string): number {
  let value = 0x811c9dc5;
  for (const character of text) {
    value = Math.imul(value ^ character.codePointAt(0)!, 0x01000193);
  }
  return value >>> 0;
}

/**
 * Numbers from 0 up to 1, always the same ones for a seed: mulberry32,
 * https://github.com/bryc/code/blob/master/jshash/PRNGs.md#mulberry32
 */
export function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

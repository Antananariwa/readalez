import { type CSSProperties } from "react";
import { PALETTES, coverFor } from "../core/cover.ts";
import type { BookInfo } from "../core/library.ts";
import { catalogEntry } from "./catalog.ts";
import CoverArt from "./CoverArt.tsx";

/**
 * A book's generated cover (`src/core/cover.ts`), as wide as its container.
 * Hidden from screen readers: the title and the author stand beside it.
 */
export default function BookCover({ book }: { book: BookInfo }) {
  const cover = coverFor(book.id, book.title, catalogEntry(book)?.genres);
  const { ground, ink } = PALETTES[cover.palette];
  return (
    <span
      className={`cover cover-${cover.layout} face-${cover.face}`}
      aria-hidden="true"
      style={
        {
          "--ground": ground,
          "--ink": ink,
          "--title-size": cover.title.size / 200,
          "--title-lines": cover.title.maxLines,
        } as CSSProperties
      }
    >
      <CoverArt cover={cover} />
      <span className="cover-type">
        <span className="cover-title">{book.title}</span>
        <span className="cover-author">{book.author}</span>
      </span>
    </span>
  );
}

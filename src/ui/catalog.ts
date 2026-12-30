import { BUILT_IN_BOOKS } from "../core/builtInBooks.ts";
import type { BookInfo, BookStatus } from "../core/library.ts";

const bySlug = new Map(BUILT_IN_BOOKS.map((book) => [book.slug, book]));
const byId = new Map(BUILT_IN_BOOKS.map((book) => [book.id, book]));

/**
 * The catalog's entry of a built-in book: its summary and genres. Also of the
 * same book imported as your own, which has the same ID (ADR 0012).
 */
export function catalogEntry(book: BookInfo) {
  return book.builtIn === undefined
    ? byId.get(book.id)
    : bySlug.get(book.builtIn);
}

/** Each status in the library's words. */
export const STATUS_NAMES: Record<BookStatus, string> = {
  unopened: "Not opened",
  reading: "Reading",
  finished: "Finished",
};

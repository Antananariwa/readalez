import { BUILT_IN_BOOKS } from "../core/builtInBooks.ts";
import type { BookInfo, BookStatus } from "../core/library.ts";

const builtIns = new Map(BUILT_IN_BOOKS.map((book) => [book.slug, book]));

/** The catalog's entry of a built-in book: its summary and genres. */
export function catalogEntry(book: BookInfo) {
  return book.builtIn === undefined ? undefined : builtIns.get(book.builtIn);
}

/** Each status in the library's words. */
export const STATUS_NAMES: Record<BookStatus, string> = {
  unopened: "Not opened",
  reading: "Reading",
  finished: "Finished",
};

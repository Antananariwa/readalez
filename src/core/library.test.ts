import { describe, expect, it } from "vitest";
import {
  bookSource,
  bookStatus,
  libraryBooks,
  libraryGroups,
  libraryOrder,
  type BookInfo,
  type BuiltInBook,
} from "./library.ts";
import type { Reading } from "./position.ts";

function book(title: string, openedAt?: number): BookInfo {
  return {
    id: title,
    title,
    author: "Unknown author",
    addedAt: 0,
    ...(openedAt === undefined ? {} : { openedAt }),
  };
}

describe("bookStatus", () => {
  const reading = (finished: boolean): Reading => ({
    position: { section: 0, paragraph: 0, word: 0 },
    finished,
    progress: finished ? 1 : 0,
    left: [],
  });

  it("is unopened until the book is opened", () => {
    expect(bookStatus({ ...book("A"), reading: reading(false) })).toBe(
      "unopened",
    );
  });

  it("is reading once opened, even at 0% or with no saved progress", () => {
    expect(bookStatus({ ...book("A", 1), reading: reading(false) })).toBe(
      "reading",
    );
    expect(bookStatus(book("A", 1))).toBe("reading");
  });

  it("is finished once the last word was reached", () => {
    expect(bookStatus({ ...book("A", 1), reading: reading(true) })).toBe(
      "finished",
    );
  });
});

describe("libraryOrder", () => {
  it("lists the most recently opened first and unopened books last", () => {
    const books = [
      book("Unopened B"),
      book("Opened Monday", 1),
      book("Unopened A"),
      book("Opened Wednesday", 3),
      book("Opened Tuesday", 2),
    ];
    expect(libraryOrder(books).map((b) => b.title)).toEqual([
      "Opened Wednesday",
      "Opened Tuesday",
      "Opened Monday",
      "Unopened A",
      "Unopened B",
    ]);
  });

  it("orders books opened at the same moment by title", () => {
    expect(
      libraryOrder([book("B", 5), book("A", 5)]).map((b) => b.title),
    ).toEqual(["A", "B"]);
  });

  it("leaves the books it was given as they were", () => {
    const books = [book("B"), book("A", 1)];
    libraryOrder(books);
    expect(books.map((b) => b.title)).toEqual(["B", "A"]);
  });
});

const start: Reading = {
  position: { section: 0, paragraph: 0, word: 0 },
  finished: false,
  progress: 0,
  left: [[1, 100]],
};

function builtIn(slug: string, id = `id-${slug}`): BuiltInBook {
  return {
    slug,
    id,
    title: `Title ${slug}`,
    author: "An author",
    summary: "A summary.",
    genres: ["Fiction"],
    reading: start,
  };
}

describe("libraryBooks", () => {
  it("lists a built-in book that isn't stored, at its start", () => {
    expect(libraryBooks([], [builtIn("a")])).toEqual([
      {
        id: "id-a",
        title: "Title a",
        author: "An author",
        addedAt: 0,
        reading: start,
        builtIn: "a",
      },
    ]);
  });

  it("lists a stored built-in book once, as stored", () => {
    // Its ID can differ from the catalog's once the splitting rules change.
    const stored = { ...book("Read", 5), id: "new-id", builtIn: "a" };
    expect(libraryBooks([stored], [builtIn("a")])).toEqual([stored]);
  });

  it("counts a book of your own with the same text as stored", () => {
    const own = { ...book("Imported", 5), id: "id-a" };
    expect(libraryBooks([own], [builtIn("a"), builtIn("b")])).toEqual([
      own,
      expect.objectContaining({ builtIn: "b" }),
    ]);
  });
});

describe("bookSource", () => {
  it("tells built-in books from your own", () => {
    expect(bookSource({ ...book("A"), builtIn: "a" })).toBe("public");
    expect(bookSource(book("B"))).toBe("mine");
  });
});

describe("libraryGroups", () => {
  const finished = (title: string, openedAt: number): BookInfo => ({
    ...book(title, openedAt),
    reading: {
      position: { section: 0, paragraph: 0, word: 0 },
      finished: true,
      progress: 1,
      left: [],
    },
  });
  const titles = (books: BookInfo[], newId: string | null = null) =>
    libraryGroups(books, newId).map((group) => [
      group.status,
      group.books.map((b) => b.title),
    ]);

  it("puts reading first, then finished, then not opened, each in the library's order", () => {
    expect(
      titles([
        book("B"),
        book("Old", 1),
        finished("Done", 3),
        book("A"),
        book("Recent", 2),
      ]),
    ).toEqual([
      ["reading", ["Recent", "Old"]],
      ["finished", ["Done"]],
      ["unopened", ["A", "B"]],
    ]);
  });

  it("leaves out a group with no books", () => {
    expect(titles([book("A")])).toEqual([["unopened", ["A"]]]);
    expect(titles([])).toEqual([]);
  });

  it("puts a book just imported first in its group", () => {
    expect(titles([book("A"), book("Z")], book("Z").id)).toEqual([
      ["unopened", ["Z", "A"]],
    ]);
  });
});

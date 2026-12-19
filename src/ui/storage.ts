// Storage on the device: the library in IndexedDB (issue #12, ADR 0007), and
// the settings in localStorage (ADR 0015). The database's version is the
// schema version: each change to the stores adds a step to `upgrade`.

import type { Chapter } from "../core/epub.ts";
import type { BookInfo } from "../core/library.ts";
import type { Reading } from "../core/position.ts";
import type { Part } from "../core/readingFlow.ts";
import {
  DEFAULT_SETTINGS,
  readSettings,
  type Settings,
} from "../core/settings.ts";
import type { Section } from "../core/text.ts";

const DATABASE = "readalez";
const VERSION = 1;

/** Store names. `books` holds `BookInfo`s, `texts` holds `StoredText`s. */
const BOOKS = "books";
const TEXTS = "texts";

interface StoredText {
  id: string;
  sections: Section[];
  /**
   * An EPUB's chapter list (ADR 0013); empty for pasted text, and absent for
   * texts stored before #14.
   */
  chapters?: Chapter[];
  /**
   * An EPUB's reading flow (ADR 0013); empty for pasted text and absent for
   * texts stored before #15, which read whole.
   */
  parts?: Part[];
}

/** A stored text, as the reader opens it. */
export interface Text {
  sections: Section[];
  chapters: Chapter[];
  parts: Part[];
}

let opening: Promise<IDBDatabase> | null = null;

function database(): Promise<IDBDatabase> {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE, VERSION);
    request.onupgradeneeded = (event) => upgrade(request.result, event);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }).catch((error: unknown) => {
    // Lets a later call try again.
    opening = null;
    throw error;
  });
  return opening;
}

function upgrade(db: IDBDatabase, event: IDBVersionChangeEvent): void {
  if (event.oldVersion < 1) {
    db.createObjectStore(BOOKS, { keyPath: "id" });
    db.createObjectStore(TEXTS, { keyPath: "id" });
  }
}

/** Runs `work` in one transaction and resolves when it has committed. */
async function transaction<T>(
  stores: string[],
  mode: IDBTransactionMode,
  work: (tx: IDBTransaction) => Promise<T> | T,
): Promise<T> {
  const db = await database();
  const tx = db.transaction(stores, mode);
  const done = new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("Transaction aborted"));
  });
  let result: T;
  try {
    result = await work(tx);
  } catch (error) {
    done.catch(() => {});
    try {
      tx.abort();
    } catch {
      // Already committed or aborted.
    }
    throw error;
  }
  await done;
  return result;
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Every book in the library, in no particular order. */
export function listBooks(): Promise<BookInfo[]> {
  return transaction([BOOKS], "readonly", (tx) =>
    request(tx.objectStore(BOOKS).getAll() as IDBRequest<BookInfo[]>),
  );
}

/** A book's text, or undefined if it isn't stored. */
export async function getText(id: string): Promise<Text | undefined> {
  const stored = await transaction([TEXTS], "readonly", (tx) =>
    request(
      tx.objectStore(TEXTS).get(id) as IDBRequest<StoredText | undefined>,
    ),
  );
  return (
    stored && {
      sections: stored.sections,
      chapters: stored.chapters ?? [],
      parts: stored.parts ?? [],
    }
  );
}

/**
 * Adds a book and its text in one transaction, so nothing half-saved is left.
 * If a book with the same ID is already stored, nothing changes and that
 * book is returned (SPEC.md features 1 and 2).
 */
export function addBook(book: BookInfo, text: Text): Promise<BookInfo> {
  return transaction([BOOKS, TEXTS], "readwrite", async (tx) => {
    const books = tx.objectStore(BOOKS);
    const existing = await request(
      books.get(book.id) as IDBRequest<BookInfo | undefined>,
    );
    if (existing) return existing;
    books.add(book);
    tx.objectStore(TEXTS).add({ id: book.id, ...text } satisfies StoredText);
    return book;
  });
}

/** Changes one stored book's fields, if it's stored. */
function updateBook(id: string, change: Partial<BookInfo>): Promise<void> {
  return transaction([BOOKS], "readwrite", async (tx) => {
    const books = tx.objectStore(BOOKS);
    const book = await request(
      books.get(id) as IDBRequest<BookInfo | undefined>,
    );
    if (book) books.put({ ...book, ...change, id });
  });
}

export function markOpened(id: string, at: number): Promise<void> {
  return updateBook(id, { openedAt: at });
}

/** Stores where reading a book stopped (ADR 0008). */
export function saveReading(id: string, reading: Reading): Promise<void> {
  return updateBook(id, { reading });
}

export function renameBook(id: string, title: string): Promise<void> {
  return updateBook(id, { title });
}

/** Deletes a book and its text in one transaction. */
export function deleteBook(id: string): Promise<void> {
  return transaction([BOOKS, TEXTS], "readwrite", (tx) => {
    tx.objectStore(BOOKS).delete(id);
    tx.objectStore(TEXTS).delete(id);
  });
}

/**
 * The settings' key in localStorage, holding them as JSON. index.html reads
 * the theme from it before the first paint.
 */
const SETTINGS = "readalez-settings";

/**
 * The stored settings, or the defaults when none are stored or they can't be
 * read. localStorage throws when the browser blocks storage for the page
 * ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage#exceptions)).
 */
export function loadSettings(): Settings {
  try {
    const stored = localStorage.getItem(SETTINGS);
    return readSettings(stored === null ? undefined : JSON.parse(stored));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

/**
 * Stores the settings, and says whether that worked. Writing throws when
 * storage is full
 * ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage/setItem#exceptions)),
 * and so does localStorage itself when the browser blocks storage.
 */
export function saveSettings(settings: Settings): boolean {
  try {
    localStorage.setItem(SETTINGS, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

/**
 * Deletes every book, its text and its position, then the settings (SPEC.md
 * feature 8, Delete all data). The built-in books then list from their
 * catalog at 0% (ADR 0011), and import again on their next open.
 */
export async function deleteAllData(): Promise<void> {
  await transaction([BOOKS, TEXTS], "readwrite", (tx) => {
    tx.objectStore(BOOKS).clear();
    tx.objectStore(TEXTS).clear();
  });
  try {
    localStorage.removeItem(SETTINGS);
  } catch {
    // Storage is blocked, so no settings were stored to remove.
  }
}

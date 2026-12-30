import { useEffect, useRef, useState, type FormEvent } from "react";
import { APP_NAME } from "../core/appName.ts";
import { BUILT_IN_BOOKS } from "../core/builtInBooks.ts";
import {
  bookSource,
  libraryOrder,
  type BookInfo,
  type BookSource,
} from "../core/library.ts";
import type { SplitProgress } from "../core/text.ts";
import BookCard from "./BookCard.tsx";
import BookDetails from "./BookDetails.tsx";
import type { OfflineBooks } from "./useOfflineBooks.ts";

interface Props {
  /** Null while the library is loading. */
  books: readonly BookInfo[] | null;
  /** Set when the library couldn't be read from the device. */
  failed: boolean;
  /** The book just imported, marked New (SPEC.md feature 2). */
  newId: string | null;
  /** A built-in book being imported on its first open, with its progress. */
  opening: { id: string; progress: SplitProgress } | null;
  /** Set when a built-in book couldn't be opened. */
  openFailed: boolean;
  /** The chip that's on: every book, or only one source's. */
  source: LibraryFilter;
  onSource: (source: LibraryFilter) => void;
  /** How far saving the built-in books for offline use has got. */
  offline: OfflineBooks;
  /** Hides that progress, once "ready" has shown for a while. */
  onHideOffline: () => void;
  /** The default speed, for time left (SPEC.md feature 6). */
  wpm: number;
  onAdd: () => void;
  onSettings: () => void;
  onOpen: (book: BookInfo) => void;
  onRename: (book: BookInfo, title: string) => void;
  onDelete: (book: BookInfo) => void;
}

/** How long "Ready to use offline." shows (SPEC.md feature 12). */
const READY_MS = 5000;

/** The catalog's entry of each built-in book, by slug. */
const catalog = new Map(BUILT_IN_BOOKS.map((b) => [b.slug, b]));

/** What the library shows: every book, or only one source's. */
export type LibraryFilter = "all" | BookSource;

/** The chips, one always on (SPEC.md feature 4). */
const SOURCES: [LibraryFilter, string][] = [
  ["all", "All"],
  ["public", "Public"],
  ["mine", "My books"],
];

/**
 * The library (SPEC.md features 3 and 4), the home screen: a card per text,
 * most recently opened first. A card's colours and figures follow its status:
 * not opened, reading or finished. A click on it opens a popup with the
 * details and the button that opens the book; a card in progress also has
 * Continue, which opens it at once. A book just imported is marked New. Three
 * chips, one always on, show every book, only the built-in ones (Public) or
 * only your own. Each of your own texts has an options button that opens a
 * dialog to rename or delete it; built-in books have none.
 */
export default function Library({
  books,
  failed,
  newId,
  opening,
  openFailed,
  source,
  onSource,
  offline,
  onHideOffline,
  wpm,
  onAdd,
  onSettings,
  onOpen,
  onRename,
  onDelete,
}: Props) {
  const [editing, setEditing] = useState<BookInfo | null>(null);
  /** The book whose details popup is open. */
  const [detailed, setDetailed] = useState<BookInfo | null>(null);
  /** The book last opened from here, which `openFailed` is about. */
  const [triedId, setTriedId] = useState<string | null>(null);
  const now = useNow();
  const shown =
    books &&
    libraryOrder(
      source === "all"
        ? books
        : books.filter((book) => bookSource(book) === source),
    );
  const busy = opening !== null;

  const read = (book: BookInfo) => {
    setTriedId(book.id);
    onOpen(book);
  };
  /** What a book's card and its popup both take. */
  const shared = (book: BookInfo) => ({
    book,
    genres: catalog.get(book.builtIn ?? "")?.genres ?? [],
    opening: opening?.id === book.id ? opening.progress : null,
    busy,
    wpm,
    now,
    onRead: () => read(book),
    ...(book.builtIn === undefined && {
      onOptions: () => {
        setDetailed(null);
        setEditing(book);
      },
    }),
  });

  return (
    <main className="library">
      <OfflineBanner offline={offline} onHide={onHideOffline} />
      <div className="library-head">
        <h1>{APP_NAME}</h1>
        <button type="button" className="add" disabled={busy} onClick={onAdd}>
          Add text
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="Settings"
          disabled={busy}
          onClick={onSettings}
        >
          <Gear />
        </button>
        <div className="sources" role="group" aria-label="Show">
          {SOURCES.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={source === value}
              onClick={() => onSource(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {failed && (
        <p className="library-error" role="status">
          Couldn't read the library on this device.
        </p>
      )}
      {openFailed && (
        <p className="library-error" role="status">
          Couldn't open this book.
        </p>
      )}
      {shown && shown.length === 0 && (
        <p className="library-empty">
          {source === "mine" ? "No texts of your own yet." : "No texts yet."}
        </p>
      )}
      {shown && shown.length > 0 && (
        <ul className="books" aria-label="Library">
          {shown.map((book) => (
            <BookCard
              key={book.id}
              {...shared(book)}
              isNew={book.id === newId}
              onDetails={() => setDetailed(book)}
            />
          ))}
        </ul>
      )}
      {detailed && (
        <BookDetails
          {...shared(detailed)}
          summary={catalog.get(detailed.builtIn ?? "")?.summary}
          openFailed={openFailed && triedId === detailed.id}
          onClose={() => setDetailed(null)}
        />
      )}
      {editing && (
        <BookDialog
          book={editing}
          onClose={() => setEditing(null)}
          onRename={(title) => {
            onRename(editing, title);
            setEditing(null);
          }}
          onDelete={() => {
            onDelete(editing);
            setEditing(null);
          }}
        />
      )}
    </main>
  );
}

/**
 * A band at the top while the built-in books download for offline use, then
 * "Ready to use offline" for `READY_MS`, or that saving failed. The time
 * starts again when you come back to the library or to the app, so the message
 * isn't missed meanwhile. Why: SPEC.md feature 12.
 */
function OfflineBanner({
  offline,
  onHide,
}: {
  offline: OfflineBooks;
  onHide: () => void;
}) {
  const ready = offline.state === "ready";
  useEffect(() => {
    if (!ready) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const restart = () => {
      clearTimeout(timer);
      if (document.visibilityState === "visible") {
        timer = setTimeout(onHide, READY_MS);
      }
    };
    restart();
    document.addEventListener("visibilitychange", restart);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", restart);
    };
  }, [ready, onHide]);

  if (offline.state === "hidden") return null;
  return (
    <div className="offline-banner" role="status">
      {ready ? (
        "Ready to use offline."
      ) : offline.state === "failed" ? (
        "Couldn't save the books for offline use. Reload the page to try again."
      ) : (
        <>
          <span>
            Saving books for offline use: {offline.saved} of {offline.total}.
            Stay online until it's done.
          </span>
          <progress
            aria-label="Saving books for offline use"
            value={offline.saved}
            max={offline.total}
          />
        </>
      )}
    </div>
  );
}

/**
 * The time when the library was shown, or last came back into view, so
 * "2 hours ago" is right again in an app left open overnight.
 */
function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const update = () => {
      if (document.visibilityState === "visible") setNow(Date.now());
    };
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return now;
}

/** A gear: a toothed ring around a hole. */
function Gear() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        {/* Eight teeth: dashes along a ring, 2π × 9 ÷ 16 long each. */}
        <circle
          cx="12"
          cy="12"
          r="9"
          strokeWidth="3.2"
          strokeDasharray="3.53 3.53"
        />
        <circle cx="12" cy="12" r="7" strokeWidth="2" />
        <circle cx="12" cy="12" r="2.6" strokeWidth="2" />
      </g>
    </svg>
  );
}

/**
 * Renames a text, or deletes it after a confirmation. A title left blank
 * keeps the old one.
 */
function BookDialog({
  book,
  onClose,
  onRename,
  onDelete,
}: {
  book: BookInfo;
  onClose: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState(book.title);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    // No cleanup: an open dialog leaves the top layer when it's removed, and
    // closing it here would fire `close` after StrictMode's second run.
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const save = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (trimmed === "" || trimmed === book.title) onClose();
    else onRename(trimmed);
  };

  return (
    // Escape closes the dialog; `onClose` keeps React's state in step.
    <dialog
      ref={ref}
      className="book-dialog"
      aria-labelledby="book-dialog-title"
      onClose={onClose}
    >
      {confirming ? (
        <>
          <h2 id="book-dialog-title">Delete “{book.title}”?</h2>
          <p>Its text is removed from this device.</p>
          <div className="dialog-actions">
            <button type="button" onClick={() => setConfirming(false)}>
              Cancel
            </button>
            <button type="button" className="danger" onClick={onDelete}>
              Delete
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={save}>
          <h2 id="book-dialog-title">{book.title}</h2>
          <label htmlFor="rename">Title</label>
          <input
            id="rename"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <div className="dialog-actions">
            <button type="button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit">Save</button>
          </div>
          <button
            type="button"
            className="danger"
            onClick={() => setConfirming(true)}
          >
            Delete…
          </button>
        </form>
      )}
    </dialog>
  );
}

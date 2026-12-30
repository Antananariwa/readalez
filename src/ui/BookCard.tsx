// One book in the library (SPEC.md feature 4, issue #101): a card whose
// surface, figures and controls depend on the book's status.

import { bookStatus, type BookInfo } from "../core/library.ts";
import { bookTimeLeft } from "../core/position.ts";
import { formatAgo, formatHours } from "../core/readableTime.ts";
import type { SplitProgress } from "../core/text.ts";
import {
  BigPercent,
  CheckIcon,
  PlayIcon,
  ProgressMarks,
  StatusLabel,
} from "./BookParts.tsx";

interface Props {
  book: BookInfo;
  /** A built-in book's genres; empty for the reader's own books. */
  genres: readonly string[];
  isNew: boolean;
  /** Set while this built-in book is imported on its first open. */
  opening: SplitProgress | null;
  /** True while any book is being opened. */
  busy: boolean;
  wpm: number;
  now: number;
  /** Opens the details popup. */
  onDetails: () => void;
  /** Opens the book in the reader. */
  onRead: () => void;
  /** Opens the dialog that renames or deletes; absent for built-in books. */
  onOptions?: () => void;
}

export default function BookCard({
  book,
  genres,
  isNew,
  opening,
  busy,
  wpm,
  now,
  onDetails,
  onRead,
  onOptions,
}: Props) {
  const status = bookStatus(book);
  const { reading } = book;
  const time =
    reading && !reading.finished
      ? formatHours(bookTimeLeft(reading.left, wpm))
      : null;

  return (
    <li className={isNew ? "card new" : "card"} data-status={status}>
      <div className="card-top">
        <p className="card-note">
          {isNew && <span className="new-label">New</span>}
          {book.openedAt !== undefined ? (
            <>
              Opened <strong>{formatAgo(book.openedAt, now)}</strong>
            </>
          ) : onOptions ? (
            <>
              Added <strong>{formatAgo(book.addedAt, now)}</strong>
            </>
          ) : (
            genres.join(", ")
          )}
        </p>
        <StatusLabel status={status} />
      </div>
      <h2 className="book-title">
        {/* Its ::after covers the card, so a click anywhere opens it. */}
        <button
          type="button"
          className="book"
          aria-haspopup="dialog"
          disabled={busy}
          onClick={onDetails}
        >
          {book.title}
        </button>
      </h2>
      <p className="book-author">{book.author}</p>
      {opening ? (
        <div className="card-foot">
          <Opening title={book.title} progress={opening} />
        </div>
      ) : (
        <>
          {status === "reading" && (
            <div className="card-figures">
              {reading && <BigPercent progress={reading.progress} />}
              <button
                type="button"
                className="continue"
                aria-label={`Continue ${book.title}`}
                disabled={busy}
                onClick={onRead}
              >
                <PlayIcon />
                Continue
              </button>
              {reading && <ProgressMarks progress={reading.progress} />}
            </div>
          )}
          <div className="card-foot">
            {time !== null && (
              <p className="card-time">
                <strong data-testid="book-left">{time}</strong>{" "}
                {status === "unopened" ? "to read" : "left"}
              </p>
            )}
            {status === "finished" && <CheckIcon />}
            {onOptions && (
              <button
                type="button"
                className="options"
                disabled={busy}
                aria-label={`Options for ${book.title}`}
                onClick={onOptions}
              >
                ⋯
              </button>
            )}
          </div>
        </>
      )}
    </li>
  );
}

/** A built-in book's first open, which imports it (SPEC.md feature 3). */
export function Opening({
  title,
  progress,
}: {
  title: string;
  progress: SplitProgress;
}) {
  return (
    <div className="book-opening">
      <span>Opening…</span>
      <progress
        aria-label={`Opening ${title}`}
        value={progress.done}
        max={progress.total}
      />
    </div>
  );
}

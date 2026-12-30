// One book in the library (SPEC.md feature 4, issue #101): a small cover, and
// the facts that matter for the book's status.

import { bookStatus, type BookInfo } from "../core/library.ts";
import { bookTimeLeft, progressPercent } from "../core/position.ts";
import { formatAgo, formatHours } from "../core/readableTime.ts";
import type { SplitProgress } from "../core/text.ts";
import BookCover from "./BookCover.tsx";
import { Opening, PlayIcon, ProgressMarks, StatusLabel } from "./BookParts.tsx";

interface Props {
  book: BookInfo;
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
  const time = reading ? formatHours(bookTimeLeft(reading.left, wpm)) : null;
  const opened =
    book.openedAt === undefined
      ? null
      : `Opened ${formatAgo(book.openedAt, now)}`;

  return (
    <li className={isNew ? "card new" : "card"} data-status={status}>
      <div className="card-cover">
        <BookCover book={book} />
      </div>
      <div className="card-text">
        <h3 className="book-title">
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
        </h3>
        <p className="book-author">{book.author}</p>
        {opening ? (
          <Opening title={book.title} progress={opening} />
        ) : (
          status === "reading" && (
            <>
              {reading && (
                <div className="card-progress">
                  <span className="percent" data-testid="book-progress">
                    {progressPercent(reading.progress)}%
                  </span>
                  <ProgressMarks progress={reading.progress} />
                </div>
              )}
              <p className="card-facts">
                {time !== null && (
                  <span>
                    <strong data-testid="book-left">{time}</strong> left
                  </span>
                )}
                {opened !== null && <span>{opened}</span>}
              </p>
            </>
          )
        )}
      </div>
      <div className="card-side">
        {isNew ? (
          <span className="status-label new-label">New</span>
        ) : (
          <StatusLabel status={status} />
        )}
        <div className="card-end">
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
          {status === "reading" && (
            <button
              type="button"
              className="continue"
              aria-label={`Continue ${book.title}`}
              disabled={busy}
              onClick={onRead}
            >
              <PlayIcon />
              <span>Continue</span>
            </button>
          )}
          {status === "unopened" && time !== null && (
            <span className="card-fact" title="Reading time">
              <span data-testid="book-left">{time}</span>
            </span>
          )}
          {status === "finished" && opened !== null && (
            <span className="card-fact">{opened}</span>
          )}
        </div>
      </div>
    </li>
  );
}

import { bookStatus, type BookInfo } from "../core/library.ts";
import { bookTimeLeft, progressPercent } from "../core/position.ts";
import { formatAgo, formatHours } from "../core/readableTime.ts";
import type { SplitProgress } from "../core/text.ts";
import BookCover from "./BookCover.tsx";
import { Opening, PlayIcon, ProgressMarks, StatusLabel } from "./BookParts.tsx";
import { catalogEntry } from "./catalog.ts";
import Popup from "./Popup.tsx";

const date = new Intl.DateTimeFormat(undefined, { dateStyle: "long" });

/** The big button's words. */
const OPEN = {
  unopened: "Start reading",
  reading: "Continue",
  finished: "Open again",
} as const;

/**
 * A book's details, opened from its card (issue #101): its cover, large, the
 * description and genres of a built-in book, the numbers, and the button that
 * opens it in the reader.
 */
export default function BookDetails({
  book,
  opening,
  busy,
  openFailed,
  wpm,
  now,
  onRead,
  onOptions,
  onClose,
}: {
  book: BookInfo;
  /** Its import, on a built-in book's first open. */
  opening: SplitProgress | null;
  /** True while any book is being opened. */
  busy: boolean;
  /** Set when this book couldn't be opened. */
  openFailed: boolean;
  /** The default speed, for time left (SPEC.md feature 6). */
  wpm: number;
  now: number;
  onRead: () => void;
  /** Opens the rename and delete popup; your own books only. */
  onOptions?: () => void;
  onClose: () => void;
}) {
  const status = bookStatus(book);
  const entry = catalogEntry(book);
  const { reading, openedAt } = book;

  return (
    <Popup
      className="details"
      labelledBy="details-title"
      status={status}
      onClose={onClose}
    >
      <div className="details-cover">
        <BookCover book={book} />
      </div>
      <div className="details-text">
        <StatusLabel status={status} />
        <h2 id="details-title">{book.title}</h2>
        <p className="details-author">{book.author}</p>
        {entry && (
          <>
            <p className="details-summary">{entry.summary}</p>
            <ul className="genres" aria-label="Genres">
              {entry.genres.map((genre) => (
                <li key={genre}>{genre}</li>
              ))}
            </ul>
          </>
        )}
        <div className="details-numbers">
          {status === "reading" && reading && (
            <div className="card-progress">
              <span className="percent">
                {progressPercent(reading.progress)}%
              </span>
              <ProgressMarks progress={reading.progress} />
            </div>
          )}
          <dl>
            {status !== "finished" && reading && (
              <div>
                <dt>{status === "reading" ? "Time left" : "Reading time"}</dt>
                <dd>{formatHours(bookTimeLeft(reading.left, wpm))}</dd>
              </div>
            )}
            {openedAt !== undefined && (
              <div>
                <dt>Last opened</dt>
                <dd title={date.format(openedAt)}>
                  {formatAgo(openedAt, now)}
                </dd>
              </div>
            )}
          </dl>
        </div>
        {openFailed && (
          <p className="details-error" role="alert">
            Couldn't open this book.
          </p>
        )}
        <div className="details-actions">
          {opening ? (
            <Opening title={book.title} progress={opening} />
          ) : (
            <button
              type="button"
              className="continue"
              // Where a popup's first focus goes.
              autoFocus
              disabled={busy}
              onClick={onRead}
            >
              <PlayIcon />
              {OPEN[status]}
            </button>
          )}
          {onOptions && (
            <button
              type="button"
              className="plain-button"
              disabled={busy}
              onClick={onOptions}
            >
              Rename or delete
            </button>
          )}
        </div>
      </div>
    </Popup>
  );
}

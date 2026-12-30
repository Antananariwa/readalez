// The popup a click on a book's card opens (issue #101): its description,
// its figures and the button that opens it in the reader.

import { useEffect, useRef } from "react";
import { bookStatus, type BookInfo } from "../core/library.ts";
import { bookTimeLeft } from "../core/position.ts";
import { formatAgo, formatHours } from "../core/readableTime.ts";
import type { SplitProgress } from "../core/text.ts";
import { Opening } from "./BookCard.tsx";
import {
  BigPercent,
  PlayIcon,
  ProgressMarks,
  StatusLabel,
} from "./BookParts.tsx";

interface Props {
  book: BookInfo;
  /** Absent for the reader's own books, as are `genres`. */
  summary: string | undefined;
  genres: readonly string[];
  opening: SplitProgress | null;
  busy: boolean;
  /** Set when this book couldn't be opened. */
  openFailed: boolean;
  wpm: number;
  now: number;
  onRead: () => void;
  onOptions?: () => void;
  onClose: () => void;
}

const date = new Intl.DateTimeFormat(undefined, { dateStyle: "long" });

const READ_LABELS = {
  unopened: "Read",
  reading: "Continue",
  finished: "Open again",
};

export default function BookDetails({
  book,
  summary,
  genres,
  opening,
  busy,
  openFailed,
  wpm,
  now,
  onRead,
  onOptions,
  onClose,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const readRef = useRef<HTMLButtonElement>(null);
  /** Whether the press began outside, so selecting text never closes it. */
  const pressedOutside = useRef(false);
  const status = bookStatus(book);
  const { reading } = book;

  useEffect(() => {
    // No cleanup, as in Library.tsx's dialog.
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    // So Enter reads the book; the × would have the focus otherwise.
    readRef.current?.focus();
  }, []);

  // Closing the dialog itself, not only React's state, gives the focus back
  // to the card.
  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      className="details"
      data-status={status}
      aria-labelledby="details-title"
      onClose={onClose}
      // The content fills the dialog, so only its backdrop is the target.
      onPointerDown={(event) => {
        pressedOutside.current = event.target === ref.current;
      }}
      onClick={(event) => {
        if (pressedOutside.current && event.target === ref.current) close();
      }}
    >
      <div className="details-inner">
        <div className="details-top">
          <StatusLabel status={status} />
          <button
            type="button"
            className="close"
            aria-label="Close"
            onClick={close}
          >
            <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
              <path
                d="M2 2 14 14M14 2 2 14"
                stroke="currentColor"
                strokeWidth="2.2"
              />
            </svg>
          </button>
        </div>
        <div className="details-body">
          <h2 id="details-title">{book.title}</h2>
          <p className="details-author">{book.author}</p>
          {summary !== undefined && (
            <p className="details-summary">{summary}</p>
          )}
          {genres.length > 0 && (
            <ul className="genres" aria-label="Genres">
              {genres.map((genre) => (
                <li key={genre}>{genre}</li>
              ))}
            </ul>
          )}
          {status === "reading" && reading && (
            <div className="card-figures">
              <BigPercent progress={reading.progress} />
              <ProgressMarks progress={reading.progress} />
            </div>
          )}
          <dl className="details-facts">
            {reading && !reading.finished && (
              <div>
                <dt>{status === "unopened" ? "To read" : "Left"}</dt>
                <dd>{formatHours(bookTimeLeft(reading.left, wpm))}</dd>
                <dd className="fact-note">at {wpm} wpm</dd>
              </div>
            )}
            {book.openedAt !== undefined && (
              <div>
                <dt>Last opened</dt>
                <dd>{capital(formatAgo(book.openedAt, now))}</dd>
                <dd className="fact-note">{date.format(book.openedAt)}</dd>
              </div>
            )}
            {onOptions && status === "unopened" && (
              <div>
                <dt>Added</dt>
                <dd>{capital(formatAgo(book.addedAt, now))}</dd>
                <dd className="fact-note">{date.format(book.addedAt)}</dd>
              </div>
            )}
          </dl>
          {openFailed && (
            <p className="details-error" role="alert">
              Couldn't open this book.
            </p>
          )}
        </div>
        {opening ? (
          <Opening title={book.title} progress={opening} />
        ) : (
          <div className="details-actions">
            <button
              ref={readRef}
              type="button"
              className="continue"
              disabled={busy}
              onClick={onRead}
            >
              <PlayIcon />
              {READ_LABELS[status]}
            </button>
            {onOptions && (
              <button
                type="button"
                className="secondary"
                disabled={busy}
                onClick={onOptions}
              >
                Rename or delete
              </button>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}

function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

import { useEffect, useRef, type ReactNode } from "react";
import type { BookStatus } from "../core/library.ts";

/**
 * A dialog over the library that closes with its ×, Escape or a click
 * outside it.
 */
export default function Popup({
  className,
  labelledBy,
  status,
  onClose,
  children,
}: {
  className: string;
  /** The ID of its heading. */
  labelledBy: string;
  /** The status of the book it shows, which colours it. */
  status?: BookStatus;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  /** Whether the press began outside, so selecting text past the edge doesn't close it. */
  const pressedOutside = useRef(false);

  useEffect(() => {
    // No cleanup: an open dialog leaves the top layer when it's removed, and
    // closing it here would fire `close` after StrictMode's second run.
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    // Escape closes the dialog; `onClose` keeps React's state in step.
    // A click on the backdrop lands on the dialog itself, which has no
    // padding of its own.
    <dialog
      ref={ref}
      className={`popup ${className}`}
      aria-labelledby={labelledBy}
      data-status={status}
      onClose={onClose}
      onPointerDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && pressedOutside.current) {
          event.currentTarget.close();
        }
      }}
    >
      <div className="popup-body">
        {children}
        <button
          type="button"
          className="icon-button popup-close"
          aria-label="Close"
          onClick={() => ref.current?.close()}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path
              d="M5 5 19 19M19 5 5 19"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </dialog>
  );
}

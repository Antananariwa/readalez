import type { ReactNode } from "react";

/**
 * A ? button that opens a popup with `children`. The popup is the browser's
 * popover: OK, Escape or a tap outside it closes it. Safari 17, Chrome 114
 * and Firefox 125 have it, and a tap outside closes it on iOS from 18.3:
 * https://github.com/mdn/browser-compat-data/blob/4c803bf945eb4dadf6b39e3b417e895027de9fcb/api/HTMLElement.json
 */
export default function Help({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <>
      <button
        type="button"
        className="help"
        popoverTarget={id}
        aria-label={`About ${title.toLowerCase()}`}
      >
        <span aria-hidden="true">?</span>
      </button>
      <div id={id} popover="auto" className="help-popover">
        <p>
          <strong>{title}</strong>
        </p>
        <p>{children}</p>
        <button
          type="button"
          className="chip"
          popoverTarget={id}
          popoverTargetAction="hide"
        >
          OK
        </button>
      </div>
    </>
  );
}

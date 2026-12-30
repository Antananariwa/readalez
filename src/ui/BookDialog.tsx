import { useState, type FormEvent } from "react";
import type { BookInfo } from "../core/library.ts";
import Popup from "./Popup.tsx";

/**
 * Renames a text, or deletes it after a confirmation. A title left blank
 * keeps the old one.
 */
export default function BookDialog({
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
  const [title, setTitle] = useState(book.title);
  const [confirming, setConfirming] = useState(false);

  const save = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (trimmed === "" || trimmed === book.title) onClose();
    else onRename(trimmed);
  };

  return (
    <Popup
      className="options-popup"
      labelledBy="book-dialog-title"
      onClose={onClose}
    >
      {confirming ? (
        <>
          <h2 id="book-dialog-title">Delete “{book.title}”?</h2>
          <p>Its text is removed from this device.</p>
          <div className="popup-actions">
            <button
              type="button"
              className="plain-button"
              onClick={() => setConfirming(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="plain-button danger"
              onClick={onDelete}
            >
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
          <div className="popup-actions">
            <button
              type="button"
              className="plain-button danger first"
              onClick={() => setConfirming(true)}
            >
              Delete…
            </button>
            <button type="button" className="plain-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="plain-button strong">
              Save
            </button>
          </div>
        </form>
      )}
    </Popup>
  );
}

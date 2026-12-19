# 8. Store each book's position as section, paragraph and word, with its progress, on its `BookInfo`

Date: 2026-11-09
Status: Accepted

## Context

- The app saves a book's position often.
- The library shows each book's progress and time left, both over the reading flow. Time left comes from each word's duration. That needs the text split into words and timed. Splitting is the slow part of a save (ADR 0007).
- A saved position must survive changes to the splitting rules.
- The backup file merges positions per book.

Options considered:

- **Where:** a store of its own, or a field on the book's `BookInfo` in the `books` store (ADR 0007).
- **Progress:** worked out each time the library shows, which means splitting every text; or stored with the position. Stored, it could be a single number, such as the time left in milliseconds, or the words left counted by timing factor.

## Decision

- **Where:** a field on the book's `BookInfo` holds it. A book has one position, which the library reads with the book. The field is optional, so it needs no new database version (ADR 0007).
- **The position** is the section, paragraph and word indices. The app finds it again in a fresh split, in the same paragraph, whose index the stored text keeps (ADR 0013).
- **The app stores progress with the position,** and works it out at each save, so the library splits no text.
  - It counts the reading flow's remaining words by timing factor.
  - Time left at any speed is then the sum of each count times its factor's rounded duration. This equals the time left worked out word by word, since each word's duration is rounded the same way.
- The other options lose:
  - A store of its own would make the library read two stores and match them by ID, to spare a rewrite of a small record at each save.
  - Progress worked out at each showing would split every text in the library.
  - A single number would follow a change of speed only approximately.

## Consequences

- Each save rewrites the book's whole `BookInfo` record.
- Progress and time left in the library can be out of date after an update.
- In a merge, the position from whichever device read the book last wins. That needs the time of the last save, which the time the book was last opened only approximates.

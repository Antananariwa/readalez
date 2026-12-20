# 8. Store each book's position as section, paragraph and word, with its progress, in the book's record

Date: 2026-11-09

## Status

Accepted

## Context

The app saves a book's position often, and the backup file merges positions per book. A saved position must survive changes to the word-splitting rules. The library shows each book's progress and time left, which come from the text split into words and timed.

## Decision

We will store a book's position in an optional field of the book's record in the library (ADR 0007). The library reads it with the book, the backup file merges it per book, and the database needs no new version.

The position is the section, paragraph and word indices. After a change to the splitting rules, the app finds the word again within the same paragraph, whose index the stored text keeps (ADR 0013).

With the position, the app stores the progress it works out at each save: the reading flow's remaining words, counted by timing factor. Time left at any speed is then the sum of each count times its factor's rounded duration. That equals the reader's own time left exactly, since both round each word's duration the same way. So the library splits no text.

We rejected a store of its own because the library would read two stores and match them by ID, only to spare rewriting a small record at each save.

We rejected working out progress each time the library shows because it would split every text in the library.

We rejected storing progress as a single number, such as the time left, because it would follow a change of speed only approximately.

## Consequences

- Each save rewrites the book's whole record.
- Progress and time left in the library can be out of date after an update that changes how words are split or timed.
- In a merge, the position from the device that read the book last wins. That needs the time of the last save, which the record holds only approximately, as the time the book was last opened.

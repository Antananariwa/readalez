# 12. Know each book by the SHA-256 of its words

Date: 2026-11-06

## Status

Accepted

## Context

The backup file merges books into another device, matching them by text, so a book needs an ID that is the same on every device that holds it. A book can be renamed, and the parsers can still read a paragraph as the wrong kind: a book that binds the EPUB namespace to another prefix reads its verse as prose (ADR 0009).

## Decision

We will know each book by the SHA-256 of its words. The app works it out once, when it stores the book, and stores it with the book. Titles and paragraph kinds stay out, so a rename, or a paragraph read as another kind with the same text and line breaks, keeps the ID. SHA-256 has 128 bits of collision resistance ([NIST, Hash functions](https://csrc.nist.gov/projects/hash-functions#security-strengths)), so two texts sharing an ID isn't a practical concern.

We rejected a random ID because one book would get two IDs on two devices.

We rejected a hash of the imported file or the pasted text because the same text would get two IDs in two files, or when pasted once and imported once.

## Consequences

- A book imported on two devices gets the same ID only if both parse it into the same words, paragraphs and lines. A parser change between the two imports gives two books in a merge.
- A parser change doesn't change a stored book's ID.

# 16. Keep reading sessions in a store of their own

Date: 2026-12-26

## Status

Accepted

## Context

Each sitting of reading a book leaves a reading session: when it was, the words read and the playing time at each speed, and how the reader moved. The Finished card totals a book's sessions, and stats after v1 will read them all. A session outlives its book when the book is deleted. The backup file has to combine two devices' sessions without duplicates. iOS can close a web app in the background without warning, so a session has to be saved while it goes on.

## Decision

We will keep one record per session, in a store of its own in the library's database (ADR 0007). Its key is the book's ID (ADR 0012) and the session's start time. Saving a session again replaces its record, one key range gives a book's sessions, and two devices' sessions combine by key. KOReader keeps its reading statistics unique by book, page and start time in the same way ([`main.lua`](https://github.com/koreader/koreader/blob/a3ebf281fc19483173b48e71b39ee5e949833385/plugins/statistics.koplugin/main.lua#L405-L416)).

A session's record is a summary, in figures that need neither the book's text nor the splitting rules to read. It is written in the same transaction as the position (ADR 0008).

We rejected a list of sessions in the book's record because deleting the book would delete them, and each save of the position would rewrite them all.

We rejected a random ID per session, as Speeedy gives its sessions ([`stats-service.ts`](https://github.com/sami-29/speeedy/blob/028caa2d41eebb8c54309e4eebfb06f253ccc9f9/src/services/stats-service.ts#L8-L11)), because finding a book's sessions would then need an index as well.

We rejected a log of every play, pause and move because its word indices would need the book's text, split by the rules of that day, to mean anything.

## Consequences

- The database moves to version 2. A build from before this decision can't open it: [IndexedDB refuses](https://www.w3.org/TR/IndexedDB/#open-a-database-connection) a version lower than the stored one. So undoing a deploy needs a new build that knows version 2.
- A figure the summary leaves out can't be worked out later. A new optional field needs no new version (ADR 0007), but older sessions lack it.
- Two sessions of one book that start in the same millisecond on two devices would count as one.
- Revisit if stats have to read more sessions at once than a phone loads quickly.

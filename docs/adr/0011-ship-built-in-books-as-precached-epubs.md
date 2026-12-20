# 11. Ship the built-in books as precached EPUBs, with a generated catalog

Date: 2026-11-12

## Status

Accepted

## Context

The built-in books are free books in the library from the first visit. Each has to work offline and show where it came from, so anyone can rebuild it, and they should go through the same import as the reader's own EPUBs, so they test it too. Their files outweigh the rest of the app, and importing all of them takes long, so the app imports each book on its first open, not all of them on the first visit.

## Decision

We will build each book's EPUB with a script, from a pinned commit of the book's Standard Ebooks repository, and commit the files, so the app's build downloads nothing.

The same script generates a catalog of the books with the same core code the app imports with. The library lists the built-in books from it, at 0% and with their time left, without reading their files.

The service worker precaches the files (ADR 0014), and then answers a fetch for a book from the cache, online or not.

We rejected shipping the books already parsed, as JSON, because they would skip the import code and no longer test it.

We rejected downloading each book on its first open because books not yet opened would be unreadable offline.

We rejected building the files during the app's build because every build, Cloudflare's included, would depend on GitHub.

## Consequences

- The first visit downloads the books too, in the service worker's install.
- The repository grows by a book's size whenever that book is rebuilt.
- A book's first open takes as long as importing it.
- The catalog goes stale when the core code it comes from changes: a book's ID changes with the EPUB parser's output (ADR 0012), and its time left with the splitting, timing or reading-flow rules.
- A stored book keeps the text from its import (ADR 0013), so a rebuilt book reaches a reader only if they haven't opened it yet.

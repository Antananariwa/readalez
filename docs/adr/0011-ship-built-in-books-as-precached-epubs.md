# 11. Ship the built-in books as precached EPUBs, with a generated catalog

Date: 2026-11-12
Status: Accepted

## Context

The built-in books, free books in the library from the first visit, bring these forces:

- **Size.** The EPUBs, built without their pictures, came to about 4.2 MB (PR #98), and the rest of the built app to about 333 KB (PR #134).
- **Offline.** Every book has to work offline after the first visit.
- **Import time.** Parsing all the books and splitting them into words took over 12 s in Node (PR #134), so the app imports each book on its first open, not all of them on the first visit.
- **One code path.** They go through the same import as the reader's own EPUBs, so they test it too.
- **A source anyone can check.** Each book has to show where it came from, so anyone can rebuild it.

Options considered:

- **Ship the books already parsed, as JSON.**
- **Download each book when it's first opened**, which keeps the first visit small.
- **Build the files during `npm run build`.**
- **Build the files with a script, commit them and precache them.**

## Decision

- **Built by a script:** a script builds each book from a pinned commit of its Standard Ebooks repository. The repo holds the files, so the app's build downloads nothing.
- **A generated catalog:** the same script writes a catalog, and works each entry out with the same core code the app imports with. The library lists the built-in books from it, without reading their files.
- **Precached by the service worker** (ADR 0014), which then answers a fetch for a book from the cache, online or not.
- The other options lose:
  - Parsed JSON would skip the import code, so the books would no longer test it.
  - Downloading on first open would leave unopened books unreadable offline.
  - Building during `npm run build` would make every build, Cloudflare's included, depend on GitHub.

## Consequences

- The first visit downloads the books too, in the service worker's install.
- The repository holds the books' files, and grows by a book's size whenever that book is rebuilt.
- A book's first open takes as long as importing it.
- The catalog goes stale when the core code behind it changes: a book's ID changes with the EPUB parser's output (ADR 0012), and its time left with the splitting, timing or reading-flow rules.
- A stored book keeps the text from its import (ADR 0013). So a rebuilt book file reaches a reader only if they haven't opened that book yet.
- Revisit if the first visit's download outgrows #73's size targets.

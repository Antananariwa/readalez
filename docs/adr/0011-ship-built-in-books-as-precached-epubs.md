# 11. Ship the built-in books as precached EPUBs, with a generated catalog

Date: 2026-11-12
Status: Accepted

## Context

The built-in books ([SPEC.md feature 3](../../SPEC.md#3-built-in-books)) bring these forces:

- **Size.** On 2026-11-12, the 24 EPUBs, built without their pictures, totalled 4,244,389 bytes (PR #98). The built app without them was 333 KB on 2026-11-26 (`du -sb --exclude=books dist`, PR #134).
- **Offline.** Every book has to work offline after the first visit ([SPEC.md feature 12, Offline](../../SPEC.md#offline)).
- **Import time.** On 2026-11-26, in Node v24.22.2 on the dev container, parsing all 24 took about 0.5 s. Parsing them and splitting them into words took 12.5 to 12.8 s (two runs of a script not in the repo, PR #134). SPEC.md feature 3 imports each book on its first open ([First open](../../SPEC.md#first-open)).
- **One code path.** They go through the same import as the reader's own EPUBs (SPEC.md feature 3), so they test it too.
- **A source anyone can check.** Each book has to show where it came from, so anyone can rebuild it.

Options considered:

- **Ship the books already parsed, as JSON.**
- **Download each book when it's first opened**, which keeps the first visit small.
- **Build the files during `npm run build`.**
- **Build the files with a script, commit them and precache them.**

## Decision

- **Built by a script:** `scripts/build-books.ts` (`npm run books`) builds each book from a pinned commit of its Standard Ebooks repository.
  - The repo holds the files, so the app's build downloads nothing.
  - Two runs on 2026-11-12 gave files with the same SHA-256 (PR #98).
- **A generated catalog:** the same script writes `src/core/builtInBooks.ts`.
  - `describeBook` in `scripts/builtInBook.ts` works each entry out with the same core code the app imports with.
  - The library lists the built-in books from it without reading their files (SPEC.md feature 3).
- **Precached by the service worker** (ADR 0014), which then answers a fetch for a book from the cache, online or not.
- The other options lose:
  - Parsed JSON would skip the import code that SPEC.md feature 3 has them test.
  - Downloading on first open would leave unopened books unreadable offline.
  - Building during `npm run build` would make every build, Cloudflare's included, depend on GitHub.

## Consequences

- The first visit downloads the books too, in the service worker's install. How long that takes on a phone is unknown, and #73 holds the size targets.
- The repository holds the books' files, and grows by a book's size whenever that book is rebuilt.
- A book's first open takes as long as importing it. How long that is on the owner's iPhone is unknown.
- The catalog goes stale when the core code that `describeBook` runs changes:
  - a book's ID changes with the EPUB parser's output (ADR 0012);
  - its `reading` changes with the splitting, timing or reading-flow rules.

  `tests/builtInBooks.test.ts` reruns `describeBook` on the shortest book, and fails until `npm run books` rebuilds the catalog. The test doesn't recheck the other books, to keep the unit tests quick.

- A stored book keeps the text from its import (ADR 0013). So a rebuilt book file reaches a reader only if they haven't opened that book yet.
- Revisit if the first visit's download outgrows #73's size targets.

# 7. Store the library in IndexedDB

Date: 2026-11-06
Status: Accepted

## Context

- Books, progress, settings and reading sessions stay in the browser's storage, with no server.
- The stored data will change shape as features arrive, so the database needs a version from the start.
- A novel's text runs to over a million characters. The library lists every book without loading their texts.

Options considered:

- **localStorage.** It holds "string-only key/value pairs", "5 MiB of local storage" per origin ([MDN, Storage quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria#web_storage)). It is "synchronous in nature", "blocking the execution of other JavaScript code" ([MDN, Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API#concepts_and_usage)).
- **IndexedDB.** It stores "any objects supported by the structured clone algorithm", in transactions. It works asynchronously, "so as not to block applications" ([MDN, IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API#key_concepts_and_usage)). Each browser sets its own quota ([MDN, Storage quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria#other_web_technologies)).
- **IndexedDB through `idb`** (ISC, a license the app allows for its dependencies): promises over the same API.

## Decision

- **Storage:** the library lives in IndexedDB, with no wrapper library. The app wraps the few calls it needs in promises.
- **Database version:** the database's version counts changes to its stores. Each one raises the version and adds an upgrade step. A new optional field in a record needs none.
- **Two stores** hold the library, so it lists books without reading their texts. The book's ID (ADR 0012) keys both:
  - `books`: each book's `BookInfo`;
  - `texts`: its parsed text (ADR 0013).

  Adding a book writes both in one transaction, and deleting removes both in one, so a failure leaves nothing half-saved.

- The other options lose:
  - `idb` would add a dependency, and with it download size on phones, updates and license notices, for little code saved.
  - localStorage would hold each book as one string, read and written in one blocking call, under a quota a few novels could fill.

## Consequences

- Word splitting, not storage, sets the time of a save (PR #72).
- Node has no IndexedDB, so only the browser tests cover storage.

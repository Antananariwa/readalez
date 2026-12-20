# 7. Store the library in IndexedDB

Date: 2026-11-06

## Status

Accepted

## Context

Books, progress, settings and reading sessions stay in the browser's storage, with no server. A novel's text is large, and the library lists every book without loading the texts. The stored data will change shape as features arrive.

## Decision

We will store the library in IndexedDB, with no wrapper library. IndexedDB stores structured objects in transactions, and works asynchronously, "so as not to block applications" ([MDN, IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API#key_concepts_and_usage)).

The database has a version from the start, raised by each change to its stores. A new optional field in a record needs no new version.

Two stores hold the library, both keyed by the book's ID (ADR 0012): one holds what the library lists about each book, and the other its parsed text (ADR 0013). So the library lists books without reading their texts. Adding or deleting a book changes both stores in one transaction, so a failure leaves nothing half-saved.

We rejected localStorage because it holds only strings, under a quota of 5 MiB per origin ([MDN, Storage quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria#web_storage)), in calls that block other JavaScript ([MDN, Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API#concepts_and_usage)). A few novels could fill it.

We rejected `idb`, a promise wrapper over IndexedDB, because it would add a dependency, and with it download size on phones, updates and license notices, for little code saved.

## Consequences

- Each browser sets its own quota for IndexedDB ([MDN, Storage quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria#other_web_technologies)).
- Node has no IndexedDB, so the unit tests don't cover storage. The browser tests do.

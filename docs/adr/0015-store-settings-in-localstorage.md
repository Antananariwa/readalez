# 15. Store settings in localStorage

Date: 2026-12-19

## Status

Accepted

## Context

A theme chosen in Settings has to apply before the page's first paint, or a page whose chosen theme differs from the system's shows the system's first. The library also needs the default speed at its first render, for time left. The library lives in IndexedDB (ADR 0007), whose calls are asynchronous.

## Decision

We will store the settings in localStorage, as JSON under one key. localStorage is "synchronous in nature" ([MDN, Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API#concepts_and_usage)), so an inline script reads the theme from it and sets it before the first paint. Tailwind's docs set a stored theme from localStorage the same way, in a script that it is "best to add inline in `head` to avoid FOUC" ([Dark mode](https://tailwindcss.com/docs/dark-mode)).

Every read and write sits inside `try`, and the app falls back to the defaults when the settings can't be read. rsvp-speed-reader guards each access the same way, because localStorage "can throw" ([`storage.js`](https://github.com/valentinbayard/rsvp-speed-reader/blob/3e27123cebbcdee7b3988ddbe05ea52858f44a2c/web/core/storage.js#L1-L2)).

We rejected a store in the library's IndexedDB database because the settings would arrive after the first paint. Avoiding a flash of the wrong theme would then need a copy of the theme in localStorage anyway, so the theme would have two homes. ADR 0007's reasons against localStorage, its quota and its blocking calls, concern book texts, not settings.

## Consequences

- Safari's seven-day cap deletes both alike: its list of "script-writable storage forms affected" includes "Indexed DB" and "LocalStorage" ([WebKit, 2020](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)).
- The inline script repeats the key's name and the theme's values from the app's code.
- The unit tests don't cover this storage, as for the library (ADR 0007). The browser tests do.
- Revisit if the settings grow to hold large data, such as lists of words.

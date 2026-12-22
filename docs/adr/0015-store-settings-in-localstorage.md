# 15. Store settings in localStorage

Date: 2026-12-19

## Status

Accepted

## Context

A theme chosen in Settings has to apply before the page's first paint, or a page whose chosen theme differs from the system's shows the system's first. The library also needs the default speed at its first render, for time left. The library lives in IndexedDB (ADR 0007), whose calls are asynchronous.

## Decision

We will store the settings in localStorage, as JSON under one key. localStorage is [synchronous](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API#concepts_and_usage), so an inline script reads the theme from it and sets it before the first paint. [Tailwind's docs](https://tailwindcss.com/docs/dark-mode) set a stored theme the same way, in an inline script in `head`.

We rejected a store in the library's IndexedDB database because the settings would arrive after the first paint. Avoiding a flash of the wrong theme would then need a copy of the theme in localStorage anyway, so the theme would have two homes. ADR 0007's reasons against localStorage, its quota and its blocking calls, concern book texts, not settings.

## Consequences

- Safari's [seven-day cap](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/) deletes both alike.
- The inline script repeats the key's name and the theme's values from the app's code.
- The unit tests don't cover this storage, as for the library (ADR 0007). The browser tests do.
- Revisit if the settings grow to hold large data, such as lists of words.

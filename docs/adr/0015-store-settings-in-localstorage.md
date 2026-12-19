# 15. Store settings in localStorage

Date: 2026-12-19
Status: Accepted

## Context

- The settings are a few small values.
- A theme chosen in Settings has to apply before the page's first paint. Otherwise a page whose chosen theme differs from the system's shows the system's first. The library also needs the default speed for time left at its first render.
- The library lives in IndexedDB (ADR 0007), whose calls are asynchronous.

Options considered:

- **A store in the library's IndexedDB database**, added by a new database version. The settings arrive only after the first render. Speeedy keeps its settings with the reader's profile in IndexedDB ([`storage-service.ts`](https://github.com/sami-29/speeedy/blob/028caa2d41eebb8c54309e4eebfb06f253ccc9f9/src/services/storage-service.ts#L5-L9)). Its inline script in `index.html` sets the theme from the system's setting only ([`index.html`](https://github.com/sami-29/speeedy/blob/028caa2d41eebb8c54309e4eebfb06f253ccc9f9/index.html#L5-L7)).
- **localStorage.** It is "synchronous in nature" ([MDN, Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API#concepts_and_usage)), so a script can read it before the first paint. Tailwind's docs set a stored theme from localStorage in a script that it is "best to add inline in `head` to avoid FOUC" ([Dark mode](https://tailwindcss.com/docs/dark-mode)). rsvp-speed-reader keeps its settings in localStorage, and guards each access because it "can throw" ([`storage.js`](https://github.com/valentinbayard/rsvp-speed-reader/blob/3e27123cebbcdee7b3988ddbe05ea52858f44a2c/web/core/storage.js#L1-L2)).

## Decision

- **Storage:** the settings live in localStorage, as JSON under one key. The app reads and writes them inside `try`, and falls back to the defaults when they can't be read.
- **First paint:** an inline script in `index.html` reads the theme from that key and sets it on the page before the first paint.
- The other option loses: in IndexedDB, the settings arrive after the first paint. Avoiding a flash of the wrong theme would then need a copy of the theme in localStorage anyway, so the theme would have two homes. ADR 0007's reasons against localStorage, its quota and its blocking calls, concern book texts of a million characters, not a few small values.

## Consequences

- Safari's seven-day cap deletes both alike: its list of "script-writable storage forms affected" includes "Indexed DB" and "LocalStorage" ([WebKit, 2020](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)).
- The inline script repeats the key's name and the theme's values from the app's code.
- Revisit if the settings grow to hold large data, such as lists of words.

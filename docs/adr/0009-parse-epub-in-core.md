# 9. Parse EPUB files in core with our own ZIP and XML readers

Date: 2026-11-07
Status: Accepted

## Context

- EPUB import is reading logic, so it runs in `src/core/` and is unit-tested in Node (ADR 0003).
- An EPUB is a ZIP archive whose package, navigation and text are XML and XHTML documents ([EPUB 3.3](https://www.w3.org/TR/epub-33/)).
- Its ZIP entries are only "stored (uncompressed) and Deflate-compressed" ([§ 4.3.2](https://www.w3.org/TR/epub-33/#sec-zip-container-zipreqs)). Node has `DecompressionStream` as a global ([Node.js, Globals](https://nodejs.org/api/globals.html#class-decompressionstream)), and so does every target browser: its `deflate-raw` format is in Safari 16.4, Chrome 103 and Firefox 113 ([MDN browser-compat-data](https://github.com/mdn/browser-compat-data/blob/82daeebf5a7073d55223a8cdb8aa54fb9416e27d/api/DecompressionStream.json)). It inflates natively.
- Browsers read XML with `DOMParser`, which isn't among Node's globals ([Node.js, Globals](https://nodejs.org/api/globals.html)).

Options considered:

- **The archive:** `fflate` or JSZip, or a reader of our own over `DecompressionStream`.
- **The XML:** `DOMParser` in `src/ui/`, or a reader of our own.

## Decision

- Our own ZIP and XML readers parse EPUBs, in `src/core/epub/`, with no new dependency. `zip.ts` inflates entries with `DecompressionStream`.
- `zip.ts` reads no ZIP64.
  - A ZIP needs ZIP64 for a file over 4 GiB ([APPNOTE.TXT, 4.3.9.2](https://github.com/bearcove/rc-zip/blob/15fb2e34283104b9b1bcb9396ee71dbc9f89c177/static/appnote.txt#L431-L433)). It also needs it when a field at the end of the central directory is too small, such as its 2-byte count of entries ([4.4.1.4](https://github.com/bearcove/rc-zip/blob/15fb2e34283104b9b1bcb9396ee71dbc9f89c177/static/appnote.txt#L663-L666)).
  - A book's EPUB is far below those limits. On 2026-11-27, the largest EPUB in the repo was a fixture of 699,614 bytes (PR #134).
- `xml.ts` replaces only XML's five predefined entities ([XML 1.0, § 4.6](https://www.w3.org/TR/xml/#sec-predefined-ent)) and numeric references.
- `xml.ts` doesn't validate. It skips the DTD, its internal subset included. XML 1.0 asks even a non-validating processor to read that subset ([§ 5.1](https://www.w3.org/TR/xml/#proc-types)), so `xml.ts` isn't a conforming XML processor.
- `xml.ts` doesn't resolve namespaces.
- `DecompressionStream` and `TextDecoder` meet ADR 0003's rule for web APIs, and `src/core/webApis.d.ts` declares them. `DecompressionStream` is asynchronous, so `parseEpub` returns a promise.
- The other options lose:
  - `fflate` and JSZip would add a dependency, and with it download size on phones, updates and license notices. `DecompressionStream` already covers the hard part.
  - `DOMParser` would move parsing into `src/ui/`, and parsing would lose its unit tests.

## Consequences

- The ZIP and XML readers are ours to maintain.
- Some EPUBs fail or lose a little:
  - one written with ZIP64 can fail to import;
  - one that binds the EPUB namespace to another prefix loses its verse marks and nav;
  - one with named entities beyond XML's five shows them as written.
- Revisit `zip.ts` and `xml.ts` if the EPUBs people import need ZIP64, a DTD's entities or namespaces.

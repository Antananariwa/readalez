# 9. Parse EPUB files in core with our own ZIP and XML readers

Date: 2026-11-07

## Status

Accepted

## Context

EPUB import is reading logic, so it runs in core and is unit-tested in Node (ADR 0003). An EPUB is a ZIP archive of XML and XHTML documents, whose entries are only [stored or Deflate-compressed](https://www.w3.org/TR/epub-33/#sec-zip-container-zipreqs). [Node](https://nodejs.org/api/globals.html#class-decompressionstream) and [every target browser](https://developer.mozilla.org/en-US/docs/Web/API/DecompressionStream#browser_compatibility) inflate Deflate natively with `DecompressionStream`, but `DOMParser`, which browsers read XML with, [isn't among Node's globals](https://nodejs.org/api/globals.html).

## Decision

We will parse EPUBs in core with our own ZIP and XML readers, and no new dependency. The ZIP reader inflates entries with `DecompressionStream`. The two web APIs the readers use, `DecompressionStream` and `TextDecoder`, meet ADR 0003's rule.

The readers handle only what EPUBs need. The ZIP reader reads no ZIP64, which an archive needs only past limits far above a book's size, such as [4 GiB for a file](https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT). The XML reader skips the DTD, replaces only XML's five predefined entities and numeric references, and doesn't resolve namespaces.

We rejected `fflate` and JSZip because either would add a dependency, and with it download size on phones, updates and license notices, while `DecompressionStream` already does the hard part.

We rejected `DOMParser` because parsing would move into `src/ui/` and lose its unit tests.

## Consequences

- The ZIP and XML readers are ours to maintain.
- Some EPUBs fail or lose a little. One written with ZIP64 can fail to import. One that binds the EPUB namespace to another prefix loses its verse marks and nav. One with named entities beyond XML's five shows them as written.
- Revisit the readers if the EPUBs people import need ZIP64, a DTD's entities or namespaces.

# 9. Parse EPUB files in core with our own ZIP and XML readers

Date: 2026-11-07

## Status

Accepted

## Context

EPUB import is reading logic, so it runs in core and is unit-tested in Node (ADR 0003). An EPUB is a ZIP archive of XML and XHTML documents, whose entries are only "stored (uncompressed) and Deflate-compressed" ([EPUB 3.3, § 4.3.2](https://www.w3.org/TR/epub-33/#sec-zip-container-zipreqs)). Node and every target browser inflate Deflate natively with `DecompressionStream` ([Node.js, Globals](https://nodejs.org/api/globals.html#class-decompressionstream), [MDN browser-compat-data](https://github.com/mdn/browser-compat-data/blob/82daeebf5a7073d55223a8cdb8aa54fb9416e27d/api/DecompressionStream.json)), but `DOMParser`, which browsers read XML with, isn't among Node's globals ([Node.js, Globals](https://nodejs.org/api/globals.html)).

## Decision

We will parse EPUBs in core with our own ZIP and XML readers, and no new dependency. The ZIP reader inflates entries with `DecompressionStream`. The two web APIs the readers use, `DecompressionStream` and `TextDecoder`, meet ADR 0003's rule.

The readers handle only what EPUBs need:

- The ZIP reader reads no ZIP64. An archive needs ZIP64 only past limits far above a book's size, such as 4 GiB for a file ([APPNOTE.TXT, 4.3.9.2](https://github.com/bearcove/rc-zip/blob/15fb2e34283104b9b1bcb9396ee71dbc9f89c177/static/appnote.txt#L431-L433)) or the 2-byte count of entries ([4.4.1.4](https://github.com/bearcove/rc-zip/blob/15fb2e34283104b9b1bcb9396ee71dbc9f89c177/static/appnote.txt#L663-L666)).
- The XML reader replaces only XML's five predefined entities ([XML 1.0, § 4.6](https://www.w3.org/TR/xml/#sec-predefined-ent)) and numeric references.
- It skips the DTD, its internal subset included, so it isn't a conforming XML processor ([XML 1.0, § 5.1](https://www.w3.org/TR/xml/#proc-types)).
- It doesn't resolve namespaces.

We rejected `fflate` and JSZip because either would add a dependency, and with it download size on phones, updates and license notices, while `DecompressionStream` already does the hard part.

We rejected `DOMParser` because parsing would move into `src/ui/` and lose its unit tests.

## Consequences

- The ZIP and XML readers are ours to maintain.
- Some EPUBs fail or lose a little. One written with ZIP64 can fail to import. One that binds the EPUB namespace to another prefix loses its verse marks and nav. One with named entities beyond XML's five shows them as written.
- Revisit the readers if the EPUBs people import need ZIP64, a DTD's entities or namespaces.

# 13. Store each book parsed, with an EPUB's sections, chapter list and reading flow fixed at import

Date: 2026-11-09

## Status

Accepted

## Context

Positions are stored by section, paragraph and word (ADR 0008), and the backup file compares them across devices, so they have to keep pointing into the same text. The parsers' rules, including those that find the chapter list and the reading flow, still miss cases and will change. One spine item can hold several chapters and publishing paperwork, so the reading flow can't start, end or skip at spine-item boundaries alone.

## Decision

We will store each book's parsed text, never the input, so its paragraphs stay as they were at import, whatever later versions change in the parsers. The app splits words again at each open, so changes to word splitting reach books already stored (ADR 0008).

Each spine item becomes one section, in spine order, items marked `linear="no"` included, so a section's index is its spine item's. A spine item that isn't XHTML, or whose file is missing, becomes an empty section, and a book's notes get one more section after the spine's, so the indices never shift. Two devices that import the same file get the same sections.

Import works out the chapter list and the reading flow's parts once, and stores them with the text. Both name a section and a paragraph, not a word, so they keep their meaning when the splitting rules change.

We rejected parsing the input again at each open because a change to the parsers' rules would move positions.

We rejected a section per chapter because a change to the chapter-list rules would move sections, and the positions in them.

We rejected working out the chapter list and the reading flow at each open because the stored text would also need each paragraph's role, its element ids, the table of contents and the guide.

## Consequences

- A fix to the parsers, the reading flow or the chapter list reaches only books imported after it.
- Revisit if such a fix has to reach books already stored.

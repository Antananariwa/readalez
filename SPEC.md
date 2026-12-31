# Spec

What Readalez does and why. It leaves out the history: who decided, when or where a reason was given, and how a line came about. Issues and PRs hold that.

The words on the app's buttons and screens live in the code. This file quotes them, in bold, only where the wording is itself a product choice, and gives the reason.

Tests and issues cite features by number. Each rule is an item in OpenFastTrace's shape ([Writing a Specification](https://github.com/itsallcode/openfasttrace/blob/b4d11edb34765c07efbb38895239dbd9d5213f75/doc/user_guide/use_cases/writing_a_specification.md)): a title, what the app does, then `Rationale:` where the reason isn't obvious. Terms: [Glossary](#glossary). Significant technical decisions: [docs/adr](docs/adr/).

## What Readalez is

A free, open-source speed-reading web app for practising on real, meaningful texts. v1 shows one word at a time with a highlighted focus letter. A PWA, installed from the browser ([ADR 0002](docs/adr/0002-pwa-in-typescript-and-react.md)).

### Public

Anyone with the link can use it. Privacy, copyright and polish are judged for strangers.

Rationale: A portfolio piece.

### Free and open source

MIT license.

Rationale: A public portfolio piece is open to read. Being free keeps the patent risk low ([Focus-point patents](#focus-point-patents)).

### Name

Readalez: a nod to Speedy Gonzales, in the name only. Neither the icon nor the app's text carries the Warner Bros. character or a reference to him.

Rationale: Short, and no other GitHub repository uses it (`gh search repos readalez`). Leaving the character out keeps clear of the trademark, and of the criticism of him as "an offensive Mexican stereotype" ([Wikipedia](https://en.wikipedia.org/wiki/Speedy_Gonzales)).

## Principles

For every feature.

### Everything stays on the device

No accounts, own server, analytics, cookies or ads. Books, progress, settings and reading sessions live in browser storage; the backup file ([feature 9](#9-backup-file)) moves them between devices.

Rationale: Privacy without paperwork ([Privacy](#privacy)). No server to run or pay for ([ADR 0006](docs/adr/0006-host-on-cloudflare-pages.md)). Works offline.

### Established designs, simplest version first

Where speed-reading apps share a convention, Readalez follows it; a departure needs a reason. Each feature starts as the simplest version that works.

Rationale: A proven convention needs less tuning than a new design.

## Devices and browsers

### iPhone

iOS 18.4 and later, installed app and Safari.

Rationale: From 18.4, an installed web app can keep the screen awake (Screen Wake Lock in Home Screen web apps, MDN's [`api/WakeLock.json`](https://github.com/mdn/browser-compat-data/blob/8d371e9fb68c0cdc1908fa370358f6659aaec513/api/WakeLock.json#L26-L36)). Earlier, the screen dims and locks mid-chapter. caniuse still lists the Home Screen bug, with no version ([`features-json/wake-lock.json`](https://github.com/Fyrd/caniuse/blob/dfffa8fdef1b8b5896b85717c7d86df11644187d/features-json/wake-lock.json#L24-L28)), so the screen-awake device check (#74) runs as early as possible.

### Android

Current Chrome, installed app and tab. Checked by emulation only ([ADR 0005](docs/adr/0005-build-and-test-tooling.md), [known issue](docs/known-issues.md#android-is-checked-only-by-emulation)).

Rationale: 72% of mobile web use worldwide, October 2026 ([StatCounter](https://gs.statcounter.com/os-market-share/mobile/worldwide)), so a public app gets opened on them.

### Desktop

Current Chrome and Edge, installed app and tab. Current Firefox, tab only.

Rationale: Together 86% of desktop browser use worldwide, October 2026 ([StatCounter](https://gs.statcounter.com/browser-market-share/desktop/worldwide)).

### Not checked

Safari on Mac and iPad, in v1.

Rationale: Every checked browser adds a manual check per release.

### Orientation and language

Portrait and landscape. Interface in English.

## v1 features

1. [Add text by pasting](#1-add-text-by-pasting)
2. [Import EPUB files](#2-import-epub-files)
3. [Built-in books](#3-built-in-books)
4. [Library](#4-library)
5. [Single-word display](#5-single-word-display)
6. [Timing](#6-timing)
7. [Reader](#7-reader)
8. [Settings](#8-settings)
9. [Backup file](#9-backup-file)
10. [Reading sessions](#10-reading-sessions)
11. [Pause tuning](#11-pause-tuning)
12. [Install, offline and updates](#12-install-offline-and-updates)
13. [About, privacy and licenses](#13-about-privacy-and-licenses)
14. [Where to find books](#14-where-to-find-books)

### 1. Add text by pasting

A paste box on the Add text screen. Saving adds the text to the library and opens it at the first word.

Rationale: The quickest way in for articles and snippets. On iPhone, copy from Safari's Reader view. A pasted text is usually read straight away, so it opens at once.

#### Paragraphs

Blank lines separate paragraphs. Hard-wrapped text (most lines break mid-sentence at similar lengths): single line breaks join with spaces. Otherwise each line is a paragraph. One section: no chapters, no verse lines, so a pasted poem follows these rules too.

Rationale: Safari's Reader view copies one paragraph per line. Gutenberg's plain text wraps about every 70 characters. Plain text doesn't mark chapters or verse; guessing chapters comes with TXT import ([roadmap](docs/roadmap.md#txt-pdf-word-and-other-formats)).

#### Gutenberg license text

With Gutenberg's `*** START OF` and `*** END OF` lines, only the text between them is kept.

Rationale: Reading starts at the first real word, as with EPUBs.

#### Title and author

Title: the first line of the kept text, cut at a word boundary to at most 60 characters. Editable before saving and later in the library. Left blank before saving, it saves as the first line; a blank rename keeps the title. Author: unknown, as for an EPUB with none ([feature 2](#2-import-epub-files)): no extra field to fill in.

Rationale: The title names what you read; the library needs one for every text.

#### Same text twice

Adds nothing, and says so, with the copy's title and how far you've read. Offers to open that copy where you left off, or to cancel. Texts match by their words (ADR 0012).

Rationale: One book, one entry, and your progress stays. You are told, not dropped into a book without warning.

### 2. Import EPUB files

Importing an EPUB on the Add text screen opens the file picker. The book is read on the device and added to the library.

Rationale: Project Gutenberg, Standard Ebooks and Wikisource all offer EPUB, and it marks chapters and paragraphs.

#### Supported

EPUB 2 and 3 without DRM.

- Reading order: the book's spine.
- Chapter list: the book's table of contents, or its headings if it has none.
- Title and author: the book's metadata. Fallbacks: the file name, and an unknown author.

#### Reading flow

From where the author's text starts to the author's last words, then the Finished card ([feature 7](#7-reader)). A book first opens at the flow's first word. Publishing paperwork stays out:

- cover, title and half-title pages
- copyright and imprint pages, colophons
- contents pages, lists of illustrations
- pages left empty once images are dropped
- Gutenberg's license pages

Everything the author wrote stays in: dedications, epigraphs, prefaces, afterwords, appendices. Paperwork between the author's parts is skipped without stopping. Each skipped part stays reachable from the chapter list; playing one reads it to its end and stops there.

Rationale: Some books put paperwork between the author's parts, such as a list of illustrations after the preface.

#### Notes

Note markers (¹, [12], \*) never show as words. The notes are gathered, in book order, into one notes section after the book, outside the reading flow, with its own chapter-list entry. Links into a note lead there.

Rationale: A marker flashing as a word breaks the flow. One entry reaches every note.

#### Kept and dropped

- Headings, paragraphs, block quotes, list items, table rows: each reads as a paragraph.
- Each verse line ends with a pause ([feature 6](#6-timing)).
- Images: dropped, with their alt text and captions.
- Soft hyphens and zero-width characters: removed. Non-breaking spaces: read as spaces.

Rationale: Alt text and captions describe pictures that aren't shown.

#### Copy-protected and broken files

Not added, with a message saying why: a copy-protected book (a file Readalez reads is encrypted with anything other than font obfuscation), a file that isn't a readable EPUB, or one with a damaged file Readalez reads. Nothing half-imported reaches the library. Files Readalez never reads, such as images, styles and fonts, can be damaged or encrypted without stopping the import. Whether store books (Apple Books, Adobe DRM) are recognised this way: not checked on real files.

Rationale: Font obfuscation scrambles fonts for licensing, and Readalez never reads fonts.

#### Import progress

While a book is read: a progress bar on the Add text screen, and the screen's buttons disabled. The page can be slow to respond meanwhile ([known issue](docs/known-issues.md#a-long-book-keeps-the-page-busy-while-its-imported-and-opened)).

Rationale: Less code than importing in the background, and nothing else on the page is needed during an import.

#### New mark

A New mark on a book just imported, which comes first in its group in the library ([feature 4](#4-library)). Stays until you open a book, go to the Add text screen or reload.

Rationale: An import lands in the library, not the book; the mark shows which book arrived.

#### Same book twice

As for pasted text ([Same text twice](#same-text-twice)). A different edition is a different book.

### 3. Built-in books

Free books in the library from the first visit, under the built-in books' library filter ([feature 4](#4-library)). Public domain in the US and the UK ([Built-in books' copyright](#built-in-books-copyright)). They can't be deleted or renamed.

Rationale: A new reader can try the app at once, with no import. Always something to read and to tune with; also test fixtures.

#### Editions

Standard Ebooks' editions, without their pictures. Each book's one-line summary comes from its metadata.

Rationale: Proofread, cleanly marked-up EPUB 3. Contributors dedicate their own work to the public domain under CC0 ([_A Christmas Carol_'s Uncopyright page](https://github.com/standardebooks/charles-dickens_a-christmas-carol/blob/fbcca8acb37169bbb560b8796c1f05b0240f6792/src/epub/text/uncopyright.xhtml)), so no license text to carry.

#### First open

Goes through the same import as the reader's own EPUBs, on first open, with a progress bar on its library card. Until then, listed as not opened, with its reading time.

Rationale: Importing all of them on the first visit would keep the page busy for a long time ([known issue](docs/known-issues.md#a-long-book-keeps-the-page-busy-while-its-imported-and-opened), [ADR 0011](docs/adr/0011-ship-built-in-books-as-precached-epubs.md)).

### 4. Library

The home screen. Lists every book, built-in or own, in three groups: Reading, Finished and Not opened, each with its count. An empty group doesn't show. Within a group: most recently opened first; books not opened by title.

- Each book is a card: a cover, title, author, and a button that opens it. All cards have the same size and the same parts in the same places. A long title takes two lines, then is cut.
- **Continue** on a book in progress opens it where you left off ([feature 7](#7-reader)). **Start** on any other: a finished book opens on its Finished card.
- A book in progress: also its progress, as a bar and a percentage, and its time left ([feature 6](#6-timing)). A book not opened: its reading time. A finished book: when it was last opened, such as "9 days ago". Times are in whole minutes, rounded up.
- Own books: rename, and delete with a confirmation.

Rationale: The button's word says whether you're in the middle of the book. A finished book says Start because its Finished card is where you start over. Groups, colours and the bar tell books in progress from the rest at a glance. Same-sized cards with little text are quicker to scan than rows of details (#101). Seconds don't help in choosing a book.

#### Book details

Tapping a card anywhere but its buttons opens a popup: a large cover, status, title, author, a built-in book's one-line summary and genres, and the button that opens the book. In between: progress and time left for a book in progress, the reading time for one not opened, and when it was last opened. An own book can be renamed or deleted from here too.

Rationale: The summaries made the list hard to scan (#101).

#### Covers

Drawn by the app, not taken from the EPUB: a pattern, colours and lettering, picked by the book's ID ([ADR 0012](docs/adr/0012-know-each-book-by-the-sha-256-of-its-words.md)) from those for its genre, or from a general set when it has none. A book keeps its pattern and colours. A title too long for its lettering gets narrow letters, so a rename can change those.

Rationale: They tell books apart by sight (#101). Pasted texts have no cover, and the built-in books come without their pictures ([Editions](#editions)).

#### Library filters

Three: all books, built-in only, own only. The built-in books' filter is labelled **Public**. Exactly one is on; all books at first. Kept while you read a book and come back. A reload resets to all books.

Rationale: Three choices, one always on: plainly shows what the list holds. **Public**: free for anyone, as public-domain books are, without naming a genre, so a non-classic fits too. Not stored with the settings: no reason recorded.

#### Saving progress

Saved:

- on pause, and at each move while paused
- on leaving the reader
- when the app goes to the background
- every 2 seconds while playing

Rationale: A backgrounded app can be closed without warning. Target: a reopened book at most 5 seconds of reading behind. 2 seconds leaves room for a write in flight and a late timer.

#### Progress and time left

Both measure the reading flow ([feature 2](#2-import-epub-files)): 0% at its first word, 100% at the Finished card. Progress: the flow's words before the position ÷ the flow's words. A position in a skipped part counts as 0% before the flow, 100% after it, and inside the flow as the flow's next word.

Rationale: The simplest rule that keeps progress moving forward through a book.

#### Positions survive updates

Stored by section, paragraph and word. If a later version splits words differently, you land in the same paragraph ([ADR 0008](docs/adr/0008-store-reading-positions-with-the-book.md)).

Rationale: Splitting rules will change as timing gets tuned.

### 5. Single-word display

One word at a time. Each word's focus letter is highlighted and lands on the same spot every time.

Rationale: Spritz's 2014 layout, copied by open-source readers such as [speedread](https://github.com/pasky/speedread). A reader's eyes land "between the beginning and middle of the word" ([The Conversation, 2014](https://theconversation.com/spritz-and-other-speed-reading-apps-prose-and-cons-24467)).

#### Focus letter

Set by the word's letter count. Only letters and digits count, not quotes or other punctuation. An accented letter counts, and is highlighted, as one letter, however it is encoded.

| Letters | Focus letter |
| ------- | ------------ |
| 1       | 1st          |
| 2–5     | 2nd          |
| 6–9     | 3rd          |
| 10–13   | 4th          |

Words over 13 letters are split first ([Long words](#long-words)).

Rationale: The convention's rows, as in speedread's [`find_ORP`](https://github.com/pasky/speedread/blob/375214f3dcff0082770f26b3e503ac299a41c6d4/speedread#L93-L98). speedread counts punctuation too; Readalez doesn't, so a quote mark doesn't move the focus letter.

#### Fixed spot

The focus letter lands on the focus point, 44% of the way across the word frame. A thin line above and below the frame, each with a short tick at the focus point.

Rationale: The eyes never move. Left of centre: most of a word sits right of its focus letter. 44% because at 40%, words still sat a little too far left on the iPhone (#102). Further right leaves less room for long words: at 44%, "comprehension" fits a 375-px-wide screen up to a text size of 36.6 px in the dev container's wide system font, just over the default 36 px ([Open questions](#open-questions)).

#### Highlight

The focus letter in the highlight colour, red by default; the rest of the word in the text colour. Settings:

- Highlight off: the focus letter takes the text colour and stays in place.
- Highlight colours: red, orange, green and blue. Each has at least 3:1 contrast against the background.

Rationale: Some readers find the colour distracting; colour-blind readers need a choice. 3:1: WCAG's minimum contrast for large text ([WCAG 2.2, 1.4.3](https://www.w3.org/TR/WCAG22/#contrast-minimum)). Orange, green and blue come from Okabe and Ito's palette, as R's `palette.colors()` gives it ([`colorstuff.R`](https://github.com/wch/r-source/blob/9d4d050fd05937ab12058d9d4f66b9ed1b28a595/src/library/grDevices/R/colorstuff.R#L277-L281)).

#### Long words

A word over 13 letters shows as chunks of at most 13 letters, each with its own focus letter:

- Cut first at its own hyphens, or at a web address's slashes and dots.
- Only as many cuts as needed: "twenty-seven-year-old" shows "twenty-seven-", then "year-old".
- A chunk still over 13 letters: cut into the fewest even chunks.
- Every chunk but the last ends with a hyphen, unless it already ends with a hyphen, slash or dot.

Rationale: 13 letters fit the word frame at the largest text size ([Text size](#text-size)). Cutting at a hyphen only while a chunk is too long gives fewer, fuller flashes, as SpritzerTextView does ([`Spritzer.java`](https://github.com/andrewgiang/SpritzerTextView/blob/8c5dd53843a6d6525d7faa7a4be9b69ee294142e/lib/src/main/java/com/andrewgiang/textspritzer/lib/Spritzer.java#L213-L268)).

#### Words

Text between spaces, with its punctuation attached.

- Hyphenated words and numbers stay whole: "well-known", "1,000.50".
- Words joined by an unspaced dash split after the dash, where both sides have a letter or digit: "yes—no" shows "yes—", then "no".
- Also dashes: `--`, `―`, `⸺`, `⸻`. An en dash (`–`) doesn't split: "1914–1918" stays whole. A spaced en dash pauses as a dash ([feature 6](#6-timing)).
- A piece with no letters or digits doesn't show on its own. A spaced dash or ellipsis joins the word before, with its space ("paused —").
- A line of only symbols, such as `* * *`: a scene break, ending a paragraph.
- Joined to the word after: opening quotes and brackets, `¿`, `¡`, and a symbol with no word before it, such as a dialogue dash opening a paragraph ("« Bonjour »", "— Привет,").
- `&` shows as a word.

Rationale: Spaces keep the text as written. An opening mark belongs to the word it opens, as in French, Spanish and Russian dialogue.

#### Text size

Five sizes: 24, 28, 32, 36 and 40 px, with 36 by default. The largest is the largest at which a 13-letter word such as "comprehension" fits a 375-px-wide screen in portrait. A word that still doesn't fit shrinks while it shows; never clipped.

Rationale: No reason recorded for 375 px ([Open questions](#open-questions)). rsvp-speed-reader offers four sizes, from ×0.85 to ×1.45 of its default ([`reader.js`](https://github.com/valentinbayard/rsvp-speed-reader/blob/3e27123cebbcdee7b3988ddbe05ea52858f44a2c/web/reader/reader.js#L749)). Its default, `clamp(30px, 9.5vw, 58px)` ([`reader.css`](https://github.com/valentinbayard/rsvp-speed-reader/blob/3e27123cebbcdee7b3988ddbe05ea52858f44a2c/web/reader/reader.css#L29-L30)), comes to 35.6 px on a 375-px screen.

### 6. Timing

Each word shows for a time set by the speed, plus pauses at punctuation, sentence ends, paragraph ends and headings. Chapter titles show as words; reading runs on into the next chapter without stopping.

#### Speed

100 to 1,000 words per minute, in steps of 10. Every book opens at the default speed, 300 until changed in Settings ([feature 8](#8-settings)). The reader's slower and faster change the speed until you leave the book. A change takes effect from the next word. The speed is the base speed: an ordinary word shows for 60,000 ÷ wpm milliseconds, 200 ms at 300 wpm. Pauses add to it, so the real average runs below the setting.

Rationale: No reason recorded for the range. A default speed gives Settings a job the reader's buttons don't do: if those buttons also changed the stored speed, the setting would only repeat them. Keeping the last speed instead: [roadmap](docs/roadmap.md#keep-the-last-speed). Base speed: the convention of other Spritz-style readers, as in Speeedy's [`msPerWord`](https://github.com/sami-29/speeedy/blob/028caa2d41eebb8c54309e4eebfb06f253ccc9f9/src/services/rsvp-engine.ts#L417), and close to speedread's [`$wordtime`](https://github.com/pasky/speedread/blob/375214f3dcff0082770f26b3e503ac299a41c6d4/speedread#L51-L54).

#### Starting values

| A word that…                                                       | Shows for                             |
| ------------------------------------------------------------------ | ------------------------------------- |
| is ordinary                                                        | 1×                                    |
| has 8 or more letters                                              | 1.3×                                  |
| ends with `,` `;` `:` a dash or a closing bracket                  | 1.5×                                  |
| ends a line of verse                                               | 2×                                    |
| ends a sentence (`.` `!` `?` `…`, also when closing quotes follow) | 2×                                    |
| ends a paragraph or a heading, or comes right before a heading     | 5×                                    |
| is the first after you press play or jump                          | the larger of 1.5× and its usual time |

- Of the punctuation rows, only the largest applies.
- The long-word factor multiplies it: a long word ending a sentence shows for 2.6×.
- Each chunk of a long word: timed by its own length, with the punctuation pauses on the last chunk. The hyphen added at a split isn't a dash.

Rationale: Sentence and clause pauses are close to Speeedy's pause multipliers, 2× and 1.4× ([`getPauseMultiplier`](https://github.com/sami-29/speeedy/blob/028caa2d41eebb8c54309e4eebfb06f253ccc9f9/src/services/rsvp-engine.ts#L615-L643)). Speeedy's default setting raises them to 3× and 1.8× ([`defaults.ts`](https://github.com/sami-29/speeedy/blob/028caa2d41eebb8c54309e4eebfb06f253ccc9f9/src/services/defaults.ts#L23), [where it's applied](https://github.com/sami-29/speeedy/blob/028caa2d41eebb8c54309e4eebfb06f253ccc9f9/src/services/rsvp-engine.ts#L420-L422)), but at 3× a sentence end felt like a stop at every sentence (#36). A paragraph end pauses 5×, to leave a clear break to blink (#36). The first word after play needs only 1.5×, since it is already on screen while paused (#36). Final values: [Open questions](#open-questions).

#### Abbreviations

- No sentence pause, unless it ends a paragraph: abbreviations that rarely end a sentence, such as titles, initials ("J. R. R."), "Mr.", "Dr.", "e.g.", French "M.", German "z. B.", Polish "np.".
- Abbreviations that often end a sentence, such as "etc." and "U.S.": end one when the next word starts with a capital letter. Pausing at every "etc." or never pausing at one both read wrong.
- Known gaps: [docs/known-issues.md](docs/known-issues.md#timing).

Rationale: The simplest form of what sentence splitters such as [pySBD](https://github.com/nipunsadvilkar/pySBD) and [NLTK's Punkt](https://www.nltk.org/api/nltk.tokenize.punkt.html) do with abbreviations.

#### Languages

Languages whose words can be shown one at a time with a highlighted letter: alphabets close to the Latin one. Their quote marks and punctuation count as punctuation; `;` after a Greek word is a question mark. Tuned on English first.

Rationale: Features [5](#5-single-word-display) and [6](#6-timing) cut words at spaces and show them left to right; scripts that don't fit are [Out of scope](#out-of-scope-for-v1). The built-in books are in English.

#### No drift, no skipped words

Words follow a fixed schedule, so small timer delays don't add up. A device that falls behind slows reading rather than skip a word: every word is on screen for at least one refresh.

#### Time left

For the chapter and the book, at the current speed, from the same rules as the words' times, apart from [the pause after play](docs/known-issues.md#time-left-leaves-out-the-pause-after-play). In the library: at the default speed.

### 7. Reader

The screen where a book plays, one word at a time, in the word frame.

#### Layout

From top to bottom: the way back to the library and to the chapter list, the controls, the word frame with space above and below it, the chapter's text while paused, the progress bar and time left. On a phone in landscape, the controls move up into the top row. Nothing moves on play or pause.

Rationale: The space keeps other content from crowding the word. Controls under the chapter's text are easy to miss at the bottom of the screen, though other readers put them there ([rsvp-speed-reader](https://github.com/valentinbayard/rsvp-speed-reader/blob/3e27123cebbcdee7b3988ddbe05ea52858f44a2c/web/reader/reader.css), [Speeedy](https://github.com/sami-29/speeedy/blob/028caa2d41eebb8c54309e4eebfb06f253ccc9f9/src/components/rsvp-reader.ts)). In landscape, the move leaves more height for the text.

#### Controls

- Tapping the word frame plays or pauses.
- One row of buttons, also while playing: slower and faster, by 10 wpm, either side of the current speed; previous sentence and next sentence. A screen too narrow for one row shows two.
- Holding slower or faster keeps changing the speed until you let go.
- Previous sentence: to the start of the sentence on screen; already at its start, to the start of the sentence before.
- Next sentence: to the start of the next sentence.
- Desktop: Space plays or pauses; ← and → move to the previous and next sentence; ↑ and ↓ change the speed.

Rationale: One big tap target suits a phone. One row leaves more of the screen to the text than two. Holding saves many taps, as on iPhone, where [`UIStepper`'s `autorepeat`](https://developer.apple.com/documentation/uikit/uistepper/autorepeat) is on by default. Previous sentence goes to the sentence start because play resumes at the word on screen, not the sentence start ([Resume where you left off](#resume-where-you-left-off)).

#### Resume where you left off

Play after a pause, or in a book just opened, starts at the word on screen. Where play resumes and where previous sentence goes are both planned as settings ([roadmap](docs/roadmap.md#reader-layout-options)).

Rationale: The paused view already shows the sentence and lets you pick any word; a jump to the sentence start on play would get in the way.

#### Paused view

The current word stays in the word frame. Below it, the chapter's text, scrollable, with the current word marked. Tapping a word shows it in the word frame. A tap only moves: play stays with the word frame and Space, so a second tap on the word doesn't play.

Rationale: Helps you recover a lost thread. No reason recorded for a second tap not playing.

#### Chapter list

The chapters and every skipped part, including the notes and the publishing paperwork. Skipped entries marked as skipped; the current entry highlighted. Tapping an entry jumps to its start, paused. A part missing from the book's table of contents gets an entry titled with its first paragraph, cut as a pasted title is ([feature 1](#1-add-text-by-pasting)).

#### Progress bar

Draggable, over the reading flow. Letting go moves to the start of the nearest sentence. While playing: on screen, dimmed and locked; draggable only while paused.

Rationale: A drag while playing would move the place mid-reading.

#### Time left in the reader

The chapter's and the book's ([feature 6](#6-timing)), only while paused, in minutes and seconds (`h:mm:ss` from an hour).

Rationale: Seconds, so a chapter's time left can be checked with a stopwatch to within 2%. Hidden while playing: it draws attention from the words.

#### What a chapter is

For the paused view and the chapter's time left:

- From one chapter-list entry to the next, at any depth, so the deepest entry wins.
- Every part, skipped or not, also starts a chapter, so a chapter is wholly in or out of the flow.
- Before the first entry: from the start of the book.
- No chapter list, as in pasted text: the whole text is one chapter.
- A chapter can span the book's files.

Rationale: KOReader's rule ([readertoc.lua](https://github.com/koreader/koreader/blob/a3ebf281fc19483173b48e71b39ee5e949833385/frontend/apps/reader/modules/readertoc.lua#L598-L608)). A file can hold many chapters: Gutenberg's _Moby Dick_ has 135 chapters in 11 files ([fixtures](tests/fixtures/epub/README.md)).

#### Finished card

After the reading flow's last word. The book is marked finished.

- Shows: the reading flow's word count (no license or notes), and your total reading time and real average speed over all the book's reading sessions ([feature 10](#10-reading-sessions)), second reads included.
- Offers: back to the library, or start over. Starting over goes to the flow's first word, paused, and unmarks the book as finished.
- Keys do nothing while it shows.
- Word count: runs of text between spaces, so "yes—no" counts once.

Rationale: Counting between spaces is the simplest count. It needn't match the words shown exactly. The total covers every read, as KOReader's "Total time spent on this book" does ([`main.lua`](https://github.com/koreader/koreader/blob/a3ebf281fc19483173b48e71b39ee5e949833385/plugins/statistics.koplugin/main.lua#L1636)).

#### Pausing by itself

Reading pauses when the app goes to the background, the screen locks or the tab is hidden. It never resumes on its own.

#### Screen awake

The screen stays on while words play; once paused, it can lock as usual.

### 8. Settings

Reached from the settings icon beside the app name in the library. Each change applies and is stored at once.

- default speed ([feature 6](#6-timing))
- highlight colour, or off ([feature 5](#5-single-word-display))
- text size ([feature 5](#5-single-word-display))
- pause tuning ([feature 11](#11-pause-tuning))
- backup file export and import ([feature 9](#9-backup-file))
- delete all data
- About ([feature 13](#13-about-privacy-and-licenses))

Rationale: Settings also holds actions for the whole app, such as delete all data and the backup file, which don't belong in the middle of a book; the reader already changes the speed. rsvp-speed-reader puts its display settings in a sheet inside the reader instead ([`reader.js`](https://github.com/valentinbayard/rsvp-speed-reader/blob/3e27123cebbcdee7b3988ddbe05ea52858f44a2c/web/reader/reader.js#L117)).

#### Sample word

At the top of Settings, and on screen while the settings below it scroll: the word frame with the first word of a short text. It shows each change to the highlight colour and text size at once, and a change to pause tuning from its next word. Tapping it plays the text round and round at the default speed, until tapped again or the default speed changes. The text is a passage from a built-in book, _The Scarlet Pimpernel_. It has every pause in [feature 6](#6-timing)'s table, and long words. Its last word gets a sentence end's pause before the first comes round again, not a paragraph end's.

Rationale: A change shows without opening a book, on the kind of text the app is for. The passage starts with a long word, "Everywhere", so the word at rest shows the colour and size well.

#### Explanations

A ? beside the default speed, the highlight colour, each of pause tuning's sliders and delete all data opens a popup that explains the setting.

Rationale: Explanations under every setting made the screen hard to read.

#### Delete all data

After a confirmation, removes own books, progress, settings and reading sessions. The built-in books stay, as not opened; each is imported again at its next open ([feature 3](#3-built-in-books)).

### 9. Backup file

One file carries own books' text, every book's progress, settings and reading sessions between devices. Export writes it; on iPhone, it can be saved to Files.

#### Import

Merges a backup file into this device. Books match by text, as on one device ([feature 1](#1-add-text-by-pasting)), so the same edition imported on two devices is one book. Books missing here are added. For a book on both, the position from whichever device read it last wins. Sessions are combined without duplicates.

Rationale: A manual sync between iPhone and desktop.

#### Bad files

Not a Readalez backup file, or from a newer version: a message, and nothing changes. Backups carry a format version, so later versions can read older backups.

### 10. Reading sessions

One record per session, on the device. In v1, only the Finished card shows any of it ([feature 7](#7-reader)). Deleting a book keeps its sessions.

Rationale: Stats come after v1, and this way they start with a history.

#### Start and end

- Starts with play.
- Ends when the book is closed, when the app goes to the background or when the Finished card shows. Play after more than 5 minutes without words playing starts a new one.
- Paused time doesn't count as playing time.
- A session with no word read isn't kept.
- Saved whenever the position is ([Saving progress](#saving-progress)).

Rationale: A 5-minute break ends a sitting. Counting only playing time keeps the average speed honest. Ending at the Finished card keeps each session within one read of the book.

#### Words read

- Every word played in a book, each time it plays: re-reads, notes and publishing paperwork too. The [sample word](#sample-word) in Settings doesn't count.
- A word counts when its time is up. Pausing on it and playing on counts it once; moving away from it before then doesn't count it.
- A long word counts once, with its last chunk. Each chunk's letters count when its time is up.

Rationale: The words that went by in the playing time, so the two give the real average speed.

#### What a session holds

| Field                | What it holds                                                                                                                                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Book                 | the book read                                                                                                                                                                                      |
| Start and end        | when play first started, and when words last stopped playing                                                                                                                                       |
| UTC offset           | the device's local time at the start, as minutes ahead of UTC                                                                                                                                      |
| Speeds               | for each speed set while words played: the words read and the playing time at it. A word's time goes to the speed it shows at, and a new speed applies from the next word ([feature 6](#6-timing)) |
| Letters              | the letters and digits of the words read, re-reads included                                                                                                                                        |
| Different words read | the words read, each place in the book counted once                                                                                                                                                |
| Pauses               | how often the reader paused. Stopping by itself doesn't count: in the background, at the end of a skipped part or on the Finished card                                                             |
| Moves                | how often the reader moved back, and forward: by sentence, progress bar, chapter list or paused view                                                                                               |
| Progress             | the book's progress at the start, and at the word last on screen or moved to ([feature 4](#4-library))                                                                                             |
| Time left            | the book's time left from that last word, at the speed it showed at and the pause tuning in use                                                                                                    |
| Pause tuning         | the timing values in use ([feature 11](#11-pause-tuning))                                                                                                                                          |
| Finished             | whether it reached the Finished card                                                                                                                                                               |

Total words read, total playing time and the real average speed (words read ÷ playing time) come from the speeds, and aren't kept as well.

Rationale: Stats can't show later what wasn't recorded. The speeds and the pause tuning explain a real speed below the one set. Pauses, moves back and re-reads may show a speed set too high (not checked). No log of each word or tap: it would grow with every word, and need the book's text to make sense.

### 11. Pause tuning

A fold-out after the other settings in Settings, closed until opened. One sentence says what it sets.

- A slider for every value in the timing table ([feature 6](#6-timing)), and one for the long-word threshold. No factor goes below 1×.
- The [sample word](#sample-word) plays with the current values, at the default speed. A change to a value applies from its next word, while it plays.
- Resets them to the defaults.
- Values apply everywhere on this device. Delete all data resets them. A PR that makes tuned values the defaults also updates [feature 6](#6-timing)'s table.

Rationale: Timing feels robotic until tuned by feel on a device, and can feel different to each reader. With the one sample, values are tried at the reader's own speed. Speeedy also keeps its pause sliders in its main settings, under "Advanced timing" ([`settings-panel.ts`](https://github.com/sami-29/speeedy/blob/028caa2d41eebb8c54309e4eebfb06f253ccc9f9/src/components/settings-panel.ts#L168-L194)). Last and closed at first, the sliders stay out of the way of a reader who never tunes. Below 1×, a pause would make a word shorter than an ordinary one.

### 12. Install, offline and updates

#### Install

A full-screen app named Readalez, with its own icon, added through the browser: Safari's Add to Home Screen on iPhone, the install option in Chrome and Edge ([Devices and browsers](#devices-and-browsers)).

#### Offline

After the first visit, the app and every book work offline. The built-in books download with the app, in the background. A band at the top of the library shows how many are saved and asks you to stay online, then says for 5 seconds that the app is ready offline. The 5 seconds count only while the library is on screen, and start again when you come back to it from a book or another app. On later visits, no band. If saving fails, it says so, with a reload to try again.

Rationale: Offline before the built-in books are saved, a book doesn't open, and only the band shows it. The ready message needs no action, so it goes by itself, but not while you can't see it (#101).

#### Updates

Download in the background; apply at a later launch, never while you read.

#### Install tip

On the first visit in iPhone Safari, outside the installed app, a card explains:

- Safari and the installed app keep separate libraries.
- Safari deletes a site's script-writable storage after seven days of Safari use without interaction with the site.

It shows how to add the app to the Home Screen. Once dismissed, it doesn't return.

Rationale: A reader who stays in Safari can lose their books. Web apps added to the Home Screen "are not part of Safari and thus have their own counter of days of use. Their days of use will match actual use of the web application which resets the timer. We do not expect the first-party in such a web application to have its website data deleted." ([WebKit, 2020](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)).

#### Keep the data

The app asks the browser for persistent storage. When it asks: #22's choice.

Rationale: Persistent data "is only evicted, or deleted, if the user chooses to" ([MDN, Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)).

### 13. About, privacy and licenses

About shows: version, source code link and its MIT license, privacy note, credits, third-party licenses. Credits: Standard Ebooks for the built-in editions, as a courtesy; Speeedy for any code taken from it ([Licenses of code](#licenses-of-code)). The privacy note says what [Everything stays on the device](#everything-stays-on-the-device) means for the reader's data, and that the web host serving the app's files handles requests as for any website; Readalez adds no logging.

#### No requests to other sites

System fonts; nothing from a CDN. The only outside links are ones you tap: the source code link in About, and the links in [feature 14](#14-where-to-find-books).

#### Licenses

Generated at build time: every bundled dependency, with its license text and any NOTICE file. Allowed licenses: MIT, ISC, BSD-2-Clause, BSD-3-Clause, 0BSD, Apache-2.0, CC0-1.0. Any other fails the build.

Rationale: Readalez can then stay MIT, with every notice shipped.

### 14. Where to find books

A short help note on the Add text screen:

- links to Project Gutenberg and Standard Ebooks;
- the steps to download an EPUB and import it, on iPhone, Android and desktop;
- copyright laws differ between countries, so check your local laws before reading a book.

Readalez itself doesn't check a book's copyright ([known issue](docs/known-issues.md#readalez-doesnt-check-whether-a-book-is-free-to-read-where-you-live)).

Rationale: No catalog in v1, so readers need the way to free books.

## Out of scope for v1

Ideas for after v1: [docs/roadmap.md](docs/roadmap.md). Left out for other reasons:

- **Importing from a web link:** not planned. Needs a server that fetches any page: abuse and copyright trouble.
- **Sync and accounts:** not planned. Need a server holding personal data, so UK GDPR. The backup file covers moving between devices.
- **Accessibility conformance (WCAG):** not a v1 goal; too much work for v1.
- **Right-to-left, Chinese, Japanese and Korean texts:** need a mirrored layout or different word splitting: much more work.

## Legal and licensing

Working assumptions from public sources, not legal advice. Recheck before anything that changes the risk: charging money, adding a server, sync, analytics or a catalog.

### Copyright

Everything Readalez ships is free of copyright: built-in books, test fixtures, sample passages. Imported books stay on the device, so the app distributes nothing else.

Rationale: Everyone who opens the app, or the public repo, gets a copy.

### Built-in books' copyright

Public domain in the US and the UK. Every author and translator died before 1956; `scripts/build-books.ts` checks each one's death year. Translators count as authors here, to be safe.

Rationale: Standard Ebooks says each book is "believed to be in the United States public domain" but "may still be copyrighted in other countries" (each book's `dc:rights`). UK copyright "expires at the end of the period of 70 years from the end of the calendar year in which the author dies" ([Copyright, Designs and Patents Act 1988, section 12(2)](https://www.legislation.gov.uk/ukpga/1988/48/section/12)), so a death in 1955 or earlier means public domain from 2026. Not checked: whether the UK treats a translator as an author.

### Project Gutenberg

Gutenberg's name stays out of the app's name; v1 only links to Gutenberg. Its license pages stay out of the reading flow (features [1](#1-add-text-by-pasting) and [2](#2-import-epub-files)) but stay in the Gutenberg test fixtures.

Rationale: Gutenberg's license, in each of its books: "If you are redistributing or providing access to a work with the phrase “Project Gutenberg” associated with or appearing on the work, you must comply" with its terms (section 1.E.2, read in `tests/fixtures/epub/gutenberg-11-alice-in-wonderland-epub3.epub`). A catalog would bring more of its rules ([roadmap](docs/roadmap.md#public-domain-catalog-and-proxy)).

### Focus-point patents

The fixed focus point ([feature 5](#5-single-word-display)) is what Spritz's patents describe: [US 8,903,174](https://patents.google.com/patent/US8903174B2/en), the related US 9,483,109 and US 10,332,313, and a European family member validated in Spain as ES 2700224 T3. UK coverage: unknown. "Spritz" stays out of the name and the app's text.

Rationale: Low risk for a free, open-source app. Free apps use the design openly, such as the readers in [feature 5](#5-single-word-display).

### Privacy

No personal data collected ([Everything stays on the device](#everything-stays-on-the-device)). Device storage holds only what the features in use need: no consent banner.

Rationale: PECR, the UK's rules on device storage, exempts storage "strictly necessary for the provision of an information society service requested by the subscriber or user" ([PECR, Schedule A1, paragraph 4](https://www.legislation.gov.uk/uksi/2003/2426/schedule/A1)).

### Licenses of code

- Code copied or adapted from Speeedy (`sami-29/speeedy`, MIT) keeps its copyright notice.
- Speeedy's test fixtures are never copied: one is a copyrighted book ([`test-fixtures/01-11-2020-212827The 7 Habits of Highly Effective People.pdf`](https://github.com/sami-29/speeedy/blob/028caa2d41eebb8c54309e4eebfb06f253ccc9f9/test-fixtures/01-11-2020-212827The%207%20Habits%20of%20Highly%20Effective%20People.pdf)).

## How features are checked

A feature's checks live in its tests, which cite it by number, and in its issue until it's built. Kinds:

- **Unit:** unit tests run by `npm run check`, mostly in `src/core` (ADR 0003).
- **E2E:** Playwright against the production build, in Chromium, WebKit with iPhone emulation, and Chromium with Android emulation (ADR 0005).
- **Build:** a check run as part of the build.
- **Review:** by reading the diff. [docs/reviews.md](docs/reviews.md) collects each merged PR's review, to show what the reviews catch.
- **Device:** by hand on the iPhone's installed app and in the desktop browsers ([Devices and browsers](#devices-and-browsers)). #74 lists built features' device checks not yet done; an unbuilt feature's issue lists its own.

## Open questions

- **Final timing values:** set after tuning on a device ([feature 11](#11-pause-tuning)); [feature 6](#6-timing) holds starting values.
- **Speed and size targets:** which ones v1 sets, and at what values (#73).
- **App icon and visual style:** not decided (#174). The library's look is its own until then.
- **Narrowest screen for the largest text size:** [feature 5](#5-single-word-display) uses 375 px, with no recorded reason. In the dev container's Chromium and WebKit, "comprehension" fits a 375-px viewport up to 36.6 px in the system font there, DejaVu Sans, so it shrinks at 40 px. It fits up to 41.1 px in Liberation Sans and 42.3 px in FreeSans. At 360 px, where the `android-small` Playwright project runs, it fits up to 35.1 px in DejaVu Sans (#102). The iPhone's and Android's own fonts: not checked (#74).

## Glossary

One term per thing, in this file, the other docs and the code.

| Term                 | Definition                                                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Backup file          | the file that moves a reader's data between devices ([feature 9](#9-backup-file)).                                                                                                                           |
| Base speed           | the speed in words per minute that sets an ordinary word's time, before pauses ([feature 6](#6-timing)).                                                                                                     |
| Book                 | any text in the library: built-in or own.                                                                                                                                                                    |
| Built-in book        | a book shipped with the app ([feature 3](#3-built-in-books)).                                                                                                                                                |
| Chapter              | from one chapter-list entry to the next ([What a chapter is](#what-a-chapter-is)).                                                                                                                           |
| Chapter list         | the reader's list of a book's chapters and skipped parts (features [2](#2-import-epub-files) and [7](#7-reader)).                                                                                            |
| Chunk                | one flash of a word over 13 letters ([feature 5](#5-single-word-display), Long words).                                                                                                                       |
| Copy-protected       | an EPUB Readalez won't import because a file it reads is encrypted ([feature 2](#2-import-epub-files)).                                                                                                      |
| Default speed        | the speed every book opens at, set in Settings ([feature 6](#6-timing)).                                                                                                                                     |
| Finished card        | shown after the reading flow's last word ([feature 7](#7-reader)).                                                                                                                                           |
| Focus letter         | the letter of a word that lands on the focus point, in the highlight colour ([feature 5](#5-single-word-display)).                                                                                           |
| Focus point          | the fixed spot in the word frame where every focus letter lands ([feature 5](#5-single-word-display)).                                                                                                       |
| Install tip          | the iPhone Safari card on installing to the Home Screen ([feature 12](#12-install-offline-and-updates)).                                                                                                     |
| Library filter       | which books the library lists: all, built-in or own ([feature 4](#4-library)).                                                                                                                               |
| New mark             | the mark on a book just imported ([feature 2](#2-import-epub-files)).                                                                                                                                        |
| Note marker          | a link in the text to a note ([feature 2](#2-import-epub-files)).                                                                                                                                            |
| Own book             | a book the reader added by pasting or importing.                                                                                                                                                             |
| Part                 | a stretch of a book wholly in the reading flow or wholly skipped ([feature 2](#2-import-epub-files)).                                                                                                        |
| Pause tuning         | the fold-out in Settings with a slider for each timing value ([feature 11](#11-pause-tuning)).                                                                                                               |
| Paused view          | the chapter's text under the word frame while paused ([feature 7](#7-reader)).                                                                                                                               |
| Position             | a place in a book, to the word, saved so reading resumes there ([feature 4](#4-library), ADR 0008).                                                                                                          |
| Progress             | how far a position is through the reading flow, 0% to 100% ([feature 4](#4-library)).                                                                                                                        |
| Publishing paperwork | the parts of a book that aren't the author's text, such as cover, copyright and license pages ([feature 2](#2-import-epub-files)). Front matter comes before the reading flow, back matter after.            |
| Reading flow         | what plays from start to finish: the author's text, without paperwork or notes ([feature 2](#2-import-epub-files)).                                                                                          |
| Reading session      | one sitting of reading a book, recorded on the device ([feature 10](#10-reading-sessions)).                                                                                                                  |
| Sample word          | the word frame at the top of Settings that shows each change ([feature 8](#8-settings)).                                                                                                                     |
| Section              | a stretch of a book's stored text: one per file in an EPUB's reading order, plus one for its notes if any; one for a whole pasted text (features [1](#1-add-text-by-pasting) and [2](#2-import-epub-files)). |
| Time left            | how long the rest of a chapter or of the reading flow takes at the current speed ([feature 6](#6-timing)).                                                                                                   |
| Word                 | text between spaces, with its punctuation, cut by [feature 5](#5-single-word-display)'s Words rules; a word over 13 letters shows as chunks.                                                                 |
| Word frame           | where the word shows in the reader ([feature 5](#5-single-word-display)).                                                                                                                                    |

# Brief

You are a graphic designer creating the style of Readalez, a reading app for phones. It teaches fast reading in steps: single words first, later phrases, sentences and guided paragraphs. It may grow into a full reading app with many books, translation, flashcards and narration, so the style must be able to stretch. Don't write brand rules yet. Just keep it in mind.

Find one idea and carry it through everything: colours, letters, shapes, the symbol.

Create something of our own. Don't copy an existing app's design one to one.

Draw one static screen: the reader, paused, at phone size (393 × 852), dark. Keep it minimal. Use the content you were given, all of it. Where things go is up to you.

Add a small strip with the name, the app icon, the colours and the letters.

Look at your own result as a picture, judge it as a designer would, and improve it at least once.

Hand in: the screen and the strip as pictures, their source as one self-contained HTML file, and up to 150 words on the idea, how it could stretch to a flashcard, and each font with its license.

# How to hand in

In your own folder, and nowhere else:

- `index.html`: one self-contained file. It holds an element `id="screen"`, exactly 393 × 852 CSS pixels, and an element `id="strip"`, 786 CSS pixels wide and up to 420 high. Everything is inside the file: fonts as base64, drawings as inline SVG, no links to other files or sites.
- `screen.png` and `strip.png`: made by running `node COMMON/shoot.mjs YOUR_FOLDER`. Open them with the Read tool to look at them.
- `idea.md`: your text, up to 150 words. Write it in plain words, about the design itself. Don't mention these instructions or what you were given.

Fonts: use one installed here (`fc-list`), or download one that is free to ship inside an app, and name its license. The pictures are what gets judged, so they must show the real fonts.

The Edit and Write tools are locked in this session, because the project is being planned. The owner has allowed creating files with shell commands (such as a heredoc) inside your own folder only. Change nothing else, on this computer or online. Work alone: start no other agents.

Reply with one line that says you're done, plus anything that didn't work.

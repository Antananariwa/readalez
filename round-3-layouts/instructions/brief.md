# Brief: a reading screen with a character of its own

Readalez is a phone app that teaches fast reading. It shows a text one big word at a time. When the reader pauses, the text around that word appears too. This screen is the paused one.

You are designing the layout and the controls, in greys. Colour and lettering come in a later round, by other designers.

An earlier round gave screens that were tidy but looked like any other app. They were turned down as too simple and without an identity. One was liked because its controls formed a single object with a spirit of its own. That is the goal here: a stranger who saw this screen once should recognise it again, even in grey.

The character comes from how the controls are built and how they work, not from decoration put around them. An earlier round with big ornamental shapes was turned down as distracting. So: one strong idea, drawn with care, and everything else quiet.

## Fixed

- 393 × 852 CSS pixels, a dark background, and greys only. No colour at all.
- One font for everything: Liberation Sans, in any size and weight.
- **Top left:** Back, or Home.
- **At the top, the book's title with its author below.** The title is larger and brighter, the author smaller and dimmer. One look must tell which is which. A long title may take two lines, so the block has at most three. When a title needs smaller letters, the author shrinks with it, so the title always stays larger.
- **Text above the big word, none below it.** Sentences already read are dimmed, the sentence being read is bright and whole, and the current word is marked in it.
- **The big word** is centred from left to right and stands somewhere around the middle of the screen's height. It's clearly the largest text.
- **The main controls are in the lower half:** slower, faster, the speed, previous sentence, next sentence, and the progress bar. Only Back, the title and the Chapters button may be at the top. Chapters may also be in the lower half.
- Every button is at least 44 × 44 pixels to touch, doesn't cover another, and it's clear what it does.
- Leave the top 59 pixels and the bottom 34 pixels free of text and buttons. The phone's own clock and home bar are there. A background may run through.

## Free

Everything else: shapes, areas, lines, sizes, how the controls join, how the speed or the progress is shown.

## Keep in mind

- People use this every day, often with one thumb. It has to work well after the first surprise.
- While reading, most of this goes away and the big word stays exactly where it is.
- Later the big word becomes a phrase, then a sentence.
- Don't copy another app's or device's design one to one.

You may also see messages from the app's owner about earlier drafts. Where they differ from this brief, follow this brief.

## How to work

1. Sketch at least three clearly different versions of your direction, as quick HTML. Look at each as a picture.
2. Take the one with the strongest character that still reads easily, and finish it.
3. Look at it again as a strict designer who has seen a thousand reading apps. What is ordinary? What is clumsy? What would a person find annoying on the tenth day? Improve it at least twice, and look again each time. Check proportions, spacing and alignment closely.

## How to hand in

In your own folder, and nowhere else:

- `index.html`: one self-contained file with an element `id="screen"`, exactly 393 × 852 CSS pixels. No links to other files or sites. Drawings are inline SVG.
- `long.html`: the same screen with the long title, author and word from `content.md`. Nothing may overlap or be cut.
- `screen.png` and `long.png`: made by running `node COMMON/shoot.mjs YOUR_FOLDER index.html` and the same with `long.html`. Open them with the Read tool to look at them.
- `idea.md`: up to 100 words in plain English. What the idea is, how each control works, and what it costs.

Keep your sketches in your `sketches` folder.

The Edit and Write tools are locked in this session, because the project is being planned. The owner has allowed creating files with shell commands (such as a heredoc) inside your own folder only. Change nothing else, on this computer or online. Don't open the project folder (/workspace) or any other folder in the scratchpad than the common one and your own. Work alone: start no other agents. If something is refused, don't work around it: say so in your reply.

Reply with one line that says you're done, plus anything that didn't work.

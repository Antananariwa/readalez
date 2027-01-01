# Brief: the layout of the reading screen

Readalez is a phone app that teaches fast reading. It shows a text one big word at a time. When the reader pauses, the text around that word appears too. This screen is the paused one.

You are deciding the layout only: what goes where, how big it is, and how the parts relate to each other. Colour, lettering and character come in a later round, by other designers. Your layout is good when it works in plain grey and still gives those designers room.

## Fixed

- 393 × 852 CSS pixels, a dark background, and greys only. No colour at all.
- One font for everything: Liberation Sans, which is installed here.
- The big word is centred from left to right, and stands somewhere around the middle of the screen's height. It doesn't have to be the exact middle.
- The text that was already read stands above the big word. Whether text also stands below it is up to you, unless your direction says so.
- Sentences already read are dimmed. The sentence being read is bright. The current word is marked in the text.
- The buttons are easy to see and to hit: at least 44 × 44 pixels to touch, not covering each other, and it's clear what each one does.
- Everything in `content.md` is on the screen.
- Leave the top 59 pixels and the bottom 34 pixels free of text and buttons. The phone's own clock and home bar are there.

## Free

Everything else. Group, split, stack or align the parts as you like. Lines, areas and shapes are fine where they make the screen clearer. The big word may be as large or small as the layout needs, as long as it's clearly the largest text.

## Keep in mind

- It should look calm and simple. When you're unsure about an element, try the screen without it.
- Other words are longer or shorter than this one. A very long word is made smaller to fit.
- While reading, only the big word and what the reader needs stay on the screen. The word must not jump when the reader pauses.
- Later the big word becomes a phrase, then a sentence.
- Don't copy another app's screen one to one.

You may also see earlier messages from the app's owner about the first round of drafts. Where they differ from this brief, follow this brief.

## How to work

1. Sketch at least three clearly different layouts within your direction, as quick HTML. Look at each as a picture.
2. Take the best one and finish it. Look at it again as a picture, at least once, and improve it by removing, aligning or resizing. Don't add decoration in this step.

## How to hand in

In your own folder, and nowhere else:

- `index.html`: one self-contained file with an element `id="screen"`, exactly 393 × 852 CSS pixels. No links to other files or sites. Drawings are inline SVG.
- `screen.png`: made by running `node COMMON/shoot.mjs YOUR_FOLDER`. Open it with the Read tool to look at it.
- `idea.md`: up to 100 words in plain English. Say where things are and why, what it costs, and which sketches you dropped and why.

Keep your sketches in a `sketches` folder inside your own.

The Edit and Write tools are locked in this session, because the project is being planned. The owner has allowed creating files with shell commands (such as a heredoc) inside your own folder only. Change nothing else, on this computer or online. Work alone: start no other agents. If something is refused, don't work around it: say so in your reply.

Reply with one line that says you're done, plus anything that didn't work.

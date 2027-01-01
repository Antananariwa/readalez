# Brief: give this screen a spirit

Readalez is a phone app that teaches fast reading. It shows a text one big word at a time. When the reader pauses, the text around that word appears too.

The layout is finished and chosen by the app's owner. You are the artist who gives it a theme: colours, lettering, and a few artistic details that make it feel alive and like nothing else. It needs a twist that makes it live. It should be subtle, but different, and never so overdone that it annoys.

This is an experiment. A safe recolouring of the grey screen is a failure, and so is a poster that gets in the way of reading. Aim for something a person falls for quietly, and still enjoys after a hundred evenings.

## What you start from

`base/start.html`, `base/middle.html` and `base/playing.html` beside this file are the grey screen in three states:

- **start:** paused, 4% into the book, in chapter 1 of 18
- **middle:** paused, 62% into the book, in chapter 10 of 18. Chapters 1 to 9 are finished.
- **playing:** only the word and the speed buttons

Copy them into your folder and work on the copies.

## What stays

- Where things are: the title block, the raised sheet with the text, the word, the progress bar above the cross, the cross with its small middle, the times. Each may move or change size by a few pixels if your drawing needs it.
- The big word is centred and in exactly the same place in all three states.
- All words and numbers on the screen. Nothing is added to read.
- It's a dark screen. The text and the word are very easy to read: contrast of at least 7 to 1 for the current sentence and the word, and 4.5 to 1 for text that was already read, except the one fading line at the top. Nothing is drawn behind the text or the word.
- Every button keeps at least 44 × 44 pixels and is still clearly a button. The progress bar still clearly shows how far you are, and has a part that you can drag.
- In the playing state, nothing stands out but the word. The theme is there only as colour and as the shape of the buttons.

## What you can change

Colours, fonts, corners, edges, lines, the outline of the sheet and of the cross, the signs on the buttons, the highlight, the progress bar. You can add small shapes, a line, a texture or a soft gradient where they do something for the whole.

## How to make it good

- **One twist, done beautifully.** Your theme comes with one, usually in the progress bar. Everything else supports it quietly: two or three small echoes at most, such as an edge or a corner. When in doubt, take one away.
- **Draw it by hand, as an illustrator would.** Real curves, uneven spacing, thin and thick. Avoid clip art, emoji, repeated stamps and perfect geometry where nature is meant. Zoom in on your drawing and redraw it until it holds up at twice its size.
- **Colour like a painter.** Choose the darks with as much care as the accents: no plain grey and no plain black. Few colours, well related. Use the theme's palette as given and find its best shades.
- **Stay away from the clichés of your theme.** Quiet and grown-up, not a souvenir.
- **Letters:** choose fonts with a character that suits the theme and that stay comfortable in long texts. Use fonts that are free to ship inside an app, and name each license.

You may also see messages from the app's owner about earlier drafts. They show the taste, but this brief decides.

## How to work

1. Draw the twist on its own first, large, in at least three different ways. Look at each as a picture. Choose.
2. Put it into the screen and find the colours. Look at it.
3. Judge it as a strict art director. Is it lovely, or only decorated? Would it annoy you on the thirtieth day? Is anything clumsy when you zoom in? Improve it at least twice more, and look each time.

## How to hand in

In your own folder, and nowhere else:

- `start.html`, `middle.html`, `playing.html`: each self-contained, with an element `id="screen"`, exactly 393 × 852 CSS pixels. Fonts are embedded as base64, and drawings are inline SVG. No links to other files or sites.
- `strip.html`: self-contained, with an element `id="strip"`, 786 CSS pixels wide and up to 420 high. It shows how the theme carries through the app: the name Readalez in your lettering, an app icon, your colours, and one card of the library (Walden, Henry David Thoreau, 62%, Continue).
- The four pictures, made with `node COMMON/shoot.mjs YOUR_FOLDER start.html`, the same for the others, and `strip.html strip` for the strip. Open them with the Read tool to look at them.
- `idea.md`: up to 100 words in plain English. The idea, the twist and how it changes through the book, what it costs, and each font with its license.

Keep your sketches in your `sketches` folder.

The Edit and Write tools are locked in this session, because the project is being planned. The owner has allowed creating files with shell commands (such as a heredoc) inside your own folder only. Change nothing else, on this computer or online. Don't open the project folder (/workspace) or any other folder in the scratchpad than the common one and your own. Work alone: start no other agents. If something is refused, don't work around it: say so in your reply.

Reply with one line that says you're done, plus anything that didn't work.

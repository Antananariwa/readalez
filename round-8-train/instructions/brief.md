# Brief, round 8: the train

Readalez is a phone app for reading and learning. It shows a text one big word at a time. This is its screen while paused. The layout is finished. You give it its look: colours, letters, a progress bar that is a train, and whatever world you see around it.

Earlier drafts looked copied from one another. You don't get to see them, on purpose. **The background is yours.** What it shows, where it lies, how much of it there is: nobody has an idea in mind that you have to guess. We want a picture with its own spirit, one that only you would have made.

## The train is the progress bar

- A small train on a line. The line is the whole book, and the train's front is the exact place.
- **You see at once that it's a progress bar,** before you see a picture: what's behind the train is clearly done, what's ahead is clearly still to come.
- The train is small, about 60 to 70 px long and 10 to 14 px high, and warmly lit from inside. It's recognisable at real size, and has character.
- When reading starts, the train rides away to the right, out of the screen. That isn't animated yet, but put the whole train in one `<g id="train">`, drawn so that it can leave without a hole behind it.

## What the owner loves, and doesn't

- Purple with warm yellow. Which purple and which yellow is up to you. No other main colours.
- Soft, painted art with a quiet hand. Evening or night, never pitch black.
- Calm, but not sleepy. Small things you discover later.
- Not: flat, round and characterless like an explainer video. Not overdecorated. Not a tourist souvenir. Not a picture first and a tool second.

## What stays

- The layout, all words and numbers, and the size of the buttons. The shapes of sheet and buttons may change a little.
- The big word is in the same spot on both screens.
- No picture behind the text on the sheet (above y = 500).
- Contrast against the worst pixel behind the letters: 7 to 1 for the big word and the current sentence, 4.5 to 1 for other text, except the one fading line at the top.

## Measures

- The screen is 393 x 852 CSS pixels. The bar runs from x = 24 (0%) to x = 369 (100%), near y = 629. So 4% is x = 37.8, and 62% is x = 237.9. At 4%, the train comes in from the left edge of the screen.
- Put an invisible element with `id="place"` on the exact place, for example `<circle id="place" cx="237.9" cy="629" r="1" fill="none"/>` in your SVG.
- The train has an invisible touch area of 44 x 44 or more.

## Files

Start from copies of `base/middle.html` (62%) and `base/start.html` (4%), which are grey. Hand in `middle.html` and `start.html`, each self-contained, with an element `id="screen"`. Drawings are inline SVG, fonts embedded as base64.

- **Letters:** fonts under the SIL Open Font License, comfortable for long texts. `npm pack @fontsource/NAME` in a `fonts` folder of yours downloads one. Keep its license file.
- **Picture:** `node COMMON/shoot.mjs . middle.html` makes the PNG. Look at it with the Read tool.
- **Check:** `node COMMON/check.mjs . middle.html start.html` measures contrast and the exact place. COMMON is this file's folder.
- **`idea.md`:** the idea in two sentences, and the fonts with their licenses.

## How to work

Before you draw, think of three quite different worlds for this train. Drop the one that comes to mind first, since everybody would draw that one. Write all three in `idea.md` in a few words, and draw the one you'd miss most.

Draw it once. Look at your picture, and fix only what's broken: a failed check, a shape nobody would recognise, a bar you don't see at once. Then hand it in. Don't polish. If you drop a version that looks clearly different, keep its picture in `versions/`.

## Rules

- Write only in your own folder. Don't open `/workspace` or any other folder beside yours and COMMON.
- Besides the npm downloads, work offline. Start no other agents.
- If something is refused, don't work around it. Say so in your reply.

Reply in up to five short lines: what you drew, whether the checks pass, and its weakest point.

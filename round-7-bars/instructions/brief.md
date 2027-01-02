# Brief, round 7: a soft scene and a clear progress bar

Readalez is a phone app for reading and learning. It shows a text one big word at a time. This is its screen while paused. The owner has chosen the layout, the colours and the art style. You draw the progress bar and one small, quiet scene.

## Look first

- `ref/22.png` and `ref/22-bar.png`: draft 22. **This is the art style:** painted bands of cloud with blurred edges, a low horizon, tiny silhouettes, few details, low contrast. The sky does most of the work. `ref/22-scene.svg` shows how it was drawn.
- Its weakness: you don't see at once that it's a progress bar.

## The order of importance

1. **A progress bar, seen at once.** Someone who glances at the screen sees how far along the book is before they notice a picture.
2. **The word and the text** stay easy to read.
3. **The scene** comes last. It's small, soft and in the background. You discover it later.

If the scene and the bar compete, take something out of the scene.

## Two kinds of bar

Your message says which one is yours.

- **Normal bar:** a plain, finished progress bar, with a track, a filled part and a round or simple handle. It would work with no scene at all. The scene lies behind it and plays no part in showing the place. It's the same picture at 4% and at 62%. The boat or train in it stands clearly apart from the bar, so nobody takes it for the handle.
- **Styled bar:** the bar belongs to the scene, and the boat or train is its handle. It must still read as a bar: one line from end to end, the part already read clearly bright, the part ahead clearly dim, and the handle the clearest thing on it.

## Style

- **Soft and painted, like 22.** Not flat, round and characterless like an explainer video. Not glossy or full of effects. No big glows, no rain or sparkles over everything.
- **Colours:** violet and warm yellow, as in 22. The colours already on the base screen are 22's. You may shift them a little, such as a bluer violet or a stronger yellow, by editing the screens. No green, no teal, no blue night.
- **Few things.** One or two mountain shapes drawn well beat six. Far things are paler and softer.
- **Shapes with character:** uneven, drawn by hand, recognisable as what they are at real size. A boat has the build of a real boat.
- **Never pitch black,** and never a tourist souvenir: no pagodas, temple gates, dragons, blossom or strings of lanterns.

## Measures

- The screen is 393 x 852 CSS pixels. The bar runs from x = 24 (0%) to x = 369 (100%), near y = 629. So 4% is x = 37.8, and 62% is x = 237.9.
- Put `<circle id="place" cx="237.9" cy="35" r="1" fill="none"/>` in the bar's SVG, on the exact place. It's the middle of a normal handle, or the front of the boat or train.
- At 4%, a boat or train longer than the part already read comes in from the left edge of the screen.
- Contrast is measured against the worst pixel behind the letters: 7 to 1 for the big word, 4.5 to 1 for other text.
- Nothing moves. No picture behind the text sheet (above y = 500).

## Files

Copy `base/middle.html` to your folder as `middle.src.html`, and `base/start.html` as `start.src.html`. Then make:

- `scene-62.svg`, `scene-4.svg`: behind everything, for example `<svg style="left:0;top:500px" width="393" height="352" viewBox="0 500 393 352">`. They may be empty SVGs if all your drawing is in the bar. A normal bar uses the same scene in both.
- `bar-62.svg`, `bar-4.svg`: `<svg role="slider" tabindex="0" aria-label="Place in the book" aria-valuemin="0" aria-valuemax="100" aria-valuenow="62" style="left:0;top:594px" width="393" height="64" viewBox="0 0 393 64">`. With an invisible touch area of 44 x 44 on the handle.
- Each `id` in an SVG is unique on the page.

`node COMMON/build.mjs .` puts them together and makes `middle.png` and `start.png`. Look at them with the Read tool. `node COMMON/check.mjs . middle.html start.html` measures contrast and the exact place. COMMON is this file's folder.

## One pass

Draw it once, in the way you find best, and hand it in. Look at your picture, and fix what's broken: a failed check, a shape nobody would recognise, a bar you don't see at once. Then stop. Don't polish, and don't add details to improve it. The owner gives the notes.

If you drop a version that looks clearly different, keep its picture in `versions/` under a name of a few words.

## Rules

- Write only in your own folder. Don't open `/workspace` or another designer's folder.
- Work offline and alone: no web, no other agents.
- If something is refused, don't work around it. Say so in your reply.

Reply in up to five short lines: what you drew, whether the checks pass, and what you see as its weakest point.

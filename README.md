# Design drafts

Drafts for the reading screen of Readalez, one folder per round. What was chosen and why is in [issue #174](https://github.com/Antananariwa/readalez/issues/174).

This branch only stores files. It shares no history with `main` and is never merged. Nothing here is part of the app.

| Folder | Content |
| --- | --- |
| [round-1-looks](round-1-looks) | Six looks, A to F |
| [round-2-layouts](round-2-layouts) | Layouts 1 to 4, in greys |
| [round-3-layouts](round-3-layouts) | Layouts 5 to 10, in greys |
| [round-4-cross](round-4-cross) | The cross refined, layouts 11 to 21, and the sketch that led to 20 and 21 |
| [round-5-themes](round-5-themes) | Themes 22 to 27, on layout 21 |
| [round-6-scenes](round-6-scenes) | Scenes 28 to 31, each in three placements, with their rough versions |
| [round-7-bars](round-7-bars) | Drafts 32 to 35: a boat and a train, each with a normal and a styled progress bar |
| [round-8-train](round-8-train) | Drafts 36 to 41: the train as the progress bar, each in a world its designer chose |
| [round-9-whole-train](round-9-whole-train) | Drafts 42 to 44: draft 22's own drawing, with the whole train as the progress bar |

## In each folder

- `page/`: all drafts of the round side by side, with comments. Download the folder and open `index.html`.
- One folder per draft: its pictures, its source as HTML and, except in round 4, the idea behind it in `idea.md`. Round 7 has no `idea.md`.
- Rough sketches of the progress bar, for themes 22 and 26: `sketches/bar-sketches.png`, and for scene 31: `sketches/bar-ideas.png`.
- In round 6, `sketch.png` is the rough version of the whole screen. `prompt.md` has the two prompts that the draft's designer got.
- In round 7, `prompt.md` has the designer's one prompt, and `source/` the drawings before they're put into the screen. There are no rough versions.
- In round 8, `prompt.md` has the designer's one prompt, and `source/` the script that draws the screens. A dropped version of draft 37 is in `37/versions/`.
- Round 9 had no separate designers, so it has no prompts. `source/` is draft 22's drawing script with the train changed: `make.mjs` writes the screens and `page.mjs` the page.
- `instructions/`: what the designers, who were AI agents, were told. Two sentences that quoted feedback are reworded. What each one was told on top is on the round's page.

In round 2, the designers worked under the letters A to D. They became layouts 1 to 4.

## Fonts

The drafts of rounds 1, 5, 6, 7, 8 and 9 have fonts. All are under the SIL Open Font License 1.1, and `font-licenses/` has each font's license.

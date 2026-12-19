// The tuning screen's sample (SPEC.md feature 11): the opening of chapter II
// of Lewis Carroll's Alice's Adventures in Wonderland, from the built-in
// book. It has headings, verse, clause ends, sentence ends and long words,
// so every timing value shows in it. tests/builtInBooks.test.ts checks it
// against the book.

import type { Section } from "./text.ts";

export const TUNING_SAMPLE: Section = {
  paragraphs: [
    { kind: "heading", text: "II" },
    { kind: "heading", text: "The Pool of Tears" },
    {
      kind: "prose",
      text: "“Curiouser and curiouser!” cried Alice (she was so much surprised, that for the moment she quite forgot how to speak good English); “now I’m opening out like the largest telescope that ever was! Goodbye, feet!” (for when she looked down at her feet, they seemed to be almost out of sight, they were getting so far off). “Oh, my poor little feet, I wonder who will put on your shoes and stockings for you now, dears? I’m sure I shan’t be able! I shall be a great deal too far off to trouble myself about you: you must manage the best way you can;—but I must be kind to them,” thought Alice, “or perhaps they won’t walk the way I want to go! Let me see: I’ll give them a new pair of boots every Christmas.”",
    },
    {
      kind: "prose",
      text: "And she went on planning to herself how she would manage it. “They must go by the carrier,” she thought; “and how funny it’ll seem, sending presents to one’s own feet! And how odd the directions will look!",
    },
    {
      kind: "verse",
      lines: [
        "Alice’s Right Foot, Esq.",
        "Hearthrug,",
        "Near the Fender,",
        "(With Alice’s Love).",
      ],
    },
    { kind: "prose", text: "Oh dear, what nonsense I’m talking!”" },
  ],
};

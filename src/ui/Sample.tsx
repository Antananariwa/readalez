// A sample in the reader's word frame: the sample word in Settings (SPEC.md
// feature 8) and the tuning screen's passage (feature 11).

import type { Timing } from "../core/durations.ts";
import type { Flow } from "../core/readingFlow.ts";
import { usePlayback } from "./usePlayback.ts";
import WordFrame from "./WordFrame.tsx";

interface Props {
  timing: Timing;
  flow: Flow;
  wpm: number;
  hint: string;
}

/**
 * The word frame, which tap plays and pauses at `wpm`. It plays round and
 * round, the first word straight after the last. A new `timing` applies from
 * the next word.
 */
export default function Sample({ timing, flow, wpm, hint }: Props) {
  const { index, playing, toggle } = usePlayback(
    timing,
    0,
    false,
    flow,
    wpm,
    true,
  );
  return (
    <section className="sample" aria-label="Sample">
      <WordFrame
        word={timing.words[index]!}
        playing={playing}
        onToggle={toggle}
      />
      <p className="sample-hint">{hint}</p>
    </section>
  );
}

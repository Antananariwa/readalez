import { useState } from "react";
import { DEFAULT_TIMING, type TimingValues } from "../core/timingValues.ts";
import { TIMING_KEYS, TIMING_LIMITS, timingText } from "../core/tuning.ts";
import Help from "./Help.tsx";

interface Props {
  timing: TimingValues;
  /** The default speed, which Copy values gives with the values. */
  wpm: number;
  onChange: (timing: TimingValues) => void;
}

/**
 * Each slider's label, what follows its value, and what its ? explains
 * (SPEC.md feature 6, Starting values).
 */
const SLIDERS: Record<
  keyof TimingValues,
  { label: string; unit: string; help: string }
> = {
  longWordLetters: {
    label: "Long word from",
    unit: " letters",
    help: "A word with at least this many letters counts as a long word. A word over 13 letters shows in chunks, each counted on its own.",
  },
  longWord: {
    label: "Long word",
    unit: "×",
    help: "How long a long word shows, as a multiple of an ordinary word's time. A long word before a pause gets both: the two multiply. At 1×, long words take no extra time.",
  },
  clause: {
    label: "Clause end: , ; : dash bracket",
    unit: "×",
    help: "How long a word ending with a comma, semicolon, colon, dash or closing bracket shows, as a multiple of an ordinary word's time.",
  },
  verseLine: {
    label: "Verse line end",
    unit: "×",
    help: "How long the last word of a line of verse shows, as a multiple of an ordinary word's time. Only EPUB books mark verse; pasted text has none.",
  },
  sentence: {
    label: "Sentence end",
    unit: "×",
    help: "How long the last word of a sentence shows, as a multiple of an ordinary word's time.",
  },
  paragraph: {
    label: "Paragraph end or heading",
    unit: "×",
    help: "How long the last word of a paragraph or a heading shows, and the word just before a heading, as a multiple of an ordinary word's time. Where a word ends a sentence too, only the larger pause applies.",
  },
  start: {
    label: "First word after play",
    unit: "×",
    help: "How long the first word shows after you press play or jump, as a multiple of an ordinary word's time. A word that already shows longer keeps its own time.",
  },
};

/**
 * Pause tuning (SPEC.md feature 11): a fold-out at the end of Settings,
 * closed at first, with a slider for each timing value, each with a ? that
 * explains it, then Copy values and Reset pauses.
 * The sample word at the top of Settings plays with the values, and each
 * change applies from its next word.
 */
export default function Tuning({ timing, wpm, onChange }: Props) {
  const [copied, setCopied] = useState<boolean | null>(null);
  const change = (values: TimingValues) => {
    setCopied(null);
    onChange(values);
  };
  const copy = () => {
    const done = () => setCopied(true);
    const failed = () => setCopied(false);
    try {
      navigator.clipboard.writeText(timingText(timing, wpm)).then(done, failed);
    } catch {
      // No clipboard outside a secure context.
      failed();
    }
  };

  return (
    <details className="setting tuning">
      <summary>
        <h2>Pause tuning</h2>
      </summary>
      <p className="tuning-intro">
        Extra time on screen for long words, words before a pause, and the first
        word after play.
      </p>
      {TIMING_KEYS.map((key) => {
        const { min, max, step } = TIMING_LIMITS[key];
        const { label, unit, help } = SLIDERS[key];
        const id = `tuning-${key}`;
        const shown = `${timing[key]}${unit}`;
        return (
          <div className="slider" key={key}>
            <div className="slider-head">
              <label htmlFor={id}>{label}</label>
              <Help id={`${id}-help`} title={label}>
                {help}
              </Help>
              <output htmlFor={id}>{shown}</output>
            </div>
            <input
              id={id}
              type="range"
              min={min}
              max={max}
              step={step}
              value={timing[key]}
              aria-valuetext={shown}
              onChange={(e) =>
                change({ ...timing, [key]: Number(e.currentTarget.value) })
              }
            />
          </div>
        );
      })}
      <div className="tuning-actions">
        <button type="button" className="chip" onClick={copy}>
          Copy values
        </button>
        <button
          type="button"
          className="chip"
          onClick={() => change({ ...DEFAULT_TIMING })}
        >
          Reset pauses
        </button>
        {copied !== null && (
          <p role="status">
            {copied ? "Copied." : "Couldn't copy the values."}
          </p>
        )}
      </div>
    </details>
  );
}

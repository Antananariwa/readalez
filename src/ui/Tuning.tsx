import { useState } from "react";
import { DEFAULT_TIMING, type TimingValues } from "../core/timingValues.ts";
import { TIMING_KEYS, TIMING_LIMITS, timingText } from "../core/tuning.ts";

interface Props {
  timing: TimingValues;
  /** The default speed, which Copy values gives with the values. */
  wpm: number;
  onChange: (timing: TimingValues) => void;
}

/** Each slider's label, and what follows its value. */
const SLIDERS: Record<keyof TimingValues, { label: string; unit: string }> = {
  longWordLetters: { label: "Long word from", unit: " letters" },
  longWord: { label: "Long word", unit: "×" },
  clause: { label: "Clause end: , ; : dash bracket", unit: "×" },
  verseLine: { label: "Verse line end", unit: "×" },
  sentence: { label: "Sentence end", unit: "×" },
  paragraph: { label: "Paragraph end or heading", unit: "×" },
  start: { label: "First word after play", unit: "×" },
};

/**
 * Pause tuning (SPEC.md feature 11): a fold-out in Settings, closed at
 * first, with a slider for each timing value, Copy values and Reset pauses.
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
        Each value sets how long a word stays on screen, as a multiple of an
        ordinary word's time at your speed. A change shows in the sample from
        its next word, and applies to every book on this device.
      </p>
      {TIMING_KEYS.map((key) => {
        const { min, max, step } = TIMING_LIMITS[key];
        const { label, unit } = SLIDERS[key];
        const id = `tuning-${key}`;
        const shown = `${timing[key]}${unit}`;
        return (
          <div className="slider" key={key}>
            <div className="slider-head">
              <label htmlFor={id}>{label}</label>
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

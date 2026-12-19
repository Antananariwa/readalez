import { useMemo, useState } from "react";
import { timeWords } from "../core/durations.ts";
import { readingFlow } from "../core/readingFlow.ts";
import { splitText } from "../core/text.ts";
import { DEFAULT_TIMING, type TimingValues } from "../core/timingValues.ts";
import { TIMING_KEYS, TIMING_LIMITS, timingText } from "../core/tuning.ts";
import { TUNING_SAMPLE } from "../core/tuningSample.ts";
import Sample from "./Sample.tsx";

interface Props {
  timing: TimingValues;
  /** The default speed, which the sample plays at. */
  wpm: number;
  /** Set when the settings couldn't be stored on the device. */
  saveFailed: boolean;
  onChange: (timing: TimingValues) => void;
  onBack: () => void;
}

const WORDS = splitText([TUNING_SAMPLE]);
const FLOW = readingFlow(WORDS);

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
 * The tuning screen (SPEC.md feature 11): the sample passage at the top,
 * timed with the values below it, then a slider for each value, Copy values
 * and Reset. Each change applies from the sample's next word and is stored
 * at once.
 */
export default function Tuning({
  timing,
  wpm,
  saveFailed,
  onChange,
  onBack,
}: Props) {
  const sample = useMemo(() => timeWords(WORDS, timing), [timing]);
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
    <main className="settings">
      <nav className="reader-nav">
        <button type="button" className="back" onClick={onBack}>
          Back
        </button>
      </nav>
      <h1>Tuning</h1>
      {saveFailed && (
        <p className="status" role="status">
          Couldn't save the settings on this device.
        </p>
      )}
      <Sample
        timing={sample}
        flow={FLOW}
        wpm={wpm}
        hint={`Tap to play, at ${wpm} wpm`}
      />
      {TIMING_KEYS.map((key) => {
        const { min, max, step } = TIMING_LIMITS[key];
        const { label, unit } = SLIDERS[key];
        const id = `tuning-${key}`;
        const shown = `${timing[key]}${unit}`;
        return (
          <section className="setting slider" key={key}>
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
          </section>
        );
      })}
      <section className="setting tuning-actions">
        <button type="button" className="chip" onClick={copy}>
          Copy values
        </button>
        <button
          type="button"
          className="chip"
          onClick={() => change({ ...DEFAULT_TIMING })}
        >
          Reset
        </button>
        {copied !== null && (
          <p role="status">
            {copied ? "Copied." : "Couldn't copy the values."}
          </p>
        )}
      </section>
    </main>
  );
}

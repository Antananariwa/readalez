import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { timeLoop } from "../core/durations.ts";
import { readingFlow } from "../core/readingFlow.ts";
import {
  HIGHLIGHTS,
  SAMPLE,
  TEXT_SIZES,
  THEMES,
  type Highlight,
  type Settings as SettingsValues,
  type TextSize,
  type Theme,
} from "../core/settings.ts";
import { splitText } from "../core/text.ts";
import { stepSpeed, type TimingValues } from "../core/timingValues.ts";
import RepeatButton from "./RepeatButton.tsx";
import Tuning from "./Tuning.tsx";
import { usePlayback } from "./usePlayback.ts";
import WordFrame from "./WordFrame.tsx";

interface Props {
  settings: SettingsValues;
  /** Set when the settings couldn't be stored on the device. */
  saveFailed: boolean;
  onChange: (settings: SettingsValues) => void;
  /** Deletes all data; rejects if that failed. */
  onDeleteAll: () => Promise<void>;
  onBack: () => void;
}

const SAMPLE_WORDS = splitText([SAMPLE]);
const SAMPLE_FLOW = readingFlow(SAMPLE_WORDS);

const HIGHLIGHT_NAMES: Record<Highlight, string> = {
  red: "Red",
  orange: "Orange",
  green: "Green",
  blue: "Blue",
  off: "Off",
};

const THEME_NAMES: Record<Theme, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

/**
 * Settings (SPEC.md feature 8): a sample word at the top, then the default
 * speed, pause tuning, the highlight colour, the theme, the text size and
 * Delete all data.
 * Each change applies and is stored at once. A ? beside a setting opens a
 * popup that explains it.
 */
export default function Settings({
  settings,
  saveFailed,
  onChange,
  onDeleteAll,
  onBack,
}: Props) {
  const [confirming, setConfirming] = useState(false);
  const change = (values: Partial<SettingsValues>) =>
    onChange({ ...settings, ...values });

  return (
    <main className="settings">
      <nav className="reader-nav">
        <button type="button" className="back" onClick={onBack}>
          Back
        </button>
      </nav>
      <h1>Settings</h1>
      {saveFailed && (
        <p className="status" role="status">
          Couldn't save the settings on this device.
        </p>
      )}
      {/* A new speed starts the sample again, at that speed. */}
      <Sample key={settings.wpm} wpm={settings.wpm} values={settings.timing} />
      <section className="setting">
        <div className="setting-head">
          <h2>Default speed</h2>
          <Help id="speed-help" title="Default speed">
            Every book opens at this speed. − and + in the reader change it
            until you leave the book.
          </Help>
        </div>
        <div className="speed-row">
          <RepeatButton
            label="Slower"
            onStep={() => change({ wpm: stepSpeed(settings.wpm, -1) })}
          >
            −
          </RepeatButton>
          <span
            className="control-label"
            role="status"
            data-testid="default-speed"
          >
            {settings.wpm} wpm
          </span>
          <RepeatButton
            label="Faster"
            onStep={() => change({ wpm: stepSpeed(settings.wpm, 1) })}
          >
            +
          </RepeatButton>
        </div>
      </section>
      <Tuning
        timing={settings.timing}
        wpm={settings.wpm}
        onChange={(timing) => change({ timing })}
      />
      <section className="setting">
        <div className="setting-head">
          <h2>Highlight colour</h2>
          <Help id="highlight-help" title="Highlight colour">
            The colour of each word's focus letter. Off: the focus letter takes
            the colour of the rest of the word.
          </Help>
        </div>
        <Choices
          label="Highlight colour"
          options={HIGHLIGHTS.map((value) => ({
            value,
            name: HIGHLIGHT_NAMES[value],
            content: (
              <>
                {value !== "off" && (
                  <span
                    className="swatch"
                    style={{ background: `var(--highlight-${value})` }}
                  />
                )}
                {HIGHLIGHT_NAMES[value]}
              </>
            ),
          }))}
          value={settings.highlight}
          onPick={(highlight) => change({ highlight })}
        />
      </section>
      <section className="setting">
        <div className="setting-head">
          <h2>Theme</h2>
        </div>
        <Choices
          label="Theme"
          options={THEMES.map((value) => ({
            value,
            name: THEME_NAMES[value],
          }))}
          value={settings.theme}
          onPick={(theme) => change({ theme })}
        />
      </section>
      <section className="setting">
        <div className="setting-head">
          <h2>Text size</h2>
        </div>
        <Choices<TextSize>
          label="Text size"
          className="text-sizes"
          options={TEXT_SIZES.map((value) => ({
            value,
            name: `${value} px`,
            content: <span style={{ fontSize: `${value / 16}rem` }}>A</span>,
          }))}
          value={settings.textSize}
          onPick={(textSize) => change({ textSize })}
        />
      </section>
      <section className="setting">
        <div className="setting-head">
          <button
            type="button"
            className="danger-button"
            onClick={() => setConfirming(true)}
          >
            Delete all data…
          </button>
          <Help id="delete-help" title="Delete all data">
            Removes your own books, progress and settings from this device. The
            built-in books stay, at 0%. You're asked to confirm first.
          </Help>
        </div>
      </section>
      {confirming && (
        <DeleteDialog
          onCancel={() => setConfirming(false)}
          onDelete={onDeleteAll}
        />
      )}
    </main>
  );
}

/**
 * The sample word: the reader's word frame, which tap plays and pauses at
 * `wpm`. It plays round and round, the first word straight after the last,
 * timed with the tuned `values`. A change to them applies from the next word.
 */
function Sample({ wpm, values }: { wpm: number; values: TimingValues }) {
  const timing = useMemo(() => timeLoop(SAMPLE_WORDS, values), [values]);
  const { index, playing, toggle } = usePlayback(
    timing,
    0,
    false,
    SAMPLE_FLOW,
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
      <p className="sample-hint">Tap to play</p>
    </section>
  );
}

/**
 * Buttons of which exactly one is pressed, like the library's filter chips.
 * `name` labels a button when its `content` isn't plain text.
 */
function Choices<T extends string | number>({
  label,
  options,
  value,
  onPick,
  className,
}: {
  label: string;
  options: { value: T; name: string; content?: ReactNode }[];
  value: T;
  onPick: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      className={className ? `choices ${className}` : "choices"}
      role="group"
      aria-label={label}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="chip"
          aria-pressed={option.value === value}
          aria-label={option.content === undefined ? undefined : option.name}
          onClick={() => onPick(option.value)}
        >
          {option.content ?? option.name}
        </button>
      ))}
    </div>
  );
}

/**
 * A ? button that opens a popup with `children`. The popup is the browser's
 * popover: OK, Escape or a tap outside it closes it. Safari 17, Chrome 114
 * and Firefox 125 have it, and a tap outside closes it on iOS from 18.3:
 * https://github.com/mdn/browser-compat-data/blob/4c803bf945eb4dadf6b39e3b417e895027de9fcb/api/HTMLElement.json
 */
function Help({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <>
      <button
        type="button"
        className="help"
        popoverTarget={id}
        aria-label={`About ${title.toLowerCase()}`}
      >
        <span aria-hidden="true">?</span>
      </button>
      <div id={id} popover="auto" className="help-popover">
        <p>
          <strong>{title}</strong>
        </p>
        <p>{children}</p>
        <button
          type="button"
          className="chip"
          popoverTarget={id}
          popoverTargetAction="hide"
        >
          OK
        </button>
      </div>
    </>
  );
}

/** Asks before Delete all data, and says so if deleting failed. */
function DeleteDialog({
  onCancel,
  onDelete,
}: {
  onCancel: () => void;
  onDelete: () => Promise<void>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // As in the library's BookDialog: no cleanup, since an open dialog
    // leaves the top layer when it's removed.
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const remove = () => {
    setDeleting(true);
    setFailed(false);
    onDelete().catch(() => {
      setDeleting(false);
      setFailed(true);
    });
  };

  return (
    <dialog
      ref={ref}
      className="book-dialog"
      aria-labelledby="delete-all-title"
      onClose={onCancel}
    >
      <h2 id="delete-all-title">Delete all data?</h2>
      <p>
        Your own books, progress and settings are removed from this device. The
        built-in books stay, at 0%.
      </p>
      {failed && <p role="status">Couldn't delete the data on this device.</p>}
      <div className="dialog-actions">
        <button type="button" disabled={deleting} onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="danger"
          disabled={deleting}
          onClick={remove}
        >
          Delete
        </button>
      </div>
    </dialog>
  );
}

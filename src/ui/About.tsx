interface Props {
  onTuning: () => void;
  onBack: () => void;
}

/**
 * About (SPEC.md feature 13), reached from Settings. For now it holds only
 * the way into the tuning screen (feature 11); #23 adds the rest.
 */
export default function About({ onTuning, onBack }: Props) {
  return (
    <main className="settings">
      <nav className="reader-nav">
        <button type="button" className="back" onClick={onBack}>
          Back
        </button>
      </nav>
      <h1>About</h1>
      <section className="setting">
        <button type="button" className="chip" onClick={onTuning}>
          Tuning
        </button>
      </section>
    </main>
  );
}

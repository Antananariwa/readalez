import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { bookId } from "../core/bookId.ts";
import { BUILT_IN_BOOKS } from "../core/builtInBooks.ts";
import { timeWords, type Timing } from "../core/durations.ts";
import { libraryBooks, type BookInfo } from "../core/library.ts";
import {
  findPosition,
  progressTable,
  readingState,
  type ProgressTable,
} from "../core/position.ts";
import { flowStart, readingFlow, type Flow } from "../core/readingFlow.ts";
import {
  recordSessions,
  type ReadingSession,
  type SessionRecorder,
} from "../core/readingSession.ts";
import { DEFAULT_SETTINGS, type Settings } from "../core/settings.ts";
import { splitText, type SplitProgress, type Word } from "../core/text.ts";
import AddText, { type NewText } from "./AddText.tsx";
import { readEpub } from "./importEpub.ts";
import { useOfflineBooks } from "./useOfflineBooks.ts";
import Library, { type LibraryFilter } from "./Library.tsx";
import Reader from "./Reader.tsx";
import SettingsScreen from "./Settings.tsx";
import {
  addBook,
  deleteAllData,
  deleteBook,
  getSessions,
  getText,
  listBooks,
  loadSettings,
  markOpened,
  renameBook,
  saveReading,
  saveSettings,
  type Text,
} from "./storage.ts";

type Screen =
  | { name: "library" }
  | { name: "addText" }
  | { name: "settings" }
  | {
      name: "reader";
      id: string;
      text: Text;
      timing: Timing;
      flow: Flow;
      table: ProgressTable;
      /** The book's reading sessions from before this opening. */
      earlier: ReadingSession[];
      recorder: SessionRecorder;
      start: number;
      startFinished: boolean;
    };

/**
 * Four screens in React state, with no router: the library (home), Add text,
 * Settings and the reader. A reload lands in the library.
 */
export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: "library" });
  /** Read before the first render, so the first screen already uses them. */
  const [settings, setSettings] = useState<Settings>(loadSettings);
  /** Set when the settings couldn't be stored, until the next reload. */
  const [saveFailed, setSaveFailed] = useState(false);
  useLayoutEffect(() => applySettings(settings), [settings]);
  const [books, setBooks] = useState<BookInfo[] | null>(null);
  const [failed, setFailed] = useState(false);
  /**
   * The book just imported, marked New in the library until you leave it or
   * reload (SPEC.md feature 2). Only React state, so a reload clears it.
   */
  const [newId, setNewId] = useState<string | null>(null);
  /** A built-in book being imported on its first open (SPEC.md feature 3). */
  const [opening, setOpening] = useState<{
    id: string;
    progress: SplitProgress;
  } | null>(null);
  /** Set when a built-in book couldn't be opened. */
  const [openFailed, setOpenFailed] = useState(false);
  /**
   * The library's filter chip that's on (SPEC.md feature 4). Kept here so
   * it stays on after reading a book; a reload goes back to All.
   */
  const [source, setSource] = useState<LibraryFilter>("all");
  /** Kept here, so it goes on counting while a book is open. */
  const [offline, hideOffline] = useOfflineBooks();

  const reload = useCallback(() => {
    listBooks().then(
      (list) => {
        // Built-in books show before they're stored (ADR 0011).
        setBooks(libraryBooks(list, BUILT_IN_BOOKS));
        setFailed(false);
      },
      () => setFailed(true),
    );
  }, []);
  useEffect(reload, [reload]);

  /** Times `words` with the tuned values (SPEC.md feature 11). */
  const time = (words: readonly Word[]) => timeWords(words, settings.timing);

  /** Opens `book` where its reading stopped (SPEC.md feature 4). */
  const read = async (
    book: BookInfo,
    text: Text,
    words: readonly Word[] = splitText(text.sections),
  ) => {
    const timing = time(words);
    await markOpened(book.id, Date.now());
    const earlier = await getSessions(book.id);
    setNewId(null);
    const saved = book.reading;
    const flow = readingFlow(timing.words, text.parts);
    const table = progressTable(timing);
    const reader: Screen = {
      name: "reader",
      id: book.id,
      text,
      timing,
      flow,
      table,
      earlier,
      recorder: recordSessions({ id: book.id, timing, table, flow }),
      start: saved
        ? findPosition(timing.words, saved.position)
        : flowStart(flow),
      startFinished: saved?.finished ?? false,
    };
    // A second book clicked while the first was opening doesn't take over the
    // first one's reader.
    setScreen((now) => (now.name === "reader" ? now : reader));
  };

  const back = () => {
    setScreen({ name: "library" });
    reload();
  };

  /**
   * Stores a new book, unless its text is in the library already: that copy
   * is returned instead, with `isNew` false (SPEC.md features 1 and 2).
   */
  const store = async (
    {
      title,
      author,
      sections,
      chapters,
      parts,
      timing: imported,
    }: Omit<NewText, "from">,
    builtIn?: string,
  ): Promise<{ book: BookInfo; isNew: boolean }> => {
    const timing = time(imported.words);
    const flow = readingFlow(timing.words, parts);
    const added: BookInfo = {
      id: bookId(sections),
      title,
      author,
      addedAt: Date.now(),
      // So the library shows 0% and the whole time left at once.
      reading: readingState(
        timing,
        progressTable(timing),
        flowStart(flow),
        false,
        flow,
      ),
      ...(builtIn === undefined ? {} : { builtIn }),
    };
    const book = await addBook(added, { sections, chapters, parts });
    return { book, isNew: book === added };
  };

  /**
   * Opens a built-in book the first time: its EPUB, which the service worker
   * keeps for offline use, goes through the same import as Import EPUB, and
   * the book opens where its reading flow starts (SPEC.md feature 3).
   */
  const openBuiltIn = async (book: BookInfo, slug: string) => {
    setOpenFailed(false);
    setOpening({ id: book.id, progress: { done: 0, total: 1 } });
    try {
      const response = await fetch(
        `${import.meta.env.BASE_URL}books/${slug}.epub`,
      );
      if (!response.ok) throw new Error(`${response.status}`);
      const epub = await readEpub(
        new Uint8Array(await response.arrayBuffer()),
        `${slug}.epub`,
        (progress) => flushSync(() => setOpening({ id: book.id, progress })),
      );
      const { book: stored } = await store(epub, slug);
      setOpening(null);
      await read(stored, epub, epub.timing.words);
    } catch {
      setOpening(null);
      setOpenFailed(true);
    }
  };

  /** Opens a book from the library. */
  const open = (book: BookInfo) => {
    setOpenFailed(false);
    getText(book.id)
      .then((text) => {
        if (text) return read(book, text);
        if (book.builtIn !== undefined) return openBuiltIn(book, book.builtIn);
        back();
      })
      .catch(() => {
        setFailed(true);
        setScreen({ name: "library" });
      });
  };

  if (screen.name === "reader") {
    const { id, timing, table, flow, recorder } = screen;
    return (
      <Reader
        sections={screen.text.sections}
        chapters={screen.text.chapters}
        parts={screen.text.parts}
        flow={flow}
        timing={timing}
        recorder={recorder}
        earlier={screen.earlier}
        start={screen.start}
        startFinished={screen.startFinished}
        wpm={settings.wpm}
        onSave={(index, finished) =>
          saveReading(
            id,
            readingState(timing, table, index, finished, flow),
            recorder.sessions().at(-1),
          )
        }
        onBack={back}
      />
    );
  }
  if (screen.name === "settings") {
    return (
      <SettingsScreen
        settings={settings}
        saveFailed={saveFailed}
        onChange={(next) => {
          setSettings(next);
          if (!saveSettings(next)) setSaveFailed(true);
        }}
        onDeleteAll={async () => {
          await deleteAllData();
          // As on a first visit (SPEC.md feature 8).
          setSettings({ ...DEFAULT_SETTINGS });
          setSaveFailed(false);
          setSource("all");
          back();
        }}
        onBack={() => setScreen({ name: "library" })}
      />
    );
  }
  if (screen.name === "addText") {
    return (
      <AddText
        onBack={() => setScreen({ name: "library" })}
        onSave={async (text) => {
          // A text already in the library is handed back, so Add text can
          // say so (SPEC.md features 1 and 2). A new book opens first where
          // its reading flow starts (#15).
          const { book, isNew } = await store(text);
          if (!isNew) return book;
          if (text.from === "epub") {
            // A new book goes to the library, marked New (SPEC.md feature 2).
            setNewId(book.id);
            back();
          } else {
            await read(book, text, text.timing.words);
          }
          return null;
        }}
        onOpen={open}
      />
    );
  }
  return (
    <Library
      books={books}
      failed={failed}
      newId={newId}
      opening={opening}
      openFailed={openFailed}
      source={source}
      onSource={setSource}
      offline={offline}
      onHideOffline={hideOffline}
      wpm={settings.wpm}
      onAdd={() => {
        setNewId(null);
        setScreen({ name: "addText" });
      }}
      onSettings={() => setScreen({ name: "settings" })}
      onOpen={open}
      onRename={(book, title) => {
        renameBook(book.id, title).then(reload, reload);
      }}
      onDelete={(book) => {
        deleteBook(book.id).then(reload, reload);
      }}
    />
  );
}

/**
 * Applies the theme, the highlight colour and the text size to the page,
 * through attributes and a variable that styles.css reads. index.html sets
 * the theme once before the first paint.
 */
function applySettings({ theme, highlight, textSize }: Settings): void {
  const root = document.documentElement;
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
  root.dataset.highlight = highlight;
  root.style.setProperty("--word-size", `${textSize / 16}rem`);
}

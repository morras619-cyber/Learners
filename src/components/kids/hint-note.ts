/**
 * Was the hint of this practice question opened? A small note in the browser tab, so a refresh does
 * not forget it (the phone does the same: mobile/hintStorage.cjs). One note for each round, so a
 * round opened in between cannot wipe it: the round's random ID, the number of its question on
 * screen, and yes or no. It goes when the round is finished, or with the tab.
 * No note means "unknown", never "no hint": an answer must not look more independent than we know.
 */
const key = (sessionId: string) => `wraggies.hint.v1.${sessionId}`;
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** This tab's storage, or null where the browser does not allow it. */
export function tabStore(): Store | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/** Keep the note; false when it could not be kept (then nothing old stays behind either). */
export function keepHintNote(
  store: Store | null,
  sessionId: string,
  index: number,
  hint: boolean,
): boolean {
  if (!store) return false;
  try {
    store.setItem(key(sessionId), JSON.stringify([index, hint]));
    return true;
  } catch {
    dropHintNote(store, sessionId);
    return false;
  }
}

/** The round is finished: its note is not needed any more. */
export function dropHintNote(store: Store | null, sessionId: string): void {
  try {
    store?.removeItem(key(sessionId));
  } catch {}
}

/** The answer in the note; "none": no note of this round; "unknown": one that does not help. */
function readHintNote(
  store: Store | null,
  sessionId: string,
  index: number,
): boolean | "none" | "unknown" {
  try {
    const text = store?.getItem(key(sessionId)) ?? null;
    if (text === null) return "none";
    const v: unknown = JSON.parse(text);
    return Array.isArray(v) && v[0] === index && typeof v[1] === "boolean" ? v[1] : "unknown";
  } catch {
    return "unknown";
  }
}

/**
 * What an answer to the question that now opens must say about its hint. `justStarted`: the server
 * made this round a moment ago, so nobody can have seen the question before. The browser can bring
 * back an earlier page with this still true, so it only counts while the round has no note yet.
 */
export function hintOnOpening(
  store: Store | null,
  sessionId: string,
  index: number,
  justStarted: boolean,
): boolean {
  const note = readHintNote(store, sessionId, index);
  if (typeof note === "boolean") return note;
  return !(note === "none" && justStarted && keepHintNote(store, sessionId, index, false));
}

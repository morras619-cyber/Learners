/**
 * Was the hint of this practice question opened? A small note in the browser tab, so a refresh does
 * not forget it (the phone does the same: mobile/hintStorage.cjs). One note, for the question on
 * screen: the round's random ID, the question's number, and yes or no. It goes with the tab.
 * No note means "unknown", never "no hint": an answer must not look more independent than we know.
 */
const KEY = "wraggies.hint.v1";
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
    store.setItem(KEY, JSON.stringify([sessionId, index, hint]));
    return true;
  } catch {
    try {
      store.removeItem(KEY);
    } catch {}
    return false;
  }
}

function readHintNote(store: Store | null, sessionId: string, index: number): boolean | null {
  try {
    const v: unknown = JSON.parse(store?.getItem(KEY) ?? "null");
    return Array.isArray(v) && v[0] === sessionId && v[1] === index && typeof v[2] === "boolean"
      ? v[2]
      : null;
  } catch {
    return null;
  }
}

/**
 * What an answer to the question that now opens must say about its hint. `justStarted`: the server
 * made this round a moment ago, so nobody can have seen the question before.
 */
export function hintOnOpening(
  store: Store | null,
  sessionId: string,
  index: number,
  justStarted: boolean,
): boolean {
  const note = readHintNote(store, sessionId, index);
  if (note !== null) return note;
  return !(justStarted && keepHintNote(store, sessionId, index, false));
}

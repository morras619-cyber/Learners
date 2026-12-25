/**
 * The question a child is at in an unfinished practice, and whether its hint was opened, so an
 * answer after closing the app is told to the server as it was. No note means "unknown", never "no
 * hint": the note goes at sign-out, may be unreadable, or was one too many. One entry in the
 * phone's own secure storage, for all sessions together, because that storage cannot list its
 * entries: a practice's part goes when it is finished, and the whole entry when a child signs out
 * or the phone is unlinked.
 * The caller supplies Expo SecureStore, never AsyncStorage.
 */
const KEY = "learners.practice.hints.v1";
/** Before 25 December 2026 each practice had its own entry, which nothing removed. */
const oldKey = (sessionId) => "learners.practice.hints." + sessionId;
/** The storage holds about 2 KB in one entry; more unfinished practices than this is very rare. */
const MOST = 20;
const indexOk = (i) => Number.isInteger(i) && i >= 0;
const read = (raw) => {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};
function createHintStorage(store) {
  const options = { keychainAccessible: store.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
  /** [[session, question, hint opened: 1 or 0], ...], oldest first. Unreadable = no note. */
  const all = async () => {
    const v = read(await store.getItemAsync(KEY, options));
    return Array.isArray(v)
      ? v.filter(
          (x) =>
            Array.isArray(x) &&
            typeof x[0] === "string" &&
            indexOk(x[1]) &&
            (x[2] === 0 || x[2] === 1),
        )
      : [];
  };
  const write = (rows) =>
    rows.length
      ? store.setItemAsync(KEY, JSON.stringify(rows.slice(-MOST)), options)
      : store.deleteItemAsync(KEY, options);
  return {
    /** The note of this practice, { index, hint }, or null: nothing known. */
    async load(sessionId) {
      try {
        const mine = (await all()).find((x) => x[0] === sessionId);
        if (mine) return { index: mine[1], hint: mine[2] === 1 };
        const old = read(await store.getItemAsync(oldKey(sessionId), options));
        const last = Array.isArray(old) ? old.filter(indexOk).at(-1) : undefined;
        return last === undefined ? null : { index: last, hint: true };
      } catch {
        return null;
      }
    },
    /** Only the question the child is at matters: the ones before it are answered. */
    async save(sessionId, index, hint) {
      const others = (await all()).filter((x) => x[0] !== sessionId);
      await write([...others, [sessionId, index, hint ? 1 : 0]]);
      await store.deleteItemAsync(oldKey(sessionId), options);
    },
    async finish(sessionId) {
      const rows = await all();
      const rest = rows.filter((x) => x[0] !== sessionId);
      if (rest.length < rows.length) await write(rest);
      await store.deleteItemAsync(oldKey(sessionId), options);
    },
    async clear() {
      await store.deleteItemAsync(KEY, options);
    },
  };
}
module.exports = { createHintStorage };

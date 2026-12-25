/**
 * Which question of an unfinished practice the child took a hint on, so an answer after closing the
 * app is still told to the server as "with a hint". One entry in the phone's own secure storage,
 * for all sessions together, because that storage cannot list its entries: a practice's part goes
 * when it is finished, and the whole entry when a child signs out or the phone is unlinked.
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
  /** [[session, question], ...], oldest first. Anything unreadable counts as nothing. */
  const all = async () => {
    const v = read(await store.getItemAsync(KEY, options));
    return Array.isArray(v)
      ? v.filter((x) => Array.isArray(x) && typeof x[0] === "string" && indexOk(x[1]))
      : [];
  };
  const write = (rows) =>
    rows.length
      ? store.setItemAsync(KEY, JSON.stringify(rows.slice(-MOST)), options)
      : store.deleteItemAsync(KEY, options);
  return {
    /** The questions of this practice known to have had a hint. */
    async load(sessionId) {
      const mine = (await all()).filter((x) => x[0] === sessionId).map((x) => x[1]);
      const old = read(await store.getItemAsync(oldKey(sessionId), options));
      return [...mine, ...(Array.isArray(old) ? old.filter(indexOk) : [])];
    },
    /** Only the question the child is at matters: the ones before it are answered. */
    async save(sessionId, index) {
      await write([...(await all()).filter((x) => x[0] !== sessionId), [sessionId, index]]);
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

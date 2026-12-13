// Storage adapter: the caller must supply Expo SecureStore, never AsyncStorage.
const KEY = "learners.device.v1";
const validToken = (t) => typeof t === "string" && /^[A-Za-z0-9_-]{32,256}$/.test(t);
function origin(base) {
  const u = new URL(base);
  if (
    u.protocol !== "https:" ||
    u.username ||
    u.password ||
    u.pathname !== "/" ||
    u.search ||
    u.hash
  )
    throw Error("backend_not_configured");
  return u.origin;
}
function createDeviceStorage(store) {
  const options = { keychainAccessible: store.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
  return {
    async load(base) {
      const target = origin(base);
      const raw = await store.getItemAsync(KEY, options);
      if (!raw) return null;
      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        return null;
      }
      return data?.origin === target && validToken(data.token) ? data.token : null;
    },
    async save(base, token) {
      if (!validToken(token)) throw Error("invalid_device_token");
      await store.setItemAsync(KEY, JSON.stringify({ origin: origin(base), token }), options);
    },
    async clear() {
      await store.deleteItemAsync(KEY, options);
    },
  };
}
module.exports = { createDeviceStorage };

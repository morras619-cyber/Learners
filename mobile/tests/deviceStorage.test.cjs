const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createDeviceStorage } = require("../deviceStorage.cjs");
const token = "a".repeat(43);
function fixture() {
  const values = new Map();
  const store = {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: "device-only",
    async getItemAsync(k) {
      return values.get(k) || null;
    },
    async setItemAsync(k, v, o) {
      assert.equal(o.keychainAccessible, "device-only");
      values.set(k, v);
    },
    async deleteItemAsync(k) {
      values.delete(k);
    },
  };
  return { store, values, storage: createDeviceStorage(store) };
}
test("device token persists across adapter instances and is bound to origin", async () => {
  const { storage, store } = fixture();
  await storage.save("https://example.com", token);
  assert.equal(await createDeviceStorage(store).load("https://example.com/"), token);
  assert.equal(await storage.load("https://other.example.com"), null);
});
test("clear removes device token", async () => {
  const { storage } = fixture();
  await storage.save("https://example.com", token);
  await storage.clear();
  assert.equal(await storage.load("https://example.com"), null);
});
test("rejects invalid token and insecure origin", async () => {
  const { storage } = fixture();
  await assert.rejects(storage.save("https://example.com", "bad"));
  await assert.rejects(storage.save("http://example.com", token));
});
test("storage failures propagate rather than falling back to plaintext", async () => {
  const storage = createDeviceStorage({
    async setItemAsync() {
      throw Error("unavailable");
    },
  });
  await assert.rejects(storage.save("https://example.com", token), { message: "unavailable" });
});
test("malformed saved records do not restore a token", async () => {
  const { storage, values } = fixture();
  values.set("learners.device.v1", "{bad");
  assert.equal(await storage.load("https://example.com"), null);
});

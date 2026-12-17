import { afterAll, describe, expect, it } from "vitest";
import {
  clearContentFingerprint,
  storeContentFingerprint,
  storedContentFingerprint,
} from "@/db/content-version";
import { adminDb, testDb } from "@/db/test-helpers";

const db = testDb();
// Only the seed stores the fingerprint, as the schema owner; the website never does. Reading it
// needs no special right, so reads go through the everyday connection.
const owner = adminDb();

describe("content fingerprint storage", () => {
  afterAll(async () => {
    await clearContentFingerprint(owner);
  });

  it("is empty until stored, then reads back exactly", async () => {
    await clearContentFingerprint(owner);
    expect(await storedContentFingerprint(db)).toBeNull();
    const hash = "a".repeat(64);
    await storeContentFingerprint(owner, hash);
    expect(await storedContentFingerprint(db)).toBe(hash);
  });

  it("refuses anything that is not 64 hex characters", async () => {
    await expect(storeContentFingerprint(owner, "x'; DROP SCHEMA app; --")).rejects.toThrow();
    await expect(storeContentFingerprint(owner, "abc")).rejects.toThrow();
  });

  it("leaves curriculum data untouched", async () => {
    const before = await db.question.count();
    await storeContentFingerprint(owner, "b".repeat(64));
    await clearContentFingerprint(owner);
    expect(await db.question.count()).toBe(before);
  });
});

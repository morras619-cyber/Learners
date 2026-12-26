import { afterAll, describe, expect, it } from "vitest";
import {
  clearContentFingerprint,
  storeContentFingerprint,
  storedContentFingerprint,
} from "@/db/content-version";
import { testDb } from "@/db/test-helpers";

const db = testDb();

describe("content fingerprint storage", () => {
  afterAll(async () => {
    await clearContentFingerprint(db);
  });

  it("is empty until stored, then reads back exactly", async () => {
    await clearContentFingerprint(db);
    expect(await storedContentFingerprint(db)).toBeNull();
    const hash = "a".repeat(64);
    await storeContentFingerprint(db, hash);
    expect(await storedContentFingerprint(db)).toBe(hash);
  });

  it("refuses anything that is not 64 hex characters", async () => {
    await expect(storeContentFingerprint(db, "x'; DROP SCHEMA app; --")).rejects.toThrow();
    await expect(storeContentFingerprint(db, "abc")).rejects.toThrow();
  });

  it("leaves curriculum data untouched", async () => {
    const before = await db.question.count();
    await storeContentFingerprint(db, "b".repeat(64));
    await clearContentFingerprint(db);
    expect(await db.question.count()).toBe(before);
  });
});

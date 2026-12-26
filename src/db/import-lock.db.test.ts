/**
 * One curriculum import at a time (founder, 12 December 2026): a second import waits for the
 * first, or stops cleanly without running when the first takes too long.
 */
import { describe, expect, it } from "vitest";
import { Client } from "pg";
import { ImportLockLost, ImportLockTimeout, isPooledAddress, withImportLock } from "./import-lock";
import { testDb } from "./test-helpers";

testDb(); // loads .env and checks TEST_DATABASE_URL points at a test database
const url = process.env.TEST_DATABASE_URL!;
const quiet = () => {};

describe("curriculum import lock", () => {
  it("runs two imports one after the other, never together", async () => {
    const events: string[] = [];
    let releaseFirst!: () => void;
    const firstMayEnd = new Promise<void>((r) => (releaseFirst = r));
    const first = withImportLock(url, async () => {
      events.push("first start");
      await firstMayEnd;
      events.push("first end");
    });
    // Give the first import time to take the lock.
    await new Promise((r) => setTimeout(r, 300));
    const second = withImportLock(
      url,
      async () => {
        events.push("second start");
      },
      { pollMs: 50, log: quiet },
    );
    await new Promise((r) => setTimeout(r, 300));
    expect(events).toEqual(["first start"]);
    releaseFirst();
    await Promise.all([first, second]);
    expect(events).toEqual(["first start", "first end", "second start"]);
  });

  it("gives up without running when the other import takes too long", async () => {
    let releaseFirst!: () => void;
    const firstMayEnd = new Promise<void>((r) => (releaseFirst = r));
    const first = withImportLock(url, () => firstMayEnd);
    await new Promise((r) => setTimeout(r, 300));
    let ran = false;
    await expect(
      withImportLock(
        url,
        async () => {
          ran = true;
        },
        { waitMs: 200, pollMs: 50, log: quiet },
      ),
    ).rejects.toBeInstanceOf(ImportLockTimeout);
    expect(ran).toBe(false);
    releaseFirst();
    await first;
  });

  it("releases the lock when the import fails", async () => {
    await expect(
      withImportLock(url, async () => {
        throw new Error("refused");
      }),
    ).rejects.toThrow("refused");
    expect(await withImportLock(url, async () => "free again", { waitMs: 0 })).toBe("free again");
  });

  it("refuses a pooled address and runs nothing", async () => {
    expect(isPooledAddress("postgresql://u:p@ep-x-pooler.eu-central-1.aws.neon.tech/db")).toBe(
      true,
    );
    expect(isPooledAddress("postgresql://u:p@ep-x.eu-central-1.aws.neon.tech/db")).toBe(false);
    expect(isPooledAddress("postgresql://u:p@aws-0-x.pooler.supabase.com:5432/db")).toBe(true);
    expect(isPooledAddress("postgresql://u:p@db.example.co.za:6432/db")).toBe(true);
    expect(isPooledAddress("postgresql://u:p@db.example.co.za:5432/db")).toBe(false);
    let ran = false;
    await expect(
      withImportLock("postgresql://u:p@ep-x-pooler.example.invalid/db", async () => {
        ran = true;
      }),
    ).rejects.toThrow(/unpooled/);
    expect(ran).toBe(false);
  });

  it("reports a lost lock when the connection is cut during the import", async () => {
    const admin = new Client({ connectionString: url });
    await admin.connect();
    try {
      await expect(
        withImportLock(url, async () => {
          // End the lock's own connection, as a network drop would.
          await admin.query(
            `SELECT pg_terminate_backend(pid) FROM pg_locks
              WHERE locktype = 'advisory' AND pid <> pg_backend_pid()
                AND ((classid::bigint << 32) | objid::bigint) = 21482594420740180`,
          );
          await new Promise((r) => setTimeout(r, 200));
        }),
      ).rejects.toBeInstanceOf(ImportLockLost);
    } finally {
      await admin.end();
    }
  });
});

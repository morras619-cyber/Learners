import { describe, expect, it, vi } from "vitest";
import { checkHealth } from "./health";

type Fake = Parameters<typeof checkHealth>[0];

describe("health check", () => {
  it("is ok when the database answers", async () => {
    const db = { $queryRaw: vi.fn().mockResolvedValue([{ "?column?": 1 }]) } as unknown as Fake;
    expect(await checkHealth(db)).toEqual({ status: "ok", database: "ok" });
  });

  it("says the database is unreachable without any detail, and logs it", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const db = {
      $queryRaw: vi
        .fn()
        .mockRejectedValue(new Error("connect ECONNREFUSED postgresql://u:secret@h/db")),
    } as unknown as Fake;
    const health = await checkHealth(db);
    expect(health).toEqual({ status: "error", database: "unreachable" });
    expect(JSON.stringify(health)).not.toContain("secret");
    expect(String(spy.mock.calls[0][0])).not.toContain("secret");
    spy.mockRestore();
  });

  it("gives up after the time limit", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const db = { $queryRaw: vi.fn(() => new Promise(() => {})) } as unknown as Fake;
    expect(await checkHealth(db, 20)).toEqual({ status: "error", database: "unreachable" });
    spy.mockRestore();
  });
});

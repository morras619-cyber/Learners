import { describe, expect, it, vi } from "vitest";
vi.mock("@/lib/config", () => ({ getConfig: vi.fn() }));
vi.mock("@/db/client", () => ({ getDb: vi.fn() }));
vi.mock("@/db/learner-db", () => ({ getLearnerDb: vi.fn() }));
vi.mock("@/lib/family-device", () => ({ findLearnerSession: vi.fn() }));
import { getConfig } from "@/lib/config";
import { findLearnerSession } from "@/lib/family-device";
import { mobileBearer, mobileJson, mobileLearner } from "./mobile-api";

describe("mobile API boundary", () => {
  it("rejects missing and malformed credentials", () => {
    for (const value of [
      null,
      "",
      "Bearer short",
      "Basic " + "a".repeat(40),
      "Bearer " + "a".repeat(257),
    ])
      expect(mobileBearer(value)).toBeUndefined();
    expect(mobileBearer("Bearer " + "a".repeat(43))).toBe("a".repeat(43));
  });
  it("never caches responses", () => {
    expect(mobileJson({}).headers.get("cache-control")).toBe("no-store");
  });
  it("works in production like everywhere else, still refusing a missing credential first", async () => {
    // One application (founder directive, 22 December 2026): no production-only 404.
    vi.mocked(getConfig).mockReturnValue({ isProduction: true } as ReturnType<typeof getConfig>);
    vi.mocked(findLearnerSession).mockClear();
    const result = await mobileLearner(new Request("https://example.test"));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(401);
    expect(findLearnerSession).not.toHaveBeenCalled();
  });
  it("rejects unknown or expired sessions", async () => {
    vi.mocked(getConfig).mockReturnValue({ isProduction: false } as ReturnType<typeof getConfig>);
    vi.mocked(findLearnerSession).mockResolvedValue(null);
    const result = await mobileLearner(
      new Request("https://example.test", {
        headers: { authorization: "Bearer " + "a".repeat(43) },
      }),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(401);
  });
});

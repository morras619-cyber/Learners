import { describe, expect, it } from "vitest";
import { startOfSaWeek, toMinutes, topicLevel } from "./dashboard";

describe("dashboard rules", () => {
  it("a topic's label is its weakest practised part (cautious)", () => {
    expect(topicLevel([])).toBe("not_started");
    expect(topicLevel(["not_started", "strong"])).toBe("strong");
    expect(topicLevel(["strong", "building_confidence", "strong"])).toBe("building_confidence");
    expect(topicLevel(["strong", "getting_started"])).toBe("getting_started");
  });

  it("weeks start on Monday 00:00 South African time", () => {
    // Thursday 3 Dec 2026, 10:00 SA -> Monday 30 Nov 00:00 SA = Sunday 29 Nov 22:00 UTC
    expect(startOfSaWeek(new Date("2026-12-03T08:00:00Z")).toISOString()).toBe(
      "2026-11-29T22:00:00.000Z",
    );
    // Sunday 23:30 SA still belongs to the week that started the Monday before
    expect(startOfSaWeek(new Date("2026-12-06T21:30:00Z")).toISOString()).toBe(
      "2026-11-29T22:00:00.000Z",
    );
    // Monday 00:30 SA starts a new week
    expect(startOfSaWeek(new Date("2026-12-06T22:30:00Z")).toISOString()).toBe(
      "2026-12-06T22:00:00.000Z",
    );
  });

  it("time is shown in whole minutes, and any practice counts as at least 1", () => {
    expect(toMinutes(0)).toBe(0);
    expect(toMinutes(5_000)).toBe(1);
    expect(toMinutes(150_000)).toBe(3);
  });
});

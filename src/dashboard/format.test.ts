import { describe, expect, it } from "vitest";
import { formatDay, formatLastActive, formatMinutes } from "./format";

// 3 Dec 2026, 10:00 in South Africa (08:00 UTC)
const now = new Date("2026-12-03T08:00:00Z");

describe("parent-facing dates (South African time)", () => {
  it("says Today and Yesterday by the South African calendar", () => {
    expect(formatDay(new Date("2026-12-02T22:30:00Z"), now)).toBe("Today"); // 00:30 SA on the 3rd
    expect(formatDay(new Date("2026-12-02T21:30:00Z"), now)).toBe("Yesterday"); // 23:30 SA
    expect(formatDay(new Date("2026-11-30T12:00:00Z"), now)).toMatch(/30 Nov/);
    expect(formatDay(new Date("2026-12-24T12:00:00Z"), now, "af")).toBe("Do 24 Des");
  });
  it("shows the South African clock time", () => {
    expect(formatLastActive(new Date("2026-12-03T07:15:00Z"), now)).toMatch(/^Today, 09:15$/);
    expect(formatLastActive(null, now)).toBe("Has not practised yet");
  });
  it("minutes read naturally", () => {
    expect(formatMinutes(0)).toBe("0 minutes");
    expect(formatMinutes(1)).toBe("1 minute");
    expect(formatMinutes(25)).toBe("25 minutes");
    expect([0, 1, 25].map((n) => formatMinutes(n, "af"))).toEqual([
      "0 minute",
      "1 minuut",
      "25 minute",
    ]);
  });
});

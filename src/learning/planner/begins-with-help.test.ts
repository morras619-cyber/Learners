import { describe, expect, it } from "vitest";
import { startsHelped } from "./begins-with-help";

const view = { lesson: null, scene: null, mode: null, feedback: false } as const;

describe("does a sitting begin with help (LE7.09)", () => {
  it("a lesson, a picture lesson and guided practice do", () => {
    expect(startsHelped({ ...view, lesson: {} })).toBe(true);
    expect(startsHelped({ ...view, scene: {} })).toBe(true);
    expect(startsHelped({ ...view, mode: "example" })).toBe(true);
    expect(startsHelped({ ...view, mode: "hint" })).toBe(true);
    expect(startsHelped({ ...view, mode: "try-first", feedback: true })).toBe(true);
  });

  it("nothing the child answers alone does, including an entry question", () => {
    for (const mode of ["alone", "memory", "lesson-check"] as const)
      expect(startsHelped({ ...view, mode })).toBe(false);
    expect(startsHelped({ ...view, mode: "try-first", feedback: false })).toBe(false);
    expect(startsHelped(view)).toBe(false);
  });
});

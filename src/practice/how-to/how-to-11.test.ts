/** The oldest lessons: the child decides something in both ways, not only "Next". */
import { describe, expect, it } from "vitest";
import { actsFor, asksIn, handsOn, maxScreens, screensOf } from "./act";
import { both, lessons } from "./test-lessons";

describe.each(["word-problem"])("%s", (kind) => {
  it("almost every way asks something, and no way is too long", () => {
    let ways = 0;
    const bare: string[] = [];
    for (const { own, lesson, row } of lessons(kind, 8)) {
      const h = handsOn(lesson.steps, row.grade, true, String(own.answer), lesson.another);
      both(lesson).forEach((steps, second) => {
        const acts = actsFor(steps, row.grade, { yours: true, ask: asksIn(h, second === 1) });
        ways++;
        const about = `Grade ${row.grade} way ${second + 1}: ${lesson.prompt} / ${own.prompt}`;
        if (!acts.some((a) => a?.kind === "pick")) bare.push(about);
        expect(screensOf(acts), about).toBeLessThanOrEqual(maxScreens(row.grade));
        expect(steps.length, about).toBeLessThanOrEqual(7);
      });
    }
    // Nothing is asked where one of the choices would be the child's own answer.
    expect(bare.length / ways, bare.slice(0, 12).join("\n")).toBeLessThan(0.1);
  });
});

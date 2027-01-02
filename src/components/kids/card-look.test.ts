import { describe, expect, it } from "vitest";
import { LESSONS_AF } from "@/practice/words/lessons-af";
import { LESSONS_EN } from "@/practice/words/lessons-en";
import { cardLook } from "./card-look";

const thick = (look: { classes: string }) => look.classes.includes("ring-4!");
const lessons = [...LESSONS_EN, ...LESSONS_AF];
const cards = (kind: string) =>
  lessons
    .filter((l) => l.kind === kind)
    .map((l) => ({
      l,
      cards: l.steps.flatMap((s) => (s.act && "cards" in s.act ? s.act.cards : [])),
    }));

describe("cardLook", () => {
  it("marks the card that is talked about, and only that one, whether it fits or not", () => {
    for (const fits of [true, false])
      for (const mark of [undefined, "yes", "no"] as const) {
        expect(thick(cardLook({ fits, mark }, true, true))).toBe(true);
        expect(thick(cardLook({ fits, mark }, true, false))).toBe(false);
        expect(cardLook({ fits, mark }, false, false)).toEqual({ classes: "", sign: null });
      }
  });

  it("an untrue part gets a cross and a true part a tick, also after the next tap", () => {
    const all = cards("true-parts");
    expect(all.length).toBeGreaterThanOrEqual(8);
    for (const { cards: parts } of all)
      for (const c of parts)
        for (const now of [true, false])
          expect(cardLook(c, true, now).sign, c.text).toBe(c.fits ? "✓" : "✗");
  });

  it("'all': a cross on the one that breaks the sentence, a tick on what fits, none on an outsider", () => {
    const signs = (word: string) => {
      const c = cards("true-all")
        .flatMap((x) => x.cards)
        .find((x) => x.text === word);
      return c && cardLook(c, true, true).sign;
    };
    for (const w of ["an ostrich", "'n volstruis"]) expect(signs(w), w).toBe("✗");
    for (const w of ["an eagle", "a dove", "an ant", "'n arend", "'n mier"])
      expect(signs(w), w).toBe("✓");
    for (const w of ["a dog", "a spider", "'n hond", "'n spinnekop"])
      expect(signs(w), w).toBeNull();
  });
});

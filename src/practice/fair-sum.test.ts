/** The second question after help, for every kind of sum, level and language (third walk, B2). */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { fairTape, isFairSecond, replay } from "./fair-sum";
import { firstHelpStep, isFairTwin, twinStrictness } from "./help";
import { LEVELS } from "./levels";
import { questionKey } from "./no-repeats";
import { seededRng, type Rng } from "./numbers";
import { templateVariant, type Variant } from "./session";
import { SETTINGS } from "./true-draws";

const en = messagesFor("en");
type Kind = { key: string; params: unknown; level: 1 | 2 | 3 };

/** What session.ts does with the random numbers it gets (findTwin). */
function inSession(k: Kind, own: Variant, rng: Rng, m: typeof en) {
  for (let n = 0; n < 40; n++) {
    const v = templateVariant(k.key, k.params as never, k.level, rng, m);
    if (isFairTwin(own, v, twinStrictness(n, 40))) return v;
  }
  return null;
}
const q = (prompt: string, answer: string, extra: Partial<Variant> = {}) =>
  ({ type: "numeric", prompt, answer, workedStep: "", ...extra }) as Variant;
const fair = (key: string, a: Variant, b: Variant) => isFairSecond(key, a, b, new Set(), en);

describe("the second question after help", () => {
  it("every template setting, level and language: when it comes, it is fair", () => {
    let seed = 0;
    let all = 0;
    let given = 0;
    let put = 0;
    let before = 0;
    const never = new Map<string, boolean>();
    for (const language of ["en", "af"] as const)
      for (const s of SETTINGS)
        for (const level of LEVELS) {
          const m = messagesFor(language);
          const k: Kind = { key: s.templateKey, params: s.params, level };
          const own = templateVariant(k.key, k.params as never, level, seededRng(++seed), m);
          const known = new Set([questionKey(own)]);
          all++;
          const old = inSession(k, own, seededRng(seed + 5_000_000), m);
          if (old && isFairSecond(k.key, own, old, known, m)) before++;
          const tape = fairTape(k, own, known, m, { rng: seededRng(seed + 7_000_000) });
          // Where session.ts finds none, fair-twin.ts may still put one in the round.
          const after = tape
            ? null
            : fairTape(k, own, known, m, { afterwards: true, rng: seededRng(seed) });
          never.set(k.key, (never.get(k.key) ?? true) && !tape && !after);
          if (after) {
            put++;
            const v = templateVariant(k.key, k.params as never, level, replay(after), m);
            expect(isFairSecond(k.key, own, v, known, m), `${k.key}: ${own.prompt}`).toBe(true);
          }
          if (!tape) continue;
          given++;
          const v = inSession(k, own, replay(tape), m);
          expect(
            v && isFairSecond(k.key, own, v, known, m),
            `${k.key}: ${own.prompt} -> ${v?.prompt}`,
          ).toBe(true);
        }
    expect(given / all).toBeGreaterThan(0.9);
    // Control: left to chance, many were another kind of sum.
    expect(before / all).toBeLessThan(0.7);
    // "Which number is bigger?": the same words with other choices are another question.
    expect((given + put) / all).toBeGreaterThan(0.96);
    expect([...never].filter(([, none]) => none)).toEqual([]);
    if (process.env.SHARES) process.stderr.write(JSON.stringify({ all, before, given, put }));
  }, 300_000);

  it("the pairs of the walk are not fair; the same kind of sum is", () => {
    const add = q("2 + 5 = □", "7");
    expect(fair("add-subtract-within", add, q("4 − 1 = □", "3"))).toBe(false);
    expect(fair("add-subtract-within", add, q("3 + 6 = □", "9"))).toBe(true);
    expect(fair("add-subtract-within", add, q("8 + 5 = □", "13"))).toBe(false);
    expect(fair("integers", q("−11 − 10 = ?", "−21"), q("−9 + 7 = ?", "−2"))).toBe(false);
    expect(fair("integers", q("10 + (−11) = ?", "−1"), q("6 − (−5) = ?", "11"))).toBe(false);
    const lcm = "What is the lowest common multiple of 18 and 30?";
    const hcf = "What is the highest common factor of 12 and 18?";
    expect(fair("lcm-hcf", q(lcm, "90"), q(hcf, "6"))).toBe(false);
    expect(fair("lcm-hcf", q(lcm, "90"), q(lcm.replace("18", "20"), "60"))).toBe(true);
    // The same answer, and a question the round had already, are no new question.
    expect(fair("add-subtract-within", add, q("3 + 4 = □", "7"))).toBe(false);
    const other = q("3 + 6 = □", "9");
    expect(isFairSecond("add-subtract-within", add, other, new Set([questionKey(other)]), en)).toBe(
      false,
    );
  });

  it("the check after the board is found at all three levels, and never opens as a guess", () => {
    let boards = 0;
    for (const [i, s] of SETTINGS.entries()) {
      const own = templateVariant(s.templateKey, s.params as never, 2, seededRng(i), en);
      if (!own.board) continue;
      boards++;
      expect(firstHelpStep(own as never, [])).toBe("again");
      const k: Kind = { key: s.templateKey, params: s.params, level: 2 };
      const known = new Set([questionKey(own)]);
      const tape = fairTape(k, own, known, en, { afterBoard: true, rng: seededRng(i) });
      expect(tape, own.prompt).not.toBeNull();
      const rng = replay(tape!);
      const three = LEVELS.map((l) => templateVariant(k.key, k.params as never, l, rng, en));
      expect(three[1].board?.family).toBe(own.board.family);
      expect(isFairSecond(k.key, own, three[1], known, en)).toBe(true);
    }
    expect(boards).toBeGreaterThan(5);
  });
});

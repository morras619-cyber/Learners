/** Is there difficulty in several rounds? (#117, WP01). The records decide, not a stored flag. */
import { describe, expect, it, vi } from "vitest";
import { difficultyIn } from "./child";

vi.mock("server-only", () => ({}));

type A = Parameters<typeof difficultyIn>[0][number];
const some = (n: number, session: string, o: Partial<A> = {}): A[] =>
  Array.from({ length: n }, () => ({
    correct: false,
    how: "own",
    traced: true,
    unaided: true,
    session,
    level: 3,
    ...o,
  }));

describe("difficulty in several rounds", () => {
  it("6 answers in 2 rounds, under half right, wrong in both: established, whatever was stored", () => {
    for (const flag of [true, false])
      expect(difficultyIn([...some(3, "a"), ...some(3, "b")], flag)).toBe("established");
    expect(difficultyIn([...some(3, "a"), ...some(2, "b")], true)).toBe("not_established");
    const half = [...some(3, "a"), ...some(3, "b", { correct: true })];
    expect(difficultyIn(half, true)).toBe("not_established");
  });
  it("one bad round, also after good ones and with a stored flag: not established", () => {
    expect(difficultyIn(some(10, "a"), true)).toBe("not_established");
    const good = some(8, "a", { correct: true });
    expect(difficultyIn([...good, ...some(10, "b")], true)).toBe("not_established");
    const slip = [...some(1, "z"), ...some(9, "z", { correct: true })];
    expect(difficultyIn([...slip, ...some(10, "b")], true)).toBe("not_established");
    // Nor an old bad round, with only right answers since.
    expect(difficultyIn([...some(8, "a"), ...some(2, "b", { correct: true })], true)).toBe(
      "not_established",
    );
  });
  it("two bad rounds of ten questions: established, though the newest ten are one round", () => {
    expect(difficultyIn([...some(10, "a"), ...some(10, "b")], false)).toBe("established");
  });
  it("no records, unmarked answers or unknown help: a stored flag is neither used nor denied", () => {
    const unknown = [..."ab"].flatMap((x) => some(5, x, { how: "not_known", traced: false }));
    const waiting = [..."ab"].flatMap((x) => some(5, x, { correct: null }));
    for (const xs of [[], unknown, waiting]) {
      expect(difficultyIn(xs, true)).toBe("cannot_tell");
      expect(difficultyIn(xs, false)).toBe("not_established");
    }
  });
  it("a question met before counts; wrong with help counts; right with help is never wrong", () => {
    const met = { how: "supported" as const };
    expect(difficultyIn([...some(3, "a", met), ...some(3, "b", met)], false)).toBe("established");
    const aided = { ...met, unaided: false };
    expect(difficultyIn([...some(3, "a", aided), ...some(3, "b", aided)], false)).toBe(
      "established",
    );
    const well = { ...aided, correct: true };
    expect(difficultyIn([...some(9, "a", well), ...some(9, "b", well)], false)).toBe(
      "not_established",
    );
  });
  it("the exact edge: one old wrong answer in another round, then ten wrong", () => {
    // The existing numbers (6 answers, 2 rounds) already allowed this; one old wrong with nine
    // right beside it does not.
    expect(difficultyIn([...some(1, "z"), ...some(10, "b")], false)).toBe("established");
    const good = some(9, "z", { correct: true });
    expect(difficultyIn([...some(1, "z"), ...good, ...some(10, "b")], false)).toBe(
      "not_established",
    );
  });
  it("right straight after teaching, or on a question met before, does not end it; own work does", () => {
    const hard = [...some(5, "a"), ...some(5, "b")];
    for (const how of ["after_teaching", "supported"] as const) {
      const soon = [..."cde"].flatMap((x) => some(10, x, { how, correct: true }));
      expect(difficultyIn([...hard, ...soon], true)).toBe("established");
      // Without a difficulty before it, the same answers never make one.
      expect(difficultyIn(soon, true)).toBe("not_established");
      const own = some(10, "f", { correct: true });
      expect(difficultyIn([...hard, ...soon, ...own], true)).toBe("not_established");
    }
    // Over and then hard again: seen again.
    const own = some(10, "f", { correct: true });
    expect(difficultyIn([...hard, ...own, ...some(10, "g"), ...some(10, "h")], false)).toBe(
      "established",
    );
  });

  describe("right on easier questions does not end a difficulty with harder ones", () => {
    const at = (level: number | null, n: number, session: string, correct = true) =>
      some(n, session, { level, correct });
    const hard = [...at(3, 5, "a", false), ...at(3, 5, "b", false)];
    const says = (...more: A[][]) => difficultyIn([...hard, ...more.flat()], true);

    it("easier alone: still there, however many; as hard alone: over", () => {
      expect(says(at(1, 10, "c"), at(2, 10, "d"), at(2, 10, "e"))).toBe("established");
      expect(says(at(1, 10, "c"), at(3, 5, "d"), at(3, 5, "e"))).toBe("not_established");
    });
    it("in order: right with help, then right on easier work, then on work as hard", () => {
      const helped = at(3, 10, "c").map((a) => ({
        ...a,
        how: "supported" as const,
        unaided: false,
      }));
      expect(says(helped)).toBe("established");
      expect(says(helped, at(1, 10, "d"))).toBe("established");
      expect(says(helped, at(1, 10, "d"), at(3, 10, "e"))).toBe("not_established");
    });
    it("a difficulty with easy work ends on easy work: the top level is never asked for", () => {
      const easy = [...at(1, 5, "a", false), ...at(1, 5, "b", false)];
      expect(difficultyIn([...easy, ...at(1, 5, "c"), ...at(1, 5, "d")], true)).toBe(
        "not_established",
      );
      // One slip on a harder question does not raise what must be shown.
      const slip = [...at(3, 1, "a", false), ...easy];
      expect(difficultyIn([...slip, ...at(1, 5, "c"), ...at(1, 5, "d")], true)).toBe(
        "not_established",
      );
    });
    it("the app gives easier questions after a mistake: going wrong there too does not lower it", () => {
      const down = [...at(3, 2, "a", false), ...at(2, 2, "a", false), ...at(1, 6, "a", false)];
      const again = down.map((a) => ({ ...a, session: "b" }));
      const xs = [...down, ...again, ...at(1, 10, "c", false)];
      expect(difficultyIn([...xs, ...at(1, 10, "d"), ...at(1, 10, "e")], true)).toBe("established");
      expect(difficultyIn([...xs, ...at(3, 10, "d")], true)).toBe("not_established");
    });
    it("records that do not say how hard it was: no proof for known hard work", () => {
      expect(says(at(null, 10, "c"), at(null, 10, "d"))).toBe("established");
      const old = [...at(null, 5, "a", false), ...at(null, 5, "b", false)];
      expect(difficultyIn([...old, ...at(2, 10, "c")], true)).toBe("established");
      for (const level of [3, null])
        expect(difficultyIn([...old, ...at(level, 10, "c")], true)).toBe("not_established");
    });
    it("nor hides one: two bad rounds since good ones, and easy answers beside hard ones", () => {
      const good = [...at(3, 5, "a"), ...at(3, 5, "b")];
      const bad = (session: string) => [...at(3, 4, session, false), ...at(3, 1, session)];
      expect(difficultyIn([...good, ...bad("c")], true)).toBe("not_established");
      expect(difficultyIn([...good, ...bad("c"), ...bad("d")], true)).toBe("established");
      // Over once, and hard again.
      expect(says(good, bad("c"), bad("d"))).toBe("established");
      const mixed = (session: string) => [...at(1, 4, session), ...at(3, 3, session, false)];
      expect(difficultyIn([...mixed("a"), ...mixed("b")], false)).toBe("established");
      expect(difficultyIn([...mixed("a"), ...at(3, 3, "b")], true)).toBe("not_established");
    });
    it("a round with one or two answers on this work is not a bad round (Lindiwe, 19 days)", () => {
      const one = (session: string, ...marks: boolean[]) =>
        marks.flatMap((correct) => at(3, 1, session, correct));
      const seen = [
        ...one("a", true),
        ...one("b", true, false),
        ...one("c", false, false),
        ...one("d", true),
        ...one("e", false),
      ];
      expect(difficultyIn(seen, true)).toBe("not_established");
      // Two rounds that together hold the six answers of the rule are.
      const more = [...seen, ...one("f", false, false, true, false, false)];
      expect(difficultyIn(more, true)).toBe("established");
    });
    it("easier success never makes a difficulty either", () => {
      expect(difficultyIn([...at(1, 10, "a"), ...at(3, 10, "b", false)], true)).toBe(
        "not_established",
      );
    });
  });
});

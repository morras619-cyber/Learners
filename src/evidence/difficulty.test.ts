/** Is there difficulty in several rounds? (#117, WP01). The records decide, not a stored flag. */
import { describe, expect, it, vi } from "vitest";
import { difficultyIn } from "./child";

vi.mock("server-only", () => ({}));

type A = Parameters<typeof difficultyIn>[0][number];
const some = (n: number, session: string, o: Partial<A> = {}): A[] =>
  Array.from({ length: n }, () => ({ correct: false, base: "own", unaided: true, session, ...o }));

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
    const unknown = [..."ab"].flatMap((x) => some(5, x, { base: "not_known" }));
    const waiting = [..."ab"].flatMap((x) => some(5, x, { correct: null }));
    for (const xs of [[], unknown, waiting]) {
      expect(difficultyIn(xs, true)).toBe("cannot_tell");
      expect(difficultyIn(xs, false)).toBe("not_established");
    }
  });
  it("a question met before counts; wrong with help counts; right with help is never wrong", () => {
    const met = { base: "supported" as const };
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
});

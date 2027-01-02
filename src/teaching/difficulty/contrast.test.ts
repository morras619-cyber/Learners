/** MIF2: controlled language comparisons, on hand-made sets (no validated questions exist yet). */
import { describe, expect, it } from "vitest";
import { readContrasts, readSet, type ContrastAnswer, type Representation } from "./contrast";

let n = 0;
const a = (
  day: number,
  set: string,
  representation: Representation,
  response: string,
  extra: Partial<ContrastAnswer> = {},
): ContrastAnswer => ({
  at: new Date(
    `2026-11-${String(day).padStart(2, "0")}T${String(8 + (n++ % 8)).padStart(2, "0")}:00:00+02:00`,
  ),
  set,
  representation,
  response,
  facts: { attempt: "first" },
  ...extra,
});

describe("controlled language comparisons (MIF2, inactive)", () => {
  it("reading comprehension: wrong when read, right when read aloud, maths right", () => {
    const s = readSet([
      a(1, "A", "numeric", "correct"),
      a(1, "A", "written", "other-wrong"),
      a(1, "A", "read-aloud", "correct"),
    ]);
    expect(s.explanation).toBe("reading comprehension");
  });

  it("mathematical vocabulary: wrong with the term, read or heard; right in everyday words", () => {
    const s = readSet([
      a(1, "A", "numeric", "correct"),
      a(1, "A", "written", "other-wrong"),
      a(1, "A", "read-aloud", "other-wrong"),
      a(1, "A", "everyday", "correct"),
    ]);
    expect(s.explanation).toBe("mathematical vocabulary");
  });

  it("operation selection: maths right bare, wrong operation in every story", () => {
    const s = readSet([
      a(1, "A", "numeric", "correct"),
      a(1, "A", "written", "WRONG_OPERATION"),
      a(1, "A", "everyday", "WRONG_OPERATION"),
    ]);
    expect(s.explanation).toBe("operation selection");
  });

  it("bare calculation wrong: the representation explains nothing", () => {
    expect(
      readSet([a(1, "A", "numeric", "other-wrong"), a(1, "A", "written", "other-wrong")])
        .explanation,
    ).toBe("the mathematics");
  });

  it("says which representation is still needed instead of guessing", () => {
    const s = readSet([a(1, "A", "numeric", "correct"), a(1, "A", "written", "other-wrong")]);
    expect(s.explanation).toBeNull();
    expect(s.missing).toEqual(["read-aloud", "everyday"]);
  });

  it("helped answers never count", () => {
    const s = readSet([
      a(1, "A", "numeric", "correct"),
      a(1, "A", "written", "other-wrong"),
      a(1, "A", "read-aloud", "correct", { facts: { attempt: "first", hintBefore: true } }),
    ]);
    expect(s.explanation).toBeNull();
  });

  it("one set is possible at most; two sets on two days make it likely; never confirmed", () => {
    const one = readContrasts([
      a(1, "A", "numeric", "correct"),
      a(1, "A", "written", "other-wrong"),
      a(1, "A", "read-aloud", "correct"),
    ]);
    expect(one.stage).toBe("possible");
    expect(one.why.join(" ")).toMatch(/cannot separate decoding/);
    const two = readContrasts([
      a(1, "A", "numeric", "correct"),
      a(1, "A", "written", "other-wrong"),
      a(1, "A", "read-aloud", "correct"),
      a(3, "B", "numeric", "correct"),
      a(3, "B", "written", "other-wrong"),
      a(3, "B", "read-aloud", "correct"),
    ]);
    expect(two).toMatchObject({
      explanation: "reading comprehension",
      stage: "likely",
      confirmed: false,
    });
  });

  it("sets that disagree, or a set without a difference, hold it back", () => {
    const mixed = readContrasts([
      a(1, "A", "numeric", "correct"),
      a(1, "A", "written", "other-wrong"),
      a(1, "A", "read-aloud", "correct"),
      a(3, "B", "numeric", "other-wrong"),
      a(3, "B", "written", "other-wrong"),
    ]);
    expect(mixed.stage).toBe("no conclusion");
    const clean = readContrasts([
      a(1, "A", "numeric", "correct"),
      a(1, "A", "written", "other-wrong"),
      a(1, "A", "read-aloud", "correct"),
      a(3, "B", "numeric", "correct"),
      a(3, "B", "written", "other-wrong"),
      a(3, "B", "read-aloud", "correct"),
      a(5, "C", "numeric", "correct"),
      a(5, "C", "written", "correct"),
      a(6, "D", "numeric", "correct"),
      a(6, "D", "written", "correct"),
    ]);
    expect(clean.stage).toBe("possible");
  });
});

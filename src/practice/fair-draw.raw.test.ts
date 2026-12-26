/**
 * The control for fair-draw.test.ts: without fair-draw.ts the same check does find questions with
 * two true choices, and no others than the kinds named here. This file must not load fair-draw.ts.
 */
import { expect, it } from "vitest";
import { mendedChoices } from "./mend-round";
import { NAME_KINDS } from "./one-true";
import { trueChoices } from "./true-choices";
import { unfairDraws } from "./true-draws";

it("finds the known faults in the templates as they are", () => {
  const { out } = unfairDraws(25, 4_410_000);
  const kinds = [...new Set(out.map((x) => x.key))].sort();
  expect(kinds).toEqual([
    "circle-part",
    "decimal-place-value",
    "name-shape",
    "name-solid",
    "triangle-type",
  ]);
  expect(out.filter((x) => x.found.length < 2)).toEqual([]);
}, 60_000);

it("mends a stored question without moving the right answer", () => {
  const { out } = unfairDraws(60, 77_000, ["decimal-place-value", ...NAME_KINDS]);
  expect(out.length).toBeGreaterThan(20);
  for (const { key, q, m } of out) {
    if (q.type !== "multiple_choice") continue;
    const choices = mendedChoices(key, q, m)!;
    expect(new Set(choices).size, q.prompt).toBe(choices.length);
    // The others keep their place. One fewer only for a square or a cube in the lowest grades.
    if (choices.length === q.choices.length)
      expect(choices.indexOf(q.answer)).toBe(q.choices.indexOf(q.answer));
    else expect([m.mq.shapeName.square, m.mq.solidName.cube]).toContain(q.answer);
    expect(choices.length).toBeGreaterThanOrEqual(Math.min(3, q.choices.length));
    expect(trueChoices(key, { ...q, choices }, m)).toEqual([q.answer]);
    expect(mendedChoices(key, { ...q, choices }, m)).toBeNull();
  }
});

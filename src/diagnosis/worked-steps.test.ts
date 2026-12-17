/**
 * Every sum or difference written in a worked step must be true (curriculum review, 10 December
 * 2026, finding A1: "5/6 − 1/3" once showed "Then 2/6 − 5/6 = 3/6"). The steps are shown to
 * children after an answer, in help and in examples, so a false line teaches a wrong idea.
 */
import { describe, expect, it } from "vitest";
import { af } from "@/i18n/af";
import { en } from "@/i18n/en";
import { seededRng } from "@/practice/numbers";
import { addFractions, parseFraction, sameValue } from "./fractions";
import { generateDx } from "./generators";
import { readDiagnosticFile } from "./import";

const file = readDiagnosticFile("data/diagnostics/grade6_fractions.json");

/** A whole number, a fraction or a mixed number, as the generators write them. */
const NUM = String.raw`(?:\d+ )?\d+(?:/\d+)?`;
const SUM = new RegExp(String.raw`(?<![\d/])(${NUM}) ([+−]) (${NUM}) = (${NUM})(?![\d/])`, "g");

function falseLines(step: string): string[] {
  const bad: string[] = [];
  for (const [line, a, op, b, c] of step.matchAll(SUM)) {
    const [x, y, z] = [a, b, c].map(parseFraction);
    if (!x || !y || !z) continue;
    const value = addFractions(x, y, op === "+" ? 1 : -1);
    if (!sameValue(value, z)) bad.push(line);
  }
  return bad;
}

describe("worked steps never show a false sum or difference", () => {
  it("finds the old mistake (the check itself works)", () => {
    expect(falseLines("Then 2/6 − 5/6 = 3/6.")).toEqual(["2/6 − 5/6 = 3/6"]);
    expect(falseLines("Then 5/6 − 2/6 = 3/6. And 1 1/4 + 3/4 = 2.")).toEqual([]);
  });

  for (const item of file.items) {
    it(`${item.skill} ${item.category} ${item.generator}`, () => {
      for (let seed = 1; seed <= 400; seed++) {
        for (const m of [en, af]) {
          const q = generateDx(item.generator, item.params, seededRng(seed), m);
          expect(falseLines(q.workedStep), `${q.prompt}\n${q.workedStep}`).toEqual([]);
        }
      }
    });
  }
});

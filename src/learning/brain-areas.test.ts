/** UEI2, P1: the register is data, and the code that reads it knows no grade, subject or topic. */
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BRAIN_AREAS } from "./brain-areas";

it("one line for each area; only fractions are open without the switch", () => {
  const ids = BRAIN_AREAS.map((a) => `${a.grade} ${a.topicCode}`);
  expect(new Set(ids).size).toBe(ids.length);
  expect(BRAIN_AREAS.filter((a) => !a.needsSwitch)).toEqual([
    { grade: 6, topicCode: "G6-T2-05", coverage: "whole_topic", mixUps: true, needsSwitch: false },
  ]);
  for (const a of BRAIN_AREAS)
    if (a.coverage === "named_objectives") expect(a.skills.length, a.topicCode).toBeGreaterThan(0);
});

it("the pilot may say that there is a gap, never why", () => {
  expect(BRAIN_AREAS.find((a) => a.topicCode === "G6-T2-06")).toMatchObject({
    coverage: "named_objectives",
    skills: ["DEC6-COMPARE"],
    mixUps: false,
    needsSwitch: true,
  });
});

it.each([
  "src/learning/brain-scope.ts",
  "src/learning/topic-brain.ts",
  "src/practice/brain-states.ts",
  "src/diagnosis/question-traits.ts",
])("%s names no grade, subject, topic or skill in its code", (file) => {
  const code = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
  expect(code).not.toMatch(
    /G\d-T\d|\b(DEC|FR|ADD|OPS)\d|"(MATH|ENG|AFR|NST|SS|LS)|gradeNumber\s*[=!]==?\s*\d|BRAIN_GRADES/,
  );
});

/**
 * Founder decision #114: held content is out of reach on every children's route because every one
 * of them opens the database through getLearnerDb(). This guard stops a new one from going round it.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ALSO_HELD, HELD_LESSONS, HELD_QUESTIONS } from "@/curriculum/held-content";
import { holdList } from "@/curriculum/approval";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });

/** Not a child's screen: a parent signed in on the phone, who may see what was answered. */
const PARENT = /src\/lib\/mobile-parent|src\/app\/api\/mobile\/v1\/parent\//;

const learnerFiles = [
  ...files("src/app/kids"),
  ...files("src/app/api/mobile"),
  ...files("src/lib").filter((f) => /\/mobile-/.test(f)),
].filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) && !PARENT.test(f));

describe("held content (#114)", () => {
  it("no children's page, action or phone route opens the plain database", () => {
    expect(learnerFiles.length).toBeGreaterThan(60);
    const plain = learnerFiles.filter((f) => /\bgetDb\b/.test(readFileSync(f, "utf8")));
    expect(plain).toEqual([]);
    const learner = learnerFiles.filter((f) => /\bgetLearnerDb\b/.test(readFileSync(f, "utf8")));
    expect(learner.length).toBeGreaterThan(35);
  });

  it("is exactly the approval hold list and the later finds, each with a reason and a source", () => {
    expect([...HELD_QUESTIONS].sort()).toEqual([
      "AFRFAL-G7-T1-02-01-Q6",
      "AFRFAL-G7-T3-02-01-Q7",
      "AFRFAL-G7-T3-02-02-Q8",
      "AFRHL-G4-T1-04-03-Q3",
      "AFRHL-G7-T2-04-04-Q4",
    ]);
    expect(HELD_LESSONS).toEqual([
      { skill: "FR6-EQUIV", explanation: 2 },
      { skill: "FR6-MIXED", explanation: 2 },
    ]);
    for (const h of ALSO_HELD) {
      expect(h.reason.length).toBeGreaterThan(40);
      expect(h.source.length).toBeGreaterThan(10);
    }
  });

  it("covers every kind of thing the approval list can hold", () => {
    // Question kinds of a check-up are held in diagnosis/retired-forms.ts (held-fractions.test.ts).
    // A new kind here (a topic, an objective, a template, a skill) needs its own containment first.
    const kinds = new Set(holdList().holds.map((h) => h.kind));
    expect([...kinds].sort()).toEqual(["diagnostic_item", "question", "skill_lesson"]);
  });
});

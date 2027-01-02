/**
 * LE8.25: every skill and mix-up of the check-up content has Afrikaans parent words, with the
 * same numbers as the English and none of its words; and the report's findings never change.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ENGLISH } from "@/app/account/children/[childId]/learning/bilingual-check";
import type { TopicDiagnosis } from "@/diagnosis/report";
import { MIX_UPS_AF } from "@/learning/engine/parent-content-af";
import { MIX_UP_NAMES_AF, SKILL_HELP_AF, topicInAfrikaans } from "./checkup-content-af";

type Skill = { code: string; workOnNext: string; tryTogether: string };
const files = ["data/diagnostics", "data/journeys"].flatMap((dir) =>
  readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8"))),
);
const skills: Skill[] = files.flatMap((f) => f.skills ?? []).filter((s: Skill) => s.workOnNext);
const mixUps: { code: string; name: string }[] = files.flatMap((f) => f.misconceptions ?? []);
/** Numbers written with a decimal comma or a thousands space stay together. */
const numbers = (x: string) => (x.match(/\d+/g) ?? []).map(Number).sort((a, b) => a - b);

describe("the check-up report's content in Afrikaans", () => {
  it("finds the content", () => {
    expect(skills.length).toBeGreaterThan(20);
    expect(mixUps.length).toBeGreaterThan(15);
  });
  it.each(skills.map((s) => [s.code, s] as const))("skill %s", (code, s) => {
    const af = SKILL_HELP_AF[code];
    expect(af, "no Afrikaans").toBeDefined();
    for (const k of ["workOnNext", "tryTogether"] as const) {
      expect(numbers(af[k]), k).toEqual(numbers(s[k]));
      // "4 by 10" and "kan ... in" are Afrikaans too; the check reads whole English words.
      expect(af[k]).not.toMatch(ENGLISH);
      expect(af[k]).not.toMatch(/\b(jy|jou)\b/);
    }
  });
  it.each(mixUps.map((m) => m.code))("mix-up %s", (code) => {
    expect(MIX_UP_NAMES_AF[code], "no Afrikaans name").toBeDefined();
    expect(MIX_UPS_AF[code]).toBeDefined();
  });

  it("only the words change: counts, verdicts and days stay", () => {
    const skill = {
      id: "s",
      code: "FR6-EQUIV",
      name: "Equivalent fractions",
      childNameAf: "",
      word: "needs_help",
      evidence: { answers: 7, days: 2 },
      earlier: { verdict: "starts_earlier", names: ["Equivalent fractions"] },
    };
    const d = {
      topic: { id: "t", title: "Common fractions", subject: { name: "Mathematics" } },
      skills: [skill],
      resting: ["Equivalent fractions"],
      plans: [{ skillId: "s", code: "FR6-EQUIV", name: "Equivalent fractions", steps: [] }],
      findings: [
        {
          code: "ADDS_TOPS_AND_BOTTOMS",
          name: "Adds the top numbers and the bottom numbers",
          times: 3,
          days: 2,
          status: "likely",
          skillNames: ["Equivalent fractions"],
        },
        { code: "A_NEW_ONE", name: "New", times: 1, days: 1, status: "likely", skillNames: [] },
      ],
      workOnNext: {
        skillName: "Equivalent fractions",
        stepBack: false,
        text: "x",
        mixUp: { name: "Adds the top numbers and the bottom numbers", text: "x" },
        tryTogether: "x",
      },
      sure: { word: "fairly_sure", answers: 7, days: 2 },
    } as unknown as TopicDiagnosis;
    const af = topicInAfrikaans(d, "Wiskunde", "Gewone breuke");
    expect(af.skills[0]).toMatchObject({
      name: "Ekwivalente breuke",
      word: "needs_help",
      evidence: { answers: 7, days: 2 },
      earlier: { verdict: "starts_earlier", names: ["Ekwivalente breuke"] },
    });
    expect(af.sure).toEqual(d.sure);
    expect(af.findings[0]).toMatchObject({ times: 3, days: 2, status: "likely" });
    expect(af.workOnNext?.mixUp?.name).toBe(MIX_UP_NAMES_AF.ADDS_TOPS_AND_BOTTOMS);
    expect(af.workOnNext?.tryTogether).toBe(MIX_UPS_AF.ADDS_TOPS_AND_BOTTOMS.doTogether);
    // Content without Afrikaans yet: said honestly, never in English.
    expect(af.findings[1].parentText).toContain("nog nie 'n Afrikaanse beskrywing");
    expect(JSON.stringify(af)).not.toMatch(/Equivalent fractions|Adds the|Mathematics/);
  });
});

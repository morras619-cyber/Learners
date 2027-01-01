/**
 * The Grade 5 multiplication gap the check-up could not see (founder, 1 January 2027: correct it,
 * never by lowering the threshold). The evidence rule needs answers to two categories of question
 * (RULES.some); multiplying a 3-digit by a 2-digit number had one practice kind, so a child who was
 * always wrong stayed "not enough answers". Made-up children, a fixed clock, the app's own
 * check-up: this shows the app follows its rules, and nothing about real learning.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import type { Learner } from "@/diagnosis/checkup";
import { day, loopKit, type How } from "@/diagnosis/loop-test-kit";
import { topicDiagnosis } from "@/diagnosis/report";

const db = testDb();
const kit = loopKit(db, { allowDraftContent: true });
const SKILL = "MUL5-3BY2";
let topicId = "";
let practice: Map<string, string>;

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: SKILL },
    include: { items: true },
  });
  topicId = skill.topicId;
  practice = new Map(
    skill.items.filter((i) => i.use === "practice").map((i) => [i.id, i.category as string]),
  );
});
afterAll(() => db.$disconnect());

/** Three check-ups on three days: this skill answered `how`, everything else right. */
async function afterCheckups(language: "en" | "af", how: How) {
  const child: Learner = await db.learnerProfile.create({
    data: { nickname: "Made-up", gradeNumber: 5, avatarKey: "lion", pinHash: "x", language },
  });
  const asked = [];
  for (const n of [0, 2, 4]) {
    const id = await kit.checkup(child, topicId, day(n), (it) =>
      it.skillCode === SKILL ? how : "right",
    );
    asked.push(...(await kit.items(id)).filter((i) => i.skillCode === SKILL));
  }
  const d = await topicDiagnosis(db, child, topicId, kit.at(day(5)));
  return { asked, d: d!, skill: d!.skills.find((s) => s.code === SKILL)! };
}

describe.each(["en", "af"] as const)("multiplying 3-digit by 2-digit numbers, %s", (language) => {
  it("a child who always gets it wrong is told 'gap shown', and a lesson is planned", async () => {
    const { asked, d, skill } = await afterCheckups(language, "wrong");
    expect(skill.evidence.state).toBe("needs_help");
    // At least two sides of the skill, and never a question kept for the later check.
    for (const i of asked) expect(practice.has(i.itemId), i.itemId).toBe(true);
    expect(new Set(asked.map((i) => practice.get(i.itemId))).size).toBeGreaterThanOrEqual(2);
    expect(d.plans.find((p) => p.skillId === skill.id)?.steps[0].kind).toBe("lesson");
  });

  it("a child who always gets it right is not", async () => {
    const { d, skill } = await afterCheckups(language, "right");
    expect(skill.evidence.state).toBe("strong");
    expect(d.plans.find((p) => p.skillId === skill.id)).toBeUndefined();
  });
});

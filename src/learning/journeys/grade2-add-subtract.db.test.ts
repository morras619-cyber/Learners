/**
 * A data-driven journey end to end (Grade 2 adding and taking away to 20, data/journeys), with
 * made-up children only, through the child screens' own server functions (sitting.ts), as the
 * D1-D3 and v4.4 tests do: the file imports as draft content; a demonstrated gap starts a
 * skill-gap journey (no mix-up, v4.4, step back to number bonds available); a child who
 * struggles gets lesson A, still struggles, gets lesson B "another way", then improves and
 * finishes "can do it alone" with a transfer check of the tagged money kind, never used in its
 * checks; a child who never improves gets A, B, the earlier skill's two lessons, then the parent
 * is told. These tests show the app follows the rules; they say nothing about real learning.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import { type DxQuestion } from "@/diagnosis/generators";
import { type Learner } from "@/diagnosis/checkup";
import { historyOf } from "@/learning/engine/store";
import {
  finishJourneyLesson,
  sittingView,
  startSkillSitting,
  submitJourneyAnswer,
  submitJourneyHelp,
} from "@/learning/engine/sitting";

const db = testDb();
const NOW = new Date("2027-03-01T08:00:00Z");
const at = (day: number) => new Date(NOW.getTime() + day * 86_400_000);
const SKILL = "ADD2-TO20";

async function makeChild(email: string, nickname: string): Promise<Learner> {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber: 2,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
}

/** Made-up check-up answers with no mix-up: 1 of 6 right over 3 days ("needs help"). */
async function gapCheckup(learnerId: string) {
  const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { code: SKILL } });
  const items = await db.diagnosticItem.findMany({
    where: { skillId: skill.id, use: "practice" },
    orderBy: [{ category: "asc" }, { generatorKey: "asc" }],
  });
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: skill.topicId,
      kind: "checkup",
      completedAt: NOW,
    },
  });
  for (let k = 0; k < 6; k++)
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: learnerId,
        objectiveId: items[k % items.length].objectiveId,
        questionIndex: k,
        shown: {},
        answerGiven: "1",
        isCorrect: k === 0,
        diagnosticItemId: items[k % items.length].id,
        skillId: skill.id,
        category: items[k % items.length].category,
        misconceptionCode: null,
        answeredAt: at(-1 - (k % 3)),
      },
    });
  return skill;
}

type Item = { q: DxQuestion; purpose: string; generatorKey: string };
async function itemOf(sessionId: string, index: number): Promise<Item> {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return (s.plan as unknown as { items: Item[] }).items[index];
}
const wrongOf = (q: DxQuestion) =>
  q.type === "multiple_choice"
    ? q.choices.find((c) => c.key !== q.answer)!.key
    : String(Number(q.answer) + 1);

/** Sittings until the journey finishes; `answer` sees which lessons the child has had. */
async function run(kid: Learner, skillId: string, answer: (i: Item, lessons: string[]) => string) {
  const lessons: string[] = [];
  const items: Item[] = [];
  const earlier = await db.diagnosticSkill.findFirstOrThrow({ where: { code: "BOND2-TO10" } });
  for (let d = 0; d < 140; d++) {
    const r = await startSkillSitting(db, kid, skillId, at(d));
    if (!r.ok) continue;
    for (let guard = 0; guard < 300; guard++) {
      const v = (await sittingView(db, kid.id, r.sessionId))!;
      if (v.completed) {
        if (v.end?.finished) return { finished: v.end.finished, lessons, items };
        break;
      }
      if (v.lesson) {
        lessons.push(`${v.lessonSkillId === earlier.id ? "earlier" : "own"}:${v.lesson}`);
        expect(await finishJourneyLesson(db, kid, r.sessionId, v.lesson, at(d))).toBe(true);
        continue;
      }
      if (v.help) {
        const h = await submitJourneyHelp(
          db,
          kid,
          { sessionId: r.sessionId, index: v.index, step: v.help.step, gaveUp: true },
          at(d),
        );
        expect(h.ok).toBe(true);
        continue;
      }
      const item = await itemOf(r.sessionId, v.index);
      items.push(item);
      const res = await submitJourneyAnswer(
        db,
        kid,
        { sessionId: r.sessionId, index: v.index, answer: answer(item, lessons), notSure: false },
        at(d),
      );
      expect(res.ok).toBe(true);
    }
  }
  throw new Error("journey did not finish");
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
beforeEach(async () => {
  process.env.ALLOW_DRAFT_CONTENT = "true";
  process.env.RETEACH_V44 = "true";
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => {
  delete process.env.ALLOW_DRAFT_CONTENT;
  delete process.env.RETEACH_V44;
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

describe("a data-driven journey (Grade 2 adding and taking away to 20) in the app", () => {
  it("imports as draft content with both lessons in both languages, for both skills", async () => {
    const skill = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: SKILL },
      include: { items: true, lessons: true, topic: true, earlier: true },
    });
    expect(skill.topic.code).toBe("G2-T1-08");
    expect(skill.status).toBe("draft");
    expect(skill.items.every((i) => i.status === "draft")).toBe(true);
    expect(skill.lessons.map((l) => `${l.language}${l.explanation}`).sort()).toEqual([
      "af1",
      "af2",
      "en1",
      "en2",
    ]);
    await expect(seedCurriculum(db)).resolves.toMatchObject({ updated: [] });
  });

  it("struggles, gets A, still struggles, gets B another way, then improves: can do it alone", async () => {
    const kid = await makeChild("a@example.com", "Ana");
    const skill = await gapCheckup(kid.id);
    // Wrong on everything until lesson B has been taught, then right.
    const { finished, lessons, items } = await run(kid, skill.id, (i, l) =>
      l.includes("own:2") ? i.q.answer : wrongOf(i.q),
    );
    expect(lessons).toEqual(["own:1", "own:2"]);
    expect(finished).toBe("alone");
    const j = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: kid.id } });
    expect(j).toMatchObject({
      packKey: "grade2-add-subtract-to-20",
      basis: "skill_gap",
      mixUp: null,
      rulesVersion: "v4.4",
      stepBackSkill: "BOND2-TO10",
    });
    const kinds = (
      await db.learningDecision.findMany({ where: { journeyId: j.id }, orderBy: { seq: "asc" } })
    ).map((x) => x.kind);
    expect(kinds[0]).toBe("switched_method");
    expect(kinds).not.toContain("stepped_back");
    // Every check, later check and after-lesson block had a typed question (all kinds typed).
    expect(items.filter((i) => i.purpose === "check").every((i) => i.q.type === "numeric")).toBe(
      true,
    );
    // Transfer: the tagged money kind only, never used in the journey's own checks.
    const transfer = items.filter((i) => i.purpose === "transfer");
    expect(transfer.length).toBeGreaterThan(0);
    expect(transfer.every((i) => i.generatorKey === "j-g2-change20")).toBe(true);
    const checked = new Set(
      items.filter((i) => i.purpose !== "transfer").map((i) => i.generatorKey),
    );
    expect(checked.has("j-g2-change20")).toBe(false);
    const pos = historyOf(j)!;
    expect(pos.outcome?.transfer).toMatchObject({ available: true });
  });

  it("never improves: A, B, the earlier skill's two lessons, then the parent is told", async () => {
    const kid = await makeChild("b@example.com", "Ben");
    const skill = await gapCheckup(kid.id);
    const { finished, lessons, items } = await run(kid, skill.id, (i) => wrongOf(i.q));
    expect(lessons).toEqual(["own:1", "own:2", "earlier:1", "earlier:2"]);
    expect(items.some((i) => i.purpose === "earlier-check")).toBe(true);
    expect(finished).toBe("grown-up");
  });
});

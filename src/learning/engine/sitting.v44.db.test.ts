/**
 * Engine v4.4 (founder decisions 268-270, 22 December 2026) through the child screens' own
 * server functions, with made-up children only: a general skill-gap journey (no mix-up) from
 * offer to finish with a transfer check, and a mix-up journey where A and B do not work, the
 * earlier skill's lesson is taught (a step back, at most twice), and the parent is told. Only
 * with RETEACH_V44 on and draft content allowed. These tests show the app follows the rules;
 * they say nothing about whether real children learn better.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import { type DxQuestion } from "@/diagnosis/generators";
import { type Learner } from "@/diagnosis/checkup";
import { mixUpBlocked } from "@/learning/packs/grade6-fractions";
import checkKinds from "../../../data/engine/grade6-fractions-check-kinds.json";
import { historyOf } from "./store";
import {
  finishJourneyLesson,
  journeyCards,
  sittingView,
  startSkillSitting,
  submitJourneyAnswer,
  submitJourneyHelp,
} from "./sitting";

const db = testDb();
const NOW = new Date("2027-03-01T08:00:00Z");
const at = (day: number) => new Date(NOW.getTime() + day * 86_400_000);
const OPEN = Object.keys(checkKinds.mixUps).filter((c) => mixUpBlocked(c) === null);

async function makeChild(email: string, nickname: string): Promise<Learner> {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
}

/** Made-up check-up answers that make `code` "likely" on a skill (3 times, 2 days, 3 kinds). */
async function checkup(learnerId: string, skillCode: string, code: string) {
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: skillCode },
    orderBy: { createdAt: "desc" },
  });
  const items = await db.diagnosticItem.findMany({
    where: { skillId: skill.id },
    orderBy: { generatorKey: "asc" },
  });
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: skill.topicId,
      kind: "checkup",
      completedAt: NOW,
    },
  });
  for (const [k, day] of [-3, -3, -2].entries())
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: learnerId,
        objectiveId: items[k % items.length].objectiveId,
        questionIndex: k,
        shown: {},
        answerGiven: "1",
        isCorrect: false,
        diagnosticItemId: items[k % items.length].id,
        skillId: skill.id,
        category: items[k % items.length].category,
        misconceptionCode: code,
        answeredAt: at(day),
      },
    });
  return skill;
}

type Item = { q: DxQuestion; purpose: string; generatorKey: string; helpAfterWrong: boolean };
async function itemOf(sessionId: string, index: number): Promise<Item> {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return (s.plan as unknown as { items: Item[] }).items[index];
}

/** A made-up child's answers: always right, or the mix-up's answer whenever a question shows it. */
type Answerer = (item: Item) => string | null;
const right: Answerer = (i) => i.q.answer;

/** A wrong answer the question can mark (another choice, or a different number). */
function wrongOf(q: DxQuestion): string {
  if (q.type === "multiple_choice") return q.choices.find((c) => c.key !== q.answer)!.key;
  if (q.type === "numeric") return String(Number(q.answer) + 1);
  return q.answer === "1/9" ? "1/8" : "1/9";
}

/** One sitting through the screens' own server functions. Null when there is none today. */
async function sit(learner: Learner, skillId: string, now: Date, answer: Answerer) {
  const r = await startSkillSitting(db, learner, skillId, now);
  if (!r.ok) return null;
  for (let guard = 0; guard < 300; guard++) {
    const v = (await sittingView(db, learner.id, r.sessionId))!;
    if (v.completed) return v;
    if (v.lesson) {
      expect(await finishJourneyLesson(db, learner, r.sessionId, v.lesson, now)).toBe(true);
      continue;
    }
    if (v.help) {
      const h = await submitJourneyHelp(
        db,
        learner,
        { sessionId: r.sessionId, index: v.index, step: v.help.step, gaveUp: true },
        now,
      );
      expect(h.ok).toBe(true);
      continue;
    }
    const raw = answer(await itemOf(r.sessionId, v.index));
    const res = await submitJourneyAnswer(
      db,
      learner,
      { sessionId: r.sessionId, index: v.index, answer: raw ?? "", notSure: raw === null },
      now,
    );
    expect(res.ok).toBe(true);
  }
  throw new Error("sitting did not end");
}

/** A whole journey, one sitting a day (or none, when the child is asked to wait). */
async function wholeJourney(learner: Learner, skillId: string, answer: Answerer, days = 140) {
  let sittings = 0;
  for (let d = 0; d < days; d++) {
    const v = await sit(learner, skillId, at(d), answer);
    if (v) sittings++;
    if (v?.end?.finished) return { view: v, sittings, day: d };
  }
  throw new Error("journey did not finish");
}

/** Made-up check-up answers with NO mix-up: 1 of 6 right over 3 days ("needs help"). */
async function gapCheckup(learnerId: string, skillCode: string) {
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: skillCode },
    orderBy: { createdAt: "desc" },
  });
  const items = await db.diagnosticItem.findMany({
    where: { skillId: skill.id },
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

const wrong: Answerer = (i) => wrongOf(i.q);

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
beforeEach(async () => {
  process.env.ALLOW_DRAFT_CONTENT = "true";
  process.env.RETEACH_V44 = "true";
  process.env.TEACHING_V45 = "false"; // on by default since 22 December 2026; these check v4.4
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => {
  delete process.env.TEACHING_ENGINE;
  delete process.env.ALLOW_DRAFT_CONTENT;
  delete process.env.RETEACH_V44;
  delete process.env.TEACHING_V45;
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

describe("engine v4.4 in the app", () => {
  it("a skill gap with no mix-up gets a general journey, a transfer check, and an honest finish", async () => {
    const kid = await makeChild("a@example.com", "Ana");
    const skill = await gapCheckup(kid.id, "FR6-COMPARE");
    const cards = await journeyCards(db, kid, skill.topicId, NOW);
    expect(cards).toEqual([
      expect.objectContaining({ skillId: skill.id, skillCode: "FR6-COMPARE", state: "start" }),
    ]);
    const { view } = await wholeJourney(kid, skill.id, right);
    expect(view.end?.finished).toBe("alone");
    const j = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: kid.id } });
    expect(j).toMatchObject({ basis: "skill_gap", mixUp: null, rulesVersion: "v4.4" });
    const pos = historyOf(j)!;
    const transfer = pos.trace.answers.filter((a) => a.purpose === "transfer");
    expect(transfer).toHaveLength(3);
    expect(transfer.every((a) => !a.helped)).toBe(true);
    expect(pos.outcome?.transfer?.shown).toBe(true);
    // Transfer questions are asked alone and never marked on screen, like checks.
    const plans = await db.practiceSession.findMany({
      where: { learnerProfileId: kid.id, kind: "journey" },
      select: { plan: true },
    });
    const items = plans.flatMap(
      (p) => (p.plan as unknown as { items: { purpose: string; generatorKey: string }[] }).items,
    );
    const tItems = items.filter((i) => i.purpose === "transfer");
    expect(tItems).toHaveLength(3);
    const checked = new Set(items.filter((i) => i.purpose === "check").map((i) => i.generatorKey));
    // Every transfer question is a tagged transfer task (a different application of the skill)
    // that no lesson check in this journey used.
    expect(tItems.every((i) => !checked.has(i.generatorKey))).toBe(true);
    expect(tItems.every((i) => i.generatorKey === "order-fractions")).toBe(true);
    expect(pos.outcome?.transfer).toMatchObject({ unfamiliar: 3, available: true });
  });

  it("A, then B, then the earlier skill's lesson (twice at most), then the parent is told", async () => {
    const code = OPEN.find((c) => c === "ADDS_TOPS_AND_BOTTOMS")!;
    const kid = await makeChild("b@example.com", "Ben");
    const skill = await checkup(kid.id, "FR6-ADDSUB", code);
    const earlier = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR5-ADDSUB" },
      orderBy: { createdAt: "desc" },
    });
    const lessonSkills: string[] = [];
    const seen: string[] = [];
    let finished = null;
    for (let d = 0; d < 60 && !finished; d++) {
      const r = await startSkillSitting(db, kid, skill.id, at(d));
      if (!r.ok) continue;
      for (let guard = 0; guard < 300; guard++) {
        const v = (await sittingView(db, kid.id, r.sessionId))!;
        if (v.completed) {
          finished = v.end?.finished ?? null;
          break;
        }
        if (v.lesson) {
          lessonSkills.push(`${v.lessonSkillId === earlier.id ? "earlier" : "own"}:${v.lesson}`);
          expect(await finishJourneyLesson(db, kid, r.sessionId, v.lesson, at(d))).toBe(true);
          continue;
        }
        if (v.help) {
          await submitJourneyHelp(
            db,
            kid,
            { sessionId: r.sessionId, index: v.index, step: v.help.step, gaveUp: true },
            at(d),
          );
          continue;
        }
        const item = await itemOf(r.sessionId, v.index);
        seen.push(item.purpose);
        await submitJourneyAnswer(
          db,
          kid,
          { sessionId: r.sessionId, index: v.index, answer: wrong(item) ?? "", notSure: false },
          at(d),
        );
      }
    }
    // Explanation A (1), explanation B (2), then the earlier skill's two explanations: never the
    // same lesson a third time, and never endless repetition.
    expect(lessonSkills).toEqual(["own:1", "own:2", "earlier:1", "earlier:2"]);
    expect(seen).toContain("earlier-check");
    expect(seen).not.toContain("practice");
    expect(finished).toBe("grown-up");
    const j = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: kid.id } });
    const kinds = (
      await db.learningDecision.findMany({ where: { journeyId: j.id }, orderBy: { seq: "asc" } })
    ).map((x) => x.kind);
    expect(kinds).toEqual(["switched_method", "stepped_back", "stepped_back", "parent_suggested"]);
  });
});

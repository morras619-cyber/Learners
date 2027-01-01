/**
 * What the Grade 6 decimals check-up could not see (found in simulation, 1 January 2027): a child
 * who cannot compare decimals could be called strong and pass the check a week later. Corrected
 * with questions only; no rule or number of the evidence code is changed. Made-up children, a
 * fixed clock, the app's own functions: this shows the app follows its rules, and nothing about
 * real learning.
 *
 * Two ways: as the app is now (stories count with the rest), and with stories apart, as is being
 * designed: "show what you learnt", the check a week later and the conclusion use the kinds
 * without a story only. The second way is a filter in this test, not in the app.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import {
  EVIDENCE_KINDS,
  laterRecheckStatus,
  startCheckup,
  startSkillSession,
  submitDx,
  type Learner,
} from "@/diagnosis/checkup";
import {
  answerWith,
  patternAnswer,
  WRONG_IDEAS,
  wrongAnswer,
  type Idea,
} from "@/diagnosis/decimals-test-kit";
import { RULES, skillEvidence } from "@/diagnosis/evidence";
import type { DxQuestion } from "@/diagnosis/generators";
import { day } from "@/diagnosis/loop-test-kit";
import { topicDiagnosis } from "@/diagnosis/report";
import { isRetiredForm } from "@/diagnosis/retired-forms";
import { seededRng, type Rng } from "@/practice/numbers";

const db = testDb();
const SKILL = "DEC6-COMPARE";
/** Made-up children of each kind, each with other draws of the questions. */
const CHILDREN = 4;
let topicId = "";
let skillId = "";

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { code: SKILL } });
  topicId = skill.topicId;
  skillId = skill.id;
  // A database filled before keeps the retired kinds: the import never removes a row.
  const old = [
    ["dec-compare-pair", "conceptual", "practice", { maxWhole: 5 }],
    ["dec-compare-story", "application", "practice", { maxWhole: 5 }],
    ["dec-grid-decimal", "conceptual", "recheck", {}],
    ["dec-digit-value", "procedural", "recheck", {}],
    ["dec-between", "conceptual", "recheck", { maxWhole: 5 }],
  ] as const;
  const { objectiveId } = await db.diagnosticItem.findFirstOrThrow({ where: { skillId } });
  for (const [generatorKey, category, use, params] of old) {
    const row = { skillId, category, generatorKey };
    await db.diagnosticItem.upsert({
      where: { skillId_category_generatorKey: row },
      create: { ...row, objectiveId, use, params },
      update: {},
    });
  }
});
afterAll(() => db.$disconnect());

type Item = {
  skillCode: string;
  category: string;
  generatorKey: string;
  laterRecheck?: boolean;
  q: DxQuestion;
};
/** An answer to a question on comparing decimals. */
type How = (it: Item, rng: Rng) => string;
type Child = { learner: Learner; seed: number; how: How };

const right: How = (it) => it.q.answer;
const holding =
  (i: Idea, knowsPlaceValue = true): How =>
  (it, rng) =>
    answerWith(i, it.generatorKey, it.q, rng, knowsPlaceValue);
const pattern: How = (it, rng) => patternAnswer(it.generatorKey, it.q, rng);
const wrongInStories: How = (it) =>
  it.category === "application" ? wrongAnswer(it.q) : it.q.answer;

async function child(seed: number, how: How): Promise<Child> {
  const learner = await db.learnerProfile.create({
    data: {
      nickname: "Made-up",
      gradeNumber: 6,
      avatarKey: "lion",
      pinHash: "x",
      language: seed % 2 ? "en" : "af",
    },
  });
  return { learner, seed, how };
}

const opts = (c: Child, n: number) => ({
  allowDraftContent: true,
  now: day(n),
  rng: seededRng(c.seed * 1000 + n),
});

/** One whole session on day `n`; questions on other skills are answered rightly. */
async function play(c: Child, n: number, kind: "checkup" | "independent" | "retest") {
  const r =
    kind === "checkup"
      ? await startCheckup(db, c.learner, topicId, opts(c, n))
      : await startSkillSession(db, c.learner, skillId, kind, opts(c, n));
  if (!r.ok) throw new Error(r.reason);
  const items = async () =>
    (
      (await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } })).plan as {
        items: Item[];
      }
    ).items;
  for (let i = 0; ; i++) {
    const all = await items();
    if (i >= all.length) return { asked: all, sessionId: r.sessionId };
    const it = all[i];
    const rng = seededRng(c.seed * 1000 + n * 50 + i);
    const a = await submitDx(
      db,
      c.learner.id,
      {
        sessionId: r.sessionId,
        index: i,
        answer: it.skillCode === SKILL ? c.how(it, rng) : it.q.answer,
      },
      { ...opts(c, n), now: day(n, i + 1), rng },
    );
    if (!a.ok) throw new Error(`${it.generatorKey}: ${a.reason}`);
  }
}

/** What the app concludes about the skill; with stories apart, from the other answers only. */
async function state(c: Child, n: number, storiesApart: boolean) {
  if (!storiesApart)
    return (await topicDiagnosis(db, c.learner, topicId, opts(c, n)))!.skills.find(
      (s) => s.code === SKILL,
    )!.evidence.state;
  const answers = await db.attempt.findMany({
    where: {
      learnerProfileId: c.learner.id,
      skillId,
      category: { not: "application" },
      practiceSession: { kind: { in: [...EVIDENCE_KINDS] } },
    },
  });
  return skillEvidence(
    answers.map((a) => ({
      skillCode: SKILL,
      itemId: a.diagnosticItemId!,
      category: a.category!,
      correct: a.isCorrect,
      notSure: a.notSure,
      misconception: null,
      couldShow: [],
      multipleChoice: false,
      at: a.answeredAt,
    })),
  ).state;
}

/** Is the child called strong on any day of six check-ups with work alone in between? */
async function wholeStory(how: How, seed: number, storiesApart: boolean) {
  const c = await child(seed, how);
  const states: string[] = [];
  let shown = 0;
  for (const n of [0, 2, 4, 6, 8, 10]) {
    await play(c, n, "checkup");
    states.push(await state(c, n + 1, storiesApart));
    if (n < 4) continue;
    const { sessionId } = await play(c, n + 1, n === 6 ? "retest" : "independent");
    if (n === 6)
      shown = (await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } }))
        .correctCount!;
    states.push(await state(c, n + 2, storiesApart));
  }
  return { states, shown };
}

/** "Show what you learnt" done rightly, then the check a week later answered `how`. */
async function weekLater(how: How, seed: number) {
  const c = await child(seed, right);
  await play(c, 0, "checkup");
  await play(c, 1, "retest");
  c.how = how;
  const asked = (await play(c, 9, "checkup")).asked.filter((i) => i.laterRecheck);
  const [status] = await laterRecheckStatus(db, c.learner.id, [skillId], day(10));
  return { asked, outcome: status.outcome, right: status.right };
}
const seeds = (from: number) => Array.from({ length: CHILDREN }, (_, i) => from + i);

describe.each([
  ["as the app is now", false],
  ["with stories apart", true],
])("Grade 6 comparing decimals, made-up children, %s", (_, storiesApart) => {
  beforeAll(async () => {
    await db.diagnosticItem.updateMany({
      where: { skillId, category: "application", use: "recheck" },
      data: { status: storiesApart ? "retired" : "draft" },
    });
  });

  it.each(WRONG_IDEAS.flatMap((i) => [[i, true] as const, [i, false] as const]))(
    "%s (place value known: %s): not strong, neither check passed",
    async (i, knows) => {
      for (const s of seeds(1)) {
        const { states, shown } = await wholeStory(holding(i, knows), s, storiesApart);
        expect(states, `child ${s}`).not.toContain("strong");
        expect(shown, `child ${s}`).toBeLessThan(RULES.recheck.passRight);
        const later = await weekLater(holding(i, knows), s + 20);
        const kinds = later.asked.map((a) => a.generatorKey);
        expect(later.outcome, `child ${s}: ${later.right} of 3, ${kinds}`).toBe("fell_back");
      }
    },
    60_000,
  );

  it("learnt the patterns but compares nothing: strong by luck only, and not for long", async () => {
    // Questions cannot rule out luck. In a run of 100 such children 3 were called strong at some
    // time, 1 or 2 passed "show what you learnt", and 14 to 23 passed the check a week later
    // (3 questions, 2 right), which is not asserted here.
    let strong = 0;
    for (const s of seeds(1)) {
      const { states, shown } = await wholeStory(pattern, s, storiesApart);
      if (states.includes("strong")) strong++;
      expect(states.at(-1), `child ${s}`).not.toBe("strong");
      expect(shown, `child ${s}`).toBeLessThan(RULES.recheck.passRight);
    }
    expect(strong).toBeLessThanOrEqual(1);
  });

  it("compares rightly: strong, and both checks passed", async () => {
    for (const s of seeds(1)) {
      const { states, shown } = await wholeStory(right, s, storiesApart);
      expect([states.at(-1), shown]).toEqual(["strong", 5]);
      expect((await weekLater(holding("compares rightly"), s + 20)).outcome).toBe("learnt");
    }
  });

  it("compares well but fails in stories: strong only where stories are read apart", async () => {
    for (const s of seeds(1)) {
      const { states } = await wholeStory(wrongInStories, s, storiesApart);
      if (storiesApart) expect(states.at(-1), `child ${s}`).toBe("strong");
      else expect(states, `child ${s}`).not.toContain("strong");
    }
  });

  it("the week-later check: three kinds kept for it, none retired", async () => {
    for (const s of seeds(1)) {
      const kinds = (await weekLater(right, s + 40)).asked.map((a) => a.generatorKey);
      expect(new Set(kinds).size).toBe(3);
      expect(kinds.filter(isRetiredForm)).toEqual([]);
      const use = await db.diagnosticItem.findMany({
        where: { skillId, generatorKey: { in: kinds } },
        select: { use: true, category: true },
      });
      expect(use.map((u) => u.use)).toEqual(["recheck", "recheck", "recheck"]);
      if (storiesApart) expect(use.some((u) => u.category === "application")).toBe(false);
    }
  });
});

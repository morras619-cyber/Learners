/**
 * What the Grade 6 decimals check-up could not see (found in simulation, 1 January 2027): a child
 * who cannot compare decimals could be called strong and pass the check a week later. Corrected
 * with questions only; no rule or number of the evidence code is changed. Made-up children, a
 * fixed clock, the app's own functions: this shows the app follows its rules, and nothing about
 * real learning.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import {
  laterRecheckStatus,
  startCheckup,
  startSkillSession,
  submitDx,
  type Learner,
} from "@/diagnosis/checkup";
import {
  answerWith,
  PLACE_VALUE_KINDS,
  WRONG_IDEAS,
  type Idea,
} from "@/diagnosis/decimals-test-kit";
import type { DxQuestion } from "@/diagnosis/generators";
import { day } from "@/diagnosis/loop-test-kit";
import { topicDiagnosis } from "@/diagnosis/report";
import { isRetiredForm } from "@/diagnosis/retired-forms";
import { seededRng } from "@/practice/numbers";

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
  // A database filled before keeps the three retired kinds: the import never removes a row.
  const old = [
    ["dec-compare-pair", "practice", { maxWhole: 5 }],
    ["dec-grid-decimal", "recheck", {}],
    ["dec-between", "recheck", { maxWhole: 5 }],
  ] as const;
  const { objectiveId } = await db.diagnosticItem.findFirstOrThrow({ where: { skillId } });
  for (const [generatorKey, use, params] of old) {
    const row = { skillId, category: "conceptual" as const, generatorKey };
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
type Child = {
  learner: Learner;
  seed: number;
  /** Its answer to a question on comparing decimals. */
  how: (it: Item) => string;
};
const right = (it: Item) => it.q.answer;
const idea = (i: Idea) => (it: Item) => answerWith(i, it.generatorKey, it.q);
const wrongInStories = (it: Item) =>
  it.category === "application" && it.q.type === "multiple_choice"
    ? it.q.choices.find((c) => c.key !== it.q.answer)!.key
    : it.q.answer;

async function child(seed: number, how: Child["how"]): Promise<Child> {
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
    if (i >= all.length) return all;
    const it = all[i];
    const a = await submitDx(
      db,
      c.learner.id,
      { sessionId: r.sessionId, index: i, answer: it.skillCode === SKILL ? c.how(it) : right(it) },
      { ...opts(c, n), now: day(n, i + 1), rng: seededRng(c.seed * 1000 + n * 50 + i) },
    );
    if (!a.ok) throw new Error(`${it.generatorKey}: ${a.reason}`);
  }
}

const state = async (c: Child, n: number) =>
  (await topicDiagnosis(db, c.learner, topicId, opts(c, n)))!.skills.find((s) => s.code === SKILL)!
    .evidence.state;

/** Is the child called strong on any day of six check-ups with work alone in between? */
async function wholeStory(how: Child["how"], seed: number) {
  const c = await child(seed, how);
  const states: string[] = [];
  for (const n of [0, 2, 4, 6, 8, 10]) {
    await play(c, n, "checkup");
    states.push(await state(c, n + 1));
    if (n >= 4) {
      await play(c, n + 1, n === 6 ? "retest" : "independent");
      states.push(await state(c, n + 2));
    }
  }
  return states;
}

/** "Show what you learnt" done rightly, then the check a week later with the child's own idea. */
async function weekLater(how: Child["how"], seed: number) {
  const c = await child(seed, right);
  await play(c, 0, "checkup");
  await play(c, 1, "retest");
  c.how = how;
  const asked = (await play(c, 9, "checkup")).filter((i) => i.laterRecheck);
  const [status] = await laterRecheckStatus(db, c.learner.id, [skillId], day(10));
  return { asked, outcome: status.outcome, right: status.right };
}
const seeds = (from: number) => Array.from({ length: CHILDREN }, (_, i) => from + i);

describe("Grade 6 comparing decimals: made-up children", () => {
  it.each(WRONG_IDEAS)("%s: never strong, and the week-later check is not passed", async (i) => {
    for (const s of seeds(1)) {
      const states = await wholeStory(idea(i), s);
      expect(states.filter((x) => x === "strong").length, `child ${s}: ${states}`).toBe(0);
      const later = await weekLater(idea(i), s + 20);
      const kinds = later.asked.map((a) => a.generatorKey);
      expect(later.outcome, `child ${s}: ${later.right} of 3, ${kinds}`).toBe("fell_back");
    }
  });

  it("compares rightly: strong, and the week-later check is passed", async () => {
    for (const s of seeds(1)) {
      expect((await wholeStory(idea("compares rightly"), s)).at(-1)).toBe("strong");
      expect((await weekLater(idea("compares rightly"), s + 20)).outcome).toBe("learnt");
    }
  });

  it("compares well but fails in stories: never strong", async () => {
    for (const s of seeds(1)) {
      const states = await wholeStory(wrongInStories, s);
      expect(states, `child ${s}`).not.toContain("strong");
    }
  });

  it("the week-later check: fresh kinds, at most one on place value, no retired kind", async () => {
    for (const s of seeds(1)) {
      const { asked } = await weekLater(right, s + 40);
      const kinds = asked.map((a) => a.generatorKey);
      expect(new Set(kinds).size).toBe(3);
      expect(kinds.filter((k) => PLACE_VALUE_KINDS.includes(k))).toHaveLength(1);
      expect(kinds.filter(isRetiredForm)).toEqual([]);
      const use = await db.diagnosticItem.findMany({
        where: { skillId, generatorKey: { in: kinds } },
        select: { use: true },
      });
      expect(use.map((u) => u.use)).toEqual(["recheck", "recheck", "recheck"]);
    }
  });
});

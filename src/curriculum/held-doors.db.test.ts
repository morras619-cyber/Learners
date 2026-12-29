/**
 * WP04 (#114), beside held-content.db.test.ts: the other doors a question can come through (the
 * lesson first, the planner's help, a memory and a mastery challenge, a chosen test, a practice
 * exam), and the exact correction proposed for the two Afrikaans questions with a wrong key.
 * Nothing here puts a question back: a teacher and the founder decide that. Made-up children only.
 */
import { readFileSync } from "node:fs";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});

import type { Db } from "@/db/client";
import { getLearnerDb } from "@/db/learner-db";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { startChosen } from "@/exams/centre";
import { startExam } from "@/exams/practice-exam";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { resetConfigForTests } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { startMastery, startMemory } from "@/practice/activities";
import { startHelpRound } from "@/practice/help-round";
import { startWithLesson } from "@/practice/lesson-first";
import { markAnswer, markKey } from "@/questions/formats";
import { parseQuestionFile, readQuestionFile } from "@/questions/import";
import { ALSO_HELD, HELD_QUESTIONS } from "./held-content";

const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
afterEach(async () => {
  vi.unstubAllEnvs();
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

/** A child in the question's grade and subject who has practised its topic, long enough ago. */
async function childFor(key: string) {
  const q = await db.question.findUniqueOrThrow({
    where: { authoredKey: key },
    select: { id: true, objectiveId: true, objective: { select: { topicId: true } } },
  });
  const f = await makeFamily(db, "doors@example.test");
  await db.learnerProfile.update({
    where: { id: f.childId },
    data: {
      gradeNumber: Number(/-G(\d)-/.exec(key)![1]),
      homeLanguage: key.startsWith("AFRHL") ? "af" : "en",
    },
  });
  await db.mastery.create({
    data: {
      learnerProfileId: f.childId,
      objectiveId: q.objectiveId,
      level: "strong",
      attemptsCount: 20,
      sessionsCount: 4,
      lastPractisedAt: new Date(Date.now() - 20 * 86_400_000),
    },
  });
  const learner = await getChild(db, f.parentId, f.childId);
  return { learner, topicId: q.objective.topicId, objectiveId: q.objectiveId, questionId: q.id };
}
type Child = Awaited<ReturnType<typeof childFor>>;

/** While `work` runs, the held question is the only one of its topic. */
async function onlyHeldLeft(c: Child, work: () => Promise<void>) {
  const others = await db.question.findMany({
    where: { objective: { topicId: c.topicId }, id: { not: c.questionId } },
    select: { id: true, status: true },
  });
  const set = (ids: string[], status: (typeof others)[number]["status"]) =>
    db.question.updateMany({ where: { id: { in: ids } }, data: { status } });
  await set(
    others.map((o) => o.id),
    "retired",
  );
  try {
    await work();
  } finally {
    for (const status of new Set(others.map((o) => o.status)))
      await set(
        others.filter((o) => o.status === status).map((o) => o.id),
        status,
      );
  }
}
const subjectOf = (key: string) => key.split("-")[0];
/** The questions of a round or test, whichever has this id. */
async function asked(id: string) {
  const row =
    (await db.practiceSession.findUnique({ where: { id } })) ??
    (await db.practiceTest.findUniqueOrThrow({ where: { id } }));
  return (row.plan as unknown as { items: { questionId: string }[] }).items.map(
    (i) => i.questionId,
  );
}

type Door = (view: Db, c: Child, key: string) => Promise<string | null>;
const doors: Record<string, Door> = {
  '"Show me first"': (view, c) =>
    startWithLesson(view, c.learner, c.topicId, { ...opts, examples: true }),
  "the planner's help": (view, c) =>
    startHelpRound(view, c.learner, c.topicId, "lesson", new Set([c.objectiveId]), opts),
  "a memory challenge": (view, c) =>
    startMemory(view, c.learner, { topicId: c.topicId, size: 5 }, opts),
  "a mastery challenge": (view, c) => startMastery(view, c.learner, c.topicId, opts),
  "a chosen test": async (view, c, key) => {
    const r = await startChosen(
      view,
      c.learner,
      { subjectCode: subjectOf(key), topicIds: [c.topicId] },
      opts,
    );
    return r.ok ? r.testId : null;
  },
};

describe("every other door (#114)", () => {
  it.each([...HELD_QUESTIONS])("%s comes through none of them", async (key) => {
    const c = await childFor(key);
    const open: string[] = [];
    await onlyHeldLeft(c, async () => {
      for (const [name, door] of Object.entries(doors)) {
        expect(await door(getLearnerDb(), c, key), name).toBeNull();
        // Control: without the containment this door would ask it, where the door exists for it.
        const plain = await door(db, c, key);
        if (!plain) continue;
        expect(await asked(plain), name).toContain(c.questionId);
        open.push(name);
        await db.practiceSession.deleteMany({ where: { learnerProfileId: c.learner.id } });
        await db.practiceTest.deleteMany({ where: { learnerProfileId: c.learner.id } });
      }
    });
    expect(open).toEqual(expect.arrayContaining(["a memory challenge", "a chosen test"]));
    // Control: with the rest of its topic back, a child still gets a test on it.
    const test = await doors["a chosen test"](getLearnerDb(), c, key);
    expect((await asked(test!)).length).toBeGreaterThan(0);
    expect(await asked(test!)).not.toContain(c.questionId);
  });

  it("a practice exam never holds one", async () => {
    vi.stubEnv("INTELLIGENT_HOME", "true");
    vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
    resetConfigForTests();
    const held = new Set(
      (
        await db.question.findMany({
          where: { authoredKey: { in: [...HELD_QUESTIONS] } },
          select: { id: true },
        })
      ).map((q) => q.id),
    );
    let papers = 0;
    const plainHolds = new Set<string>();
    for (const key of HELD_QUESTIONS) {
      const c = await childFor(key);
      const paper = async (view: Db, term: number) => {
        const id = await startExam(view, c.learner, subjectOf(key), term, opts);
        const found = id ? await asked(id) : null;
        await db.practiceTest.deleteMany({ where: { learnerProfileId: c.learner.id } });
        return found;
      };
      // The held one is the only one left of its topic, so that a paper needs it.
      await onlyHeldLeft(c, async () => {
        for (const term of [1, 2, 3, 4]) {
          const mine = await paper(getLearnerDb(), term);
          if (mine) papers++;
          expect((mine ?? []).filter((q) => held.has(q))).toEqual([]);
          if ((await paper(db, term))?.includes(c.questionId)) plainHolds.add(key);
        }
      });
      await db.user.deleteMany();
    }
    expect(papers).toBeGreaterThan(5);
    // Control: from the plain database such a paper does hold it.
    expect([...plainHolds]).not.toEqual([]);
  });
});

describe("the proposed correction (not in use)", () => {
  const { questions } = JSON.parse(
    readFileSync("docs/review/holds/afrikaans-capitals-proposal.json", "utf8"),
  ) as { questions: { id: string }[] };
  const files = ["data/questions/afrhl/grade4.json", "data/questions/afrhl/grade7.json"];
  const now = files.flatMap((f) => readQuestionFile(f).questions);
  /** Read as part of its own file, with every check of the import. */
  const proposed = files.flatMap((f) => {
    const file = JSON.parse(readFileSync(f, "utf8")) as { questions: { id: string }[] };
    const all = file.questions.map((q) => questions.find((x) => x.id === q.id) ?? q);
    return parseQuestionFile({ ...file, questions: all }).questions.filter((q) =>
      questions.some((x) => x.id === q.id),
    );
  });

  it("is about exactly the two questions with a wrong key, and both stay held", () => {
    const ids = proposed.map((q) => q.id).sort();
    expect(ids).toEqual(ALSO_HELD.map((h) => h.key).sort());
    for (const id of ids) expect(HELD_QUESTIONS.has(id)).toBe(true);
  });

  it("is a sound question whose key is the proposed answer (the spelling itself is for a teacher)", () => {
    const right: Record<string, string> = {
      "AFRHL-G4-T1-04-03-Q3": "a,b,c",
      "AFRHL-G7-T2-04-04-Q4": "a,b,c,d",
    };
    for (const q of proposed) {
      expect(markAnswer(markKey(q), right[q.id]).status).toBe("right");
      // The key that is stored now is the wrong one.
      const old = now.find((x) => x.id === q.id)!;
      expect(markAnswer(markKey(old), right[q.id]).status).toBe("wrong");
      expect(markAnswer(markKey(q), "a,b").status).toBe("wrong");
      expect(JSON.stringify(q)).not.toMatch(/nie 'n hoofletter nie|klein letter/);
    }
  });
});

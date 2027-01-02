/**
 * WP04 (#114), beside held-content.db.test.ts: more doors a question can come through (the lesson
 * first, the planner's help, memory, mastery and quick challenges, a chosen test, a practice exam,
 * the second question after help). Not tried one by one: the calendar's tests, missions and "Look
 * again". They read through the same view of the database, which src/db/learner-db.test.ts guards.
 * Also the exact correction proposed for the two Afrikaans questions with a wrong key.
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
import type { Prisma } from "@/generated/prisma/client";
import { getLearnerDb } from "@/db/learner-db";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { startChosen } from "@/exams/centre";
import { startExam } from "@/exams/practice-exam";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { resetConfigForTests } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { startMastery, startMemory, startQuick } from "@/practice/activities";
import { startHelpRound } from "@/practice/help-round";
import { startWithLesson } from "@/practice/lesson-first";
import {
  scriptedAnswer,
  scriptedHelpAnswer,
  startPractice,
  submitAnswer,
  submitHelp,
} from "@/practice/session";
import { markAnswer, markKey } from "@/questions/formats";
import { WRITTEN_DB_TYPES } from "@/questions/written";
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

/** While `work` runs, the questions for which `out` holds cannot be asked at all. */
async function without(
  where: Prisma.QuestionWhereInput,
  out: (q: { id: string; objective: { topicId: string } }) => boolean,
  work: () => Promise<void>,
) {
  const rows = await db.question.findMany({
    where: { ...where, status: { not: "retired" } },
    orderBy: { id: "asc" },
    select: { id: true, status: true, objective: { select: { topicId: true } } },
  });
  const gone = rows.filter(out);
  const ids = (status?: string) =>
    gone.filter((q) => !status || q.status === status).map((q) => q.id);
  await db.question.updateMany({ where: { id: { in: ids() } }, data: { status: "retired" } });
  try {
    await work();
  } finally {
    for (const status of new Set(gone.map((q) => q.status)))
      await db.question.updateMany({ where: { id: { in: ids(status) } }, data: { status } });
  }
}
/** While `work` runs, its topic has only the held question, and those of `keep`. */
const onlyHeldLeft = (c: Child, work: () => Promise<void>, keep: string[] = []) =>
  without(
    { objective: { topicId: c.topicId } },
    (q) => q.id !== c.questionId && !keep.includes(q.id),
    work,
  );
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

/** Without the containment, which doors would ask it? Some have no lesson for it: closed anyway. */
const ALWAYS = ["a memory challenge", "a chosen test"];
const WITH_LESSON = ['"Show me first"', "the planner's help", ...ALWAYS];
const OPEN: Record<string, string[]> = {
  "AFRFAL-G7-T1-02-01-Q6": ALWAYS,
  "AFRFAL-G7-T3-02-01-Q7": WITH_LESSON,
  "AFRFAL-G7-T3-02-02-Q8": WITH_LESSON,
  "AFRHL-G4-T1-04-03-Q3": WITH_LESSON,
  "AFRHL-G7-T2-04-04-Q4": WITH_LESSON,
};

describe("other doors (#114)", () => {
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
    expect(open, "the doors that would open without the containment").toEqual(OPEN[key]);
    // Control: with the rest of its topic back, a child still gets a test on it.
    const test = await doors["a chosen test"](getLearnerDb(), c, key);
    expect((await asked(test!)).length).toBeGreaterThan(0);
    expect(await asked(test!)).not.toContain(c.questionId);
  });

  /** Hand-written questions beside the held one: on its objective, or anywhere in its topic. */
  const beside = (c: Child, on: { objectiveId: string } | { objective: { topicId: string } }) =>
    db.question.findMany({
      where: { ...on, id: { not: c.questionId }, source: "authored", status: { not: "retired" } },
      orderBy: { authoredKey: "asc" },
      select: { id: true, objectiveId: true, type: true, content: true },
    });
  const clear = (c: Child) =>
    db.practiceSession.deleteMany({ where: { learnerProfileId: c.learner.id } });

  it.each([...HELD_QUESTIONS])("%s: never in a mastery challenge or a quick one", async (key) => {
    const c = await childFor(key);
    const five = (await beside(c, { objectiveId: c.objectiveId })).slice(0, 5).map((q) => q.id);
    expect(five).toHaveLength(5);
    // A second topic of the subject practised, with a question short enough for a quick challenge
    // (none with a reading passage): a quick challenge mixes topics.
    const short = (q: { content: unknown }) =>
      !(q.content as { passageText?: unknown }).passageText;
    const elsewhere = await db.question.findMany({
      where: {
        source: "authored",
        type: { notIn: WRITTEN_DB_TYPES },
        status: { not: "retired" },
        authoredKey: {
          startsWith: key.slice(0, key.indexOf("-T") + 1),
          notIn: [...HELD_QUESTIONS],
        },
        objective: { topicId: { not: c.topicId } },
      },
      orderBy: { authoredKey: "asc" },
      select: { content: true, objectiveId: true },
    });
    const other = elsewhere.find(short)!;
    await db.mastery.create({
      data: {
        learnerProfileId: c.learner.id,
        objectiveId: other.objectiveId,
        attemptsCount: 5,
        sessionsCount: 1,
        lastPractisedAt: new Date(),
      },
    });
    const quick = async (view: Db) => {
      const got = await asked((await startQuick(view, c.learner, subjectOf(key), opts))!);
      await clear(c);
      return got;
    };
    await onlyHeldLeft(c, async () => {
      expect(await quick(getLearnerDb())).not.toContain(c.questionId);
      // Control. One with a reading passage is too long for a quick challenge anyway.
      const held = await db.question.findUniqueOrThrow({ where: { id: c.questionId } });
      expect((await quick(db)).includes(c.questionId)).toBe(short(held));
    });
    // Enough right answers, in two rounds, for a mastery challenge on this topic.
    const ready = async () => {
      for (const n of [0, 1])
        await db.practiceSession.create({
          data: {
            learnerProfileId: c.learner.id,
            topicId: c.topicId,
            plan: {},
            completedAt: new Date(),
            attempts: {
              create: Array.from({ length: 8 }, (_, i) => ({
                learnerProfileId: c.learner.id,
                objectiveId: c.objectiveId,
                questionId: five[i % 5],
                questionIndex: i,
                shown: { prompt: `${n}-${i}` },
                answerGiven: "a",
                isCorrect: true,
              })),
            },
          },
        });
    };
    await onlyHeldLeft(
      c,
      async () => {
        await ready();
        const mine = await startMastery(getLearnerDb(), c.learner, c.topicId, opts);
        expect((await asked(mine!)).sort()).toEqual([...five].sort());
        await clear(c);
        await ready();
        const plain = await startMastery(db, c.learner, c.topicId, opts);
        expect((await asked(plain!)).sort()).toEqual([...five, c.questionId].sort());
      },
      five,
    );
  });

  it.each([...HELD_QUESTIONS])("%s: never the second question after help", async (key) => {
    const c = await childFor(key);
    const choice = (await beside(c, { objectiveId: c.objectiveId })).find(
      (q) => (q.content as { format?: string }).format === "choose_one",
    )!;
    /** A round of one question, wrong twice: what comes next? */
    const second = async (view: Db) => {
      const id = (await startPractice(getLearnerDb(), c.learner, c.topicId, opts))!;
      expect(await asked(id)).toEqual([choice.id]);
      const answer = await scriptedAnswer(db, id, 0, false);
      await submitAnswer(view, c.learner.id, { sessionId: id, index: 0, answer });
      const again = (await scriptedHelpAnswer(db, id, false))!;
      const r = await submitHelp(view, c.learner.id, { sessionId: id, ...again });
      const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
      await clear(c);
      const twin = (plan as { pending?: { twin?: { questionId: string } } }).pending?.twin;
      return [r.ok && r.outcome, twin?.questionId];
    };
    await onlyHeldLeft(c, async () => {
      expect(await second(getLearnerDb())).toEqual(["explained", undefined]);
      expect(await second(db)).toEqual(["twin", c.questionId]);
    }, [choice.id]);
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
    const plainHolds = new Set<string>();
    for (const key of HELD_QUESTIONS) {
      const c = await childFor(key);
      const paper = async (view: Db, term: number) => {
        const id = await startExam(view, c.learner, subjectOf(key), term, opts);
        const found = id ? await asked(id) : null;
        await db.practiceTest.deleteMany({ where: { learnerProfileId: c.learner.id } });
        return found;
      };
      // One question left in each topic, the held one in its own: then every paper about that topic
      // needs it. Only terms 2 and 4 have papers.
      const kept = new Set([c.topicId]);
      const spare = (q: { id: string; objective: { topicId: string } }) =>
        q.id !== c.questionId && (kept.has(q.objective.topicId) || !kept.add(q.objective.topicId));
      const grade = key.slice(0, key.indexOf("-T") + 1);
      await without({ authoredKey: { startsWith: grade } }, spare, async () => {
        for (const term of [2, 4]) {
          const mine = await paper(getLearnerDb(), term);
          expect(mine?.length).toBeGreaterThan(0);
          expect(mine!.filter((q) => held.has(q))).toEqual([]);
          // Control: the plain database does put it on such a paper.
          if ((await paper(db, term))?.includes(c.questionId)) plainHolds.add(key);
        }
      });
      await db.user.deleteMany();
    }
    expect([...plainHolds]).toEqual([...HELD_QUESTIONS]);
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

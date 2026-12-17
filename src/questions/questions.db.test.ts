/**
 * Hand-written tap questions (Stage 25a) against the test database: the import's safety rules,
 * and practice sessions that serve, mark and store them, for this child only.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { seededRng } from "@/practice/numbers";
import {
  practiceView,
  scriptedAnswer,
  SESSION_LENGTH,
  startPractice,
  submitAnswer,
} from "@/practice/session";
import { questionFiles } from "@/db/seed";
import { FINISHED, QUESTIONS_PER_OBJECTIVE } from "./coverage";
import type { QuestionFile } from "./formats";
import {
  importQuestionFile,
  parseQuestionFile,
  QuestionImportError,
  readQuestionFile,
} from "./import";
import { WRITTEN_DB_TYPES } from "./written";

const db = testDb();
// Curriculum is read-only to the website role: fixtures and imports go through the privileged test connection.
const fixtures = adminDb();
const DRAFTS = { allowDraftContent: true };
const NST = "data/questions/nst/grade6.json";
let photosynthesisId = "";
let foodWebsId = "";
let englishId = "";

async function makeChild(nickname = "Thabo", gradeNumber = 6, language = "en") {
  return db.learnerProfile.create({
    data: { nickname, gradeNumber, avatarKey: "rhino", pinHash: "x", language },
  });
}

type Item = { type: string; authoredKey?: string; tap?: { format: string }; answer: string };
async function items(sessionId: string) {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return (s.plan as { items: Item[] }).items;
}

/**
 * A session on the topic that includes a question of this format, answered right up to it
 * (Stage 28a: a topic now has more questions than one session asks).
 */
async function sessionUpTo(
  child: Awaited<ReturnType<typeof makeChild>>,
  topicId: string,
  format: string,
) {
  for (let seed = 1; seed < 100; seed++) {
    const id = (await startPractice(db, child, topicId, { ...DRAFTS, rng: seededRng(seed) }))!;
    const list = await items(id);
    const at = list.findIndex((i) => i.tap?.format === format);
    if (at < 0) continue;
    for (let i = 0; i < at; i++) {
      const answer = await scriptedAnswer(db, id, i, true);
      await submitAnswer(db, child.id, { sessionId: id, index: i, answer });
    }
    return { id, at };
  }
  throw new Error(`no session with a ${format} question`);
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb()); // imports data/questions too
  photosynthesisId = (
    await db.topic.findFirstOrThrow({
      where: { code: "NST-G6-T1-01", curriculumVersion: { isActive: true } },
    })
  ).id;
  foodWebsId = (
    await db.topic.findFirstOrThrow({
      where: { code: "NST-G6-T1-04", curriculumVersion: { isActive: true } },
    })
  ).id;
  englishId = (
    await db.objective.findFirstOrThrow({
      where: { code: "ENGHL-G6-T1-04-01" },
      select: { topicId: true },
    })
  ).topicId;
});

beforeEach(async () => {
  await db.learnerProfile.deleteMany();
});

afterAll(async () => {
  await db.$disconnect();
});

describe("importing question files", () => {
  const file = (): QuestionFile => readQuestionFile(NST);

  it("stores every question as a draft with its full marking plan, once", async () => {
    const stored = await db.question.findMany({
      // Tap questions only: the written questions (Stage 46) come from their own file.
      where: { authoredKey: { startsWith: "NST-G6-" }, type: { notIn: WRITTEN_DB_TYPES } },
    });
    expect(stored.length).toBe(file().questions.length);
    expect(stored.every((q) => q.status === "draft" && q.source === "authored")).toBe(true);
    const best = stored.find((q) => q.authoredKey === "NST-G6-T1-01-02-Q2")!;
    expect(best.type).toBe("best_explanation");
    expect(best.content).toMatchObject({
      format: "best_explanation",
      answer: "a",
      mixUps: { c: "PLANTS_FEED_FROM_SOIL" },
      mixUpText: { PLANTS_FEED_FROM_SOIL: { en: expect.any(String), af: expect.any(String) } },
    });
    // Importing again changes nothing.
    expect(await importQuestionFile(fixtures, file())).toEqual({
      created: 0,
      reworded: 0,
      retired: 0,
    });
  });

  it("keeps the status of a stored question (a reviewer's decision stays)", async () => {
    await fixtures.question.update({
      where: { authoredKey: "NST-G6-T1-01-01-Q1" },
      data: { status: "approved" },
    });
    await importQuestionFile(fixtures, file());
    const q = await db.question.findUniqueOrThrow({ where: { authoredKey: "NST-G6-T1-01-01-Q1" } });
    expect(q.status).toBe("approved");
    await fixtures.question.update({ where: { id: q.id }, data: { status: "draft" } });
  });

  it("corrects the wording of a draft question, keeping how it is marked", async () => {
    const f = file();
    const q0 = f.questions[0];
    f.questions[0] = { ...q0, af: { ...q0.af, prompt: `${q0.af.prompt} (reworded)` } };
    expect(await importQuestionFile(fixtures, f)).toEqual({ created: 0, reworded: 1, retired: 0 });
    const stored = await db.question.findUniqueOrThrow({ where: { authoredKey: q0.id } });
    expect(stored.content).toMatchObject({ af: { prompt: `${q0.af.prompt} (reworded)` } });
    expect(stored.status).toBe("draft");
    // Back to the file's wording.
    expect(await importQuestionFile(fixtures, file())).toEqual({
      created: 0,
      reworded: 1,
      retired: 0,
    });
  });

  it("never rewords a reviewed question, and never changes how a question is marked", async () => {
    const q0 = file().questions[0];
    await fixtures.question.update({
      where: { authoredKey: q0.id },
      data: { status: "in_review" },
    });
    const f = file();
    f.questions[0] = { ...q0, en: { ...q0.en, prompt: "Reworded?" } };
    await expect(importQuestionFile(fixtures, f)).rejects.toThrow(/never changed by an import/);
    await fixtures.question.update({ where: { authoredKey: q0.id }, data: { status: "draft" } });
    const g = file();
    g.questions[0] = { ...q0, answer: q0.answer === "b" ? "a" : "b" };
    await expect(importQuestionFile(fixtures, g)).rejects.toThrow(QuestionImportError);
    const stored = await db.question.findUniqueOrThrow({ where: { authoredKey: q0.id } });
    expect(stored.content).toMatchObject({ answer: q0.answer, en: { prompt: q0.en.prompt } });
  });

  it("refuses an unknown objective, or one of another subject or grade, and adds nothing", async () => {
    const before = await db.question.count();
    const q = { ...file().questions[0], id: "NST-G6-NEW-Q1" };
    for (const [objective, problem] of [
      ["NST-G6-T9-99-99", /Unknown objective/],
      ["NST-G5-T1-01-01", /not a NST Grade 6 objective/],
      ["ENGHL-G6-T1-04-01", /not a NST Grade 6 objective/],
    ] as const) {
      // One question only, so no replacement ("superseded") entries from the real file.
      const f = parseQuestionFile({ ...file(), questions: [{ ...q, objective }], superseded: [] });
      await expect(importQuestionFile(fixtures, f)).rejects.toThrow(problem);
    }
    expect(await db.question.count()).toBe(before);
  });
});

describe("practising tap questions", () => {
  it("a topic with tap questions can be practised; the screen never gets the answer", async () => {
    const child = await makeChild();
    const id = (await startPractice(db, child, photosynthesisId, {
      ...DRAFTS,
      rng: seededRng(3),
    }))!;
    expect(id).toBeTruthy();
    const list = await items(id);
    // More than 10 questions on this topic: 10 of them, each once.
    expect(list).toHaveLength(SESSION_LENGTH);
    expect(new Set(list.map((i) => i.authoredKey)).size).toBe(SESSION_LENGTH);
    expect(list.every((i) => i.type === "tap" && i.authoredKey)).toBe(true);
    const view = (await practiceView(db, child.id, id))!;
    expect(view.showsDraft).toBe(true);
    expect(view.current?.type).toBe("tap");
    expect(view.current?.level).toBeNull();
    const json = JSON.stringify(view);
    expect(json).not.toMatch(/"answer"|"mark"|"why"|mixUp/);
    expect(view.current?.tap?.hint).toBeTruthy();
  });

  it("drafts stay hidden when drafts are not allowed", async () => {
    const child = await makeChild();
    expect(
      await startPractice(db, child, photosynthesisId, { allowDraftContent: false }),
    ).toBeNull();
  });

  it("marks right and wrong, stores the keys tapped and the mix-up a wrong tap may show", async () => {
    const child = await makeChild();
    const id = (await startPractice(db, child, foodWebsId, { ...DRAFTS, rng: seededRng(5) }))!;
    const list = await items(id);
    for (let i = 0; i < list.length; i++) {
      const right = i % 2 === 0;
      const answer = await scriptedAnswer(db, id, i, right);
      const r = await submitAnswer(db, child.id, { sessionId: id, index: i, answer });
      expect(r.ok && r.correct, `${list[i].authoredKey} ${answer}`).toBe(right);
      // A wrong answer opens help (Stage 49a), and then the answer stays secret.
      if (r.ok) expect(r.correctAnswer).toBe(r.help ? "" : list[i].answer);
    }
    const attempts = await db.attempt.findMany({
      where: { practiceSessionId: id },
      orderBy: { questionIndex: "asc" },
    });
    expect(attempts).toHaveLength(list.length);
    expect(attempts.filter((a) => a.isCorrect)).toHaveLength(Math.ceil(list.length / 2));
    for (const a of attempts) {
      expect(a.answerGiven).toMatch(/^[a-z0-9:,]{1,50}$/);
      expect(a.shown).toMatchObject({
        format: expect.any(String),
        authoredKey: expect.any(String),
      });
    }
    // The word-bank question names a mix-up for both wrong words.
    const wordBank = attempts.find(
      (a) => (a.shown as { format: string }).format === "word_bank" && !a.isCorrect,
    );
    if (wordBank) expect(wordBank.misconceptionCode).toBe("MIXES_UP_FOOD_WEB_ROLES");
    const session = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    expect(session.completedAt).not.toBeNull();
    const mastery = await db.mastery.findMany({ where: { learnerProfileId: child.id } });
    expect(mastery.length).toBeGreaterThan(0);
  });

  it("an answer the code cannot read is refused and never stored", async () => {
    const child = await makeChild();
    const id = (await startPractice(db, child, photosynthesisId, {
      ...DRAFTS,
      rng: seededRng(1),
    }))!;
    for (const answer of ["", "z", "a,a", "hello world", "<b>x</b>", "1".repeat(50)]) {
      expect(await submitAnswer(db, child.id, { sessionId: id, index: 0, answer })).toEqual({
        ok: false,
        reason: "cannot_mark",
      });
    }
    expect(await db.attempt.count({ where: { practiceSessionId: id } })).toBe(0);
  });

  it("spelling: stores the one word, in lower case; letters only", async () => {
    const child = await makeChild();
    const first = await sessionUpTo(child, englishId, "spell");
    expect(
      await submitAnswer(db, child.id, {
        sessionId: first.id,
        index: first.at,
        answer: "happy ness",
      }),
    ).toEqual({ ok: false, reason: "cannot_mark" });
    const r = await submitAnswer(db, child.id, {
      sessionId: first.id,
      index: first.at,
      answer: "Happiness",
    });
    expect(r).toMatchObject({ ok: true, correct: true, correctAnswer: "happiness" });
    const again = await sessionUpTo(child, englishId, "spell");
    const r2 = await submitAnswer(db, child.id, {
      sessionId: again.id,
      index: again.at,
      answer: "happyness",
    });
    expect(r2).toMatchObject({ ok: true, correct: false });
    const spelled = await db.attempt.findMany({
      where: { learnerProfileId: child.id, question: { type: "spell" } },
      orderBy: { answeredAt: "asc" },
      select: { answerGiven: true },
    });
    expect(spelled.map((g) => g.answerGiven)).toEqual(["happiness", "happyness"]);
  });

  it("a language subject is practised in its own language, whatever the child's language", async () => {
    const anri = await makeChild("Anri", 6, "af");
    const { id } = await sessionUpTo(anri, englishId, "spell");
    const view = (await practiceView(db, anri.id, id))!;
    expect(view.current?.prompt).toContain("Spell the abstract noun");
  });

  it("a reading question shows its passage, in the subject's language", async () => {
    const anri = await makeChild("Anri", 6, "af");
    const readingId = (
      await db.topic.findFirstOrThrow({
        where: { code: "ENGHL-G6-T1-02", curriculumVersion: { isActive: true } },
      })
    ).id;
    const id = (await startPractice(db, anri, readingId, { ...DRAFTS, rng: seededRng(1) }))!;
    const view = (await practiceView(db, anri.id, id))!;
    expect(view.current?.tap?.passage?.title).toBeTruthy();
    expect(view.current?.tap?.passage?.text.length).toBeGreaterThan(100);
  });

  it("an Afrikaans child gets the Afrikaans words, with the same keys", async () => {
    const anri = await makeChild("Anri", 6, "af");
    const id = (await startPractice(db, anri, photosynthesisId, { ...DRAFTS, rng: seededRng(4) }))!;
    const view = (await practiceView(db, anri.id, id))!;
    const tf = (await items(id)).find((i) => i.tap?.format === "true_false");
    expect(view.current?.prompt).toMatch(/[a-zêë]/);
    if (tf) expect(tf.answer).toMatch(/^(Waar|Onwaar)$/);
    const keys = view.current!.tap!.options.map((o) => o.key);
    expect(keys.every((k) => /^[a-z0-9]+$/.test(k))).toBe(true);
  });

  it("a child of another family can never see or answer another child's tap questions", async () => {
    const thabo = await makeChild();
    const other = await makeChild("Lerato");
    const id = (await startPractice(db, thabo, photosynthesisId, DRAFTS))!;
    expect(await practiceView(db, other.id, id)).toBeNull();
    const answer = await scriptedAnswer(db, id, 0, true);
    expect(await submitAnswer(db, other.id, { sessionId: id, index: 0, answer })).toEqual({
      ok: false,
      reason: "not_found",
    });
    expect(await db.attempt.count({ where: { practiceSessionId: id } })).toBe(0);
  });
});

describe("coverage of finished stages", () => {
  const classroomOnly = new Set(
    questionFiles().flatMap((p) => readQuestionFile(p).classroomOnly.map((c) => c.objective)),
  );
  for (const part of FINISHED) {
    it(`${part.subject} Grade ${part.grade} Term ${part.term} (Stage ${part.stage}): every objective has questions or is classroom only`, async () => {
      const objectives = await db.objective.findMany({
        where: { code: { startsWith: part.prefix } },
        select: {
          code: true,
          topic: { select: { code: true } },
          // Everyday-practice questions only; written ones (Stage 46) are for practice tests.
          questions: {
            where: { authoredKey: { not: null }, type: { notIn: WRITTEN_DB_TYPES } },
            select: { type: true },
          },
        },
      });
      expect(objectives.length).toBeGreaterThan(0);
      const short = objectives
        .filter((o) => !classroomOnly.has(o.code) && o.questions.length < QUESTIONS_PER_OBJECTIVE)
        .map((o) => `${o.code}: ${o.questions.length}`);
      expect(short, "objectives without enough questions").toEqual([]);
      const formats = new Map<string, Set<string>>();
      for (const o of objectives) {
        const set = formats.get(o.topic.code) ?? new Set<string>();
        for (const q of o.questions) set.add(q.type);
        formats.set(o.topic.code, set);
      }
      for (const [topic, set] of formats) {
        if (set.size > 0) expect(set.size, `${topic} formats`).toBeGreaterThanOrEqual(2);
      }
    });
  }
});

describe("the database accepts what the question files allow", () => {
  it("every mix-up code in every question file can be stored with an answer", async () => {
    // A wrong tap stores its mix-up code; the database has its own rule for codes, so a code the
    // file checks allow but the database refuses would crash the child's screen (found in 25b).
    const codes = [
      ...new Set(
        questionFiles().flatMap((p) =>
          readQuestionFile(p).questions.flatMap((q) => Object.values(q.mixUps ?? {})),
        ),
      ),
    ];
    expect(codes.length).toBeGreaterThan(0);
    const child = await makeChild();
    const objective = await db.objective.findFirstOrThrow({ where: { topicId: photosynthesisId } });
    for (let i = 0; i < codes.length; i += 10) {
      const session = await db.practiceSession.create({
        data: { learnerProfileId: child.id, topicId: photosynthesisId, plan: {} },
      });
      await db.attempt.createMany({
        data: codes.slice(i, i + 10).map((code, j) => ({
          practiceSessionId: session.id,
          questionIndex: j,
          learnerProfileId: child.id,
          objectiveId: objective.id,
          shown: {},
          answerGiven: "b",
          isCorrect: false,
          misconceptionCode: code,
        })),
      });
    }
    expect(await db.attempt.count({ where: { learnerProfileId: child.id } })).toBe(codes.length);
  });
});

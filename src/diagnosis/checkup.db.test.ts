/**
 * Check-ups, the evidence rules and the parent report, against the test database with the
 * real curriculum and the Grade 6 fractions check-up content.
 */
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from "vitest";
import { DIAGNOSTIC_FILES, seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { ChildNotFoundError } from "@/lib/learners";
import { seededRng } from "@/practice/numbers";
import {
  checkupStatus,
  completeLesson,
  laterRecheckStatus,
  dxView,
  lessonFor,
  MAX_FOLLOW_UPS,
  QUESTIONS_PER_SKILL,
  scriptedDxAnswer,
  startCheckup,
  startSkillSession,
  submitDx,
  topicContent,
} from "./checkup";
import {
  checkDiagnosticFile,
  DiagnosticImportError,
  importDiagnostics,
  readDiagnosticFile,
} from "./import";
import { parentDiagnosis, topicDiagnosis } from "./report";
import { questionKey } from "@/learning/fractions-brain";
import type { Prisma } from "@/generated/prisma/client";
import { importQuestionTemplates, readTemplateFile } from "@/practice/import-templates";

const TEMPLATE_FILE = "data/curriculum/grade6_maths_question_templates.json";
import { en } from "@/i18n/en";
import { GENERATORS, isGeneratorKey } from "./generators";
import { isRetiredForm, MOVED_FROM } from "./retired-forms";
import { JOURNEYS } from "@/learning/journeys/load";
import { resetConfigForTests } from "@/lib/config";
import { SAME_DAY_V45 } from "@/learning/engine/same-day-rules";

const db = testDb();
const DRAFTS = { allowDraftContent: true };
const T0_ = new Date("2026-11-02T13:00:00Z");
/** Fixed time and random numbers, so every run asks the same questions. */
const FIXED = { ...DRAFTS, now: T0_, rng: seededRng(2) };
const DAY = 24 * 3600_000;
const T0 = new Date("2026-11-02T13:00:00Z").getTime(); // a Monday afternoon in South Africa
const day = (n: number, minutes = 0) => new Date(T0 + n * DAY + minutes * 60_000);

let fractionsId = "";
let skillIds: Record<string, string> = {};

async function makeChild(gradeNumber = 6, nickname = "Thabo") {
  return db.learnerProfile.create({
    data: { nickname, gradeNumber, avatarKey: "rhino", pinHash: "x" },
  });
}
const learnerOf = (c: { id: string; gradeNumber: number }) => ({
  id: c.id,
  gradeNumber: c.gradeNumber,
  language: "en",
});

type Item = {
  itemId: string;
  skillId: string;
  skillCode: string;
  category: string;
  followUp?: boolean;
  laterRecheck?: boolean;
  sameSkill?: boolean;
  forSkill?: string;
  q: { wrong: Record<string, string> };
};
async function items(sessionId: string): Promise<Item[]> {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return (s.plan as { items: Item[] }).items;
}

type How = "right" | "wrong" | "notSure" | { misconception: string };
/** Play a whole check-up or skill session; `how` decides each answer from the question. */
async function play(
  childId: string,
  sessionId: string,
  how: (it: Item, i: number) => How,
  at: Date,
) {
  // Start from the next unanswered question.
  let i = await db.attempt.count({ where: { practiceSessionId: sessionId } });
  let last;
  for (;;) {
    const list = await items(sessionId);
    if (i >= list.length) break;
    const h = how(list[i], i);
    const answer =
      h === "notSure" ? "" : await scriptedDxAnswer(db, sessionId, i, h === "wrong" ? "wrong" : h);
    last = await submitDx(
      db,
      childId,
      { sessionId, index: i, answer, notSure: h === "notSure" },
      { ...DRAFTS, now: new Date(at.getTime() + i * 30_000), rng: seededRng(i + 1) },
    );
    expect(last.ok, JSON.stringify(last)).toBe(true);
    i++;
  }
  return last;
}

async function checkup(childId: string, at: Date, how: (it: Item, i: number) => How) {
  const r = await startCheckup(db, learnerOf({ id: childId, gradeNumber: 6 }), fractionsId, {
    ...DRAFTS,
    now: at,
    rng: seededRng(at.getTime() % 1000),
  });
  if (!r.ok) throw new Error(r.reason);
  await play(childId, r.sessionId, how, at);
  return r.sessionId;
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  fractionsId = (await db.topic.findFirstOrThrow({ where: { code: "G6-T2-05" } })).id;
  const skills = await db.diagnosticSkill.findMany();
  skillIds = Object.fromEntries(skills.map((s) => [s.code, s.id]));
});
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

describe("check-up content", () => {
  it("is loaded as draft, linked to real ATP objectives, and loading again changes nothing", async () => {
    // The fractions content (the D2 decimals draft adds its own two skills, tested elsewhere).
    expect(await db.diagnosticSkill.count({ where: { topic: { code: "G6-T2-05" } } })).toBe(10);
    expect(await db.diagnosticSkill.count({ where: { status: { not: "draft" } } })).toBe(0);
    expect(await db.diagnosticItem.count({ where: { status: { not: "draft" } } })).toBe(0);
    expect(await db.misconception.count({ where: { status: { not: "draft" } } })).toBe(0);
    const equiv = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR6-EQUIV" },
      include: { objectives: { include: { objective: true } } },
    });
    expect(equiv.objectives.map((o) => o.objective.code)).toEqual(["G6-T2-05-07"]);
    const file = readDiagnosticFile(DIAGNOSTIC_FILES[0]);
    expect(await importDiagnostics(db, file)).toEqual({ created: 0, updated: [] });
  });

  it("refuses an import that would change stored content", async () => {
    const file = readDiagnosticFile(DIAGNOSTIC_FILES[0]);
    const changed = structuredClone(file);
    changed.items[0].params = { denominators: [2, 3], sameTopUpTo: 1 };
    await expect(importDiagnostics(db, changed)).rejects.toThrow(/Import refused/);
  });

  // Founder, 10 December 2026: development and preview databases take in changed drafts.
  it("outside production (updateDrafts), changed draft rows update in place and are listed", async () => {
    const file = readDiagnosticFile(DIAGNOSTIC_FILES[0]);
    const changed = structuredClone(file);
    changed.items[0].params = { denominators: [2, 3], sameTopUpTo: 1 };
    changed.lessons[0].steps = [{ text: "A changed draft step." }, ...changed.lessons[0].steps];
    changed.misconceptions[0].doTogether = "A changed draft idea to try together.";
    try {
      const r = await importDiagnostics(db, changed, { updateDrafts: true });
      expect(r.created).toBe(0);
      expect(r.updated).toHaveLength(3);
      const l = changed.lessons[0];
      const lesson = await db.skillLesson.findFirstOrThrow({
        where: { skillId: skillIds[l.skill], language: l.language, explanation: l.explanation },
      });
      expect((lesson.steps as { text: string }[])[0].text).toBe("A changed draft step.");
      expect(lesson.status).toBe("draft");
      // Loading the same file again changes nothing more.
      expect((await importDiagnostics(db, changed, { updateDrafts: true })).updated).toEqual([]);
    } finally {
      // Put the real content back for the other tests.
      await importDiagnostics(db, file, { updateDrafts: true });
    }
    expect(await importDiagnostics(db, file)).toEqual({ created: 0, updated: [] });
  });

  it("even with updateDrafts, reviewed (non-draft) content is never changed by an import", async () => {
    const file = readDiagnosticFile(DIAGNOSTIC_FILES[0]);
    const l = file.lessons[0];
    const where = { skillId: skillIds[l.skill], language: l.language, explanation: l.explanation };
    const lesson = await db.skillLesson.findFirstOrThrow({ where });
    await db.skillLesson.update({ where: { id: lesson.id }, data: { status: "approved" } });
    try {
      const changed = structuredClone(file);
      changed.lessons[0].steps = [{ text: "Not allowed." }, ...changed.lessons[0].steps];
      await expect(importDiagnostics(db, changed, { updateDrafts: true })).rejects.toThrow(
        /Import refused: lesson/,
      );
      expect((await db.skillLesson.findFirstOrThrow({ where })).steps).toEqual(lesson.steps);
    } finally {
      await db.skillLesson.update({ where: { id: lesson.id }, data: { status: "draft" } });
    }
  });

  it("maths settings: a changed draft updates outside production, refused otherwise or once reviewed", async () => {
    const file = readTemplateFile(TEMPLATE_FILE);
    const changed = structuredClone(file);
    const q = changed.questions[0];
    const before = await db.question.findFirstOrThrow({
      where: {
        source: "template",
        templateKey: q.templateKey,
        objective: { code: q.objectiveCode },
      },
    });
    changed.questions[0] = { ...q, basis: `${q.basis} (changed in a test)` };
    await expect(importQuestionTemplates(db, changed)).rejects.toThrow(/Import refused/);
    try {
      const r = await importQuestionTemplates(db, changed, { updateDrafts: true });
      expect(r).toEqual({ created: 0, updated: [`${q.objectiveCode} ${q.templateKey}`] });
      const after = await db.question.findUniqueOrThrow({ where: { id: before.id } });
      expect((after.params as { basis: string }).basis).toMatch(/changed in a test/);
      expect(after.status).toBe("draft");
      await db.question.update({ where: { id: before.id }, data: { status: "approved" } });
      await expect(importQuestionTemplates(db, file, { updateDrafts: true })).rejects.toThrow(
        /Import refused/,
      );
    } finally {
      await db.question.update({
        where: { id: before.id },
        data: { status: before.status, params: before.params as Prisma.InputJsonValue },
      });
    }
    expect(await importQuestionTemplates(db, file)).toEqual({ created: 0, updated: [] });
  });

  it("refuses files with unknown generators, bad settings or undescribed misconceptions", () => {
    const file = readDiagnosticFile(DIAGNOSTIC_FILES[0]);
    const bad1 = structuredClone(file);
    bad1.items[0].generator = "made-up";
    expect(() => checkDiagnosticFile(bad1)).toThrow(DiagnosticImportError);
    const bad2 = structuredClone(file);
    bad2.items[0].params = { denominators: "no" };
    expect(() => checkDiagnosticFile(bad2)).toThrow(/bad settings/);
    const bad3 = structuredClone(file);
    bad3.misconceptions = bad3.misconceptions.filter((m) => m.code !== "ADDS_TOPS_AND_BOTTOMS");
    expect(() => checkDiagnosticFile(bad3)).toThrow(/not described/);
  });

  it("refuses a skill without 3 re-check forms of its own (Stage 24c)", () => {
    const file = readDiagnosticFile(DIAGNOSTIC_FILES[0]);
    const few = structuredClone(file);
    const i = few.items.findIndex((x) => x.skill === "FR6-OF" && x.use === "recheck");
    few.items.splice(i, 1);
    expect(() => checkDiagnosticFile(few)).toThrow(/FR6-OF: needs at least 3/);
    const same = structuredClone(file);
    same.items.push({ ...same.items[0], category: "application", use: "recheck" });
    expect(() => checkDiagnosticFile(same)).toThrow(/also a practice form/);
  });

  it("stores the learning order, and refuses circles or links to other kinds of skill", async () => {
    const mixed = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR6-MIXED" },
      include: { learnAfter: { include: { firstSkill: true } } },
    });
    expect(mixed.learnAfter.map((l) => l.firstSkill.code)).toEqual(["FR6-ADDSUB"]);
    const file = readDiagnosticFile(DIAGNOSTIC_FILES[0]);
    const circle = structuredClone(file);
    circle.skills.find((s) => s.code === "FR6-EQUIV")!.learnAfter = ["FR6-MIXED"];
    expect(() => checkDiagnosticFile(circle)).toThrow(/circle/);
    const earlier = structuredClone(file);
    earlier.skills.find((s) => s.code === "FR6-OF")!.learnAfter = ["FR5-OF"];
    expect(() => checkDiagnosticFile(earlier)).toThrow(/another target skill/);
    const self = structuredClone(file);
    self.skills.find((s) => s.code === "FR6-OF")!.learnAfter = ["FR6-OF"];
    expect(() => checkDiagnosticFile(self)).toThrow(/another target skill/);
  });
});

describe("starting a check-up", () => {
  it("asks 2 questions per Grade 6 skill, of different kinds, and never sends the answer", async () => {
    const child = await makeChild();
    const r = await startCheckup(db, learnerOf(child), fractionsId, {
      ...DRAFTS,
      rng: seededRng(3),
    });
    expect(r.ok).toBe(true);
    const id = (r as { sessionId: string }).sessionId;
    const list = await items(id);
    expect(list).toHaveLength(6 * QUESTIONS_PER_SKILL);
    for (const code of [
      "FR6-COMPARE",
      "FR6-EQUIV",
      "FR6-ADDSUB",
      "FR6-MIXED",
      "FR6-OF",
      "FR6-PERCENT",
    ]) {
      const mine = list.filter((x) => x.skillCode === code);
      expect(mine).toHaveLength(2);
      expect(mine[0].category).not.toBe(mine[1].category);
    }
    const view = (await dxView(db, child.id, id))!;
    expect(view.showsDraft).toBe(true);
    expect(view.kind).toBe("checkup");
    expect(Object.keys(view.current!).sort()).toEqual(
      ["allowWhole", "choices", "hint", "prompt", "type", "visual"].sort(),
    );
    expect(JSON.stringify(view)).not.toContain('"answer"');
    expect(JSON.stringify(view)).not.toContain('"wrong"');
  });

  it("is only for the topic's grade, and only while draft content is allowed", async () => {
    const g4 = await makeChild(4, "Lindi");
    expect(await startCheckup(db, learnerOf(g4), fractionsId, DRAFTS)).toEqual({
      ok: false,
      reason: "not_available",
    });
    const g6 = await makeChild();
    expect(
      await startCheckup(db, learnerOf(g6), fractionsId, { allowDraftContent: false }),
    ).toEqual({ ok: false, reason: "not_available" });
  });

  it("carries on an unfinished check-up, and allows one finished check-up a day", async () => {
    const child = await makeChild();
    const a = await startCheckup(db, learnerOf(child), fractionsId, { ...DRAFTS, now: day(0) });
    const b = await startCheckup(db, learnerOf(child), fractionsId, { ...DRAFTS, now: day(0, 5) });
    expect(b).toEqual(a);
    await play(child.id, (a as { sessionId: string }).sessionId, () => "right", day(0, 6));
    expect(
      await startCheckup(db, learnerOf(child), fractionsId, { ...DRAFTS, now: day(0, 60) }),
    ).toEqual({
      ok: false,
      reason: "done_today",
    });
    expect(
      (await startCheckup(db, learnerOf(child), fractionsId, { ...DRAFTS, now: day(1) })).ok,
    ).toBe(true);
  });
});

async function digDeeper(seed: number) {
  const child = await makeChild();
  const r = (await startCheckup(db, learnerOf(child), fractionsId, {
    ...DRAFTS,
    rng: seededRng(seed),
  })) as {
    sessionId: string;
  };
  const list = await items(r.sessionId);
  // The first question with a wrong answer that points to a misunderstanding.
  const i = list.findIndex((x) => Object.values(x.q.wrong).some(Boolean));
  const code = Object.values(list[i].q.wrong).find(Boolean)!;
  expect(i).toBeGreaterThanOrEqual(0);
  // Answer up to it correctly, then make the classic mistake.
  for (let k = 0; k < i; k++) {
    const answer = await scriptedDxAnswer(db, r.sessionId, k, "right");
    await submitDx(db, child.id, { sessionId: r.sessionId, index: k, answer }, DRAFTS);
  }
  const answer = await scriptedDxAnswer(db, r.sessionId, i, { misconception: code });
  await submitDx(
    db,
    child.id,
    { sessionId: r.sessionId, index: i, answer },
    { ...DRAFTS, rng: seededRng(seed + 100) },
  );
  const after = await items(r.sessionId);
  expect(after).toHaveLength(list.length + 1);
  const added = after[after.length - 1];
  expect(added.followUp).toBe(true);
  // Another live (not retired) practice question that can show this mix-up?
  const others = (
    await db.diagnosticItem.findMany({
      where: { use: "practice", id: { not: list[i].itemId } },
      select: { generatorKey: true },
    })
  ).filter(
    (x) =>
      isGeneratorKey(x.generatorKey) &&
      !isRetiredForm(x.generatorKey) &&
      (GENERATORS[x.generatorKey].reveals as readonly string[]).includes(code),
  );
  if (others.length > 0) expect(Object.values(added.q.wrong)).toContain(code);
  // None (e.g. ANSWERS_A_DIFFERENT_QUESTION since the Grade 7 discount story was retired):
  // the check-up looks for the gap in the earlier grade's skill instead.
  else expect(added.skillCode, code).toMatch(/^FR5-/);
  const stored = await db.attempt.findFirstOrThrow({
    where: { questionIndex: i, learnerProfileId: child.id },
  });
  expect(stored.misconceptionCode).toBe(code);
}

describe("a question kind that moved to another category", () => {
  it("is asked from its new row only, in a database that still holds the old one", async () => {
    const child = await makeChild(7);
    const form = "j-g7-frac-of-check";
    const now = await db.diagnosticItem.findMany({
      where: { generatorKey: form },
      include: { skill: { select: { topicId: true } } },
    });
    expect(now.map((i) => i.category)).toEqual(["application"]);
    // What a database filled before the move still holds.
    const { skillId, objectiveId, use } = now[0];
    const old = await db.diagnosticItem.create({
      data: { skillId, objectiveId, use, category: "procedural", generatorKey: form, params: {} },
    });
    try {
      const content = await topicContent(db, learnerOf(child), now[0].skill.topicId, true);
      const served = content!.skills.flatMap((s) => s.items).filter((i) => i.generatorKey === form);
      expect(served.map((i) => i.id)).toEqual([now[0].id]);
    } finally {
      await db.diagnosticItem.delete({ where: { id: old.id } });
    }
  });
  it("matches the journey files: the category a kind left is not the one it has", () => {
    const forms = JOURNEYS.flatMap((j) => j.file.forms);
    for (const [id, left] of Object.entries(MOVED_FROM)) {
      const form = forms.find((f) => f.id === id);
      expect(form, id).toBeDefined();
      expect(form!.category, id).not.toBe(left);
    }
  });
});

describe("answering a check-up", () => {
  it("shows no marks, records 'not sure', and gives XP for finishing", async () => {
    const child = await makeChild();
    const r = (await startCheckup(db, learnerOf(child), fractionsId, FIXED)) as {
      sessionId: string;
    };
    const first = await submitDx(
      db,
      child.id,
      { sessionId: r.sessionId, index: 0, answer: "", notSure: true },
      DRAFTS,
    );
    expect(first).toMatchObject({ ok: true, feedback: null, finished: false });
    const a = await db.attempt.findFirstOrThrow({ where: { learnerProfileId: child.id } });
    expect(a).toMatchObject({
      notSure: true,
      answerGiven: "?",
      isCorrect: false,
      misconceptionCode: null,
    });
    expect(a.skillId).toBeTruthy();
    expect(a.category).toBeTruthy();
    const last = await play(child.id, r.sessionId, () => "right", day(0));
    expect(last).toMatchObject({ ok: true, finished: true, feedback: null });
    expect((last as { xp?: { earned: number } }).xp?.earned).toBe(10);
    // Check-ups never touch the topic-practice labels.
    expect(await db.mastery.count()).toBe(0);
  });

  it("digs deeper after a possible misunderstanding, with a different kind of question", async () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      await digDeeper(seed);
    }
  });

  it("checks the earlier-grade skill after an unexplained wrong answer, and stops at 4 extra questions", async () => {
    const child = await makeChild();
    const id = await checkup(child.id, day(0), () => "notSure");
    const list = await items(id);
    expect(list.filter((x) => x.followUp)).toHaveLength(MAX_FOLLOW_UPS);
    expect(list.filter((x) => x.followUp && x.skillCode.startsWith("FR5-")).length).toBeGreaterThan(
      0,
    );
  });

  it("another child cannot see or answer it", async () => {
    const child = await makeChild();
    const other = await makeChild(6, "Sizwe");
    const r = (await startCheckup(db, learnerOf(child), fractionsId, FIXED)) as {
      sessionId: string;
    };
    expect(await dxView(db, other.id, r.sessionId)).toBeNull();
    expect(
      await submitDx(db, other.id, { sessionId: r.sessionId, index: 0, answer: "1" }, DRAFTS),
    ).toEqual({
      ok: false,
      reason: "not_found",
    });
    expect(await dxView(db, child.id, "not-a-uuid")).toBeNull();
  });

  it("refuses free text and answers out of turn", async () => {
    const child = await makeChild();
    const r = (await startCheckup(db, learnerOf(child), fractionsId, FIXED)) as {
      sessionId: string;
    };
    const q = (await items(r.sessionId))[0];
    const junk = await submitDx(
      db,
      child.id,
      { sessionId: r.sessionId, index: 0, answer: "hello there" },
      DRAFTS,
    );
    expect(junk.ok).toBe(false);
    expect(
      await submitDx(db, child.id, { sessionId: r.sessionId, index: 3, answer: "1" }, DRAFTS),
    ).toEqual({
      ok: false,
      reason: "already_answered",
    });
    expect(q).toBeTruthy();
  });
});

describe("re-checks: their own question forms, and a re-check a week later (Stage 24c)", () => {
  const at = (d: Date, rng = 5) => ({ ...DRAFTS, now: d, rng: seededRng(rng) });
  const recheckIds = async (code: string) =>
    new Set(
      (
        await db.diagnosticItem.findMany({
          where: { skillId: skillIds[code], use: "recheck" },
          select: { id: true, generatorKey: true },
        })
      )
        // Retired (Grade 7) forms are never asked (curriculum corrections, CAPS p.227).
        .filter((i) => !isRetiredForm(i.generatorKey))
        .map((i) => i.id),
    );
  const allRecheck = async () =>
    new Set(
      (
        await db.diagnosticItem.findMany({
          where: { use: "recheck", skill: { topic: { code: "G6-T2-05" } } },
          select: { id: true },
        })
      ).map((i) => i.id),
    );

  /** A child who practised equivalent fractions on day 2 and passed the re-check on day 3. */
  async function learntEquiv(retestRight = 5) {
    const child = await makeChild();
    const L = learnerOf(child);
    const id = skillIds["FR6-EQUIV"];
    for (const kind of ["guided", "independent"] as const) {
      const r = await startSkillSession(db, L, id, kind, at(day(2, kind === "guided" ? 0 : 20)));
      await play(child.id, (r as { sessionId: string }).sessionId, () => "right", day(2, 21));
    }
    const re = await startSkillSession(db, L, id, "retest", at(day(3)));
    const rid = (re as { sessionId: string }).sessionId;
    await play(child.id, rid, (_, i) => (i < retestRight ? "right" : "wrong"), day(3, 1));
    return { child, L, id, rid };
  }

  it("check-ups and practice never use re-check forms", async () => {
    const child = await makeChild();
    const L = learnerOf(child);
    const reserved = await allRecheck();
    expect(reserved.size).toBe(30);
    const c = await startCheckup(db, L, fractionsId, at(day(0)));
    const g = await startSkillSession(db, L, skillIds["FR6-ADDSUB"], "guided", {
      ...at(day(0)),
      earlierSkillIds: [skillIds["FR5-ADDSUB"]],
    });
    const i = await startSkillSession(db, L, skillIds["FR6-ADDSUB"], "independent", at(day(0)));
    for (const r of [c, g, i]) {
      for (const it of await items((r as { sessionId: string }).sessionId)) {
        expect(reserved.has(it.itemId), it.skillCode).toBe(false);
      }
    }
  });

  it("'show what you learnt' uses only the skill's re-check forms, several of them", async () => {
    const { rid } = await learntEquiv();
    const own = await recheckIds("FR6-EQUIV");
    const list = await items(rid);
    expect(list).toHaveLength(5);
    for (const it of list) expect(own.has(it.itemId)).toBe(true);
    expect(new Set(list.map((it) => it.itemId)).size).toBe(own.size);
    const plan = (await db.practiceSession.findUniqueOrThrow({ where: { id: rid } })).plan;
    expect((plan as { reusedForms?: boolean }).reusedForms).toBeUndefined();
  });

  it("the re-check a week later is not due before 6 days, then mixed into the next check-up", async () => {
    const { child, L, id } = await learntEquiv();
    expect((await laterRecheckStatus(db, child.id, [id], day(8)))[0]).toMatchObject({
      due: false,
      answered: 0,
    });
    const early = await startCheckup(db, L, fractionsId, at(day(8)));
    const earlyItems = await items((early as { sessionId: string }).sessionId);
    expect(earlyItems.some((it) => it.laterRecheck)).toBe(false);
    await play(child.id, (early as { sessionId: string }).sessionId, () => "right", day(8));

    expect((await laterRecheckStatus(db, child.id, [id], day(9)))[0].due).toBe(true);
    const r = await startCheckup(db, L, fractionsId, at(day(9)));
    const sid = (r as { sessionId: string }).sessionId;
    const list = await items(sid);
    const later = list.filter((it) => it.laterRecheck);
    expect(later).toHaveLength(3);
    expect(list[0].laterRecheck).toBeFalsy(); // never first
    const own = await recheckIds("FR6-EQUIV");
    for (const it of later) {
      expect(it.skillCode).toBe("FR6-EQUIV");
      expect(own.has(it.itemId)).toBe(true);
    }
    // It waits in the unfinished check-up: practising on my own does not add it again.
    const ind = await startSkillSession(db, L, skillIds["FR6-ADDSUB"], "independent", at(day(9)));
    const indItems = await items((ind as { sessionId: string }).sessionId);
    expect(indItems.some((it) => it.laterRecheck)).toBe(false);

    // The child sees nothing special; the answers are recorded as the later re-check.
    await play(child.id, sid, (it) => (it.laterRecheck ? "right" : "wrong"), day(9));
    expect(
      await db.attempt.count({ where: { learnerProfileId: child.id, laterRecheck: true } }),
    ).toBe(3);
    expect((await laterRecheckStatus(db, child.id, [id], day(10)))[0]).toMatchObject({
      due: false,
      answered: 3,
      right: 3,
      outcome: "learnt",
    });
    // Done: the next check-up does not ask it again.
    const next = await startCheckup(db, L, fractionsId, at(day(10)));
    expect(
      (await items((next as { sessionId: string }).sessionId)).some((it) => it.laterRecheck),
    ).toBe(false);
  });

  it("can also come with practising on my own, and 1 of 3 right means it fell back", async () => {
    const { child, L, id } = await learntEquiv();
    const ind = await startSkillSession(db, L, skillIds["FR6-ADDSUB"], "independent", at(day(10)));
    const sid = (ind as { sessionId: string }).sessionId;
    const list = await items(sid);
    expect(list.filter((it) => it.laterRecheck)).toHaveLength(3);
    expect(list.filter((it) => !it.laterRecheck).every((it) => it.skillCode === "FR6-ADDSUB")).toBe(
      true,
    );
    let n = 0;
    await play(
      child.id,
      sid,
      (it) => (it.laterRecheck ? (n++ === 0 ? "right" : "wrong") : "right"),
      day(10),
    );
    expect((await laterRecheckStatus(db, child.id, [id], day(11)))[0]).toMatchObject({
      answered: 3,
      right: 1,
      outcome: "fell_back",
    });
  });

  it("a re-check that was not passed books no later re-check", async () => {
    const { child, id } = await learntEquiv(3);
    expect(await laterRecheckStatus(db, child.id, [id], day(12))).toEqual([]);
  });
});

describe("evidence and the parent report", () => {
  /** Wrong on adding fractions (the classic mistake where possible), right elsewhere. */
  const struggleWithAdding = (it: Item): How =>
    it.skillCode === "FR6-ADDSUB" || it.skillCode === "FR5-ADDSUB"
      ? Object.values(it.q.wrong).includes("ADDS_TOPS_AND_BOTTOMS")
        ? { misconception: "ADDS_TOPS_AND_BOTTOMS" }
        : "wrong"
      : "right";

  it("one check-up never labels a child", async () => {
    const child = await makeChild();
    await checkup(child.id, day(0), struggleWithAdding);
    const d = (await topicDiagnosis(db, learnerOf(child), fractionsId, {
      ...DRAFTS,
      now: day(0, 30),
    }))!;
    for (const s of d.skills) expect(s.evidence.state).toBe("not_enough_evidence");
    expect(d.findings).toHaveLength(0);
    expect(d.plans).toHaveLength(0);
    expect(d.checkups).toMatchObject({ finished: 1, days: 1, doneToday: true });
  });

  it("over several days, finds the skill, the likely misunderstanding and makes a plan", async () => {
    const child = await makeChild();
    for (const n of [0, 1, 2, 3]) await checkup(child.id, day(n), struggleWithAdding);
    const d = (await topicDiagnosis(db, learnerOf(child), fractionsId, {
      ...DRAFTS,
      now: day(3, 30),
    }))!;
    const adding = d.skills.find((s) => s.code === "FR6-ADDSUB")!;
    expect(adding.evidence.state).toBe("needs_help");
    expect(["some", "strong"]).toContain(adding.evidence.confidence);
    expect(adding.earlier?.verdict).toBe("starts_earlier");
    const compare = d.skills.find((s) => s.code === "FR6-COMPARE")!;
    expect(compare.evidence.state).toBe("strong");
    expect(d.findings.map((f) => f.code)).toContain("ADDS_TOPS_AND_BOTTOMS");
    expect(d.findings[0].doTogether.length).toBeGreaterThan(10);
    expect(d.plans).toHaveLength(1);
    expect(d.plans[0].code).toBe("FR6-ADDSUB");
    expect(d.plans[0].steps).toEqual([
      { kind: "lesson", status: "next" },
      { kind: "guided", status: "later" },
      { kind: "independent", status: "later" },
      { kind: "retest", status: "later" },
    ]);
    expect(d.plans[0].earlierSkillIds).toContain(skillIds["FR5-ADDSUB"]);
  });

  it("works on the skill to learn first: equivalent fractions before adding them (Stage 24)", async () => {
    const child = await makeChild();
    const wrongOnBoth = (it: Item): How =>
      it.skillCode === "FR6-EQUIV" || it.skillCode === "FR6-ADDSUB" ? "wrong" : "right";
    for (const n of [0, 1, 2, 3]) await checkup(child.id, day(n), wrongOnBoth);
    const d = (await topicDiagnosis(db, learnerOf(child), fractionsId, {
      ...DRAFTS,
      now: day(3, 30),
    }))!;
    const state = (code: string) => d.skills.find((s) => s.code === code)!.evidence.state;
    expect(state("FR6-EQUIV")).toBe("needs_help");
    expect(state("FR6-ADDSUB")).toBe("needs_help");
    expect(d.plans.map((p) => p.code)).toEqual(["FR6-EQUIV"]);
  });

  it("has a second explanation, and explains a known mix-up in practice with hints (Stage 24b)", async () => {
    const child = await makeChild();
    const wrongOnEquiv = (it: Item): How =>
      it.skillCode === "FR6-EQUIV" || it.skillCode === "FR5-EQUIV" ? "wrong" : "right";
    for (const n of [0, 1, 2]) await checkup(child.id, day(n), wrongOnEquiv);
    const L = learnerOf(child);
    const first = (await lessonFor(db, L, skillIds["FR6-EQUIV"], true))!;
    const other = (await lessonFor(db, L, skillIds["FR6-EQUIV"], true, 2))!;
    expect(first.explanation).toBe(1);
    expect(other.explanation).toBe(2);
    expect(other.hasOtherWay).toBe(true);
    expect(other.steps[0].text).not.toBe(first.steps[0].text);
    const afrikaans = (await lessonFor(
      db,
      { ...L, language: "af" },
      skillIds["FR6-EQUIV"],
      true,
      2,
    ))!;
    expect(afrikaans.english).toBe(false);
    expect(afrikaans.steps).toHaveLength(other.steps.length);
    // Percentages use a 10 by 10 grid.
    const percent = (await lessonFor(db, L, skillIds["FR6-PERCENT"], true))!;
    expect(percent.steps[0].visual).toMatchObject({ kind: "grid", width: 10, height: 10 });

    await completeLesson(db, L, skillIds["FR6-EQUIV"], { ...DRAFTS, now: day(2, 40) });
    const g = await startSkillSession(db, L, skillIds["FR6-EQUIV"], "guided", {
      ...DRAFTS,
      now: day(2, 41),
    });
    const sessionId = (g as { sessionId: string }).sessionId;
    const list = await items(sessionId);
    const seen: string[] = [];
    for (let i = 0; i < list.length; i++) {
      const code = Object.values(list[i].q.wrong)[0];
      const answer = await scriptedDxAnswer(
        db,
        sessionId,
        i,
        code ? { misconception: code } : "wrong",
      );
      const r = await submitDx(
        db,
        child.id,
        { sessionId, index: i, answer },
        {
          ...DRAFTS,
          now: day(2, 42 + i),
        },
      );
      if (!r.ok) throw new Error(r.reason);
      expect(r.feedback!.correct).toBe(false);
      // Stage 49a: the mix-up is explained in the help that opens (or, with no help, as before).
      const explainedMixUp =
        r.help?.step === "again"
          ? r.help.hint
          : r.help?.step === "twin"
            ? r.help.first.mixUp
            : r.feedback!.mixUp;
      if (code) {
        expect(explainedMixUp).toBe(en.dx.mixUp[code as keyof typeof en.dx.mixUp]);
        seen.push(code);
      } else if (!r.help) expect(explainedMixUp).toBeNull();
    }
    expect(seen.length).toBeGreaterThan(0);
  });

  it("follows the steps: lesson, hints, on my own, then a retest the next day, and shows the change", async () => {
    // A fixed row of "random" questions. By chance a child can get a question she has already seen,
    // which rightly counts for less and leaves her below "strong"; that is not this test's subject.
    const chance = vi.spyOn(Math, "random").mockImplementation(seededRng(11));
    onTestFinished(() => chance.mockRestore());
    const child = await makeChild();
    const wrongOnEquiv = (it: Item): How =>
      it.skillCode === "FR6-EQUIV" || it.skillCode === "FR5-EQUIV" ? "wrong" : "right";
    for (const n of [0, 1, 2]) await checkup(child.id, day(n), wrongOnEquiv);
    const L = learnerOf(child);
    const at = (d: Date) => ({ ...DRAFTS, now: d });
    let d = (await topicDiagnosis(db, L, fractionsId, at(day(2, 30))))!;
    expect(d.plans[0]).toMatchObject({ code: "FR6-EQUIV" });
    expect(d.plans[0].steps[0]).toEqual({ kind: "lesson", status: "next" });

    const lesson = (await lessonFor(db, L, skillIds["FR6-EQUIV"], true))!;
    expect(lesson.steps.length).toBeGreaterThan(3);
    expect(lesson.showsDraft).toBe(true);
    expect(await completeLesson(db, L, skillIds["FR6-EQUIV"], at(day(2, 40)))).toBe(true);

    const guided = await startSkillSession(db, L, skillIds["FR6-EQUIV"], "guided", at(day(2, 41)));
    const gid = (guided as { sessionId: string }).sessionId;
    expect((await dxView(db, child.id, gid))!.current!.hint).toBeTruthy();
    const g = await play(child.id, gid, () => "right", day(2, 42));
    expect(g).toMatchObject({ finished: true });
    expect((g as { feedback: unknown }).feedback).toMatchObject({ correct: true });

    const ind = await startSkillSession(
      db,
      L,
      skillIds["FR6-EQUIV"],
      "independent",
      at(day(2, 50)),
    );
    const iid = (ind as { sessionId: string }).sessionId;
    expect((await dxView(db, child.id, iid))!.current!.hint).toBeNull();
    await play(child.id, iid, () => "right", day(2, 51));

    d = (await topicDiagnosis(db, L, fractionsId, at(day(2, 60))))!;
    expect(d.plans[0].steps.map((s) => s.status)).toEqual(["done", "done", "done", "tomorrow"]);
    d = (await topicDiagnosis(db, L, fractionsId, at(day(3))))!;
    expect(d.plans[0].steps[3]).toEqual({ kind: "retest", status: "next" });

    const re = await startSkillSession(db, L, skillIds["FR6-EQUIV"], "retest", at(day(3, 1)));
    const rid = (re as { sessionId: string }).sessionId;
    const last = await play(child.id, rid, () => "right", day(3, 2));
    expect((last as { feedback: unknown }).feedback).toBeNull();

    d = (await topicDiagnosis(db, L, fractionsId, at(day(3, 30))))!;
    let equiv = d.skills.find((s) => s.code === "FR6-EQUIV")!;
    // MIF1.2 (founder, 20 December 2026): the "on my own" step came straight after the lesson,
    // so it shows immediate recall; this report reads answers the way the learning page does.
    // One re-check day alone is too little to show a change, so: no numbers, not strong yet.
    expect(equiv.change).toBeNull();
    expect(equiv.word).toBe("needs_help");
    // She practises on her own on a day without a lesson (as the learning page advises).
    const own = await startSkillSession(db, L, skillIds["FR6-EQUIV"], "independent", at(day(4)));
    await play(child.id, (own as { sessionId: string }).sessionId, () => "right", day(4));
    d = (await topicDiagnosis(db, L, fractionsId, at(day(4, 30))))!;
    equiv = d.skills.find((s) => s.code === "FR6-EQUIV")!;
    expect(equiv.change).toMatchObject({ word: "improved", before: { right: 0 } });
    expect(equiv.change!.after.right).toBe(equiv.change!.after.answers);
    // Strong after the retest and her own practice, but not "learnt" until the re-check a week later.
    expect(equiv.word).toBe("strong");
    expect(equiv.history.at(-1)).toMatchObject({ word: "strong" });
    // "Practise with hints" never counts as evidence, nor does practice straight after the lesson,
    // nor a question the child had already seen (questions are chosen at random, so a repeat can
    // happen; the Brain counts a familiar question as not the child's own work).
    const all = await db.attempt.findMany({
      where: { learnerProfileId: child.id, diagnosticItemId: { not: null } },
      orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
      select: {
        id: true,
        skillId: true,
        practiceSessionId: true,
        shown: true,
        answeredAt: true,
        practiceSession: { select: { kind: true } },
      },
    });
    const seenAt = new Map<string, number>();
    let ownCount = 0;
    for (const a of all) {
      const key = questionKey(a.shown, a.id);
      const familiar = (seenAt.get(key) ?? Infinity) < a.answeredAt.getTime();
      if (!seenAt.has(key)) seenAt.set(key, a.answeredAt.getTime());
      if (
        a.skillId === skillIds["FR6-EQUIV"] &&
        a.practiceSession?.kind !== "guided" &&
        a.practiceSessionId !== iid &&
        !familiar
      )
        ownCount++;
    }
    expect(equiv.evidence.answers).toBe(ownCount);
  });

  it("a parent sees only their own child's report", async () => {
    const parent = await db.user.create({ data: { email: "p@example.com", role: "parent" } });
    const otherParent = await db.user.create({ data: { email: "q@example.com", role: "parent" } });
    const child = await makeChild();
    await db.guardianLink.create({
      data: { userId: parent.id, learnerProfileId: child.id, relationship: "primary" },
    });
    await checkup(child.id, day(0), () => "right");
    const mine = await parentDiagnosis(db, parent.id, child.id, DRAFTS);
    // Fractions, the Grade 6 adding and subtracting journey draft (G6-T1-02) and the D2 decimals
    // draft (neither yet checked), in the year's order; no other family's topics.
    expect(mine.topics.map((t) => t.topic.code)).toEqual(["G6-T1-02", "G6-T2-05", "G6-T2-06"]);
    await expect(parentDiagnosis(db, otherParent.id, child.id, DRAFTS)).rejects.toThrow(
      ChildNotFoundError,
    );
  });

  it("status reflects unfinished and finished check-ups", async () => {
    const child = await makeChild();
    const r = (await startCheckup(db, learnerOf(child), fractionsId, {
      ...DRAFTS,
      now: day(0),
    })) as {
      sessionId: string;
    };
    expect(await checkupStatus(db, child.id, fractionsId, day(0))).toMatchObject({
      unfinishedId: r.sessionId,
      doneToday: false,
    });
  });
});

describe("the whole loop: once more, another way, a step back, a break (Stage 24d)", () => {
  const at = (d: Date) => ({ ...DRAFTS, now: d, rng: seededRng(d.getTime() % 997) });
  /** Equivalent fractions wrong in 4 check-ups; the Grade 5 skill wrong too, or not. */
  async function struggling(earlierToo: boolean) {
    const child = await makeChild();
    const how = (it: Item): How =>
      it.skillCode === "FR6-EQUIV" || (earlierToo && it.skillCode === "FR5-EQUIV")
        ? "wrong"
        : "right";
    for (const n of [0, 1, 2, 3]) await checkup(child.id, day(n), how);
    return { child, L: learnerOf(child) };
  }
  const planFor = async (L: ReturnType<typeof learnerOf>, d: Date) =>
    (await topicDiagnosis(db, L, fractionsId, at(d)))!;

  /**
   * Do the plan's steps for the first skill on day n (practice answers as `practice`), then
   * "show what you learnt" on day n+1 with `right` of 5 right. Returns the plan that was done.
   */
  async function round(
    child: { id: string },
    L: ReturnType<typeof learnerOf>,
    n: number,
    right: number,
    practice: "right" | "wrong" = "wrong",
  ) {
    const plan = (await planFor(L, day(n))).plans[0];
    let minute = 0;
    for (const step of plan.steps) {
      const when = day(n, (minute += 10));
      if (step.kind === "lesson") {
        expect(
          await completeLesson(db, L, plan.skillId, { ...at(when), explanation: plan.explanation }),
        ).toBe(true);
      } else if (step.kind !== "retest") {
        const r = await startSkillSession(db, L, plan.skillId, step.kind, at(when));
        await play(child.id, (r as { sessionId: string }).sessionId, () => practice, when);
      }
    }
    const re = await startSkillSession(db, L, plan.skillId, "retest", at(day(n + 1)));
    expect(re.ok).toBe(true);
    await play(
      child.id,
      (re as { sessionId: string }).sessionId,
      (_, i) => (i < right ? "right" : "wrong"),
      day(n + 1),
    );
    return plan;
  }
  const loopOf = async (L: ReturnType<typeof learnerOf>, d: Date, code = "FR6-EQUIV") =>
    (await planFor(L, d)).skills.find((s) => s.code === code)!.loop;

  it("3 of 5: practise on my own once more, then show again; 4 of 5 means learnt", async () => {
    const { child, L } = await struggling(false);
    const first = await round(child, L, 4, 3, "right");
    expect(first).toMatchObject({ code: "FR6-EQUIV", why: "first", explanation: 1 });
    const d = await planFor(L, day(5, 30));
    expect(d.plans[0]).toMatchObject({ code: "FR6-EQUIV", why: "once_more" });
    expect(d.plans[0].steps).toEqual([
      { kind: "independent", status: "next" },
      { kind: "retest", status: "later" },
    ]);
    await round(child, L, 6, 4, "right");
    expect(await loopOf(L, day(7, 30))).toMatchObject({ phase: "learnt" });
    expect((await planFor(L, day(7, 30))).plans.map((p) => p.code)).not.toContain("FR6-EQUIV");
  });

  it("2 or fewer: a new round, which starts with the other explanation, steps in order", async () => {
    const { child, L } = await struggling(false);
    await round(child, L, 4, 1);
    const p = (await planFor(L, day(5, 30))).plans[0];
    expect(p).toMatchObject({ code: "FR6-EQUIV", why: "another_way", explanation: 2 });
    expect(p.steps.map((s) => `${s.kind}:${s.status}`)).toEqual([
      "lesson:next",
      "guided:later",
      "independent:later",
      "retest:later",
    ]);
    const lesson = (await lessonFor(db, L, p.skillId, true, 2))!;
    expect(lesson.explanation).toBe(2);
    expect(await completeLesson(db, L, p.skillId, { ...at(day(6)), explanation: 2 })).toBe(true);
    const read = await db.practiceSession.findFirstOrThrow({
      where: { learnerProfileId: child.id, kind: "lesson" },
      orderBy: { startedAt: "desc" },
    });
    expect(read.plan).toEqual({ explanation: 2 });
    // The new round's own steps: the lesson is done, practice with hints is next.
    const after = (await planFor(L, day(6, 5))).plans[0];
    expect(after.steps.map((s) => s.status)).toEqual(["done", "next", "later", "later"]);
  });

  it("after 2 rounds, goes back a step when the Grade 5 skill is the reason, then returns", async () => {
    const { child, L } = await struggling(true);
    expect(
      (await planFor(L, day(3, 30))).skills.find((s) => s.code === "FR6-EQUIV")!.earlier,
    ).toMatchObject({ verdict: "starts_earlier" });
    await round(child, L, 4, 1);
    await round(child, L, 6, 2);
    expect(await loopOf(L, day(7, 30))).toMatchObject({ phase: "go_back" });
    const back = (await planFor(L, day(7, 30))).plans[0];
    expect(back).toMatchObject({
      code: "FR5-EQUIV",
      why: "go_back",
      stepBackFor: { childName: expect.any(String) },
    });
    // The Grade 5 skill can be practised, and learnt.
    await round(child, L, 8, 5, "right");
    expect(await loopOf(L, day(9, 30), "FR5-EQUIV")).toMatchObject({ phase: "learnt" });
    // Then back to the Grade 6 skill, the other way.
    const again = (await planFor(L, day(9, 30))).plans[0];
    expect(again).toMatchObject({ code: "FR6-EQUIV", why: "another_way", explanation: 2 });
    expect(again.steps[0]).toEqual({ kind: "lesson", status: "next" });
  });

  it("after 3 rounds without progress, rests the skill for 14 days (never after one)", async () => {
    const { child, L } = await struggling(false);
    await round(child, L, 4, 1);
    expect(await loopOf(L, day(5, 30))).toMatchObject({ phase: "learning" });
    await round(child, L, 6, 0);
    expect(await loopOf(L, day(7, 30))).toMatchObject({ phase: "learning", why: "another_way" });
    await round(child, L, 8, 2);
    expect(await loopOf(L, day(9, 30))).toMatchObject({ phase: "paused" });
    expect((await planFor(L, day(9, 30))).plans.map((p) => p.code)).not.toContain("FR6-EQUIV");
    // 14 days after that last try it is offered again.
    expect((await planFor(L, day(23, 30))).plans[0]).toMatchObject({
      code: "FR6-EQUIV",
      why: "another_way",
    });
  });

  it("slipped on the re-check a week later: a short round of practice and a re-check", async () => {
    const { child, L } = await struggling(false);
    await round(child, L, 4, 5, "right");
    expect(await loopOf(L, day(5, 30))).toMatchObject({ phase: "learnt" });
    const ind = await startSkillSession(db, L, skillIds["FR6-ADDSUB"], "independent", at(day(12)));
    await play(
      child.id,
      (ind as { sessionId: string }).sessionId,
      (it) => (it.laterRecheck ? "wrong" : "right"),
      day(12),
    );
    const p = (await planFor(L, day(12, 30))).plans.find((x) => x.code === "FR6-EQUIV")!;
    expect(p).toMatchObject({ why: "fell_back" });
    expect(p.steps.map((s) => s.kind)).toEqual(["independent", "retest"]);
  });

  it("records whether the hint was opened, only in practice with hints", async () => {
    const { child, L } = await struggling(false);
    const id = skillIds["FR6-EQUIV"];
    for (const kind of ["guided", "independent"] as const) {
      const r = await startSkillSession(db, L, id, kind, at(day(4)));
      const sessionId = (r as { sessionId: string }).sessionId;
      const answer = await scriptedDxAnswer(db, sessionId, 0, "right");
      await submitDx(db, child.id, { sessionId, index: 0, answer, hintShown: true }, at(day(4)));
    }
    const rows = await db.attempt.findMany({
      where: {
        learnerProfileId: child.id,
        practiceSession: { kind: { in: ["guided", "independent"] } },
      },
      select: { hintShown: true, practiceSession: { select: { kind: true } } },
    });
    expect(rows.map((r) => `${r.practiceSession.kind}:${r.hintShown}`).sort()).toEqual([
      "guided:true",
      "independent:false",
    ]);
  });

  it("the parent report: learnt with dates, one thing to work on, how sure (Stage 24e)", async () => {
    const { child, L } = await struggling(false);
    let d = await planFor(L, day(3, 30));
    const equivAt = (x: typeof d) => x.skills.find((s) => s.code === "FR6-EQUIV")!;
    expect(equivAt(d).word).toBe("needs_help");
    expect(d.workOnNext).toMatchObject({ skillName: "Equivalent fractions", stepBack: false });
    expect(d.workOnNext!.tryTogether.length).toBeGreaterThan(20);
    expect(d.sure.word).not.toBe("not_sure_yet");

    await round(child, L, 4, 5, "right");
    d = await planFor(L, day(5, 30));
    // MIF1.2: the "on my own" step came straight after the lesson (immediate recall), so one
    // re-check day does not yet make it strong; practice on her own on another day does.
    expect(equivAt(d).word).toBe("needs_help");
    const own = await startSkillSession(db, L, skillIds["FR6-EQUIV"], "independent", at(day(6)));
    await play(child.id, (own as { sessionId: string }).sessionId, () => "right", day(6));
    d = await planFor(L, day(6, 30));
    expect(equivAt(d).word).toBe("strong");
    // The re-check a week later, mixed into practice on another skill: 3 of 3 right.
    const ind = await startSkillSession(db, L, skillIds["FR6-ADDSUB"], "independent", at(day(12)));
    await play(child.id, (ind as { sessionId: string }).sessionId, () => "right", day(12));
    d = await planFor(L, day(12, 30));
    const equiv = equivAt(d);
    expect(equiv.word).toBe("learnt");
    expect(equiv.history.map((h) => h.word)).toEqual(
      expect.arrayContaining(["needs_help", "strong", "learnt"]),
    );
    expect(equiv.history.at(-1)!.day).toBe("2026-11-14");
    expect(d.overall).toBe("improving");
  });

  it("the parent report says when a skill is taking longer than usual (Stage 24e)", async () => {
    const { child, L } = await struggling(false);
    await round(child, L, 4, 1);
    await round(child, L, 6, 0);
    expect((await planFor(L, day(7, 30))).resting).toEqual([]);
    await round(child, L, 8, 2);
    expect((await planFor(L, day(9, 30))).resting).toEqual(["Equivalent fractions"]);
  });
});

/**
 * Engine v4.5 check-ups, for controlled synthetic testing only: v4.4 and v4.5 are off by default
 * until issue #51 is resolved (FD-0067, FD-0069), so these switch both on (v4.5 builds on v4.4).
 * The default check-up (v4.3) is tested
 * above. FD-0067 correction (f), review rows 3 and 4.
 */
describe("check-ups under engine v4.5 (RETEACH_V44 and TEACHING_V45 on)", () => {
  beforeEach(() => {
    process.env.RETEACH_V44 = "true";
    process.env.TEACHING_V45 = "true";
    resetConfigForTests();
  });
  afterEach(() => {
    delete process.env.RETEACH_V44;
    delete process.env.TEACHING_V45;
    resetConfigForTests();
  });

  it("follows a mix-up straight away with another question on the SAME skill", async () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const child = await makeChild();
      const r = (await startCheckup(db, learnerOf(child), fractionsId, {
        ...DRAFTS,
        rng: seededRng(seed),
      })) as { sessionId: string };
      const list = await items(r.sessionId);
      const i = list.findIndex((x) => Object.values(x.q.wrong).some(Boolean));
      expect(i).toBeGreaterThanOrEqual(0);
      const code = Object.values(list[i].q.wrong).find(Boolean)!;
      for (let k = 0; k < i; k++) {
        const answer = await scriptedDxAnswer(db, r.sessionId, k, "right");
        await submitDx(db, child.id, { sessionId: r.sessionId, index: k, answer }, DRAFTS);
      }
      const answer = await scriptedDxAnswer(db, r.sessionId, i, { misconception: code });
      await submitDx(
        db,
        child.id,
        { sessionId: r.sessionId, index: i, answer },
        { ...DRAFTS, rng: seededRng(seed + 100) },
      );
      const after = await items(r.sessionId);
      expect(after).toHaveLength(list.length + 1);
      // Inserted straight after the answer, not at the end; every other question unchanged.
      const added = after[i + 1];
      expect(added).toMatchObject({
        followUp: true,
        sameSkill: true,
        skillId: list[i].skillId,
        skillCode: list[i].skillCode,
        forSkill: list[i].skillId,
      });
      expect(added.itemId).not.toBe(list[i].itemId);
      expect([...after.slice(0, i + 1), ...after.slice(i + 2)]).toEqual(list);
      const stored = await db.attempt.findFirstOrThrow({
        where: { questionIndex: i, learnerProfileId: child.id },
      });
      expect(stored.misconceptionCode).toBe(code);
      await db.learnerProfile.deleteMany();
    }
  });

  it("still checks the earlier-grade skill, and stops at the intermediate cap", async () => {
    const child = await makeChild(); // Grade 6: the intermediate band
    const id = await checkup(child.id, day(0), () => "notSure");
    const list = await items(id);
    const extra = list.filter((x) => x.followUp);
    expect(extra.length).toBeGreaterThan(MAX_FOLLOW_UPS);
    expect(extra.length).toBeLessThanOrEqual(SAME_DAY_V45.checkup.maxFollowUps.intermediate);
    expect(extra.some((x) => x.sameSkill)).toBe(true);
    // The FR5 (earlier-grade) probe still comes after the same-skill questions.
    expect(
      extra.filter((x) => !x.sameSkill && x.skillCode.startsWith("FR5-")).length,
    ).toBeGreaterThan(0);
  });
});

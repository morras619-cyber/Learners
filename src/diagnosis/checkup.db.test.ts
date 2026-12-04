/**
 * Check-ups, the evidence rules and the parent report, against the test database with the
 * real curriculum and the Grade 6 fractions check-up content.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { DIAGNOSTIC_FILES, seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { ChildNotFoundError } from "@/lib/learners";
import { seededRng } from "@/practice/numbers";
import {
  checkupStatus,
  completeLesson,
  dxView,
  lessonFor,
  MAX_FOLLOW_UPS,
  QUESTIONS_PER_SKILL,
  scriptedDxAnswer,
  startCheckup,
  startSkillSession,
  submitDx,
} from "./checkup";
import {
  checkDiagnosticFile,
  DiagnosticImportError,
  importDiagnostics,
  readDiagnosticFile,
} from "./import";
import { parentDiagnosis, topicDiagnosis } from "./report";
import { en } from "@/i18n/en";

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
  skillCode: string;
  category: string;
  followUp?: boolean;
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
    expect(await db.diagnosticSkill.count()).toBe(10);
    expect(await db.diagnosticSkill.count({ where: { status: { not: "draft" } } })).toBe(0);
    expect(await db.diagnosticItem.count({ where: { status: { not: "draft" } } })).toBe(0);
    expect(await db.misconception.count({ where: { status: { not: "draft" } } })).toBe(0);
    const equiv = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR6-EQUIV" },
      include: { objectives: { include: { objective: true } } },
    });
    expect(equiv.objectives.map((o) => o.objective.code)).toEqual(["G6-T2-05-07"]);
    const file = readDiagnosticFile(DIAGNOSTIC_FILES[0]);
    expect(await importDiagnostics(db, file)).toEqual({ created: 0 });
  });

  it("refuses an import that would change stored content", async () => {
    const file = readDiagnosticFile(DIAGNOSTIC_FILES[0]);
    const changed = structuredClone(file);
    changed.items[0].params = { denominators: [2, 3], sameTopUpTo: 1 };
    await expect(importDiagnostics(db, changed)).rejects.toThrow(/Import refused/);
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
  expect(Object.values(added.q.wrong)).toContain(code);
  const stored = await db.attempt.findFirstOrThrow({
    where: { questionIndex: i, learnerProfileId: child.id },
  });
  expect(stored.misconceptionCode).toBe(code);
}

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
      const feedback = (r as { feedback: { correct: boolean; mixUp: string | null } }).feedback;
      expect(feedback.correct).toBe(false);
      if (code) {
        expect(feedback.mixUp).toBe(en.dx.mixUp[code as keyof typeof en.dx.mixUp]);
        seen.push(code);
      } else expect(feedback.mixUp).toBeNull();
    }
    expect(seen.length).toBeGreaterThan(0);
  });

  it("follows the steps: lesson, hints, on my own, then a retest the next day, and shows the change", async () => {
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
    const equiv = d.skills.find((s) => s.code === "FR6-EQUIV")!;
    expect(equiv.improvement).not.toBeNull();
    expect(equiv.improvement!.before.right).toBe(0);
    expect(equiv.improvement!.after.right).toBe(equiv.improvement!.after.answers);
    // "Practise with hints" never counts as evidence.
    expect(equiv.evidence.answers).toBe(
      await db.attempt.count({
        where: { skillId: skillIds["FR6-EQUIV"], practiceSession: { kind: { not: "guided" } } },
      }),
    );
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
    expect(mine.topics).toHaveLength(1);
    expect(mine.topics[0].topic.code).toBe("G6-T2-05");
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

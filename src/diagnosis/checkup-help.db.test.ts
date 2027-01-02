/**
 * Stage 49a in the Grade 6 fractions skill practice: help, then try again. A wrong first answer
 * in "practise with hints" or "practise on my own" opens help (the mix-up explained or a hint,
 * and the same question again), then the question explained and a twin to try alone. Check-ups
 * and "show what you learnt" never help: they find out, they do not teach. Only the first try
 * is evidence; tries after help are kept apart (help_tries).
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { seededRng } from "@/practice/numbers";
import {
  answeredDx,
  dxView,
  fairDxTwin,
  helpedDx,
  scriptedDxAnswer,
  scriptedDxHelp,
  startCheckup,
  startSkillSession,
  submitDx,
  submitDxHelp,
} from "./checkup";
import type { DxQuestion } from "./generators";

const db = testDb();
const DRAFTS = { allowDraftContent: true };
const T0 = new Date("2026-11-02T13:00:00Z").getTime();
const at = (minutes: number) => ({
  ...DRAFTS,
  now: new Date(T0 + minutes * 60_000),
  rng: seededRng(minutes + 7),
});

let fractionsId = "";
let skillIds: Record<string, string> = {};

async function makeChild(nickname = "Thabo") {
  return db.learnerProfile.create({
    data: { nickname, gradeNumber: 6, avatarKey: "rhino", pinHash: "x" },
  });
}
const learnerOf = (c: { id: string }) => ({ id: c.id, gradeNumber: 6, language: "en" });

type Plan = {
  items: { itemId: string; q: DxQuestion }[];
  pending?: { index: number; step: string; twin?: { q: DxQuestion } };
};
async function plan(sessionId: string) {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return s.plan as unknown as Plan;
}

async function practice(kind: "guided" | "independent" = "guided", skill = "FR6-EQUIV") {
  const child = await makeChild();
  const r = await startSkillSession(db, learnerOf(child), skillIds[skill], kind, at(0));
  if (!r.ok) throw new Error(r.reason);
  return { child, sessionId: r.sessionId };
}

/** Answer question i wrongly (as a first try). */
async function wrongFirst(childId: string, sessionId: string, i: number) {
  const answer = await scriptedDxAnswer(db, sessionId, i, "wrong");
  const r = await submitDx(db, childId, { sessionId, index: i, answer }, at(1 + i));
  if (!r.ok) throw new Error(r.reason);
  return r;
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
});
afterAll(() => db.$disconnect());

describe("help, then try again, in fractions practice (Stage 49a)", () => {
  it("a wrong first answer opens help without giving the answer away; right on the retry", async () => {
    const { child, sessionId } = await practice();
    const first = (await plan(sessionId)).items[0].q;
    const r = await wrongFirst(child.id, sessionId, 0);
    expect(r.help).not.toBeNull();
    // Nothing on the phone gives the answer away while the try is open.
    expect(r.feedback).toEqual({ correct: false, correctAnswer: "", workedStep: "", mixUp: null });
    if (r.help!.step === "again") {
      expect(r.help!.hint.length).toBeGreaterThan(0);
      expect(JSON.stringify(r.help)).not.toContain(first.workedStep);
    }
    // The screen stays on the same question, with the help still open (e.g. after a reload).
    const view = (await dxView(db, child.id, sessionId))!;
    expect(view.index).toBe(0);
    expect(view.help?.step).toBe(r.help!.step);
    expect(view.current?.prompt).toBe(
      r.help!.step === "again" ? first.prompt : view.current?.prompt,
    );

    // The first try is the evidence, exactly as before.
    const attempt = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: sessionId } });
    expect(attempt.isCorrect).toBe(false);

    const retry = (await scriptedDxHelp(db, sessionId, true))!;
    const h = await submitDxHelp(db, child.id, { sessionId, ...retry }, at(3));
    if (!h.ok) throw new Error(h.reason);
    expect(h.outcome).toBe(r.help!.step === "again" ? "got_it" : "twin_right");
    expect(h.explained.workedStep.length).toBeGreaterThan(0);
    expect(h.help).toBeNull();

    const tries = await db.helpTry.findMany({ where: { attemptId: attempt.id } });
    expect(tries).toHaveLength(1);
    expect(tries[0]).toMatchObject({ isCorrect: true, gaveUp: false, learnerProfileId: child.id });
    // Unchanged: still one wrong first try, and the session score counts first tries only.
    expect(await db.attempt.count({ where: { practiceSessionId: sessionId } })).toBe(1);
    expect((await db.attempt.findUniqueOrThrow({ where: { id: attempt.id } })).isCorrect).toBe(
      false,
    );
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    expect(s.correctCount).toBe(0);

    const after = (await dxView(db, child.id, sessionId))!;
    expect(after.index).toBe(1);
    expect(after.help).toBeNull();
    expect(after.rightWithHelp).toBe(1);
  });

  it("wrong again: the question is explained, then a fair twin to try alone", async () => {
    const { child, sessionId } = await practice();
    const r = await wrongFirst(child.id, sessionId, 0);
    let step = r.help!.step;
    if (step === "again") {
      const retry = (await scriptedDxHelp(db, sessionId, false))!;
      const h = await submitDxHelp(db, child.id, { sessionId, ...retry }, at(3));
      if (!h.ok) throw new Error(h.reason);
      // Equivalent fractions always have a fair twin (new numbers, same kind of question).
      expect(h.outcome).toBe("twin");
      step = h.help!.step;
      expect(step).toBe("twin");
      const p = await plan(sessionId);
      const twin = p.pending!.twin!.q;
      const first = p.items[0].q;
      // A different question, not in this session, with a different answer where possible.
      expect(fairDxTwin(first, twin, 0)).toBe(true);
      expect(p.items.some((it) => it.q.prompt === twin.prompt)).toBe(false);
      // The help shows the first question explained and the twin WITHOUT its answer.
      if (h.help!.step !== "twin") throw new Error("expected twin");
      expect(h.help!.first.workedStep).toBe(first.workedStep);
      expect(h.help!.twin.prompt).toBe(twin.prompt);
      expect(JSON.stringify(h.help!.twin)).not.toContain(twin.workedStep);
      // The screen shows the twin after a reload.
      const view = (await dxView(db, child.id, sessionId))!;
      expect(view.current?.prompt).toBe(twin.prompt);
      expect(view.index).toBe(0);
    }
    const last = (await scriptedDxHelp(db, sessionId, false))!;
    expect(last.step).toBe("twin");
    const t = await submitDxHelp(db, child.id, { sessionId, ...last }, at(4));
    if (!t.ok) throw new Error(t.reason);
    expect(t.outcome).toBe("twin_wrong");
    expect(t.explained.correctAnswer.length).toBeGreaterThan(0);
    expect(t.help).toBeNull();
    const tries = await db.helpTry.findMany({ orderBy: { answeredAt: "asc" } });
    const twinTry = tries.find((x) => x.step === "twin")!;
    expect(twinTry).toMatchObject({ help: "explanation", isCorrect: false, questionId: null });
    expect(twinTry.shown).toMatchObject({
      prompt: expect.any(String),
      correctAnswer: expect.any(String),
    });
    // The ladder ends: the next question is on screen.
    expect((await dxView(db, child.id, sessionId))!.index).toBe(1);
  });

  it("'Show me the answer' ends the help at once", async () => {
    const { child, sessionId } = await practice("independent");
    const r = await wrongFirst(child.id, sessionId, 0);
    const g = await submitDxHelp(
      db,
      child.id,
      { sessionId, index: 0, step: r.help!.step, gaveUp: true },
      at(3),
    );
    if (!g.ok) throw new Error(g.reason);
    expect(g.outcome).toBe("shown");
    expect(g.explained.correctAnswer.length).toBeGreaterThan(0);
    const t = await db.helpTry.findFirstOrThrow();
    expect(t).toMatchObject({ gaveUp: true, answerGiven: "", isCorrect: false });
    expect((await dxView(db, child.id, sessionId))!.help).toBeNull();
  });

  it("'not sure' also gets help, with nothing ruled out", async () => {
    const { child, sessionId } = await practice();
    const r = await submitDx(
      db,
      child.id,
      { sessionId, index: 0, answer: "", notSure: true },
      at(1),
    );
    if (!r.ok) throw new Error(r.reason);
    expect(r.help?.step).toBe("again");
    if (r.help?.step === "again") {
      expect(r.help.ruledOut).toEqual([]);
      expect(r.help.given).toBeNull();
    }
  });

  it("the last question: help stays open after the round ends, then the results", async () => {
    const { child, sessionId } = await practice();
    const n = (await plan(sessionId)).items.length;
    for (let i = 0; i < n - 1; i++) {
      const answer = await scriptedDxAnswer(db, sessionId, i, "right");
      const r = await submitDx(db, child.id, { sessionId, index: i, answer }, at(1 + i));
      expect(r.ok).toBe(true);
    }
    const r = await wrongFirst(child.id, sessionId, n - 1);
    expect(r.finished).toBe(true);
    const view = (await dxView(db, child.id, sessionId))!;
    expect(view.completed).toBe(true);
    expect(view.current).not.toBeNull();
    expect(view.help).not.toBeNull();
    for (let k = 0; k < 2; k++) {
      const next = await scriptedDxHelp(db, sessionId, true);
      if (!next) break;
      const h = await submitDxHelp(db, child.id, { sessionId, ...next }, at(30 + k));
      if (!h.ok) throw new Error(h.reason);
      expect(h.finished).toBe(!h.help);
    }
    const end = (await dxView(db, child.id, sessionId))!;
    expect(end.current).toBeNull();
    expect(end.rightWithHelp).toBe(1);
    // XP for finishing was given once, when the round ended.
    expect(await db.xpLedger.count({ where: { practiceSessionId: sessionId } })).toBe(1);
  });

  it("is safe: another child, the wrong step, a second tap, a choice already tried", async () => {
    const { child, sessionId } = await practice();
    const other = await makeChild("Naledi");
    const r = await wrongFirst(child.id, sessionId, 0);
    const step = r.help!.step;
    const right = (await scriptedDxHelp(db, sessionId, true))!;
    expect(await submitDxHelp(db, other.id, { sessionId, ...right }, at(3))).toEqual({
      ok: false,
      reason: "not_found",
    });
    expect(await dxView(db, other.id, sessionId)).toBeNull();
    const wrongStep = step === "again" ? "twin" : "again";
    expect(
      await submitDxHelp(db, child.id, { sessionId, ...right, step: wrongStep }, at(3)),
    ).toEqual({ ok: false, reason: "already_answered" });
    expect(await db.helpTry.count()).toBe(0);
    expect((await submitDxHelp(db, child.id, { sessionId, ...right }, at(3))).ok).toBe(true);
    // A second tap on the same step: one try per step.
    expect(await submitDxHelp(db, child.id, { sessionId, ...right }, at(3))).toEqual({
      ok: false,
      reason: "already_answered",
    });
    expect(await db.helpTry.count()).toBe(1);
  });

  it("a multiple-choice retry cannot tap the choice already tried", async () => {
    // Find a practice round with a multiple-choice question on a skill that has them.
    for (const skill of Object.keys(skillIds).filter((c) => c.startsWith("FR6-"))) {
      await db.learnerProfile.deleteMany();
      const { child, sessionId } = await practice("guided", skill);
      const items = (await plan(sessionId)).items;
      const i = items.findIndex((it) => it.q.type === "multiple_choice" && it.q.choices.length > 2);
      if (i < 0) continue;
      for (let k = 0; k < i; k++) {
        const answer = await scriptedDxAnswer(db, sessionId, k, "right");
        await submitDx(db, child.id, { sessionId, index: k, answer }, at(1 + k));
      }
      const wrong = await scriptedDxAnswer(db, sessionId, i, "wrong");
      const r = await submitDx(db, child.id, { sessionId, index: i, answer: wrong }, at(20));
      if (!r.ok || r.help?.step !== "again") throw new Error("expected help");
      expect(r.help.ruledOut).toEqual([wrong]);
      expect(
        await submitDxHelp(
          db,
          child.id,
          { sessionId, index: i, step: "again", answer: wrong },
          at(21),
        ),
      ).toEqual({ ok: false, reason: "bad_choice" });
      return;
    }
    throw new Error("no multiple-choice question found in fractions practice");
  });

  it("check-ups never help: they find out, they do not teach", async () => {
    const child = await makeChild();
    const r = await startCheckup(db, learnerOf(child), fractionsId, at(0));
    if (!r.ok) throw new Error(r.reason);
    const answer = await scriptedDxAnswer(db, r.sessionId, 0, "wrong");
    const a = await submitDx(db, child.id, { sessionId: r.sessionId, index: 0, answer }, at(1));
    if (!a.ok) throw new Error(a.reason);
    expect(a.help).toBeNull();
    expect(a.feedback).toBeNull();
    expect((await plan(r.sessionId)).pending).toBeUndefined();
    expect((await dxView(db, child.id, r.sessionId))!.help).toBeNull();
    expect(
      await submitDxHelp(
        db,
        child.id,
        { sessionId: r.sessionId, index: 0, step: "again", answer },
        at(2),
      ),
    ).toEqual({ ok: false, reason: "already_answered" });
  });

  it("moving on to the next question closes help left open (scripts only)", async () => {
    const { child, sessionId } = await practice();
    await wrongFirst(child.id, sessionId, 0);
    const answer = await scriptedDxAnswer(db, sessionId, 1, "right");
    const r = await submitDx(db, child.id, { sessionId, index: 1, answer }, at(5));
    expect(r.ok).toBe(true);
    expect((await plan(sessionId)).pending).toBeUndefined();
    expect(await db.helpTry.count()).toBe(0);
  });
});

describe("a reply that was lost on the way (LE9.26)", () => {
  const none = { ok: false, reason: "already_answered" };
  /** Everything stored: giving a result back must change none of it. */
  const stored = async () =>
    JSON.stringify([
      await db.practiceSession.findMany(),
      await db.attempt.findMany(),
      await db.helpTry.findMany({ orderBy: { step: "asc" } }),
      await db.xpLedger.findMany(),
    ]);
  type Sent = Parameters<typeof answeredDx>[2];

  it("gives a practice answer its same result again, right or wrong, and records nothing", async () => {
    const { child, sessionId } = await practice();
    const other = await makeChild("Lwazi");
    const rightOne = await scriptedDxAnswer(db, sessionId, 0, "right");
    for (const input of [
      { sessionId, index: 0, answer: rightOne },
      { sessionId, index: 1, answer: await scriptedDxAnswer(db, sessionId, 1, "wrong") },
      { sessionId, index: 2, answer: "?", notSure: true },
    ] satisfies Sent[]) {
      expect(await answeredDx(db, child.id, input, DRAFTS)).toEqual(none); // not on record yet
      const { ...first } = await submitDx(db, child.id, input, at(1 + input.index));
      if (!first.ok) throw new Error(first.reason);
      const was = await stored();
      const back = await answeredDx(db, child.id, input, DRAFTS);
      expect(back).toMatchObject({
        ok: true,
        finished: first.finished,
        feedback: first.feedback,
        help: first.help,
      });
      expect(await stored()).toBe(was);
      expect(await answeredDx(db, other.id, input, DRAFTS)).toMatchObject({ ok: false });
      // Not the answer on record: no result.
      const differs = { ...input, notSure: !input.notSure, answer: rightOne };
      expect(await answeredDx(db, child.id, differs, DRAFTS)).toEqual(none);
    }
  });

  it("gives back every kind of help result as first said", async () => {
    const seen = new Set<string>();
    for (const w of ["gaveUp", "right", "twin right", "twin wrong"]) {
      const { child, sessionId } = await practice();
      const other = await makeChild("Lwazi");
      await wrongFirst(child.id, sessionId, 0);
      for (let n = 0; ; n++) {
        const s = await scriptedDxHelp(
          db,
          sessionId,
          w === "right" || (n > 0 && w === "twin right"),
        );
        if (!s) break;
        const input = { sessionId, ...s, ...(w === "gaveUp" && { gaveUp: true, answer: "" }) };
        const first = await submitDxHelp(db, child.id, input, at(3 + n));
        if (!first.ok) throw new Error(first.reason);
        const was = await stored();
        expect(await helpedDx(db, child.id, input)).toEqual(first);
        expect(await stored()).toBe(was);
        expect(await helpedDx(db, other.id, input)).toEqual({ ok: false, reason: "not_found" });
        if (!input.gaveUp)
          expect(await helpedDx(db, child.id, { ...input, answer: "987" })).toEqual(none);
        seen.add(first.outcome);
      }
    }
    expect([...seen]).toEqual(
      expect.arrayContaining(["shown", "twin", "twin_right", "twin_wrong"]),
    );
  });

  it("knows a typed twin answer again when it had zeros in front", async () => {
    for (const skill of Object.keys(skillIds).filter((c) => c.startsWith("FR6-"))) {
      const { child, sessionId } = await practice("guided", skill);
      await wrongFirst(child.id, sessionId, 0);
      const again = (await scriptedDxHelp(db, sessionId, false))!;
      if (again.step === "again") await submitDxHelp(db, child.id, { sessionId, ...again }, at(3));
      const twin = await scriptedDxHelp(db, sessionId, true);
      const kind = (await plan(sessionId)).pending?.twin?.q.type;
      if (twin?.step !== "twin" || kind === "multiple_choice") continue;
      const input = { sessionId, ...twin, answer: twin.answer.replace(/\d+/g, "0$&") };
      const first = await submitDxHelp(db, child.id, input, at(4));
      if (!first.ok) throw new Error(first.reason);
      expect(first.outcome).toBe("twin_right");
      expect(await helpedDx(db, child.id, input)).toEqual(first);
      // Another number is still another answer.
      const other = { ...input, answer: input.answer.replace(/\d+/, "$&0") };
      expect(await helpedDx(db, child.id, other)).toEqual(none);
      return;
    }
    throw new Error("no typed twin found");
  });

  it("a check-up still says nothing about right or wrong", async () => {
    const child = await makeChild();
    const r = await startCheckup(db, learnerOf(child), fractionsId, at(0));
    if (!r.ok) throw new Error(r.reason);
    const input = {
      sessionId: r.sessionId,
      index: 0,
      answer: await scriptedDxAnswer(db, r.sessionId, 0, "wrong"),
    };
    await submitDx(db, child.id, input, at(1));
    expect(await answeredDx(db, child.id, input, DRAFTS)).toMatchObject({
      ok: true,
      feedback: null,
      help: null,
      reasonAsk: null,
    });
  });
});

describe("fair twins for fractions questions", () => {
  const base = { visual: undefined, hint: "h", workedStep: "w", wrong: {} } as const;
  const num = (prompt: string, answer: string) =>
    ({ ...base, type: "numeric", prompt, answer }) as unknown as DxQuestion;
  const mc = (prompt: string, answer: string, labels: string[]) =>
    ({
      ...base,
      type: "multiple_choice",
      prompt,
      answer,
      choices: labels.map((label, i) => ({ key: "abcd"[i], label })),
    }) as unknown as DxQuestion;

  it("is never the same question", () => {
    expect(fairDxTwin(num("2/4 = ?/8", "4"), num("2/4 = ?/8", "4"), 0)).toBe(false);
  });
  it("prefers a different answer, and not one of the first question's choices", () => {
    expect(fairDxTwin(num("2/4 = ?/8", "4"), num("3/6 = ?/12", "6"), 1)).toBe(true);
    expect(fairDxTwin(num("2/4 = ?/8", "4"), num("1/2 = ?/8", "4"), 1)).toBe(false);
    expect(fairDxTwin(num("2/4 = ?/8", "4"), num("1/2 = ?/8", "4"), 0)).toBe(true);
    const first = mc("Which is bigger?", "a", ["1/2", "1/3"]);
    expect(fairDxTwin(first, mc("Which is bigger: 1/3 or 1/2?", "b", ["1/3", "1/2"]), 2)).toBe(
      false,
    );
    expect(fairDxTwin(first, mc("Which is bigger: 1/5 or 1/4?", "b", ["1/5", "1/4"]), 2)).toBe(
      true,
    );
  });
});

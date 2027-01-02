/**
 * Founder decision 271: "How did you choose your answer?" in check-ups, against the test
 * database with the real Grade 6 fractions check-up content.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { checkupReasonChoices } from "@/learning/checkup-reasons";
import { SESSION_LIMITS } from "@/learning/why";
import { deleteChild, exportChildData } from "@/lib/child-data";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { seededRng } from "@/practice/numbers";
import {
  answeredDx,
  recordCheckupReason,
  scriptedDxAnswer,
  startCheckup,
  startSkillSession,
  submitDx,
} from "./checkup";
import { topicDiagnosis } from "./report";

const db = testDb();
const DRAFTS = { allowDraftContent: true };
const T0 = new Date("2026-11-02T13:00:00Z").getTime();
let fractionsId = "";
let skillIds: Record<string, string> = {};

type Item = {
  itemId: string;
  q: { prompt: string };
  skillId: string;
  skillCode: string;
  category: string;
  generatorKey: string;
  followUp?: boolean;
  laterRecheck?: boolean;
};
const planOf = async (sessionId: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } })).plan as {
    items: Item[];
    reasonAsks?: number[];
    reasons?: { index: number; code: string }[];
  };
const flagged = (i: Item) => !i.followUp && !i.laterRecheck && checkupReasonChoices(i) !== null;

let n = 0;
async function family(nickname = "Thabo") {
  n++;
  const parent = await db.user.create({
    data: { email: `p${n}@example.com`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return { parentId: parent.id, child: { id: child.id, gradeNumber: 6, language: "en" } };
}

/**
 * A check-up with a flagged question that is ("last") or is not ("not_last") its skill's last
 * question in the check-up (seed chosen to fit).
 */
async function checkupWithFlagged(childId: string, at: Date, want: "last" | "not_last" = "last") {
  for (let seed = 1; seed < 300; seed++) {
    const r = await startCheckup(db, { id: childId, gradeNumber: 6, language: "en" }, fractionsId, {
      ...DRAFTS,
      now: at,
      rng: seededRng(seed),
    });
    if (!r.ok) throw new Error(r.reason);
    const items = (await planOf(r.sessionId)).items;
    const i = items.findIndex(flagged);
    if (i >= 0) {
      const later = items.slice(i + 1).some((x) => x.skillId === items[i].skillId);
      if (later === (want === "not_last")) return { sessionId: r.sessionId, seed, idx: [i] };
    }
    await db.practiceSession.delete({ where: { id: r.sessionId } });
  }
  throw new Error(`No check-up with a flagged question (${want})`);
}

type How = "right" | "wrong" | "notSure";
/** Answer every question; returns the indexes at which a reason was asked. */
async function play(childId: string, sessionId: string, how: (i: number) => How, at: Date) {
  const asked: number[] = [];
  for (let i = 0; ; i++) {
    const items = (await planOf(sessionId)).items;
    if (i >= items.length) break;
    const h = how(i);
    const answer =
      h === "notSure" ? "" : await scriptedDxAnswer(db, sessionId, i, h === "wrong" ? "wrong" : h);
    const r = await submitDx(
      db,
      childId,
      { sessionId, index: i, answer, notSure: h === "notSure" },
      {
        ...DRAFTS,
        now: new Date(at.getTime() + i * 30_000),
        rng: seededRng(i + 1),
        offerReason: true,
      },
    );
    if (!r.ok) throw new Error(r.reason);
    if (r.reasonAsk) {
      asked.push(i);
      const codes = r.reasonAsk.choices.map((c) => c.code);
      expect(codes).toContain("guessed");
      expect(codes).toContain("not_sure");
      expect(codes.length).toBeGreaterThanOrEqual(3);
      expect(codes.length).toBeLessThanOrEqual(5);
    }
  }
  return asked;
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

describe("when a check-up asks why", () => {
  it("asks on the same flagged question whether the answer was right or wrong", async () => {
    const a = await family("Lindi");
    const b = await family("Sipho");
    const at = new Date(T0);
    const ca = await checkupWithFlagged(a.child.id, at);
    const r = await startCheckup(db, b.child, fractionsId, {
      ...DRAFTS,
      now: at,
      rng: seededRng(ca.seed),
    });
    if (!r.ok) throw new Error(r.reason);
    const askedRight = await play(a.child.id, ca.sessionId, () => "right", at);
    const askedWrong = await play(b.child.id, r.sessionId, () => "wrong", at);
    expect(askedRight).toEqual(ca.idx);
    // The same flagged question (decision 271), compared by the question itself, not by its
    // position: follow-ups after wrong answers may move later questions down (FD-0067 (f)).
    const keyOf = (i: Item) => `${i.itemId}:${i.q.prompt}`;
    const itemsRight = (await planOf(ca.sessionId)).items;
    const items = (await planOf(r.sessionId)).items;
    expect(askedWrong).toHaveLength(askedRight.length);
    expect(askedWrong.map((i) => keyOf(items[i]))).toEqual(
      askedRight.map((i) => keyOf(itemsRight[i])),
    );
    expect(askedRight.length).toBeLessThanOrEqual(SESSION_LIMITS.reasons);
    // Never on a follow-up (the wrong answers added some, even on the same skill).
    expect(items.some((i) => i.followUp)).toBe(true);
    for (const i of askedWrong) expect(flagged(items[i])).toBe(true);
  });

  it("not when a later question in the check-up tests the same skill (review F1)", async () => {
    const f = await family();
    const at = new Date(T0);
    const c = await checkupWithFlagged(f.child.id, at, "not_last");
    expect(await play(f.child.id, c.sessionId, () => "right", at)).toEqual([]);
  });

  it("not after 'I'm not sure yet'", async () => {
    const f = await family();
    const at = new Date(T0);
    const c = await checkupWithFlagged(f.child.id, at);
    const asked = await play(
      f.child.id,
      c.sessionId,
      (i) => (i === c.idx[0] ? "notSure" : "right"),
      at,
    );
    expect(asked).toEqual([]);
    expect((await planOf(c.sessionId)).reasonAsks).toBeUndefined();
  });

  it("never asks in practice or 'show what you learnt', even on a flagged question", async () => {
    const f = await family();
    let played = 0;
    for (const kind of ["guided", "independent", "retest"] as const) {
      for (const code of ["FR6-COMPARE", "FR6-OF", "FR6-PERCENT"]) {
        const s = await startSkillSession(db, f.child, skillIds[code], kind, {
          ...DRAFTS,
          now: new Date(T0 + 3600_000),
          rng: seededRng(3),
        });
        if (!s.ok) continue;
        const asked = await play(f.child.id, s.sessionId, () => "wrong", new Date(T0 + 3600_000));
        expect(asked, `${kind} ${code}`).toEqual([]);
        expect((await planOf(s.sessionId)).reasonAsks).toBeUndefined();
        await db.practiceSession.delete({ where: { id: s.sessionId } });
        played++;
      }
    }
    expect(played).toBeGreaterThanOrEqual(6);
  });

  it("is never asked when the screen cannot ask (the phone)", async () => {
    const f = await family();
    const at = new Date(T0);
    const c = await checkupWithFlagged(f.child.id, at);
    const i = c.idx[0];
    for (let k = 0; k <= i; k++) {
      const answer = await scriptedDxAnswer(db, c.sessionId, k, "right");
      const r = await submitDx(
        db,
        f.child.id,
        { sessionId: c.sessionId, index: k, answer },
        DRAFTS,
      );
      expect(r.ok && r.reasonAsk).toBeFalsy();
    }
  });
});

describe("a check-up reply that was lost on the way (LE9.26)", () => {
  it("asks why again, until the child has chosen", async () => {
    const { child } = await family();
    const at = new Date(T0);
    const c = await checkupWithFlagged(child.id, at);
    const i = c.idx[0];
    for (let k = 0; ; k++) {
      const answer = await scriptedDxAnswer(db, c.sessionId, k, "right");
      const input = { sessionId: c.sessionId, index: k, answer };
      const first = await submitDx(db, child.id, input, { ...DRAFTS, now: at, offerReason: true });
      if (!first.ok) throw new Error(first.reason);
      if (k < i) continue;
      expect(first.reasonAsk).toBeTruthy();
      expect(await answeredDx(db, child.id, input, DRAFTS)).toMatchObject({
        reasonAsk: first.reasonAsk,
        feedback: null,
      });
      const code = first.reasonAsk!.choices[0].code;
      await recordCheckupReason(db, child.id, { sessionId: c.sessionId, index: k, code });
      expect(await answeredDx(db, child.id, input, DRAFTS)).toMatchObject({ reasonAsk: null });
      break;
    }
  });
});

describe("saving a reason", () => {
  async function askedOnce() {
    const f = await family();
    const at = new Date(T0);
    const c = await checkupWithFlagged(f.child.id, at);
    const asked = await play(f.child.id, c.sessionId, () => "wrong", at);
    return { ...f, sessionId: c.sessionId, asked, at };
  }

  it("keeps only an offered choice, once, for a question that was asked; Skip stores nothing", async () => {
    const f = await askedOnce();
    const [first] = f.asked;
    expect(first).toBeDefined();
    const s = { sessionId: f.sessionId };
    // Not one of the choices this question offers (the old, leading one included).
    for (const code of ["thought_about_piece_size", "added_tops_and_bottoms", "free text"])
      expect(await recordCheckupReason(db, f.child.id, { ...s, index: first, code })).toEqual({
        ok: false,
        reason: "bad_choice",
      });
    expect(
      await recordCheckupReason(db, f.child.id, { ...s, index: first, code: "guessed" }),
    ).toEqual({ ok: true });
    expect(
      await recordCheckupReason(db, f.child.id, { ...s, index: first, code: "not_sure" }),
    ).toEqual({
      ok: false,
      reason: "already_given",
    });
    // A question that was not asked about.
    const other = [0, 1, 2, 3].find((i) => !f.asked.includes(i))!;
    expect(
      await recordCheckupReason(db, f.child.id, { ...s, index: other, code: "guessed" }),
    ).toEqual({
      ok: false,
      reason: "not_asked",
    });
    expect((await planOf(f.sessionId)).reasons).toEqual([{ index: first, code: "guessed" }]);
  });

  it("Skip stores nothing", async () => {
    const f = await askedOnce();
    const input = { sessionId: f.sessionId, index: f.asked[0], code: null };
    expect(await recordCheckupReason(db, f.child.id, input)).toEqual({ ok: true });
    expect((await planOf(f.sessionId)).reasons).toBeUndefined();
  });

  it("another family cannot write a reason for someone else's child", async () => {
    const f = await askedOnce();
    const other = await family("Sipho");
    expect(
      await recordCheckupReason(db, other.child.id, {
        sessionId: f.sessionId,
        index: f.asked[0],
        code: "guessed",
      }),
    ).toEqual({ ok: false, reason: "not_found" });
    expect((await planOf(f.sessionId)).reasons).toBeUndefined();
  });

  it("leaves every answer, mark and piece of evidence exactly as it was", async () => {
    const f = await askedOnce();
    const now = new Date(f.at.getTime() + 3 * 3600_000);
    const attempts = () =>
      db.attempt.findMany({
        where: { practiceSessionId: f.sessionId },
        orderBy: { questionIndex: "asc" },
      });
    const before = {
      attempts: await attempts(),
      d: await topicDiagnosis(db, f.child, fractionsId, { ...DRAFTS, now }),
    };
    for (const index of f.asked)
      expect(
        await recordCheckupReason(db, f.child.id, {
          sessionId: f.sessionId,
          index,
          code: "guessed",
        }),
      ).toEqual({
        ok: true,
      });
    expect(await attempts()).toEqual(before.attempts);
    expect(await topicDiagnosis(db, f.child, fractionsId, { ...DRAFTS, now })).toEqual(before.d);
  });

  it("is in the parent's download and is deleted with the child", async () => {
    const f = await askedOnce();
    await recordCheckupReason(db, f.child.id, {
      sessionId: f.sessionId,
      index: f.asked[0],
      code: "not_sure",
    });
    const data = await exportChildData(db, f.parentId, f.child.id);
    const checkup = data.practiceSessions.find((s) => s.kind === "checkup") as
      { reasonsChosen?: unknown } | undefined;
    expect(checkup?.reasonsChosen).toEqual([{ index: f.asked[0], code: "not_sure" }]);
    await deleteChild(db, f.parentId, f.child.id, "Thabo");
    expect(await db.practiceSession.count({ where: { id: f.sessionId } })).toBe(0);
  });
});

/**
 * The Learning Brain on real records (Stage 49b, Grade 6 fractions only), with made-up children
 * who go through the real practice screens' code: activity, evidence and understanding stay
 * apart, supported work never inflates a level, and a parent only ever sees their own child.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { seededRng } from "@/practice/numbers";
import { giveAccountConsent } from "@/lib/consent";
import { ChildNotFoundError, createChild } from "@/lib/learners";
import {
  scriptedDxAnswer,
  scriptedDxHelp,
  startSkillSession,
  submitDx,
  submitDxHelp,
  type Learner,
} from "@/diagnosis/checkup";
import { deleteChild, exportChildData } from "@/lib/child-data";
import { fractionsBrain, parentFractionsBrain, questionKey } from "./fractions-brain";
import { awardSticker } from "./stickers";

const db = testDb();
const DRAFTS = { allowDraftContent: true };
const DAY = 24 * 3600_000;
const T0 = new Date("2027-03-01T08:00:00Z").getTime();
const at = (day: number, minute = 0) => ({
  ...DRAFTS,
  now: new Date(T0 + day * DAY + minute * 60_000),
  rng: seededRng(day * 100 + minute + 1),
});

let fractionsId = "";
let equivId = "";

async function makeFamily(email: string, nickname: string, gradeNumber = 6) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return { parentId: parent.id, childId: child.id };
}
const learnerOf = (id: string): Learner => ({ id, gradeNumber: 6, language: "en" });

/** One whole session on FR6-EQUIV on `day`: every question right (or wrong), no help. */
async function session(
  childId: string,
  kind: "guided" | "independent",
  day: number,
  how: "right" | "wrong",
) {
  const r = await startSkillSession(db, learnerOf(childId), equivId, kind, at(day));
  if (!r.ok) throw new Error(r.reason);
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
  const count = (s.plan as { items: unknown[] }).items.length;
  for (let i = 0; i < count; i++) {
    const answer = await scriptedDxAnswer(db, r.sessionId, i, how);
    const done = await submitDx(
      db,
      childId,
      { sessionId: r.sessionId, index: i, answer },
      at(day, i + 1),
    );
    if (!done.ok) throw new Error(done.reason);
    // A wrong answer in practice opens help: finish it with "Show me the answer".
    for (let step = 0; step < 2; step++) {
      const help = await scriptedDxHelp(db, r.sessionId, false);
      if (!help) break;
      await submitDxHelp(
        db,
        childId,
        { sessionId: r.sessionId, ...help, gaveUp: true },
        at(day, i + 1),
      );
    }
  }
  return count;
}

async function brainOf(childId: string, day: number) {
  const b = await fractionsBrain(db, learnerOf(childId), fractionsId, {
    ...DRAFTS,
    now: at(day).now,
  });
  return b!.skills.find((s) => s.skillId === equivId)!;
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
  fractionsId = (
    await db.topic.findFirstOrThrow({
      where: { code: "G6-T2-05", curriculumVersion: { isActive: true } },
    })
  ).id;
  equivId = (
    await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR6-EQUIV", curriculumVersion: { isActive: true } },
    })
  ).id;
});
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

describe("activity, evidence and understanding on real records", () => {
  it("lots of 'practise with hints', all right: activity, but no independent evidence", async () => {
    const { childId } = await makeFamily("a@example.test", "Lindi");
    let done = 0;
    for (const day of [0, 1, 2, 3]) done += await session(childId, "guided", day, "right");
    const b = await brainOf(childId, 3);
    expect(b.activity.questionsAnswered).toBe(done);
    expect(b.activity.sessionsFinished).toBe(4);
    expect(b.evidence.independent.answers).toBe(0);
    expect(b.evidence.supported.answers).toBe(done);
    expect(b.understanding.level).toBe("getting_it");
    expect(b.next.step).toBe("practise_alone");
  });

  it("working alone on new questions over 3 days can show 'can do it alone'", async () => {
    const { childId } = await makeFamily("b@example.test", "Sipho");
    for (const day of [0, 1, 2, 3]) await session(childId, "independent", day, "right");
    const b = await brainOf(childId, 3);
    // Only first tries on questions new to the child count.
    expect(b.evidence.independent.answers).toBeGreaterThan(0);
    expect(b.evidence.independent.answers + b.evidence.supported.answers).toBe(
      b.activity.questionsAnswered,
    );
    // 4 days of "practise on my own", all right, from several kinds of question.
    expect(b.evidence.independent.days).toBe(4);
    expect(b.evidence.independent.categories).toBeGreaterThanOrEqual(3);
    expect(b.understanding.level).toBe("can_do_alone");
    expect(b.next).toMatchObject({ step: "check_later", due: false });
  });

  it("right again a week later, with no teaching in between: 'remembers it'", async () => {
    const { childId } = await makeFamily("r@example.test", "Lerato");
    for (const day of [0, 1, 2, 3]) await session(childId, "independent", day, "right");
    await session(childId, "independent", 11, "right");
    const b = await brainOf(childId, 11);
    expect(b.understanding.level).toBe("remembers_it");
    expect(b.understanding.laterCheck).toMatchObject({ passed: true });
    expect(b.next.step).toBe("keep_strong");
  });

  it("practice with hints in between restarts the wait for the later check", async () => {
    const { childId } = await makeFamily("s@example.test", "Musa");
    for (const day of [0, 1, 2, 3]) await session(childId, "independent", day, "right");
    await session(childId, "guided", 8, "right");
    await session(childId, "independent", 11, "right");
    const b = await brainOf(childId, 11);
    expect(b.understanding.level).toBe("can_do_alone");
  });

  it("a wrong day in practice is a slip, not a weakness; help used is counted as activity", async () => {
    const { childId } = await makeFamily("c@example.test", "Ayanda");
    await session(childId, "independent", 0, "wrong");
    const b = await brainOf(childId, 0);
    expect(b.understanding.pattern).toBe("slips");
    expect(b.next.step).not.toBe("look_underneath");
    expect(b.activity.answersShown).toBeGreaterThan(0);
    expect(b.evidence.supported.because.shown).toBe(b.activity.answersShown);
  });

  it("the same question twice is familiar (it no longer counts as independent)", async () => {
    const { childId } = await makeFamily("d@example.test", "Naledi");
    await session(childId, "independent", 0, "right");
    // Copy the first answer's question into a later answer, as if it came up again.
    const first = await db.attempt.findFirstOrThrow({
      where: { learnerProfileId: childId },
      orderBy: { answeredAt: "asc" },
    });
    await session(childId, "independent", 1, "right");
    const later = await db.attempt.findFirstOrThrow({
      where: { learnerProfileId: childId, answeredAt: { gt: new Date(T0 + DAY) } },
    });
    expect(questionKey(first.shown)).not.toBe(questionKey(later.shown));
    const before = (await brainOf(childId, 1)).evidence.supported.because.familiar ?? 0;
    await db.attempt.update({ where: { id: later.id }, data: { shown: first.shown! } });
    const b = await brainOf(childId, 1);
    expect(b.evidence.supported.because.familiar).toBe(before + 1);
  });
});

describe("scope and families", () => {
  it("a parent sees the Brain for their own Grade 6 child", async () => {
    const { parentId, childId } = await makeFamily("e@example.test", "Thandi");
    await session(childId, "independent", 0, "right");
    const view = await parentFractionsBrain(db, parentId, childId, { ...DRAFTS, now: at(0).now });
    expect(view.topics).toHaveLength(1);
    expect(
      view.topics[0].skills.find((s) => s.skillId === equivId)!.activity.questionsAnswered,
    ).toBeGreaterThan(0);
  });

  it("another family cannot read it", async () => {
    const owner = await makeFamily("f@example.test", "Kea");
    const nosy = await makeFamily("g@example.test", "Zama");
    await session(owner.childId, "independent", 0, "right");
    await expect(parentFractionsBrain(db, nosy.parentId, owner.childId, DRAFTS)).rejects.toThrow(
      ChildNotFoundError,
    );
    // Their own child's Brain holds none of the owner's answers.
    const own = await parentFractionsBrain(db, nosy.parentId, nosy.childId, DRAFTS);
    for (const t of own.topics)
      for (const s of t.skills) expect(s.activity.questionsAnswered).toBe(0);
  });

  it("only Grade 6 is connected for now", async () => {
    const { parentId, childId } = await makeFamily("h@example.test", "Bongi", 5);
    const view = await parentFractionsBrain(db, parentId, childId, DRAFTS);
    expect(view.topics).toEqual([]);
  });
});

describe("the 'Never gave up' sticker on real records", () => {
  /** Finish a session, then award as the answer screen does. */
  async function finish(
    childId: string,
    kind: "guided" | "independent",
    day: number,
    how: "right" | "wrong",
  ) {
    await session(childId, kind, day, how);
    const last = await db.practiceSession.findFirstOrThrow({
      where: { learnerProfileId: childId },
      orderBy: { startedAt: "desc" },
    });
    return awardSticker(db, learnerOf(childId), last.id, { ...DRAFTS, now: at(day, 59).now });
  }

  it("coming back on a later day to a skill that was hard earns it; wrong answers did not", async () => {
    const { parentId, childId } = await makeFamily("k@example.test", "Palesa");
    // Two hard days (a pattern over days and kinds): no sticker for the wrong answers.
    expect(await finish(childId, "independent", 0, "wrong")).toBeNull();
    expect(await finish(childId, "independent", 1, "wrong")).toBeNull();
    expect((await brainOf(childId, 1)).understanding.pattern).toBe("pattern");
    // Back the next day, finishing with real effort.
    expect(await finish(childId, "independent", 2, "right")).toBe("came_back");
    expect(await db.sticker.count({ where: { learnerProfileId: childId } })).toBe(1);
    // A reward: no extra XP for it, and the Brain never reads it.
    const xp = await db.xpLedger.findMany({ where: { learnerProfileId: childId } });
    expect(xp.every((x) => x.reason === "session_completed")).toBe(true);
    // In the data download, labelled as a reward; gone when the child is deleted.
    const data = await exportChildData(db, parentId, childId);
    expect(data.stickers).toEqual([
      expect.objectContaining({ reason: "came_back", skillCode: "FR6-EQUIV" }),
    ]);
    await deleteChild(db, parentId, childId, "Palesa");
    expect(await db.sticker.count()).toBe(0);
  });

  it("practising with hints, however much, never earns it", async () => {
    const { childId } = await makeFamily("l@example.test", "Tumi");
    for (const day of [0, 1, 2]) expect(await finish(childId, "guided", day, "right")).toBeNull();
    for (const day of [3, 4]) expect(await finish(childId, "guided", day, "wrong")).toBeNull();
  });

  it("another child's session earns nothing for them", async () => {
    const owner = await makeFamily("m@example.test", "Kgosi");
    const nosy = await makeFamily("n@example.test", "Lwazi");
    await finish(owner.childId, "independent", 0, "wrong");
    await finish(owner.childId, "independent", 1, "wrong");
    await session(owner.childId, "independent", 2, "right");
    const last = await db.practiceSession.findFirstOrThrow({
      where: { learnerProfileId: owner.childId },
      orderBy: { startedAt: "desc" },
    });
    expect(await awardSticker(db, learnerOf(nosy.childId), last.id, DRAFTS)).toBeNull();
    expect(await db.sticker.count()).toBe(0);
  });
});

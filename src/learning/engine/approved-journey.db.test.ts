/**
 * Approved content with drafts off (founder approval of D1-D3, 22 December 2026). The engine
 * version follows only the config fields (`reteachV44`, `teachingV45`), never
 * ALLOW_DRAFT_CONTENT; whether content runs is decided by its approval status. Config is owned
 * elsewhere, so this file sets those two fields directly (as production defaults will).
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { seededRng } from "@/practice/numbers";
import { dxView, startCheckup, submitDx, submitDxHelp, type Learner } from "@/diagnosis/checkup";
import { wrongAnswer } from "../../../scripts/test-environment/journey-children";
import { PACKS } from "@/learning/packs";
import { questionsLeftToday } from "./daily-limit";
import {
  finishJourneyLesson,
  journeyCards,
  sittingView,
  startSkillSitting,
  submitJourneyAnswer,
} from "./sitting";
import { EngineOffError, journeyStartCheck, newJourneyRules } from "./store";

const flags = vi.hoisted(() => ({ teachingV45: true, reteachV44: true, allowDraftContent: false }));
vi.mock("@/lib/config", async (importOriginal) => {
  const m = await importOriginal<typeof import("@/lib/config")>();
  return { ...m, getConfig: () => ({ ...m.getConfig(), teachingEngine: true, ...flags }) };
});

const db = testDb();
const T0 = new Date("2027-03-01T07:00:00Z");
const at = (min: number) => new Date(T0.getTime() + min * 60_000);
const skillRow = (code: string) =>
  db.diagnosticSkill.findFirstOrThrow({ where: { code }, orderBy: { createdAt: "desc" } });

async function makeChild(email: string) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: "Tens",
    gradeNumber: 2,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const learner: Learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  return learner;
}

/** A check-up with every tens answer wrong, everything else right. */
async function checkupWrongOnTens(learner: Learner, topicId: string, now = at(0)) {
  const opts = { allowDraftContent: flags.allowDraftContent, now, rng: seededRng(3) };
  const r = await startCheckup(db, learner, topicId, opts);
  if (!r.ok) throw new Error(r.reason);
  for (let g = 0; g < 80; g++) {
    const v = (await dxView(db, learner.id, r.sessionId))!;
    if (v.completed) return;
    if (v.help) {
      await submitDxHelp(
        db,
        learner.id,
        { sessionId: r.sessionId, index: v.index, step: v.help.step, gaveUp: true },
        opts,
      );
      continue;
    }
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
    const it = (s.plan as unknown as { items: { skillCode: string; q: never }[] }).items[v.index];
    const answer =
      it.skillCode === "PV2-TENS" ? wrongAnswer(it.q) : (it.q as { answer: string }).answer;
    await submitDx(
      db,
      learner.id,
      { sessionId: r.sessionId, index: v.index, answer, notSure: false },
      opts,
    );
  }
}

async function journeyStart(email: string) {
  const learner = await makeChild(email);
  const skill = await skillRow("PV2-TENS");
  await checkupWrongOnTens(learner, skill.topicId);
  const card = (await journeyCards(db, learner, skill.topicId, at(20))).find(
    (c) => c.skillId === skill.id,
  );
  const r = await startSkillSitting(db, learner, skill.id, at(20));
  const row = await db.skillJourney.findFirst({ where: { learnerProfileId: learner.id } });
  const view = r.ok ? await sittingView(db, learner.id, r.sessionId) : null;
  return { card, row, view };
}

async function approveD1() {
  const topicId = (await skillRow("PV2-TENS")).topicId;
  const ids = (await db.diagnosticSkill.findMany({ where: { topicId } })).map((k) => k.id);
  const items = await db.diagnosticItem.findMany({ where: { skillId: { in: ids } } });
  await db.topic.update({ where: { id: topicId }, data: { status: "approved" } });
  await db.diagnosticSkill.updateMany({ where: { id: { in: ids } }, data: { status: "approved" } });
  await db.diagnosticItem.updateMany({
    where: { skillId: { in: ids } },
    data: { status: "approved" },
  });
  await db.objective.updateMany({
    where: { id: { in: items.map((i) => i.objectiveId) } },
    data: { status: "approved" },
  });
  await db.skillLesson.updateMany({
    where: { skillId: { in: ids } },
    data: { status: "approved" },
  });
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
afterAll(() => db.$disconnect());

describe("journeys on approved content", () => {
  it("draft content (drafts allowed) still shows the prototype banner", async () => {
    Object.assign(flags, { teachingV45: true, reteachV44: true, allowDraftContent: true });
    const { row, view } = await journeyStart("draft@example.com");
    expect(row?.rulesVersion).toBe("v4.5");
    expect(view?.showsDraft).toBe(true);
  });

  it("drafts off, D1 approved: the check-up's gap starts a v4.5 journey with no banner", async () => {
    await approveD1();
    Object.assign(flags, { teachingV45: true, reteachV44: true, allowDraftContent: false });
    const { card, row, view } = await journeyStart("rc@example.com");
    expect(card?.state).toBe("start");
    expect(row?.rulesVersion).toBe("v4.5");
    expect(view?.showsDraft).toBe(false);
  });

  it("drafts off, v4.4 only: every pack with v4.4 rules starts v4.4 journeys", async () => {
    Object.assign(flags, { teachingV45: false, reteachV44: true, allowDraftContent: false });
    const withV44 = PACKS.filter((p) => p.draftRules);
    expect(withV44.length).toBeGreaterThan(0);
    for (const p of withV44) expect(newJourneyRules(p).version).toBe(p.draftRules!.version);
  });

  it("drafts off and both fields off: neither v4.4 nor v4.5 rules", async () => {
    Object.assign(flags, { teachingV45: false, reteachV44: false, allowDraftContent: false });
    const { row } = await journeyStart("plain@example.com");
    if (row) expect(row.rulesVersion).not.toMatch(/^v4\.[45]$/);
    for (const p of PACKS) expect(newJourneyRules(p).version).toBe(p.rules.version);
  });
});

/** v4.4 (the default) needs a demonstrated gap: wrong on tens in check-ups on three days. */
const LATER = at(2 * 24 * 60 + 20);
async function gapOverDays(learner: Learner, topicId: string) {
  for (const d of [0, 1, 2]) await checkupWrongOnTens(learner, topicId, at(d * 24 * 60));
}

/** Sets the approval status of a skill's lessons (one explanation, or both) or its questions. */
async function setStatus(
  code: string,
  what: "lesson1" | "lesson2" | "lessons" | "items",
  status: "draft" | "approved",
) {
  const skill = await skillRow(code);
  if (what === "items")
    await db.diagnosticItem.updateMany({ where: { skillId: skill.id }, data: { status } });
  else
    await db.skillLesson.updateMany({
      where: {
        skillId: skill.id,
        ...(what === "lesson1" ? { explanation: 1 } : what === "lesson2" ? { explanation: 2 } : {}),
      },
      data: { status },
    });
}

describe("FD-0067 corrections: what a journey needs before it is offered", () => {
  it("(a, b) drafts off: offered only when lesson A, lesson B and the questions are approved", async () => {
    await approveD1();
    Object.assign(flags, { teachingV45: false, reteachV44: true, allowDraftContent: false });
    const learner = await makeChild("needs@example.com");
    const skill = await skillRow("PV2-TENS");
    await gapOverDays(learner, skill.topicId);
    const check = () => journeyStartCheck(db, learner.id, "PV2-TENS", null);
    const card = async () =>
      (await journeyCards(db, learner, skill.topicId, LATER)).find((c) => c.skillId === skill.id)
        ?.state;
    // Everything approved: the journey may start (D1 has no step-back skill; the step-back
    // check is in journey-basis.db.test.ts).
    const ok = await check();
    expect(ok.error?.message ?? null).toBeNull();
    expect(await card()).toBe("start");
    const cases = [
      ["PV2-TENS", "lesson1", /Lesson A/],
      ["PV2-TENS", "lesson2", /Lesson B/],
      ["PV2-TENS", "items", /questions/],
    ] as const;
    for (const [code, what, why] of cases) {
      await setStatus(code, what, "draft");
      const no = await check();
      expect(no.ok, `${code} ${what}`).toBe(false);
      expect(no.error, `${code} ${what}`).toBeInstanceOf(EngineOffError);
      expect(no.error?.message, `${code} ${what}`).toMatch(why);
      expect(await card(), `${code} ${what}`).not.toBe("start");
      // Starting from the card makes no journey either.
      await startSkillSitting(db, learner, skill.id, LATER);
      expect(await db.skillJourney.count({ where: { learnerProfileId: learner.id } })).toBe(0);
      await setStatus(code, what, "approved");
    }
    expect((await check()).error?.message ?? null).toBeNull();
  });

  it("(a) with drafts allowed, the same draft content may start (local and synthetic testing only)", async () => {
    Object.assign(flags, { teachingV45: false, reteachV44: true, allowDraftContent: true });
    await setStatus("PV2-TENS", "lesson2", "draft");
    try {
      const learner = await makeChild("drafts@example.com");
      const skill = await skillRow("PV2-TENS");
      await gapOverDays(learner, skill.topicId);
      expect(
        (await journeyStartCheck(db, learner.id, "PV2-TENS", null)).error?.message ?? null,
      ).toBeNull();
    } finally {
      await setStatus("PV2-TENS", "lesson2", "approved");
    }
  });

  it("(c) RETEACH_V44=false switches v4.5 off too: v4.3 journeys, no same-day check-up rules", async () => {
    Object.assign(flags, { teachingV45: true, reteachV44: false, allowDraftContent: false });
    for (const p of PACKS) expect(newJourneyRules(p).version).toBe(p.rules.version);
    const learner = await makeChild("kill@example.com");
    expect(await questionsLeftToday(db, learner.id, at(0))).toBeNull();
    const skill = await skillRow("PV2-TENS");
    await checkupWrongOnTens(learner, skill.topicId);
    // No same-skill v4.5 follow-ups in the check-up.
    const s = await db.practiceSession.findFirstOrThrow({
      where: { learnerProfileId: learner.id, kind: "checkup" },
    });
    const items = (s.plan as unknown as { items: { sameSkill?: boolean }[] }).items;
    expect(items.some((i) => i.sameSkill)).toBe(false);
    // And no skill-gap journey (that needs v4.4).
    expect((await journeyStartCheck(db, learner.id, "PV2-TENS", null)).error).toBeInstanceOf(
      EngineOffError,
    );
    // Both on: v4.5 again (synthetic testing).
    Object.assign(flags, { teachingV45: true, reteachV44: true });
    for (const p of PACKS.filter((x) => x.sameDayRules))
      expect(newJourneyRules(p).version).toBe(p.sameDayRules!.version);
  });

  it("(e) a question retired mid-sitting is never shown or marked", async () => {
    Object.assign(flags, { teachingV45: false, reteachV44: true, allowDraftContent: false });
    const learner = await makeChild("retired@example.com");
    const skill = await skillRow("PV2-TENS");
    await gapOverDays(learner, skill.topicId);
    const r = await startSkillSitting(db, learner, skill.id, LATER);
    if (!r.ok) throw new Error(r.reason);
    let view = (await sittingView(db, learner.id, r.sessionId))!;
    if (view.lesson) {
      const read = new Date(LATER.getTime() + 300_000);
      expect(await finishJourneyLesson(db, learner, r.sessionId, view.lesson, read)).toBe(true);
      view = (await sittingView(db, learner.id, r.sessionId))!;
    }
    expect(view.current).not.toBeNull();
    const planItem = async () => {
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
      const p = s.plan as unknown as { items: { itemId: string; q: { prompt: string } }[] };
      return p.items[view.index];
    };
    const before = await planItem();
    // Retire every record of that question's form, so no visible replacement of it exists.
    const form = (await db.diagnosticItem.findUniqueOrThrow({ where: { id: before.itemId } }))
      .generatorKey;
    const retired = await db.diagnosticItem.findMany({
      where: { skillId: skill.id, generatorKey: form },
      select: { id: true },
    });
    await db.diagnosticItem.updateMany({
      where: { id: { in: retired.map((x) => x.id) } },
      data: { status: "retired" },
    });
    try {
      const after = await sittingView(db, learner.id, r.sessionId);
      const now = await planItem();
      if (after) {
        // Replaced by an approved question; the retired one is not shown.
        expect(now.itemId).not.toBe(before.itemId);
        const row = await db.diagnosticItem.findUniqueOrThrow({ where: { id: now.itemId } });
        expect(row.status).toBe("approved");
        expect(after.current?.prompt).toBe(now.q.prompt);
      } else {
        // No visible question for this request: the sitting is unavailable, never the retired
        // question, and an answer to it is refused (nothing marked, no evidence).
        expect(now.itemId).toBe(before.itemId);
        const res = await submitJourneyAnswer(db, learner, {
          sessionId: r.sessionId,
          index: view.index,
          answer: "1",
        });
        expect(res.ok).toBe(false);
      }
      expect(await db.attempt.count({ where: { practiceSessionId: r.sessionId } })).toBe(0);
    } finally {
      await db.diagnosticItem.updateMany({
        where: { id: { in: retired.map((x) => x.id) } },
        data: { status: "approved" },
      });
    }
    // Approved again: the sitting carries on with its question.
    expect((await sittingView(db, learner.id, r.sessionId))?.current).not.toBeNull();
  });

  it("(e) a retired question with another approved record of its form is replaced, not shown", async () => {
    Object.assign(flags, { teachingV45: false, reteachV44: true, allowDraftContent: false });
    const learner = await makeChild("swap@example.com");
    const skill = await skillRow("PV2-TENS");
    await gapOverDays(learner, skill.topicId);
    const r = await startSkillSitting(db, learner, skill.id, LATER);
    if (!r.ok) throw new Error(r.reason);
    let view = (await sittingView(db, learner.id, r.sessionId))!;
    if (view.lesson) {
      const read = new Date(LATER.getTime() + 300_000);
      expect(await finishJourneyLesson(db, learner, r.sessionId, view.lesson, read)).toBe(true);
      view = (await sittingView(db, learner.id, r.sessionId))!;
    }
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
    const item = (s.plan as unknown as { items: { itemId: string }[] }).items[view.index];
    const original = await db.diagnosticItem.findUniqueOrThrow({ where: { id: item.itemId } });
    // A second approved record of the same question form (as a content update would add).
    const taken = await db.diagnosticItem.findMany({
      where: { skillId: original.skillId, generatorKey: original.generatorKey },
      select: { category: true },
    });
    const category = (
      ["conceptual", "procedural", "application", "misconception_check"] as const
    ).find((c) => !taken.some((t) => t.category === c))!;
    const copy = await db.diagnosticItem.create({
      data: {
        skillId: original.skillId,
        objectiveId: original.objectiveId,
        category,
        generatorKey: original.generatorKey,
        params: original.params as never,
        use: original.use,
        status: "approved",
      },
    });
    await db.diagnosticItem.update({ where: { id: original.id }, data: { status: "retired" } });
    try {
      const after = (await sittingView(db, learner.id, r.sessionId))!;
      expect(after).not.toBeNull();
      expect(after.index).toBe(view.index);
      const now = (
        (await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } }))
          .plan as unknown as {
          items: { itemId: string }[];
        }
      ).items[view.index];
      expect(now.itemId).toBe(copy.id);
      expect(await db.attempt.count({ where: { practiceSessionId: r.sessionId } })).toBe(0);
    } finally {
      await db.diagnosticItem.update({ where: { id: original.id }, data: { status: "approved" } });
      await db.diagnosticItem.delete({ where: { id: copy.id } });
    }
  });
});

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
import { journeyCards, sittingView, startSkillSitting } from "./sitting";
import { newJourneyRules } from "./store";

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
async function checkupWrongOnTens(learner: Learner, topicId: string) {
  const opts = { allowDraftContent: flags.allowDraftContent, now: at(0), rng: seededRng(3) };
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

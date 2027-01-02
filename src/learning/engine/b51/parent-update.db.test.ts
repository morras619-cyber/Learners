/**
 * A-B51-3 step 9 (G5; F2): the parent update through the one shared parent projection
 * (parentJourneyBoxes), in the database, with made-up children only. B51_SLICE1 on unless said.
 *   - "What Wraggies did" follows the child's own actions: a lesson offered, or read without an
 *     answer, is not listed; once the child answered after it, it is (OQ328);
 *   - the page box shows the update and never "Nothing for you to do now" (OQ327);
 *   - another family's child is not found; with consent withdrawn there is no update;
 *   - switch off: the box is built and rendered exactly as before (control).
 * Whether the words help a real parent is NOT OBSERVABLE here (parent-experience review).
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JourneyBox } from "@/app/account/children/[childId]/learning/JourneyBox";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { resetConfigForTests } from "@/lib/config";
import { withdrawAccountConsent } from "@/lib/consent";
import { ChildNotFoundError } from "@/lib/learners";
import { todayInSA } from "@/lib/calendar";
import {
  checkupAnswers,
  driveSitting,
  makeFamily,
  skillRow,
} from "@/learning/engine/__fixtures__/journeys";
import { decode } from "@/learning/engine-regression/b51-d3-d5";
import { parentJourneyBoxes } from "../parent-boxes";
import { headsUpWords } from "../parent-words";
import { finishJourneyLesson, parentHeadsUps, sittingView, startSkillSitting } from "../sitting";

const db = testDb();
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const NOW = new Date("2027-06-01T08:00:00Z");
const NOTHING = "Nothing for you to do now.";

function set(on: Record<string, string>) {
  for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "B51_SLICE1"]) delete process.env[k];
  Object.assign(process.env, on);
  resetConfigForTests();
}
const ON = { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true", B51_SLICE1: "true" };
const OFF = { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true" };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  set(ON);
});
afterEach(() => set({}));
afterAll(() => db.$disconnect());

async function withJourney(email: string, nickname: string) {
  const f = await makeFamily(db, email, nickname);
  await checkupAnswers(db, f.childId, SKILL, NOW, { answers: 6, right: 0, days: 3, code: MIX });
  const skill = await skillRow(db, SKILL);
  const s = await startSkillSitting(db, f.learner, skill.id, NOW);
  if (!s.ok) throw new Error("no sitting");
  return { ...f, skill, sessionId: s.sessionId, nickname };
}
const boxes = async (k: {
  parentId: string;
  childId: string;
  nickname: string;
  skill: { code: string; name: string };
}) =>
  (
    await parentJourneyBoxes(db, k.parentId, k.childId, k.nickname, todayInSA(NOW), {
      teachingEngine: true,
    })
  ).boxesOf(k.skill.code, k.skill.name);
const html = (b: Awaited<ReturnType<typeof boxes>>[number]) =>
  renderToStaticMarkup(createElement(JourneyBox, b));

describe("G5: what Wraggies did follows the child's own actions (OQ328)", () => {
  it("offered, then read without an answer: nothing listed; answered after it: listed", async () => {
    const k = await withJourney("did@example.com", "Ana");
    const v = await sittingView(db, k.childId, k.sessionId, NOW);
    expect(v?.lesson, "the first sitting starts with a lesson").toBe(1);

    const [offered] = await boxes(k);
    expect(offered.update?.did.items).toEqual(["Nothing Ana has taken part in yet on this."]);
    expect(offered.update?.next).toMatchObject({ planned: true, intended: "lesson-A" });

    // The lesson read (the "I've read it" tap): exposure only, still nothing claimed.
    expect(await finishJourneyLesson(db, k.learner, k.sessionId, 1, NOW)).toBeTruthy();
    const [read] = await boxes(k);
    expect(read.update?.did.items).toEqual(["Nothing Ana has taken part in yet on this."]);

    // The child answers the sitting's questions: participation.
    expect(
      await driveSitting(db, k.learner, k.sessionId, NOW, { answer: (q) => q.answer }),
    ).toBeNull();
    const [answered] = await boxes(k);
    expect(answered.update?.did.items).toEqual([
      "A first explanation, and Ana answered questions after it.",
    ]);
    const page = html(answered);
    expect(page).toContain('data-testid="journey-update"');
    expect(page).not.toContain(NOTHING);
    expect(page).not.toContain("Try together");
    expect(answered.update?.noActionLine).toBe(false);
  });
});

describe("G5: scoping and consent (CLAUDE.md; spec 0.9.5)", () => {
  it("another family's parent cannot read the child's boxes", async () => {
    const k = await withJourney("own@example.com", "Ben");
    const other = await makeFamily(db, "other@example.com", "Cai");
    await expect(
      parentJourneyBoxes(db, other.parentId, k.childId, "Ben", todayInSA(NOW), {
        teachingEngine: true,
      }),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
  });

  it("with the parent's consent withdrawn there is no update (the box is as before)", async () => {
    const k = await withJourney("withdrawn@example.com", "Dee");
    expect((await boxes(k))[0].update).toBeDefined();
    await withdrawAccountConsent(db, k.parentId);
    const [b] = await boxes(k);
    expect("update" in b).toBe(false);
    // Review F9 (OQ327): still no default "nothing to do" line on a v4.3-b51 journey.
    expect(b.b51).toBe(true);
    expect(html(b)).not.toContain(NOTHING);
  });
});

describe("A-B51-4 review: a request is not shown in the older form once consent is withdrawn", () => {
  it("with consent: the calm request; withdrawn: no request, no 'Try together', no pointer to it", async () => {
    const k = await withJourney("asked@example.com", "Gia");
    const wrong = (q: { answer: string; wrong: Record<string, unknown> }) =>
      Object.keys(q.wrong)[0] ?? "0/1";
    const asked = () =>
      db.learningDecision.count({
        where: { learnerProfileId: k.childId, kind: "parent_suggested" },
      });
    let day = NOW;
    let sessionId = k.sessionId;
    for (let n = 0; n < 60 && !(await asked()); n++) {
      expect(await driveSitting(db, k.learner, sessionId, day, { answer: wrong })).toBeNull();
      day = new Date(day.getTime() + 86_400_000);
      const s = await startSkillSitting(db, k.learner, k.skill.id, day);
      if (!s.ok) break;
      sessionId = s.sessionId;
    }
    // Positive control: the request exists and is shown while consent stands.
    expect(await asked()).toBe(1);
    const [before] = await boxes(k);
    expect(before.update?.request).toBeTruthy();
    expect(html(before)).toContain('data-testid="update-request"');
    // Done alone in this or an earlier time: the sentence says so; never done alone: "not yet".
    const alone = await db.learningDecision.count({
      where: { learnerProfileId: k.childId, kind: "independent_confirmed" },
    });
    expect(alone).toBe(0);
    expect(before.update?.request?.tried).toContain("has not yet shown it without help");
    // Done alone in an EARLIER time on the same mix-up: "not yet" would be untrue, so it is not
    // said. A time on another mix-up is another difficulty and changes nothing.
    const now = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: k.childId } });
    const earlier = await db.skillJourney.create({
      data: {
        learnerProfileId: k.childId,
        skillId: now.skillId,
        packKey: now.packKey,
        rulesVersion: now.rulesVersion,
        poolVersion: now.poolVersion,
        mixUp: "WHOLE_NUMBER_THINKING",
        episode: 1,
        open: null,
        startedOn: new Date(NOW.getTime() - 60 * 86_400_000),
        finishedAt: new Date(NOW.getTime() - 30 * 86_400_000),
      },
    });
    await db.skillJourney.update({
      where: { id: now.id },
      data: { episode: 2, previousJourneyId: earlier.id },
    });
    await db.learningDecision.create({
      data: {
        journeyId: earlier.id,
        learnerProfileId: k.childId,
        seq: 0,
        kind: "independent_confirmed",
        day: 9,
        decidedOn: earlier.startedOn,
        evidence: [],
        independentOnly: true,
        note: "5 of 5",
        rulesVersion: now.rulesVersion,
      },
    });
    const tried = async () => {
      const requested = (await boxes(k)).filter((b) => b.update?.request);
      expect(requested).toHaveLength(1);
      return requested[0].update!.request!.tried;
    };
    expect(await tried()).toContain("has not yet shown it without help");
    await db.skillJourney.update({ where: { id: earlier.id }, data: { mixUp: MIX } });
    expect(await tried()).toContain("has done this without help before");
    expect(await tried()).not.toContain("not yet shown");
    await withdrawAccountConsent(db, k.parentId);
    const [after] = await boxes(k);
    const page = decode(html(after));
    expect(page).not.toContain("Please help with this");
    expect(page).not.toContain("Try together");
    expect(page).not.toContain("See below");
    expect(page).not.toContain("A request for help");
    expect(page).not.toContain(NOTHING);
  });
});

describe("question 300: the request never rests on a mix-up the child stopped showing", () => {
  const NEWER = "NO_COMMON_DENOMINATOR";
  /** Shows this mix-up where the question can; otherwise another wrong choice, never one that
   * shows the first mix-up; with no other choice listed, the right answer. */
  const showing = (code: string) => (q: { answer: string; wrong: Record<string, unknown> }) => {
    const wrong = Object.entries(q.wrong).map(([k, v]) => ({ k, v: JSON.stringify(v) }));
    return (
      wrong.find((w) => w.v.includes(`"${code}"`)) ??
      wrong.find((w) => !w.v.includes(`"${MIX}"`)) ?? { k: q.answer }
    ).k;
  };
  /** Through real sittings, day by day, until the request; the mix-up shown can change. */
  async function untilAsked(email: string, nickname: string, changes: boolean) {
    const k = await withJourney(email, nickname);
    const row = () =>
      db.learningDecision.findFirst({
        where: { learnerProfileId: k.childId, kind: "parent_suggested" },
      });
    let day = NOW;
    let sessionId = k.sessionId;
    for (let n = 0; n < 60 && !(await row()); n++) {
      const code = changes && n >= 1 ? NEWER : MIX;
      expect(
        await driveSitting(db, k.learner, sessionId, day, { answer: showing(code) }),
      ).toBeNull();
      day = new Date(day.getTime() + 86_400_000);
      const s = await startSkillSitting(db, k.learner, k.skill.id, day);
      if (!s.ok) break;
      sessionId = s.sessionId;
    }
    const asked = await row();
    expect(asked, "the request must happen").not.toBeNull();
    const [box] = await boxes(k);
    expect(box.update?.request).toBeTruthy();
    return { note: asked!.note, page: decode(html(box)), childId: k.childId };
  }

  it("the mix-up changed: the parent's page says what the newer answers show, or that it is not known", async () => {
    // The questions are drawn by chance and not every one can show the newer mix-up, so each
    // child is held to what THEIR stored answers show. Several children, until both the request
    // and the newer mix-up have really been seen together (never passed without seeing it).
    let named = 0;
    for (let n = 0; n < 8 && !named; n++) {
      const r = await untilAsked(`changed${n}@example.com`, "Vusi", true);
      const latest = (
        await db.attempt.findMany({
          where: {
            learnerProfileId: r.childId,
            skillJourneyId: { not: null },
            practiceSession: { kind: "journey" },
          },
          orderBy: [{ answeredAt: "desc" }, { questionIndex: "desc" }],
          take: 6,
          select: { misconceptionCode: true },
        })
      ).map((x) => x.misconceptionCode);
      expect(latest, "the first mix-up no longer shows").not.toContain(MIX);
      expect(r.page).toContain("At first it was this:");
      if (r.note.includes(`since the last explanation show ${NEWER}, not ${MIX}`)) {
        named++;
        expect(latest).toContain(NEWER);
        expect(r.page).toContain("The newer answers show something else:");
      } else {
        expect(r.note).toContain(`do not show ${MIX}: the reason is not known yet`);
        expect(r.page).not.toContain("The newer answers show something else:");
      }
    }
    expect(named, "a child whose newer answers clearly show the other mix-up").toBe(1);
  });

  it("control: the same mix-up all along is named as before", async () => {
    const r = await untilAsked("same@example.com", "Wena", false);
    expect(r.note).not.toContain("since the last explanation");
    expect(r.page).not.toContain("At first it was this:");
    expect(r.page).not.toContain("newer answers");
  });
});

describe("D5: early warnings need standing consent (founder, 25 December 2026)", () => {
  it("a heads-up is on the rendered page while consent stands, and gone once it is withdrawn", async () => {
    const k = await withJourney("early@example.com", "Fay");
    const wrong = (q: { answer: string; wrong: Record<string, unknown> }) =>
      Object.keys(q.wrong)[0] ?? "0/1";
    let day = NOW;
    let sessionId = k.sessionId;
    for (let n = 0; n < 12 && !(await parentHeadsUps(db, k.parentId, k.childId)).length; n++) {
      expect(await driveSitting(db, k.learner, sessionId, day, { answer: wrong })).toBeNull();
      day = new Date(day.getTime() + 86_400_000);
      const s = await startSkillSitting(db, k.learner, k.skill.id, day);
      if (!s.ok) break;
      sessionId = s.sessionId;
    }
    // Positive control: without a real heads-up this test shows nothing, so it must fail.
    expect((await parentHeadsUps(db, k.parentId, k.childId)).length).toBeGreaterThan(0);
    const [before] = await boxes(k);
    expect(before.headsUp).not.toBeNull();
    expect(html(before)).toContain('data-testid="journey-heads-up"');
    // In full: every sentence of the note, in the words a parent reads.
    const [note] = await parentHeadsUps(db, k.parentId, k.childId);
    const words = headsUpWords(k.nickname, k.skill.name, note.anotherWay, note.note);
    const page = decode(html(before));
    for (const w of Object.values(words)) if (w !== null) expect(page).toContain(w);
    // Beside a heads-up there is something to know, so this is never said (#170).
    expect(page).not.toContain(NOTHING);
    await withdrawAccountConsent(db, k.parentId);
    const [after] = await boxes(k);
    expect(after.headsUp).toBeNull();
    expect(html(after)).not.toContain('data-testid="journey-heads-up"');
    expect(html(after)).not.toContain(NOTHING);
  });
});

describe("OQ344: early warnings need standing consent on the current engine too (founder, 25 December 2026)", () => {
  /** A v4.3 journey answered wrong each day until the early warning really exists. */
  async function warned(email: string) {
    set({ ...OFF, EARLY_HELP: "true" });
    const k = await withJourney(email, "Ivy");
    let day = NOW;
    let sessionId = k.sessionId;
    for (let n = 0; n < 12 && !(await parentHeadsUps(db, k.parentId, k.childId)).length; n++) {
      await driveSitting(db, k.learner, sessionId, day, {
        answer: (q) => Object.keys(q.wrong)[0] ?? "0/1",
      });
      day = new Date(day.getTime() + 86_400_000);
      const s = await startSkillSitting(db, k.learner, k.skill.id, day);
      if (!s.ok) break;
      sessionId = s.sessionId;
    }
    // Positive control: without a real warning the tests below would show nothing.
    expect((await parentHeadsUps(db, k.parentId, k.childId)).length).toBeGreaterThan(0);
    const [b] = await boxes(k);
    expect(b.b51, "a v4.3 journey").toBeUndefined();
    expect(html(b)).toContain('data-testid="journey-heads-up"');
    return { k, before: b };
  }

  it("shown while consent stands; gone once the account consent is withdrawn, nothing else changed", async () => {
    const { k, before } = await warned("v43early@example.com");
    await withdrawAccountConsent(db, k.parentId);
    const [after] = await boxes(k);
    expect(html(after)).not.toContain('data-testid="journey-heads-up"');
    expect(after).toEqual({ ...before, headsUp: null });
  });

  it("gone once the consent for this child alone is withdrawn", async () => {
    const { k } = await warned("v43child@example.com");
    await db.consentRecord.updateMany({
      where: { learnerProfileId: k.childId, type: "child_data_processing" },
      data: { withdrawnAt: NOW },
    });
    expect((await boxes(k))[0].headsUp).toBeNull();
  });
});

describe("G5 with the switch off (control)", () => {
  it("a v4.3 journey's box has no update and still renders as before", async () => {
    set(OFF);
    const k = await withJourney("off@example.com", "Eli");
    const [b] = await boxes(k);
    expect(Object.keys(b).sort()).toEqual([
      "doTogether",
      "episode",
      "headsUp",
      "mixUpText",
      "view",
    ]);
    const page = html(b);
    expect(page).not.toContain("journey-update");
    expect(page).toContain(NOTHING);
  });
});

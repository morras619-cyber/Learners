/**
 * LE1.09, LE7.17, LE7.18, with a real database and made-up children: with the intelligent homepage
 * switch no screen shows XP, something to "unlock" or a bought hat or background, on the website
 * or in what the phone is sent; nothing stored is changed; and with the switch off every one of
 * them is still there.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  deviceId: "none",
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/child-session")>()),
  requireChild: async () => ({ learner: state.learner, deviceId: state.deviceId }),
}));

import { GET as checkupRoute } from "@/app/api/mobile/v1/checkups/[sessionId]/route";
import { POST as checkupAnswer } from "@/app/api/mobile/v1/checkups/[sessionId]/answer/route";
import { POST as journeyAnswer } from "@/app/api/mobile/v1/journeys/[sessionId]/answer/route";
import { GET as practiceRoute } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { GET as profileRoute } from "@/app/api/mobile/v1/profile/route";
import { GET as resultRoute } from "@/app/api/mobile/v1/tests/[testId]/result/route";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import CheckupPage from "@/app/kids/checkup/[sessionId]/page";
import { chooseOutfitAction } from "@/app/kids/dress-up/actions";
import DressUpPage from "@/app/kids/dress-up/page";
import JourneyPage from "@/app/kids/journey/[sessionId]/page";
import LessonPage from "@/app/kids/lesson/[skillId]/page";
import MissionPage from "@/app/kids/mission/page";
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import TestPage from "@/app/kids/test/[testId]/page";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { scriptedDxAnswer, startCheckup, submitDx } from "@/diagnosis/checkup";
import { startChosen } from "@/exams/centre";
import { scriptedTestAnswer, submitTestAnswer } from "@/exams/practice-test";
import {
  checkupAnswers,
  driveSitting,
  planItems,
  skillRow,
} from "@/learning/engine/__fixtures__/journeys";
import { finishJourneyLesson, sittingView, startSkillSitting } from "@/learning/engine/sitting";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice, findLearnerSession } from "@/lib/family-device";
import { createChild } from "@/lib/learners";
import { scriptedAnswer, startPractice, submitAnswer, totalXp } from "@/practice/session";
import { resetConfigForTests } from "./config";

const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };

function switchTo(on: boolean) {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  switchTo(true);
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
/** A Grade 6 child who chose a bow and a green background before the switch was turned on. */
async function child() {
  const parent = await db.user.create({
    data: { email: `calm-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 6,
    avatarKey: "lion",
    language: "en",
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  await db.learnerProfile.update({
    where: { id: c.id },
    data: { outfitHat: "bow", outfitBackground: "grass" },
  });
  const { device, token } = await createFamilyDevice(db, parent.id);
  const login = await childLogin(db, token, c.id, "1234");
  if (!login.ok) throw new Error("login failed");
  // The signed-in child as the pages read it, with the stored dress-up choice.
  const { learner } = (await findLearnerSession(db, login.sessionToken))!;
  state.learner = learner;
  state.deviceId = device.id;
  return { childId: c.id, learner, token: login.sessionToken };
}
const at = <T>(params: T) => ({ params: Promise.resolve(params) }) as never;
const get = (token: string) =>
  new Request("https://example.test/api", { headers: { authorization: `Bearer ${token}` } });
const topic = () =>
  db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });

/** XP, unlocks, the dress-up page and bought items, as any child screen would show them. */
const REWARD = /\bXP\b|unlock|dress.up|New!|daily (?:limit|cap)|today.s XP/i;
const BOUGHT = /🎀|bg-green-200/;
function calm(html: string) {
  expect(html).not.toMatch(REWARD);
  expect(html).not.toMatch(BOUGHT);
  // The buddy itself is still there, as the child chose it.
  expect(html).toContain('data-animal="lion"');
}
/** The switch off, the same page: what was there before is still there. */
async function asBefore(page: () => Promise<string>, buddy = true) {
  switchTo(false);
  const html = await page();
  expect(html).toMatch(/\bXP\b/);
  if (buddy) expect(html).toMatch(BOUGHT);
  switchTo(true);
}

describe("no reward economy in the new experience", () => {
  it("the end of a practice round, website and phone; XP is still recorded", async () => {
    const f = await child();
    const id = (await startPractice(db, f.learner, (await topic()).id, opts))!;
    const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    for (let i = 0; i < (plan as { items: unknown[] }).items.length; i++)
      await submitAnswer(db, f.childId, {
        sessionId: id,
        index: i,
        answer: await scriptedAnswer(db, id, i, true),
      });
    const page = () => renderPage(PracticePage(at({ sessionId: id })));
    calm(await page());
    const phone = async () => (await practiceRoute(get(f.token), at({ sessionId: id }))).json();
    const sent = await phone();
    expect(sent.xpEarned).toBe(0);
    expect(sent.end.lines.join(" ")).not.toMatch(REWARD);
    expect(await totalXp(db, f.childId)).toBeGreaterThan(0);
    await asBefore(page);
    switchTo(false);
    expect((await phone()).xpEarned).toBeGreaterThan(0);
    expect(await page()).toContain("more XP");
  }, 120_000);

  it("a check-up: beside the question and at its end, website and phone", async () => {
    const f = await child();
    const { topicId } = await skillRow(db, "FR6-EQUIV");
    const s = await startCheckup(db, f.learner, topicId, opts);
    if (!s.ok) throw new Error(s.reason);
    const page = () => renderPage(CheckupPage(at({ sessionId: s.sessionId })));
    calm(await page());
    // The old look has no buddy beside a check-up question, only the XP.
    await asBefore(page, false);
    for (let i = 0; i < 60; i++) {
      const done = await db.practiceSession.findUniqueOrThrow({ where: { id: s.sessionId } });
      if (done.completedAt) break;
      const answer = await scriptedDxAnswer(db, s.sessionId, i, "right");
      await submitDx(db, f.childId, { sessionId: s.sessionId, index: i, answer }, opts);
    }
    const end = await page();
    expect(end).toContain("Thank you! Your answers help me teach you.");
    calm(end);
    const phone = await (await checkupRoute(get(f.token), at({ sessionId: s.sessionId }))).json();
    expect(phone).toMatchObject({ completed: true, xpEarned: 0 });
    await asBefore(page);
  }, 120_000);

  it("a teaching journey: its lesson and its end", async () => {
    const f = await child();
    const now = new Date();
    const skill = await checkupAnswers(db, f.childId, "FR6-ADDSUB", now, {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    const s = await startSkillSitting(db, f.learner, skill.id, now);
    if (!s.ok) throw new Error(s.reason);
    const lesson = await renderPage(
      LessonPage({
        params: Promise.resolve({ skillId: skill.id }),
        searchParams: Promise.resolve({}),
      } as never),
    );
    calm(lesson);
    expect(await driveSitting(db, f.learner, s.sessionId, now, { answer: (q) => q.answer })).toBe(
      null,
    );
    const page = () => renderPage(JourneyPage(at({ sessionId: s.sessionId })));
    calm(await page());
    await asBefore(page);
  }, 120_000);

  // Independent review of 11333ac (M3): the reply to an answer on the phone carried the XP too.
  it.each([true, false])(
    "the phone's replies to check-up and journey answers (switch %s)",
    async (on) => {
      switchTo(on);
      const f = await child();
      const send = async (
        who: { token: string },
        route: typeof checkupAnswer,
        sessionId: string,
        body: object,
      ) => {
        const r = await route(
          new Request("https://example.test/api", {
            method: "POST",
            headers: { authorization: `Bearer ${who.token}`, "content-type": "application/json" },
            body: JSON.stringify(body),
          }),
          at({ sessionId }),
        );
        expect(r.status).toBe(200);
        return (await r.json()) as { finished: boolean; xp: unknown };
      };
      /** The reply that finished the sitting; every earlier one is checked on the way. */
      const lastReply = async (
        next: (i: number) => Promise<{ finished: boolean; xp: unknown }>,
      ) => {
        for (let i = 0; i < 80; i++) {
          const reply = await next(i);
          if (on) expect(reply.xp).toBeNull();
          if (reply.finished) return reply;
        }
        throw new Error("the sitting did not end");
      };

      const { topicId } = await skillRow(db, "FR6-EQUIV");
      const s = await startCheckup(db, f.learner, topicId, opts);
      if (!s.ok) throw new Error(s.reason);
      const checkup = await lastReply(async (index) =>
        send(f, checkupAnswer, s.sessionId, {
          index,
          answer: await scriptedDxAnswer(db, s.sessionId, index, "right"),
        }),
      );

      const now = new Date();
      // Another child: the check-up above asks skills by chance, and right answers on this one a
      // moment ago would mean there is nothing to teach.
      const g = await child();
      const skill = await checkupAnswers(db, g.childId, "FR6-ADDSUB", now, {
        answers: 6,
        right: 0,
        days: 3,
        code: "ADDS_TOPS_AND_BOTTOMS",
      });
      const j = await startSkillSitting(db, g.learner, skill.id, now);
      if (!j.ok) throw new Error(j.reason);
      const lesson = (await sittingView(db, g.childId, j.sessionId))?.lesson;
      if (lesson) await finishJourneyLesson(db, g.learner, j.sessionId, lesson, now);
      const journey = await lastReply(async (index) =>
        send(g, journeyAnswer, j.sessionId, {
          index,
          answer: (await planItems(db, j.sessionId))[index].q.answer,
        }),
      );
      // Off: the XP is there, so the checks above mean something. On or off, it is recorded.
      if (!on) for (const r of [checkup, journey]) expect(r.xp).not.toBeNull();
      for (const c of [f, g]) expect(await totalXp(db, c.childId)).toBeGreaterThan(0);
    },
    120_000,
  );

  it("a practice test's result, website and phone", async () => {
    const f = await child();
    const started = await startChosen(
      db,
      f.learner,
      { subjectCode: "MATH", topicIds: [(await topic()).id] },
      opts,
    );
    if (!started?.ok) throw new Error("not started");
    const t = started.testId;
    const { plan } = await db.practiceTest.findUniqueOrThrow({ where: { id: t } });
    for (let index = 0; index < (plan as { items: unknown[] }).items.length; index++)
      await submitTestAnswer(db, f.childId, {
        testId: t,
        index,
        answer: await scriptedTestAnswer(db, t, index, true),
      });
    const page = () => renderPage(TestPage(at({ testId: t })));
    calm(await page());
    const phone = await (await resultRoute(get(f.token), at({ testId: t }))).json();
    expect(phone.xpEarned).toBe(0);
    expect(JSON.stringify(phone.after)).not.toMatch(REWARD);
    await asBefore(page);
  }, 120_000);

  it("no way into dress-up or the old mission, and nothing stored is touched", async () => {
    const f = await child();
    const goesHome = async (run: () => Promise<unknown>) =>
      expect(((await run().catch((e) => e)) as { digest?: string }).digest).toContain("/kids/home");
    const dress = () =>
      renderPage(
        (DressUpPage({ searchParams: Promise.resolve({}) } as never) as never as El).props.children,
      );
    const mission = () =>
      renderPage(
        (MissionPage({ searchParams: Promise.resolve({}) } as never) as never as El).props.children,
      );
    await goesHome(dress);
    await goesHome(mission);
    const form = new FormData();
    form.set("hat", "none");
    form.set("background", "sky");
    await goesHome(() => chooseOutfitAction(form));
    const profile = async () => (await (await profileRoute(get(f.token))).json()).profile;
    expect(await profile()).toMatchObject({ outfitHat: null, outfitBackground: null });
    // Hidden, not deleted.
    const kept = { outfitHat: "bow", outfitBackground: "grass" };
    expect(await db.learnerProfile.findUniqueOrThrow({ where: { id: f.childId } })).toMatchObject(
      kept,
    );
    switchTo(false);
    expect(await dress()).toMatch(BOUGHT);
    expect(await profile()).toMatchObject(kept);
  });
});
type El = { props: { children: never } };

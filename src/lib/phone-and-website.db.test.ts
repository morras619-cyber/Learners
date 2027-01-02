/**
 * One made-up child, one piece of work, two screens: begun on the family's phone and finished on
 * the website, or the other way round. Everything goes through the phone's real routes and the
 * website's real pages and actions, on a real database. Held: the work is the same work on both
 * screens, a screen left open behind the child records nothing twice, and help seen on one screen
 * is never counted as "alone" because the answer came from the other. Made-up children only.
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

import { POST as journeyAnswer } from "@/app/api/mobile/v1/journeys/[sessionId]/answer/route";
import { GET as journeyView } from "@/app/api/mobile/v1/journeys/[sessionId]/route";
import { POST as journeyStart } from "@/app/api/mobile/v1/journeys/route";
import { POST as phoneAnswer } from "@/app/api/mobile/v1/practice/[sessionId]/answer/route";
import { POST as phoneExample } from "@/app/api/mobile/v1/practice/[sessionId]/example/route";
import { POST as phoneHelp } from "@/app/api/mobile/v1/practice/[sessionId]/help/route";
import { GET as phoneRound } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { POST as phoneStart } from "@/app/api/mobile/v1/practice/route";
import { POST as phoneTestAnswer } from "@/app/api/mobile/v1/tests/[testId]/answer/route";
import { GET as phoneResult } from "@/app/api/mobile/v1/tests/[testId]/result/route";
import { GET as phoneTest } from "@/app/api/mobile/v1/tests/[testId]/route";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import {
  finishJourneyLessonAction,
  journeyAnswerAction,
  startJourneyAction,
} from "@/app/kids/journey/actions";
import { answerAction, helpAction } from "@/app/kids/practice/actions";
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import { testAnswerAction } from "@/app/kids/test/actions";
import TestPage from "@/app/kids/test/[testId]/page";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { startChosen } from "@/exams/centre";
import { scriptedTestAnswer } from "@/exams/practice-test";
import { checkupAnswers, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import {
  createSession,
  questionsForTopics,
  scriptedAnswer,
  scriptedHelpAnswer,
} from "@/practice/session";

const db = testDb();
state.db = db;
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  for (const k of ["INTELLIGENT_HOME", "TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT"])
    vi.stubEnv(k, "true");
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
/** A child signed in on the family's phone and, as the same child, on the website. */
async function child(language: "en" | "af") {
  const parent = await db.user.create({
    data: { email: `two-screens-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 6,
    avatarKey: "lion",
    language,
    homeLanguage: language,
    pin: "1234",
    consent: true,
  });
  const { device, token } = await createFamilyDevice(db, parent.id);
  const login = await childLogin(db, token, c.id, "1234");
  if (!login.ok) throw new Error("login failed");
  const learner = await getChild(db, parent.id, c.id);
  state.learner = learner;
  state.deviceId = device.id;
  return { id: c.id, token: login.sessionToken, learner };
}

const url = "https://example.test/api/mobile/v1";
const at = <T>(params: T) => ({ params: Promise.resolve(params) });
const get = (token: string) => new Request(url, { headers: { authorization: `Bearer ${token}` } });
const post = (token: string, body: unknown) =>
  new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
// The phone reads its replies without types too.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ok = async (r: Promise<Response>): Promise<any> => {
  const res = await r;
  const body = await res.json();
  expect([200, 201], JSON.stringify(body)).toContain(res.status);
  return body;
};
/** Where a website action sends the child. */
const goesTo = async (action: Promise<unknown>) => {
  const e = await action.then(
    () => null,
    (x: { digest?: string }) => x,
  );
  return e?.digest?.split(";")[2];
};
const page = (sessionId: string) =>
  renderPage(
    PracticePage({ params: Promise.resolve({ sessionId }), searchParams: Promise.resolve({}) }),
  );
/** Words as they stand in a page's HTML. */
const inHtml = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll("'", "&#x27;")
    .replaceAll('"', "&quot;");

const mathsTopic = () =>
  db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
const answers = (sessionId: string) =>
  db.attempt.findMany({
    where: { practiceSessionId: sessionId },
    orderBy: { questionIndex: "asc" },
  });

/**
 * The website shows the question the phone has, at the same help step. A second try: the answer is
 * not told. Where a second try would only be a guess: this question explained first, and the new
 * one comes only after that.
 */
async function sameHelp(
  sessionId: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  seen: any,
) {
  const html = await page(sessionId);
  expect(seen.current.prompt).toBeTruthy();
  expect(html).toContain(inHtml(seen.current.prompt));
  if (seen.help.step === "again") {
    expect(html).not.toContain('data-testid="right-answer"');
  } else {
    expect(seen.help.step).toBe("twin");
    expect(html).toContain('data-testid="help-explained"');
    expect(html).toContain(inHtml(seen.help.first.correctAnswer));
    expect(seen.help.twin.prompt).not.toBe(seen.current.prompt);
    expect(html).not.toContain(inHtml(seen.help.twin.prompt));
  }
}

describe.each(["en", "af"] as const)("a practice round (%s)", (language) => {
  it("wrong on the phone, helped on the website, and finished in turns: one round, counted once", async () => {
    const kid = await child(language);
    const topic = await mathsTopic();
    const { sessionId } = await ok(phoneStart(post(kid.token, { topicId: topic.id })));
    const s = () => at({ sessionId });

    // The phone: a wrong first answer. Help opens there.
    const wrong = await scriptedAnswer(db, sessionId, 0, false);
    const first = await ok(phoneAnswer(post(kid.token, { index: 0, answer: wrong }), s()));
    expect(first).toMatchObject({ correct: false, correctAnswer: "" });
    expect(first.help).toBeTruthy();

    // The website opens the same question, with the same help, and does not give the answer away.
    const seen = await ok(phoneRound(get(kid.token), s()));
    expect(seen).toMatchObject({ index: 0 });
    await sameHelp(sessionId, seen);

    // The child finishes the help on the website.
    let step = seen.help.step as "again" | "twin";
    for (let n = 0; n < 3; n++) {
      const next = (await scriptedHelpAnswer(db, sessionId, true))!;
      const r = await helpAction({ sessionId, index: 0, step, answer: next.answer });
      if (!r.ok) throw new Error(r.reason);
      if (!r.help) break;
      step = r.help.step;
    }

    // The phone was still on the old question: its try is refused or read back, never stored again.
    const before = await answers(sessionId);
    const late = await phoneHelp(post(kid.token, { index: 0, step: "again", answer: wrong }), s());
    expect(late.status).not.toBe(201);
    expect(await answers(sessionId)).toEqual(before);

    // Then turn and turn about to the end.
    for (let guard = 0; guard < 40; guard++) {
      const v = await ok(phoneRound(get(kid.token), s()));
      if (v.completed) break;
      const answer = await scriptedAnswer(db, sessionId, v.index, true);
      if (v.index % 2) {
        const r = await answerAction({ sessionId, index: v.index, answer });
        expect(r.ok && r.correct).toBe(true);
      } else {
        const r = await ok(phoneAnswer(post(kid.token, { index: v.index, answer }), s()));
        expect(r.correct).toBe(true);
      }
    }
    const done = await ok(phoneRound(get(kid.token), s()));
    expect(done.completed).toBe(true);
    const rows = await answers(sessionId);
    const round = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    const asked = (round.plan as { items: unknown[] }).items.length;
    expect(rows.map((r) => r.questionIndex)).toEqual(rows.map((_, i) => i));
    expect(rows).toHaveLength(asked);
    // The first answer stays wrong: the help on the other screen does not turn it into "right".
    expect(round.correctCount).toBe(asked - 1);
    expect(rows[0].isCorrect).toBe(false);
    expect(await db.practiceSession.count({ where: { learnerProfileId: kid.id } })).toBe(1);
  }, 120_000);

  // Chosen, not left to chance: a question with two answers, and one with a typed number.
  it.each([
    ["twin", "prime-composite"],
    ["again", "multiply"],
  ])(
    "help step '%s' looks the same on both screens",
    async (step, template) => {
      const kid = await child(language);
      const topics = await db.topic.findMany({
        where: { subject: { code: "MATH" }, grade: { number: 6 } },
        select: { id: true },
      });
      const bank = await questionsForTopics(
        db,
        kid.learner!,
        topics.map((x) => x.id),
        true,
      );
      const q = bank.find((x) => x.templateKey === template)!;
      expect(q, template).toBeTruthy();
      const sessionId = (await createSession(db, kid.learner!, q.objective.topicId, [q, q], {
        size: 2,
        activity: "round",
        inOrder: true,
        allowDraftContent: true,
      }))!;
      const wrong = await scriptedAnswer(db, sessionId, 0, false);
      await ok(phoneAnswer(post(kid.token, { index: 0, answer: wrong }), at({ sessionId })));
      const seen = await ok(phoneRound(get(kid.token), at({ sessionId })));
      expect(seen.help.step).toBe(step);
      await sameHelp(sessionId, seen);
    },
    120_000,
  );

  it("an example on the phone, the answer on the website: that answer is not 'alone'", async () => {
    const kid = await child(language);
    const topic = await mathsTopic();
    const { sessionId } = await ok(phoneStart(post(kid.token, { topicId: topic.id })));
    await ok(phoneExample(post(kid.token, {}), at({ sessionId })));
    const answer = await scriptedAnswer(db, sessionId, 0, true);
    expect(await answerAction({ sessionId, index: 0, answer })).toMatchObject({ ok: true });
    expect((await answers(sessionId))[0]).toMatchObject({ isCorrect: true, exampleShown: true });
  }, 120_000);
});

it("both screens answer the same question at once: one answer, one amount of XP", async () => {
  const kid = await child("en");
  const topic = await mathsTopic();
  const { sessionId } = await ok(phoneStart(post(kid.token, { topicId: topic.id })));
  const right = await scriptedAnswer(db, sessionId, 0, true);
  const wrong = await scriptedAnswer(db, sessionId, 0, false);
  const [web, phone] = await Promise.all([
    answerAction({ sessionId, index: 0, answer: right }),
    phoneAnswer(post(kid.token, { index: 0, answer: wrong }), at({ sessionId })),
  ]);
  const rows = await answers(sessionId);
  expect(rows).toHaveLength(1);
  // Whichever came first counts, and the other screen never says something else was recorded.
  const told = phone.status < 300 ? await phone.json() : null;
  if (rows[0].isCorrect) {
    expect(web).toMatchObject({ ok: true, correct: true });
    if (told) expect(told).toMatchObject({ replayed: true, correct: true });
  } else {
    expect(web.ok).toBe(false);
    expect(told).toMatchObject({ replayed: false, correct: false });
  }
  expect(await db.xpLedger.count({ where: { learnerProfileId: kid.id } })).toBeLessThanOrEqual(1);
}, 120_000);

it("a practice test begun on the website goes on, on the phone, and has one result", async () => {
  const kid = await child("en");
  const topic = await mathsTopic();
  const t = await startChosen(
    db,
    kid.learner,
    { subjectCode: "MATH", topicIds: [topic.id] },
    { allowDraftContent: true },
  );
  if (!t?.ok) throw new Error("not started");
  const { testId } = t;
  const { plan } = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
  const n = (plan as { items: unknown[] }).items.length;
  for (let index = 0; index < n; index++) {
    const answer = await scriptedTestAnswer(db, testId, index, index > 0);
    if (index < n / 2) expect((await testAnswerAction({ testId, index, answer })).ok).toBe(true);
    else {
      expect(await ok(phoneTest(get(kid.token), at({ testId })))).toMatchObject({ index });
      await ok(phoneTestAnswer(post(kid.token, { index, answer }), at({ testId })));
      // The website's tab was left on an earlier question: nothing is stored twice.
      expect((await testAnswerAction({ testId, index: 0, answer })).ok).toBe(false);
    }
  }
  await ok(phoneResult(get(kid.token), at({ testId })));
  const html = await renderPage(
    TestPage({ params: Promise.resolve({ testId }), searchParams: Promise.resolve({}) }),
  );
  expect(html).toContain('data-testid="went-well"');
  expect(await db.practiceTest.count({ where: { learnerProfileId: kid.id } })).toBe(1);
}, 120_000);

it("a teaching sitting begun on the phone is the same sitting on the website", async () => {
  const kid = await child("en");
  const now = new Date();
  await checkupAnswers(db, kid.id, "FR6-ADDSUB", now, {
    ...{ answers: 6, right: 0, days: 3, code: "ADDS_TOPS_AND_BOTTOMS" },
  });
  for (const code of ["FR5-EQUIV", "FR5-ADDSUB"])
    await checkupAnswers(db, kid.id, code, now, { answers: 5, right: 5, days: 3 });
  const skill = await skillRow(db, "FR6-ADDSUB");
  await setClassTopic(db, kid.id, skill.topicId, {
    gradeNumber: 6,
    homeLanguage: "en",
    artForms: [],
    allowDraftContent: true,
  } as Parameters<typeof setClassTopic>[3]);
  const { sessionId } = await ok(journeyStart(post(kid.token, { skillId: skill.id })));
  const s = () => at({ sessionId });
  // The website's card opens this sitting and starts no other.
  expect(await goesTo(startJourneyAction(skill.topicId, skill.id))).toBe(
    `/kids/journey/${sessionId}`,
  );
  let asked = 0;
  for (let guard = 0; guard < 60 && asked < 4; guard++) {
    const v = await ok(journeyView(get(kid.token), s()));
    if (v.completed) break;
    if (v.lessonExplanation) {
      // Questions wait for the explanation on the website as well.
      const early = { sessionId, index: v.index, answer: "1" };
      expect((await journeyAnswerAction(early)).ok).toBe(false);
      // Read on the website; the phone then goes on to the questions.
      const read = finishJourneyLessonAction(sessionId, v.lessonExplanation);
      expect(await goesTo(read)).toBe(`/kids/journey/${sessionId}`);
      continue;
    }
    const row = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    const q = (row.plan as { items: { q: { answer: string } }[] }).items[v.index].q;
    if (asked % 2)
      await ok(journeyAnswer(post(kid.token, { index: v.index, answer: q.answer }), s()));
    else {
      const input = { sessionId, index: v.index, answer: q.answer };
      expect(await journeyAnswerAction(input)).toMatchObject({ ok: true });
      // Tapped again on the phone: read back or refused, never a second answer.
      await journeyAnswer(post(kid.token, { index: v.index, answer: q.answer }), s());
    }
    asked++;
  }
  expect(asked).toBeGreaterThan(1);
  expect(
    await db.practiceSession.count({ where: { learnerProfileId: kid.id, kind: "journey" } }),
  ).toBe(1);
  const rows = await db.attempt.findMany({ where: { practiceSessionId: sessionId } });
  expect(rows).toHaveLength(asked);
}, 120_000);

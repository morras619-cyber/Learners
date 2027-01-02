/**
 * The shared skill step (issue #6, FD-0127) as a made-up child meets it: once on the website, with
 * its real pages and actions, and on the phone with its real routes: in a build that can keep an answer
 * (begun on one device, finished on the other), and in an older one, where it is not there. Days pass by moving the child's work back in time.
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

import { POST as phoneAnswer } from "@/app/api/mobile/v1/practice/[sessionId]/answer/route";
import { POST as phoneHome } from "@/app/api/mobile/v1/home/route";
import { POST as phoneMemory } from "@/app/api/mobile/v1/practice/memory/route";
import { GET as phoneOpen } from "@/app/api/mobile/v1/practice/open/route";
import { POST as phoneExample } from "@/app/api/mobile/v1/practice/[sessionId]/example/route";
import { GET as phoneRound } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { GET as phoneTopic } from "@/app/api/mobile/v1/topics/[topicId]/route";
import { POST as phoneStart } from "@/app/api/mobile/v1/practice/route";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { openInvitationAction, openStudyTopicAction } from "@/app/kids/home/actions";
import {
  answerAction,
  startInvitedAction,
  startMemoryAction,
  startPracticeAction,
  startTestCheckAction,
  startWithLessonAction,
} from "@/app/kids/practice/actions";
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import TopicPage from "@/app/kids/topics/[topicId]/page";
import { learnerOptions } from "@/curriculum/browse";
import { scriptedTestAnswer, startChosenTest, submitTestAnswer } from "@/exams/practice-test";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { messagesFor } from "@/i18n";
import { atTheEnd } from "@/i18n/skill-step";
import { kindNameFor } from "@/i18n/kind-names";
import { resetConfigForTests } from "@/lib/config";
import { addDays, createEvent, todayInSA } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { phoneNext } from "@/lib/mobile-tutor";
import { home, inMaths, planOf, round, family } from "@/learning/planner/__fixtures__/skill-step";
import { skillCheckEnd } from "@/learning/planner/skill-check";
import { AT_END, explainedNow } from "@/practice/explained-at-end";
import { formatNumber } from "@/practice/numbers";
import { scriptedAnswer } from "@/practice/session";
import { showMeHow } from "@/practice/show-me-how";
import * as todaysHolds from "@/practice/todays-holds";
import { finishTitle, isChallenge } from "../../../mobile/challengeWords.cjs";

const db = testDb();
state.db = db;
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  for (const k of ["INTELLIGENT_HOME", "TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "SKILL_STEP"])
    vi.stubEnv(k, "true");
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

async function child(grade: number, language: "en" | "af") {
  const f = await family(db, grade, language);
  const { device, token } = await createFamilyDevice(db, f.parentId);
  const login = await childLogin(db, token, f.child.id, "1234");
  if (!login.ok) throw new Error("login failed");
  state.learner = f.child;
  state.deviceId = device.id;
  return { ...f, deviceId: device.id, token: login.sessionToken };
}
type Kid = Awaited<ReturnType<typeof child>>;

/** So many days pass: everything this child did moves back. */
async function wait(kid: Kid, days: number) {
  const id = kid.child.id;
  await db.$executeRaw`
    UPDATE app.practice_sessions SET "startedAt" = "startedAt" - make_interval(days => ${days}::int),
      "completedAt" = "completedAt" - make_interval(days => ${days}::int)
    WHERE "learnerProfileId" = ${id}::uuid`;
  await db.$executeRaw`
    UPDATE app.attempts SET "answeredAt" = "answeredAt" - make_interval(days => ${days}::int)
    WHERE "learnerProfileId" = ${id}::uuid`;
  await db.$executeRaw`
    UPDATE app.mastery
    SET "lastPractisedAt" = "lastPractisedAt" - make_interval(days => ${days}::int)
    WHERE "learnerProfileId" = ${id}::uuid`;
}

/** The topic, and the part where everything goes wrong at first. */
async function hard(kid: Kid, code: string, templateKey: string) {
  const q = await db.question.findFirstOrThrow({
    where: { templateKey, objective: { topic: { code } } },
    orderBy: [{ objective: { sortOrder: "asc" } }, { id: "asc" }],
    select: { objective: { select: { id: true, topicId: true } } },
  });
  const { id: part, topicId } = q.objective;
  await round(db, kid, topicId, [part], () => false, new Date());
  await wait(kid, 1);
  return topicId;
}

const goesTo = async (action: Promise<unknown>) => {
  const e = await action.then(
    () => null,
    (x: { digest?: string }) => x,
  );
  return e?.digest?.split(";")[2] ?? "";
};
const at = <T>(params: T) => ({ params: Promise.resolve(params) }) as never;
const read = async (html: Promise<string>) => (await html).replaceAll("&#x27;", "'");
const practicePage = (sessionId: string) =>
  read(
    renderPage(
      PracticePage({ params: Promise.resolve({ sessionId }), searchParams: Promise.resolve({}) }),
    ),
  );
const topicPage = (topicId: string) =>
  read(
    renderPage(
      TopicPage({ params: Promise.resolve({ topicId }), searchParams: Promise.resolve({}) }),
    ),
  );
const roundOf = (to: string) => to.replace("/kids/practice/", "");
const count = async (id: string) => (await planOf(db, id)).items.length;

/** A kind that is named by the way of working too. */
const SKILL: Record<string, string> = { "compare-symbol": "compare-symbol#count" };
const SAY = {
  en: {
    own: (k: string) => `On your own: ${k}`,
    later: (k: string) => `Remember this? ${k}`,
    wait: "After the last question we look at all your answers.",
    did: (n: number) => `You did ${n} of these on your own.`,
  },
  af: {
    own: (k: string) => `Op jou eie: ${k}`,
    later: (k: string) => `Onthou jy dit? ${k}`,
    wait: "Ná die laaste vraag kyk ons saam na al jou antwoorde.",
    did: (n: number) => `Jy het ${n} hiervan op jou eie gedoen.`,
  },
};

describe("on the website", () => {
  it.each([
    ["en", 5, "G5-T1-01", "expand-number"],
    ["af", 2, "G2-T1-02", "compare-symbol"],
  ] as const)("the whole way (%s, Grade %i)", async (language, grade, code, templateKey) => {
    const kid = await child(grade, language);
    const topicId = await hard(kid, code, templateKey);
    const play = async (sessionId: string, wrongAt = -1) => {
      for (let i = 0; i < (await count(sessionId)); i++) {
        const answer = await scriptedAnswer(db, sessionId, i, i !== wrongAt);
        expect((await answerAction({ sessionId, index: i, answer })).ok).toBe(true);
      }
    };
    // The lesson, from the topic's own page.
    const lesson = roundOf(await goesTo(startWithLessonAction(topicId)));
    await showMeHow(db, kid.child.id, lesson, { drafts: true });
    await play(lesson);
    const { items } = await planOf(db, lesson);
    const name = kindNameFor(items[0].templateKey!, language)!;
    expect(await topicPage(topicId)).not.toContain(SAY[language].own(name));

    await wait(kid, 1);
    expect(await topicPage(topicId)).toContain(SAY[language].own(name));
    const alone = roundOf(await goesTo(openStudyTopicAction(topicId)));
    expect(await planOf(db, alone)).toMatchObject({ noHints: true, skillCheck: { step: "alone" } });
    // The home's invitation, tapped again: the same round.
    expect(roundOf(await goesTo(startTestCheckAction(topicId)))).toBe(alone);
    // Nothing about right or wrong, and no explanation, before the last answer.
    expect(await practicePage(alone)).toContain(SAY[language].wait);
    await quietly(kid, alone, 1);
    const shown = await practicePage(alone);
    expect(shown).toContain(SAY[language].did(4));
    await explains(shown, alone, 1);

    await wait(kid, 7);
    expect(await topicPage(topicId)).toContain(SAY[language].later(name));
    const later = roundOf(await goesTo(openInvitationAction(topicId)));
    expect(await planOf(db, later)).toMatchObject({ skillCheck: { step: "later" } });
    expect(await count(later)).toBe(3);
    // The switch goes off half-way: it stays the round it was, silent and with its own end.
    await quietly(kid, later, -1, 1);
    vi.stubEnv("SKILL_STEP", "false");
    resetConfigForTests();
    await quietly(kid, later);
    const end = await practicePage(later);
    expect(end).toContain(SAY[language].did(3));
    // Never the memory challenge's own words, and nothing is said to be learnt.
    expect(end).not.toMatch(/You remembered|onthou!|mastered|bemeester/i);
    // No second look back that day.
    expect(await goesTo(startMemoryAction("MATH"))).not.toContain("/kids/practice/");
  });
});

describe("half-way a check", () => {
  it.each(["alone", "later"] as const)(
    "no page or invitation says how it goes: all right and all wrong look the same (%s)",
    async (step) => {
      const seen = [];
      for (const right of [true, false]) {
        const kid = await child(5, "en");
        const topicId = await hard(kid, "G5-T1-01", "expand-number");
        const lesson = roundOf(await goesTo(startWithLessonAction(topicId)));
        await showMeHow(db, kid.child.id, lesson, { drafts: true });
        const upTo = async (sessionId: string, to: number, well: boolean) => {
          for (let i = 0; i < to; i++) {
            const answer = await scriptedAnswer(db, sessionId, i, well);
            expect((await answerAction({ sessionId, index: i, answer })).ok).toBe(true);
          }
        };
        await upTo(lesson, await count(lesson), true);
        await wait(kid, 1);
        let check = roundOf(await goesTo(startTestCheckAction(topicId)));
        if (step === "later") {
          await upTo(check, await count(check), true);
          await wait(kid, 7);
          check = roundOf(await goesTo(startTestCheckAction(topicId)));
        }
        expect(await planOf(db, check)).toMatchObject({ skillCheck: { step } });
        await upTo(check, (await count(check)) - 1, right);

        const phone = phoneOf(kid, "kept");
        const old = phoneOf(kid);
        const topics = [await phone.topic(topicId), await old.topic(topicId)];
        for (const t of topics) {
          expect(t.lessonFirst).toEqual({ advised: false });
          expect(t.activities.mastery).toBe(false);
        }
        const page = await topicPage(topicId);
        expect(page).toContain('data-testid="lesson-first"');
        expect(page).not.toContain(messagesFor("en").activity.mastery);
        const first = await home(db, kid, new Date());
        expect(first.activity).toMatchObject({ topicId, source: "skill_check", inProgress: true });
        seen.push({
          topics,
          // What a build gives a form or an action differs by itself; the words and buttons do not.
          page: page.replace(/<input[^>]*>/g, ""),
          home: first,
          maths: await inMaths(db, kid, new Date()),
          tap: await phone.ok(phoneHome(phone.post({ topicId }))),
          oldTap: await old.ok(phoneHome(old.post({ topicId }))),
          // (The mascot's words there differ from child to child.)
          oldHome: (await phoneNext(db, { deviceId: kid.deviceId, learner: kid.child })).next,
        });
        // And the one it leads to is the same round still.
        expect(roundOf(await goesTo(startTestCheckAction(topicId)))).toBe(check);
      }
      expect(seen[1]).toEqual(seen[0]);
    },
  );
});

describe("the end list", () => {
  it("shows a typed number as the question does: 87 000, not 87000", async () => {
    const kid = await child(5, "en");
    const topicId = await hard(kid, "G5-T1-01", "expand-number");
    const objective = await db.objective.findFirstOrThrow({ where: { topicId } });
    const session = await db.practiceSession.create({
      data: {
        learnerProfileId: kid.child.id,
        topicId,
        completedAt: new Date(),
        plan: { items: [], skillCheck: { kind: "round-off", step: "alone", explained: AT_END } },
      },
    });
    const question = await db.question.findFirstOrThrow({ where: { objectiveId: objective.id } });
    const shown = { prompt: "Round off", correctAnswer: "87000", workedStep: "So" };
    for (const [questionIndex, extra] of [{}, { choices: ["86000", "87000"] }].entries())
      await db.attempt.create({
        data: {
          practiceSessionId: session.id,
          learnerProfileId: kid.child.id,
          objectiveId: objective.id,
          questionId: question.id,
          questionIndex,
          shown: { ...shown, ...extra },
          answerGiven: "86000",
          isCorrect: false,
        },
      });
    const list = await explainedNow(db, kid.child.id, session.id);
    expect(list?.map((x) => [x.given, x.correctAnswer])).toEqual([
      [formatNumber(86000), formatNumber(87000)],
      ["86000", "87000"],
    ]);
  });
});

describe("the app's own invitation while the later questions wait", () => {
  it("leaves those parts out, on the website and on the phone; the child's own start does not", async () => {
    const kid = await child(4, "en");
    const topicId = await hard(kid, "G4-T1-05", "multiply");
    await setClassTopic(db, kid.child.id, topicId, learnerOptions(kid.child, true));
    const all = async (sessionId: string) => {
      for (let i = 0; i < (await count(sessionId)); i++) {
        const answer = await scriptedAnswer(db, sessionId, i, true);
        expect((await answerAction({ sessionId, index: i, answer })).ok).toBe(true);
      }
    };
    const lesson = roundOf(await goesTo(startWithLessonAction(topicId)));
    await showMeHow(db, kid.child.id, lesson, { drafts: true });
    await all(lesson);
    await wait(kid, 1);
    const alone = roundOf(await goesTo(openStudyTopicAction(topicId)));
    await all(alone);
    await wait(kid, 1);
    const parts = async (id: string) => (await planOf(db, id)).items.map((i) => i.objectiveId);
    const waiting = await parts(alone);
    const clean = async (id: string) => (await parts(id)).every((part) => !waiting.includes(part));
    const start = vi.spyOn(todaysHolds, "startOwnPractice");
    const invited = vi.spyOn(todaysHolds, "startInvited");
    const heldNow = () => [...(invited.mock.lastCall?.[3] ?? [])].sort();
    const all4 = [...new Set(waiting)].sort();

    // The home's button.
    expect(await clean(roundOf(await goesTo(openInvitationAction(topicId))))).toBe(true);
    expect(heldNow()).toEqual(all4);
    // The topic page, opened from the subject page's invitation, and opened by the child.
    const page = (query: object) =>
      renderPage(
        TopicPage({
          params: Promise.resolve({ topicId }),
          searchParams: Promise.resolve(query) as never,
        }),
      );
    expect(await page({ invited: "1" })).toContain("<form");
    await goesTo(startInvitedAction(topicId));
    expect(heldNow()).toEqual(all4);
    invited.mockClear();
    const mine = roundOf(await goesTo(startPracticeAction(topicId)));
    await db.practiceSession.delete({ where: { id: mine } });
    expect(start).toHaveBeenCalledOnce();
    expect(start.mock.lastCall?.[3].heldObjectives).toBeUndefined();
    expect(invited).not.toHaveBeenCalled();

    // The phone is told how to begin, and never gets an untouched round back that asks them.
    const headers = { "content-type": "application/json", authorization: `Bearer ${kid.token}` };
    const post = (body: unknown) =>
      phoneStart(
        new Request("https://example.test/api", {
          method: "POST",
          headers,
          body: JSON.stringify(body),
        }),
      );
    const next = () => phoneNext(db, { deviceId: kid.deviceId, learner: kid.child });
    expect((await next()).next).toMatchObject({ topicId, begin: "fresh" });
    const { sessionId } = await (await post({ topicId, fresh: true })).json();
    expect(await clean(sessionId)).toBe(true);
    expect(await planOf(db, sessionId)).toMatchObject({ invited: true });
    // Sent again after a lost reply: the same round. The child's own start within two minutes: not.
    const again = async (body: unknown) => (await (await post(body)).json()).sessionId;
    expect(await again({ topicId, fresh: true })).toBe(sessionId);
    start.mockClear();
    const own = await again({ topicId });
    expect(own).not.toBe(sessionId);
    expect(start).toHaveBeenCalledOnce();
    expect(start.mock.lastCall?.[3].heldObjectives).toBeUndefined();
    expect(await again({ topicId })).toBe(own);
    // And the invitation never gets the child's own round back.
    expect(await again({ topicId, fresh: true })).toBe(sessionId);

    // A check after a practice test is due there as well: sent twice, one round, and never the
    // child's own short one, though that has the same size.
    await db.practiceSession.deleteMany({
      where: { learnerProfileId: kid.child.id, completedAt: null },
    });
    const testId = (await startChosenTest(
      db,
      kid.child,
      { subjectCode: "MATH", topicIds: [topicId] },
      { allowDraftContent: true },
    ))!;
    const paper = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
    for (const index of (paper.plan as { items: unknown[] }).items.keys()) {
      const answer = await scriptedTestAnswer(db, testId, index, false);
      expect((await submitTestAnswer(db, kid.child.id, { testId, index, answer })).ok).toBe(true);
    }
    const short = await again({ topicId, size: 5 });
    const checked = await again({ topicId, fresh: true });
    expect(checked).not.toBe(short);
    expect(await planOf(db, checked)).toMatchObject({ size: 5, testCheck: true });
    expect(await again({ topicId, fresh: true })).toBe(checked);
    await db.practiceSession.deleteMany({ where: { id: { in: [short, checked] } } });
    await db.practiceTest.deleteMany({ where: { id: testId } });

    // A test on exactly the parts that wait, from the calendar's study card: those are asked.
    const event = await createEvent(
      db,
      kid.parentId,
      kid.child.id,
      {
        ...{ kind: "test", title: "Maths test", date: addDays(todayInSA(), 5) },
        ...{ subjectCode: "MATH", scope: "partly", topicIds: [topicId], partIds: all4 },
      } as never,
      { allowDraftContent: true },
    );
    const forTest = [event].flat()[0];
    const made = await post({ topicId, forTest });
    expect(made.status).toBe(201);
    expect(
      [...new Set(await parts((await made.json()).sessionId))].every((x) => all4.includes(x)),
    ).toBe(true);
    await db.calendarEvent.deleteMany({ where: { learnerProfileId: kid.child.id } });

    vi.stubEnv("SKILL_STEP", "false");
    resetConfigForTests();
    expect((await next()).next).not.toHaveProperty("begin");
    invited.mockClear();
    await goesTo(openInvitationAction(topicId));
    expect(invited).not.toHaveBeenCalled();
    start.mockRestore();
    invited.mockRestore();
  });
});

/** Answers on the website, and looks that the screen learns nothing between two questions. */
async function quietly(kid: Kid, sessionId: string, wrongAt = -1, to = Infinity) {
  const total = await count(sessionId);
  let i = await db.attempt.count({ where: { practiceSessionId: sessionId } });
  for (; i < Math.min(total, to); i++) {
    const answer = await scriptedAnswer(db, sessionId, i, i !== wrongAt);
    const sent = { sessionId, index: i, answer };
    expect(await answerAction(sent)).toEqual({ ok: true, kept: true });
    // Sent again after a lost reply: no more than that either.
    expect(await answerAction({ ...sent, resend: true })).toEqual({ ok: true, kept: true });
    if (i + 1 === total) return;
    const page = await practicePage(sessionId);
    expect(page).not.toContain("explained-at-end");
    const { shown } = await db.attempt.findFirstOrThrow({
      where: { practiceSessionId: sessionId, questionIndex: i, learnerProfileId: kid.child.id },
      select: { shown: true },
    });
    expect(page).not.toContain((shown as { workedStep: string }).workedStep);
  }
}
/** The end shows every question again, and how the one that was not right is done. */
async function explains(page: string, sessionId: string, wrongAt: number) {
  const plain = (x: string) => x.replace(/<[^>]*>/g, "").replaceAll("&quot;", '"');
  const list = page.slice(page.indexOf("explained-at-end"));
  // In the colours of the one look, not those from before it.
  expect(list.slice(0, list.indexOf("</section>"))).not.toMatch(/text-zinc|#1b2540/);
  expect(list.match(/data-right="true"/g)).toHaveLength((await count(sessionId)) - 1);
  expect(list.match(/data-right="false"/g)).toHaveLength(1);
  const { shown } = await db.attempt.findFirstOrThrow({
    where: { practiceSessionId: sessionId, questionIndex: wrongAt },
    select: { shown: true },
  });
  expect(plain(list)).toContain((shown as { workedStep: string }).workedStep);
}

/** The phone's requests. `can`: what the build says it can do; an older one says nothing. */
const phoneOf = (kid: Kid, can?: string) => {
  const url = "https://example.test/api/mobile/v1";
  const headers = {
    "content-type": "application/json",
    authorization: `Bearer ${kid.token}`,
    ...(can && { "x-wraggies-can": can }),
  };
  const post = (body: unknown) =>
    new Request(url, { method: "POST", headers, body: JSON.stringify(body) });
  const get = () => new Request(url, { headers });
  const ok = async (r: Promise<Response>) => {
    const res = await r;
    const body = await res.json();
    expect([200, 201], JSON.stringify(body)).toContain(res.status);
    return body;
  };
  return {
    post,
    get,
    ok,
    view: (sessionId: string) => phoneRound(get(), at({ sessionId })),
    answer: (sessionId: string, body: unknown) => phoneAnswer(post(body), at({ sessionId })),
    topic: (topicId: string) => ok(phoneTopic(get(), at({ topicId }))),
  };
};

describe("on the phone, in a build that says it can keep an answer", () => {
  type Phone = ReturnType<typeof phoneOf>;
  /** Answers on the phone: nothing in any reply says how it goes. */
  async function keeps(phone: Phone, sessionId: string, wrongAt = -1, to = Infinity) {
    const total = await count(sessionId);
    let i = await db.attempt.count({ where: { practiceSessionId: sessionId } });
    for (; i < Math.min(total, to); i++) {
      const view = await phone.ok(phone.view(sessionId));
      expect(view).toMatchObject({ index: i, activity: "round", noHints: true, help: null });
      expect(view).toMatchObject({ correctCount: 0, rightWithHelp: 0, xpEarned: 0 });
      expect(view).not.toHaveProperty("explained");
      const sent = { index: i, answer: await scriptedAnswer(db, sessionId, i, i !== wrongAt) };
      const kept = { version: 1, kept: true };
      expect(await phone.ok(phone.answer(sessionId, sent))).toEqual({ ...kept, replayed: false });
      expect(await phone.ok(phone.answer(sessionId, sent))).toEqual({ ...kept, replayed: true });
    }
  }

  it.each([
    ["en", 5, "G5-T1-01", "expand-number"],
    ["af", 2, "G2-T1-02", "compare-symbol"],
  ] as const)(
    "the whole way, each check begun on one device and finished on the other (%s, Grade %i)",
    async (language, grade, code, key) => {
      const kid = await child(grade, language);
      const topicId = await hard(kid, code, key);
      const phone = phoneOf(kid, "kept");
      const old = phoneOf(kid);
      const { post, ok, view } = phone;
      const say = SAY[language];
      // The same teaching: the lesson on the phone.
      const taught = await ok(phoneStart(post({ topicId, lesson: true, size: 5 })));
      await ok(phoneExample(post({}), at({ sessionId: taught.sessionId })));
      // Kept where the lesson is really sent.
      expect(await planOf(db, taught.sessionId)).toMatchObject({ taughtSkill: SKILL[key] ?? key });
      for (let i = 0; i < (await count(taught.sessionId)); i++) {
        const answer = await scriptedAnswer(db, taught.sessionId, i, true);
        expect(await ok(phone.answer(taught.sessionId, { index: i, answer }))).toMatchObject({
          correct: true,
        });
      }
      const name = kindNameFor(
        (await planOf(db, taught.sessionId)).items[0].templateKey!,
        language,
      )!;
      await wait(kid, 1);

      // Alone: offered on the topic's page and at the tap, in the website's words.
      expect((await phone.topic(topicId)).fresh.title).toBe(say.own(name));
      expect(await old.topic(topicId)).not.toHaveProperty("fresh");
      const tap = await ok(phoneHome(post({ topicId })));
      expect(tap).toMatchObject({ go: "activity", next: { kind: "topic", begin: "fresh" } });
      const alone = await ok(phoneStart(post({ topicId, fresh: true })));
      expect(alone.resumed).toBe(false);
      expect(await planOf(db, alone.sessionId)).toMatchObject({ skillCheck: { step: "alone" } });
      const again = await ok(phoneStart(post({ topicId, fresh: true })));
      expect(again).toMatchObject({ sessionId: alone.sessionId, resumed: true });
      expect((await ok(view(alone.sessionId))).explainedLater).toBe(say.wait);
      await keeps(phone, alone.sessionId, 1, 2);
      // No help of any sort by another door.
      const example = await phoneExample(post({}), at({ sessionId: alone.sessionId }));
      expect(example.status).toBe(404);
      const open = async (p: Phone) =>
        (await ok(phoneOpen(p.get()))).open.map((o: { sessionId: string }) => o.sessionId);
      expect(await open(phone)).toContain(alone.sessionId);
      expect(await open(old)).not.toContain(alone.sessionId);
      expect((await old.view(alone.sessionId)).status).toBe(404);
      expect((await old.answer(alone.sessionId, { index: 2, answer: "1" })).status).toBe(404);
      // On the website: the same round goes on, and ends with the same line and list.
      expect(roundOf(await goesTo(openStudyTopicAction(topicId)))).toBe(alone.sessionId);
      await quietly(kid, alone.sessionId, 1);
      const page = await practicePage(alone.sessionId);
      await explains(page, alone.sessionId, 1);
      const done = await ok(view(alone.sessionId));
      expect(done.end.lines).toContain(say.did(4));
      expect(page).toContain(say.did(4));
      expect(done.explained.title).toBe(atTheEnd(language).title);
      const { answers } = done.explained;
      expect(answers.map((x: { correct: boolean }) => x.correct)).toEqual([
        true,
        false,
        true,
        true,
        true,
      ]);
      const plain = page.replace(/<[^>]*>/g, "").replaceAll("&quot;", '"');
      const words = (x: string) => x.replaceAll("&nbsp;", "\u00a0");
      for (const x of answers) expect(words(plain)).toContain(x.said);
      expect(words(plain)).toContain(answers[1].rightAnswer);
      expect(words(plain)).toContain(answers[1].workedStep);
      expect(await ok(old.view(alone.sessionId))).not.toHaveProperty("explained");

      // Later: begun on the website, finished on the phone.
      await wait(kid, 7);
      expect((await phone.topic(topicId)).fresh.title).toBe(say.later(name));
      const later = roundOf(await goesTo(openInvitationAction(topicId)));
      await quietly(kid, later, -1, 1);
      const on = await ok(phoneStart(post({ topicId, fresh: true })));
      expect(on).toMatchObject({ sessionId: later, resumed: true });
      await keeps(phone, later);
      const end = await ok(view(later));
      expect(end.end.lines).toContain(say.did(3));
      expect(end.explained.answers).toHaveLength(3);
      expect(finishTitle(end, language === "af" ? 1 : 0)).toBeNull();
      expect(await practicePage(later)).toContain(say.did(3));
      // One record of it, read the same whatever the device was.
      expect(await skillCheckEnd(db, kid.child, later)).toEqual({ step: "later", right: 3 });
      expect(await skillCheckEnd(db, kid.child, alone.sessionId)).toEqual({
        step: "alone",
        right: 4,
      });
      expect(await db.attempt.count({ where: { practiceSessionId: later } })).toBe(3);
      expect(await phone.topic(topicId)).not.toHaveProperty("fresh");
    },
  );

  it("with the switch off it gets what an older build gets", async () => {
    const kid = await child(5, "en");
    const topicId = await hard(kid, "G5-T1-01", "expand-number");
    const lesson = roundOf(await goesTo(startWithLessonAction(topicId)));
    await showMeHow(db, kid.child.id, lesson, { drafts: true });
    for (let i = 0; i < (await count(lesson)); i++)
      await answerAction({
        sessionId: lesson,
        index: i,
        answer: await scriptedAnswer(db, lesson, i, true),
      });
    await wait(kid, 1);
    const now = phoneOf(kid, "kept");
    const old = phoneOf(kid);
    expect(await now.topic(topicId)).toHaveProperty("fresh");
    vi.stubEnv("SKILL_STEP", "false");
    resetConfigForTests();
    expect(await now.topic(topicId)).toEqual(await old.topic(topicId));
    const body = { topicId };
    expect(await now.ok(phoneHome(now.post(body)))).toEqual(
      await old.ok(phoneHome(old.post(body))),
    );
    const { sessionId } = await now.ok(phoneStart(now.post({ topicId, fresh: true })));
    expect(await planOf(db, sessionId)).not.toHaveProperty("skillCheck");
  });
});

describe("on the phone, as the app is now", () => {
  const url = "https://example.test/api/mobile/v1";
  const phone = (kid: Kid) => {
    const headers = {
      "content-type": "application/json",
      authorization: `Bearer ${kid.token}`,
    };
    const post = (body: unknown) =>
      new Request(url, { method: "POST", headers, body: JSON.stringify(body) });
    const get = () => new Request(url, { headers });
    const ok = async (r: Promise<Response>) => {
      const res = await r;
      const body = await res.json();
      expect([200, 201], JSON.stringify(body)).toContain(res.status);
      return body;
    };
    return {
      post,
      get,
      ok,
      view: (sessionId: string) => phoneRound(get(), at({ sessionId })),
      answer: (sessionId: string, body: unknown) => phoneAnswer(post(body), at({ sessionId })),
      next: () => phoneNext(db, { deviceId: kid.deviceId, learner: kid.child }),
    };
  };
  const onWebsite = async (sessionId: string) => {
    for (let i = 0; i < (await count(sessionId)); i++) {
      const answer = await scriptedAnswer(db, sessionId, i, true);
      expect((await answerAction({ sessionId, index: i, answer })).ok).toBe(true);
    }
  };

  it.each([
    ["af", 5, "G5-T1-01", "expand-number"],
    ["en", 2, "G2-T1-02", "compare-symbol"],
  ] as const)("the step is not there (%s, Grade %i)", async (language, grade, code, key) => {
    const kid = await child(grade, language);
    const topicId = await hard(kid, code, key);
    const { post, get, ok, view, answer, next } = phone(kid);
    expect((await next()).next).toMatchObject({ topicId, begin: "lesson" });
    const lesson = (await ok(phoneStart(post({ topicId, lesson: true, size: 5 })))).sessionId;
    await ok(phoneExample(post({}), at({ sessionId: lesson })));
    for (let i = 0; i < (await count(lesson)); i++)
      await ok(answer(lesson, { index: i, answer: await scriptedAnswer(db, lesson, i, true) }));
    const name = kindNameFor((await planOf(db, lesson)).items[0].templateKey!, language)!;
    await wait(kid, 1);
    // The website offers it; the phone offers what it offered without the step.
    expect(await topicPage(topicId)).toContain(SAY[language].own(name));
    const now = await next();
    expect(now.board?.mission).not.toBe(SAY[language].own(name));
    vi.stubEnv("SKILL_STEP", "false");
    resetConfigForTests();
    expect(await next()).toEqual(now);
    vi.stubEnv("SKILL_STEP", "true");
    resetConfigForTests();
    const tap = await ok(phoneHome(post({ topicId })));
    expect(JSON.stringify(tap)).not.toContain("fresh");

    // An untouched check is never given back as another round, and no other round as a check.
    const check = roundOf(await goesTo(openStudyTopicAction(topicId)));
    for (const body of [
      { topicId, size: 5 },
      { topicId, fresh: true },
    ]) {
      const { sessionId } = await ok(phoneStart(post(body)));
      expect(sessionId).not.toBe(check);
      expect(await planOf(db, sessionId)).not.toHaveProperty("skillCheck");
    }
    expect(roundOf(await goesTo(openStudyTopicAction(topicId)))).toBe(check);
    await db.practiceSession.delete({ where: { id: check } });
    const anew = roundOf(await goesTo(openStudyTopicAction(topicId)));
    expect(await planOf(db, anew)).toHaveProperty("skillCheck");

    // To the phone it is not there, and no answer can be given or read.
    expect((await view(anew)).status).toBe(404);
    const right = { index: 0, answer: await scriptedAnswer(db, anew, 0, true) };
    expect((await answer(anew, right)).status).toBe(404);
    expect(await db.attempt.count({ where: { practiceSessionId: anew } })).toBe(0);
    const { open } = await ok(phoneOpen(get()));
    expect(open.map((o: { sessionId: string }) => o.sessionId)).not.toContain(anew);
  });

  it("a later check done on the website never ends with 'You remembered' on the phone", async () => {
    const kid = await child(5, "en");
    const topicId = await hard(kid, "G5-T1-01", "expand-number");
    const { post, ok, view } = phone(kid);
    const lesson = roundOf(await goesTo(startWithLessonAction(topicId)));
    await showMeHow(db, kid.child.id, lesson, { drafts: true });
    await onWebsite(lesson);
    await wait(kid, 1);
    await onWebsite(roundOf(await goesTo(openStudyTopicAction(topicId))));
    await wait(kid, 7);
    const later = roundOf(await goesTo(openInvitationAction(topicId)));
    expect(await planOf(db, later)).toMatchObject({ skillCheck: { step: "later" } });
    // It is stored as a look back, but the phone's memory challenge never goes on with it.
    const memory = await phoneMemory(post({ subjectCode: "MATH" }));
    expect((await memory.json()).sessionId).not.toBe(later);
    await onWebsite(later);
    const seen = await ok(view(later));
    expect(seen.activity).toBe("round");
    expect(finishTitle(seen, 0)).toBeNull();
    expect(finishTitle({ ...seen, activity: "memory" }, 0)).toMatch(/You remembered 3/);
    expect(isChallenge(seen)).toBe(false);
    expect(seen.end.lines).toContain(SAY.en.did(3));
  });
});

/**
 * Native app Priority 1 (real question integration), end to end through the real route handlers
 * with real phone sessions:
 *  - every tap question format reaches the phone without its answer or marking key;
 *  - an Afrikaans child gets the Afrikaans question text;
 *  - with draft content switched off (production rule) nothing draft is offered;
 *  - unfinished rounds can be found again (restart, new PIN sign-in, lost reply);
 *  - a start sent twice gives one round, not two; the quick challenge picker;
 *  - practice tests with written answers: no answer or memo in the question, nothing about right
 *    or wrong until the end, replay-safe answers, results as the website's child screen;
 *  - another family's child cannot list, start, see or answer any of it.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, allowDraft: true }));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/config", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/config")>();
  return {
    ...real,
    getConfig: () => ({
      ...real.getConfig(),
      isProduction: false,
      allowDraftContent: state.allowDraft,
    }),
  };
});

import { POST as startRoute } from "@/app/api/mobile/v1/practice/route";
import { GET as openRoute } from "@/app/api/mobile/v1/practice/open/route";
import { GET as quickList } from "@/app/api/mobile/v1/practice/quick/route";
import { GET as viewRoute } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { POST as answerRoute } from "@/app/api/mobile/v1/practice/[sessionId]/answer/route";
import { GET as testsList, POST as testsStart } from "@/app/api/mobile/v1/tests/route";
import { GET as testViewRoute } from "@/app/api/mobile/v1/tests/[testId]/route";
import { POST as testAnswerRoute } from "@/app/api/mobile/v1/tests/[testId]/answer/route";
import { GET as testResultRoute } from "@/app/api/mobile/v1/tests/[testId]/result/route";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { scriptedTestAnswer } from "@/exams/practice-test";
import { addDays, createEvent, todayInSA } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { REFERRED_SKILL, referredJourney } from "@/learning/planner/__fixtures__/referred";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild } from "@/lib/learners";
import { DB_TYPE, FORMATS, type Format } from "@/questions/formats";
import { scriptedAnswer } from "@/practice/session";

const db = testDb();
state.db = db;
let made = 0;

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db); // imports data/questions too
}, 600_000);
afterAll(() => db.$disconnect());

/** Each language subject needs the matching Home Language choice to be visible. */
function homeLanguageFor(subjectCode: string): "en" | "af" {
  return subjectCode === "AFRHL" || subjectCode === "ENGFAL" ? "af" : "en";
}

async function phoneChild(grade: number, language: "en" | "af" = "en", homeLanguage = language) {
  const parent = await db.user.create({
    data: { email: `mobile-p1-${++made}@example.com`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: grade,
    avatarKey: "lion",
    language,
    homeLanguage,
    pin: "1234",
    consent: true,
  });
  const { token: device } = await createFamilyDevice(db, parent.id);
  const login = await childLogin(db, device, child.id, "1234");
  if (!login.ok) throw new Error("login failed");
  return { parentId: parent.id, childId: child.id, token: login.sessionToken };
}

/** A brother or sister in the same family, signed in on the family's phone. */
async function siblingOf(parentId: string, grade = 6) {
  const child = await createChild(db, parentId, {
    nickname: "Sipho",
    gradeNumber: grade,
    avatarKey: "lion",
    language: "en",
    homeLanguage: "en",
    pin: "4321",
    consent: true,
  });
  const { token: device } = await createFamilyDevice(db, parentId);
  const login = await childLogin(db, device, child.id, "4321");
  if (!login.ok) throw new Error("login failed");
  return { childId: child.id, token: login.sessionToken };
}

const get = (token: string) =>
  new Request("https://example.test", { headers: { authorization: `Bearer ${token}` } });
const post = (token: string, body: unknown) =>
  new Request("https://example.test", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
const sp = (sessionId: string) => ({ params: Promise.resolve({ sessionId }) });
const tp = (testId: string) => ({ params: Promise.resolve({ testId }) });

/** Every key anywhere in a JSON value. */
function keys(v: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(v)) v.forEach((x) => keys(x, out));
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) {
      out.add(k);
      keys(x, out);
    }
  return out;
}
/** Keys that would give an answer or the marking away. */
const SECRET_KEYS = [
  "answer",
  "mark",
  "facts",
  "correctAnswer",
  "workedStep",
  "tutor",
  "plan",
  "memo",
  "accept",
  "points",
  "model",
  "mixUps",
];
/** All a tap question may carry to the phone (src/questions/formats.ts TapView). */
const TAP_VIEW_KEYS = new Set([
  "format",
  "passage",
  "prompt",
  "options",
  "picture",
  "showWords",
  "language",
  "targets",
  "hint",
  "wordLanguage",
]);

/** The topic (and its grade and subject) where this format is most common among practice questions. */
async function topicFor(format: Format) {
  const rows = await db.question.findMany({
    where: { source: "authored", authoredKey: { not: null }, type: DB_TYPE[format] },
    select: {
      objective: {
        select: {
          topicId: true,
          topic: {
            select: { grade: { select: { number: true } }, subject: { select: { code: true } } },
          },
        },
      },
    },
  });
  const count = new Map<string, { n: number; grade: number; subject: string }>();
  for (const r of rows) {
    const c = count.get(r.objective.topicId) ?? {
      n: 0,
      grade: r.objective.topic.grade.number,
      subject: r.objective.topic.subject.code,
    };
    c.n++;
    count.set(r.objective.topicId, c);
  }
  const [topicId, best] = [...count.entries()].sort((a, b) => b[1].n - a[1].n)[0];
  return { topicId, ...best };
}

describe("phone practice: every question format, answers kept on the server", () => {
  it.each(FORMATS.map((f) => [f]))(
    "%s: the question reaches the phone without its answer, and is marked on the server",
    async (format) => {
      const t = await topicFor(format);
      const lang = homeLanguageFor(t.subject);
      const { token } = await phoneChild(t.grade, lang, lang);
      let seen = false;
      // A round picks 10 of the topic's questions at random: keep going until one comes up.
      for (let round = 0; round < 40 && !seen; round++) {
        const res = await startRoute(post(token, { topicId: t.topicId }));
        expect(res.status).toBe(201);
        const { sessionId } = await res.json();
        for (let i = 0; i < 10 && !seen; i++) {
          const v = await (await viewRoute(get(token), sp(sessionId))).json();
          if (!v.current) break;
          for (const k of SECRET_KEYS) expect(keys(v.current).has(k)).toBe(false);
          if (v.current.tap) {
            for (const k of Object.keys(v.current.tap)) expect(TAP_VIEW_KEYS.has(k)).toBe(true);
          }
          if (v.current.tap?.format === format) seen = true;
          const right = await scriptedAnswer(db, sessionId, i, true);
          const a = await answerRoute(post(token, { index: i, answer: right }), sp(sessionId));
          expect(a.status).toBe(200);
          expect((await a.json()).correct).toBe(true);
        }
      }
      expect(seen).toBe(true);
    },
    300_000,
  );
});

describe("phone practice: language and content status", () => {
  it("an Afrikaans child gets the Afrikaans question text", async () => {
    const q = await db.question.findFirstOrThrow({
      where: {
        source: "authored",
        authoredKey: { not: null },
        objective: { topic: { code: { startsWith: "NST-G6-" } } },
      },
      select: { objective: { select: { topicId: true } } },
    });
    const topicId = q.objective.topicId;
    const prompts = await db.question.findMany({
      where: { source: "authored", objective: { topicId } },
      select: { content: true },
    });
    const af = new Set(prompts.map((p) => (p.content as { af?: { prompt?: string } }).af?.prompt));
    const en = new Set(prompts.map((p) => (p.content as { en?: { prompt?: string } }).en?.prompt));
    const { token } = await phoneChild(6, "af", "af");
    const { sessionId } = await (await startRoute(post(token, { topicId }))).json();
    const v = await (await viewRoute(get(token), sp(sessionId))).json();
    expect(v.current.tap).toBeTruthy();
    expect(af.has(v.current.tap.prompt)).toBe(true);
    expect(en.has(v.current.tap.prompt)).toBe(false);
  });

  it("with draft content switched off (the production rule) no draft question is offered", async () => {
    const { token } = await phoneChild(4);
    const topic = await db.topic.findFirstOrThrow({ where: { code: "G4-T1-05" } });
    state.allowDraft = false;
    try {
      // All content is still draft (not yet teacher-reviewed), so nothing can start.
      expect(await db.question.count({ where: { status: "approved" } })).toBe(0);
      const res = await startRoute(post(token, { topicId: topic.id }));
      expect(res.status).toBe(404);
      expect(await res.json()).toEqual({ error: "not_available" });
      const quick = await (await quickList(get(token))).json();
      expect(quick.subjects).toEqual([]);
    } finally {
      state.allowDraft = true;
    }
  });
});

describe("phone practice: carrying on, and starts sent twice", () => {
  it("a start sent twice gives the same untouched round; a different size makes a new one", async () => {
    const { token, childId } = await phoneChild(4);
    const topic = await db.topic.findFirstOrThrow({ where: { code: "G4-T1-05" } });
    const first = await startRoute(post(token, { topicId: topic.id }));
    expect(first.status).toBe(201);
    const a = await first.json();
    expect(a.resumed).toBe(false);
    const second = await startRoute(post(token, { topicId: topic.id }));
    expect(second.status).toBe(200);
    expect(await second.json()).toMatchObject({ sessionId: a.sessionId, resumed: true });
    // A short round is a different request.
    const short = await startRoute(post(token, { topicId: topic.id, size: 5 }));
    expect(short.status).toBe(201);
    expect((await short.json()).sessionId).not.toBe(a.sessionId);
    // Once something is answered, a new start is a new round (as the website's "Practise again").
    const right = await scriptedAnswer(db, a.sessionId, 0, true);
    await answerRoute(post(token, { index: 0, answer: right }), sp(a.sessionId));
    const third = await startRoute(post(token, { topicId: topic.id }));
    expect(third.status).toBe(201);
    expect((await third.json()).sessionId).not.toBe(a.sessionId);
    expect(
      await db.practiceSession.count({ where: { learnerProfileId: childId, activity: "round" } }),
    ).toBe(3);
  });

  it("unfinished rounds are listed to carry on with; finished ones and other families' are not", async () => {
    const { token } = await phoneChild(4);
    const other = await phoneChild(4);
    const topic = await db.topic.findFirstOrThrow({ where: { code: "G4-T1-05" } });
    const { sessionId } = await (await startRoute(post(token, { topicId: topic.id }))).json();
    for (let i = 0; i < 3; i++) {
      const right = await scriptedAnswer(db, sessionId, i, true);
      await answerRoute(post(token, { index: i, answer: right }), sp(sessionId));
    }
    const open = await (await openRoute(get(token))).json();
    expect(open.version).toBe(1);
    expect(open.open).toHaveLength(1);
    expect(open.open[0]).toMatchObject({
      sessionId,
      activity: "round",
      index: 3,
      total: 10,
      helpOpen: false,
      topic: { id: topic.id },
    });
    expect((await (await openRoute(get(other.token))).json()).open).toEqual([]);
    for (let i = 3; i < 10; i++) {
      const right = await scriptedAnswer(db, sessionId, i, true);
      await answerRoute(post(token, { index: i, answer: right }), sp(sessionId));
    }
    expect((await (await openRoute(get(token))).json()).open).toEqual([]);
  });

  it("the quick challenge picker lists only subjects with practised topics", async () => {
    const { token } = await phoneChild(4);
    const before = await (await quickList(get(token))).json();
    expect(before).toMatchObject({ version: 1, subjects: [] });
    // A quick challenge mixes topics practised before: at least two Maths topics.
    for (const code of ["G4-T1-05", "G4-T1-01"]) {
      const topic = await db.topic.findFirstOrThrow({ where: { code } });
      const { sessionId } = await (await startRoute(post(token, { topicId: topic.id }))).json();
      expect(sessionId).toBeTruthy();
      for (let i = 0; i < 10; i++) {
        const right = await scriptedAnswer(db, sessionId, i, true);
        await answerRoute(post(token, { index: i, answer: right }), sp(sessionId));
      }
    }
    const after = await (await quickList(get(token))).json();
    expect(after.subjects.map((s: { code: string }) => s.code)).toContain("MATH");
  });
});

describe("phone practice tests: written answers", () => {
  /** A Grade 6 Natural Sciences test in ten days, on Term 1, for a phone child. */
  async function testOnCalendar(grade = 6) {
    const kid = await phoneChild(grade);
    const topics = await db.topic.findMany({
      where: {
        subject: { code: "NST" },
        grade: { number: grade },
        kind: "topic",
        term: { number: 1 },
      },
    });
    await createEvent(
      db,
      kid.parentId,
      kid.childId,
      {
        kind: "test",
        title: "NS test",
        date: addDays(todayInSA(), 10),
        subjectCode: "NST",
        topicIds: topics.map((t) => t.id),
      },
      { allowDraftContent: true },
    );
    const event = await db.calendarEvent.findFirstOrThrow({
      where: { learnerProfileId: kid.childId },
    });
    return { ...kid, eventId: event.id };
  }

  it("lists the test, starts once, never shows an answer or memo, takes written answers, results as the website", async () => {
    const { token, eventId, childId } = await testOnCalendar();
    const list = await (await testsList(get(token))).json();
    expect(list.tests).toHaveLength(1);
    expect(list.tests[0]).toMatchObject({
      eventId,
      kind: "test",
      subjectCode: "NST",
      canPractise: true,
      openTestId: null,
    });

    const started = await testsStart(post(token, { eventId }));
    expect(started.status).toBe(201);
    const { testId } = await started.json();
    // Sent again after a lost reply: the same test.
    const again = await testsStart(post(token, { eventId }));
    expect(again.status).toBe(200);
    expect(await again.json()).toMatchObject({ testId, resumed: true });

    let sawWritten = false;
    let total = 0;
    for (let i = 0; ; i++) {
      const v = await (await testViewRoute(get(token), tp(testId))).json();
      total = v.total;
      if (v.completed) break;
      expect(v.index).toBe(i);
      for (const k of SECRET_KEYS) expect(keys(v.current).has(k)).toBe(false);
      if (v.current.tap) expect(v.current.tap.hint).toBe(""); // no hints in a test
      if (v.current.type === "written") {
        sawWritten = true;
        expect(v.current.written).toMatchObject({
          prompt: expect.any(String),
          marks: expect.any(Number),
        });
        // A typed answer that cannot be stored is refused, and nothing is stored.
        const bad = await testAnswerRoute(post(token, { index: i, answer: "" }), tp(testId));
        if (v.current.written.format !== "on_paper") {
          expect(bad.status).toBe(422);
          expect(await bad.json()).toEqual({ error: "empty" });
        }
      }
      const answer = await scriptedTestAnswer(db, testId, i, true);
      const r = await testAnswerRoute(post(token, { index: i, answer }), tp(testId));
      expect(r.status).toBe(200);
      const body = await r.json();
      // Nothing about right or wrong until the end.
      expect(Object.keys(body).sort()).toEqual(["finished", "replayed", "version"]);
      // The reply was lost: the same answer again is accepted once, not stored twice.
      const re = await testAnswerRoute(post(token, { index: i, answer }), tp(testId));
      expect(re.status).toBe(200);
      expect(await re.json()).toMatchObject({ replayed: true, finished: body.finished });
      if (body.finished) break;
    }
    expect(sawWritten).toBe(true);
    expect(await db.practiceTestAnswer.count({ where: { practiceTestId: testId } })).toBe(total);
    const xp = await db.xpLedger.findMany({
      where: { learnerProfileId: childId, practiceTestId: testId },
    });
    expect(xp).toHaveLength(1);

    const result = await testResultRoute(get(token), tp(testId));
    expect(result.status).toBe(200);
    const r = await result.json();
    expect(r).toMatchObject({ version: 1, total, id: testId });
    // Only what the website's child result screen shows: never the parent's memo points.
    for (const k of ["memo", "points", "pointsEn", "accept", "misconceptionCode", "pointsTicked"])
      expect(keys(r).has(k)).toBe(false);
    expect(r.answers.some((a: { writtenFormat: string | null }) => a.writtenFormat !== null)).toBe(
      true,
    );
    // The right answer is shown only where the website shows it: not full marks, or waiting.
    for (const a of r.answers as { correct: boolean; markedBy: string; right: string | null }[]) {
      if (a.correct && a.markedBy !== "waiting") expect(a.right).toBeNull();
      else expect(typeof a.right).toBe("string");
    }
  });

  /** Answer every question of a test (the scripted right answers). */
  async function finishTest(token: string, testId: string) {
    for (let i = 0; ; i++) {
      const answer = await scriptedTestAnswer(db, testId, i, true);
      const r = await (await testAnswerRoute(post(token, { index: i, answer }), tp(testId))).json();
      if (r.finished) return;
    }
  }

  it('the "Where are we?" check result shows no score and no answers, as on the website', async () => {
    const { token, eventId } = await testOnCalendar();
    const list = await (await testsList(get(token))).json();
    expect(list.tests[0].check).toMatchObject({ offered: true });
    const started = await testsStart(post(token, { eventId, kind: "check" }));
    expect(started.status).toBe(201);
    const { testId, kind } = await started.json();
    expect(kind).toBe("check");
    await finishTest(token, testId);
    const r = await (await testResultRoute(get(token), tp(testId))).json();
    expect(Object.keys(r).sort()).toEqual(
      ["eventId", "id", "kind", "showsDraft", "subjectCode", "title", "version", "xpEarned"].sort(),
    );
  });

  it("a topic the Brain rests: no practice test is listed, started or carried on (switch on)", async () => {
    vi.stubEnv("INTELLIGENT_HOME", "true");
    vi.stubEnv("TEACHING_ENGINE", "true");
    resetConfigForTests();
    try {
      const kid = await phoneChild(6);
      const skill = await db.diagnosticSkill.findFirstOrThrow({
        where: { code: REFERRED_SKILL },
        orderBy: { createdAt: "desc" },
      });
      const [eventId] = await createEvent(
        db,
        kid.parentId,
        kid.childId,
        {
          kind: "test",
          title: "Fractions test",
          date: addDays(todayInSA(), 10),
          subjectCode: "MATH",
          topicIds: [skill.topicId],
        },
        { allowDraftContent: true },
      );
      const listed = async () => (await (await testsList(get(kid.token))).json()).tests[0];
      const { testId } = await (await testsStart(post(kid.token, { eventId }))).json();
      expect(await listed()).toMatchObject({ canPractise: true, openTestId: testId });

      await referredJourney(db, kid.childId, new Date());
      expect(await listed()).toMatchObject({ canPractise: false, openTestId: null });
      const refused = await testsStart(post(kid.token, { eventId }));
      expect(refused.status).toBe(404);
      // No reason is given.
      expect(await refused.json()).toEqual({ error: "not_available" });
      expect(await db.practiceTest.count({ where: { learnerProfileId: kid.childId } })).toBe(1);

      // Switch off: exactly as before.
      vi.stubEnv("INTELLIGENT_HOME", "false");
      resetConfigForTests();
      expect(await listed()).toMatchObject({ canPractise: true, openTestId: testId });
    } finally {
      vi.unstubAllEnvs();
      resetConfigForTests();
    }
  });

  it("a brother, sister or another family cannot see, answer or replay a finished test", async () => {
    const owner = await testOnCalendar();
    const { testId } = await (
      await testsStart(post(owner.token, { eventId: owner.eventId }))
    ).json();
    const first = await scriptedTestAnswer(db, testId, 0, true);
    await finishTest(owner.token, testId);
    expect((await testResultRoute(get(owner.token), tp(testId))).status).toBe(200);
    const sibling = await siblingOf(owner.parentId);
    const other = await phoneChild(6);
    for (const who of [sibling, other]) {
      const res = await testResultRoute(get(who.token), tp(testId));
      expect(res.status).toBe(404);
      expect(keys(await res.json()).has("answers")).toBe(false);
      expect((await testViewRoute(get(who.token), tp(testId))).status).toBe(404);
      // The owner's exact stored answer, sent by someone else: never a replay.
      const re = await testAnswerRoute(post(who.token, { index: 0, answer: first }), tp(testId));
      expect(re.status).toBe(404);
      expect((await testsStart(post(who.token, { eventId: owner.eventId }))).status).toBe(404);
      expect((await (await testsList(get(who.token))).json()).tests).toEqual([]);
    }
  });

  it("a different answer to a stored question is refused; the result waits for the end", async () => {
    const { token, eventId } = await testOnCalendar();
    const { testId } = await (await testsStart(post(token, { eventId }))).json();
    const early = await testResultRoute(get(token), tp(testId));
    expect(early.status).toBe(404);
    expect(await early.json()).toEqual({ error: "not_finished" });
    const right = await scriptedTestAnswer(db, testId, 0, true);
    expect(
      (await testAnswerRoute(post(token, { index: 0, answer: right }), tp(testId))).status,
    ).toBe(200);
    const wrong = await scriptedTestAnswer(db, testId, 0, false);
    if (wrong !== right) {
      const r = await testAnswerRoute(post(token, { index: 0, answer: wrong }), tp(testId));
      expect(r.status).toBe(409);
      expect(await r.json()).toEqual({ error: "already_answered" });
    }
  });

  it("another family's child cannot list, start, see or answer the test", async () => {
    const { token, eventId } = await testOnCalendar();
    const other = await phoneChild(6);
    expect((await (await testsList(get(other.token))).json()).tests).toEqual([]);
    const s = await testsStart(post(other.token, { eventId }));
    expect(s.status).toBe(404);
    const { testId } = await (await testsStart(post(token, { eventId }))).json();
    expect((await testViewRoute(get(other.token), tp(testId))).status).toBe(404);
    const answer = await scriptedTestAnswer(db, testId, 0, true);
    expect(
      (await testAnswerRoute(post(other.token, { index: 0, answer }), tp(testId))).status,
    ).toBe(404);
    expect(await db.practiceTestAnswer.count({ where: { practiceTestId: testId } })).toBe(0);
    expect((await testResultRoute(get(other.token), tp(testId))).status).toBe(404);
    // Bad input and no token.
    expect((await testsStart(post(token, { eventId: "nope" }))).status).toBe(400);
    expect((await testsList(new Request("https://example.test"))).status).toBe(401);
  });
});

/**
 * LE2.14, LE4.26, LE1.06, LE3.01, LE1.05, LE6.27, with a real database, through the real phone
 * routes: a practice test's result, the end of a round, a subject's page, the end of the welcome,
 * My Progress and the Homework Helper say what the website's own pages say for the same child.
 * Another family's child gets nothing, and with the intelligent homepage switch off nothing new is
 * sent. Made-up families only.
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

import { GET as calendarRoute } from "@/app/api/mobile/v1/calendar/route";
import { GET as homeRoute, POST as tapRoute } from "@/app/api/mobile/v1/home/route";
import { GET as homeworkGet, POST as homeworkPost } from "@/app/api/mobile/v1/homework/route";
import { GET as nextRoute } from "@/app/api/mobile/v1/next/route";
import { GET as roundRoute } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { GET as progressRoute } from "@/app/api/mobile/v1/progress/route";
import { GET as subjectRoute } from "@/app/api/mobile/v1/subjects/[code]/route";
import { GET as resultRoute } from "@/app/api/mobile/v1/tests/[testId]/result/route";
import { POST as welcomeDoneRoute } from "@/app/api/mobile/v1/welcome/done/route";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import CalendarPage from "@/app/kids/calendar/page";
import { openInvitationAction } from "@/app/kids/home/actions";
import HomePage from "@/app/kids/home/page";
import HomeworkPage from "@/app/kids/homework/page";
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import ProgressPage from "@/app/kids/progress/page";
import SubjectPage from "@/app/kids/subjects/[code]/page";
import TestPage from "@/app/kids/test/[testId]/page";
import { displayTitle } from "@/components/kids/title";
import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { startChosen } from "@/exams/centre";
import { scriptedTestAnswer, submitTestAnswer } from "@/exams/practice-test";
import * as game from "@/games/pizza/payload";
import { formsFor } from "@/homework/forms";
import { homeworkOpenFor } from "@/i18n/homework-open";
import { homeworkMessagesFor } from "@/i18n/homework";
import { homeworkKindsFor } from "@/i18n/homework-kinds";
import { sessionEndMessagesFor } from "@/i18n/session-end";
import { REFERRED_SKILL, referredJourney } from "@/learning/planner/__fixtures__/referred";
import * as tutor from "@/learning/tutor";
import { addDays, createEvent, todayInSA } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import * as dayKind from "@/lib/day-kind";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { seededRng } from "@/practice/numbers";
import {
  createSession,
  practiceView,
  scriptedAnswer,
  startPractice,
  submitAnswer,
  submitHelp,
} from "@/practice/session";

const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };
function switchTo(on: boolean, drafts = true) {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", String(drafts));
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
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
/** A child signed in on the family's phone, and on the website's (mocked) child session. */
async function child(gradeNumber = 6, language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `same-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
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
  return { id: c.id, parentId: parent.id, token: login.sessionToken, learner };
}
type Kid = Awaited<ReturnType<typeof child>>;

const url = "https://example.test/api/mobile/v1";
const get = (token: string) => new Request(url, { headers: { authorization: `Bearer ${token}` } });
const post = (token: string, body: unknown) =>
  new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
const at = <T>(params: T) => ({ params: Promise.resolve(params) });
const json = async (r: Response | Promise<Response>) => (await r).json();
/** A web page's words, without its tags. */
const words = (html: string) =>
  html
    .replace(/<!--.*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ")
    .replace(/ ([.;:])/g, "$1");

const topics = (gradeNumber = 6) =>
  db.topic.findMany({
    where: {
      subject: { code: "MATH" },
      grade: { number: gradeNumber },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
const inClass = async (kid: Kid, topicId: string) =>
  expect(await setClassTopic(db, kid.id, topicId, learnerOptions(kid.learner, true))).toBe(true);

/** A finished practice test on these topics; answers on `wrongOn` are wrong. */
async function takenTest(kid: Kid, topicIds: string[], wrongOn?: string) {
  const started = await startChosen(db, kid.learner, { subjectCode: "MATH", topicIds }, opts);
  if (!started?.ok) throw new Error("not started");
  const testId = started.testId;
  const { plan } = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
  const items = (plan as { items: { topicId: string }[] }).items;
  for (let index = 0; index < items.length; index++) {
    const answer = await scriptedTestAnswer(db, testId, index, items[index].topicId !== wrongOn);
    expect((await submitTestAnswer(db, kid.id, { testId, index, answer })).ok).toBe(true);
  }
  return testId;
}
const result = async (kid: Kid, testId: string) =>
  json(resultRoute(get(kid.token), at({ testId })));

/** A finished practice round, every answer right. */
async function round(kid: Kid, topicId: string) {
  const id = (await startPractice(db, kid.learner, topicId, { ...opts, rng: seededRng(7) }))!;
  const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  for (let i = 0; i < (plan as { items: unknown[] }).items.length; i++) {
    const answer = await scriptedAnswer(db, id, i, true);
    expect((await submitAnswer(db, kid.id, { sessionId: id, index: i, answer })).ok).toBe(true);
  }
  return id;
}

describe("the home on the phone", () => {
  const home = (kid: Kid) => json(homeRoute(get(kid.token)));
  const page = async () =>
    renderPage((HomePage() as unknown as { props: { children: never } }).props.children);

  it.each([
    [2, "en", "young"],
    [4, "en", "middle"],
    [4, "af", "middle"],
    [7, "en", "senior"],
    [2, "af", "young"],
  ] as const)(
    "Grade %i, %s: every word, tile and the one invitation are the website's own",
    async (grade, language, grades) => {
      const kid = await child(grade, language);
      const topic = (await topics(grade))[1];
      await inClass(kid, topic.id);
      const phone = await home(kid);
      const html = await page();
      const web = words(html);
      expect(phone.grades).toBe(grades);
      expect(html).toContain(`data-grades="${grades}"`);
      for (const said of [phone.greeting, phone.grade, phone.board.title, phone.board.action])
        expect(web).toContain(said);
      expect(web).toContain(phone.somethingElse.label);
      expect(web).toContain(phone.words.pinned);
      expect(web).toContain(phone.words.warning);
      expect(web).toContain(grades === "young" ? phone.board.subject.name : phone.board.line);
      // LE2.03: the six destinations, in the website's order, each with the same small line.
      expect(phone.destinations.map((d: { id: string }) => d.id)).toEqual([
        ...["learn", "exams", "homework", "world", "calendar", "progress"],
      ]);
      let from = web.indexOf(phone.words.pinned);
      for (const d of phone.destinations.filter((x: { id: string }) => x.id !== "world")) {
        const at = web.indexOf([d.label, d.note].filter(Boolean).join(" "), from);
        expect(at, d.label).toBeGreaterThan(from);
        from = at;
      }
      // It opens what the planner chose, and never says why.
      expect(phone.next).toMatchObject({ topicId: topic.id });
      expect(JSON.stringify(phone)).not.toMatch(/"why"|"on"|"skillIds"|resting|grown_up/);
    },
    120_000,
  );

  it("a parent who switched suggestions off: the plain choice, and nothing to open", async () => {
    const kid = await child(4);
    await inClass(kid, (await topics(4))[1].id);
    await db.learnerProfile.update({ where: { id: kid.id }, data: { missionsOn: false } });
    const phone = await home(kid);
    expect(phone.next).toEqual({ kind: "none" });
    expect(phone.board.hook).toBe(false);
    expect(words(await page())).toContain(phone.board.line);
  }, 120_000);

  it("only for a signed-in child, only with the switch, and always this child's own", async () => {
    const [one, two] = [await child(4), await child(7)];
    expect((await home(one)).grade).toBe("Grade 4");
    expect((await home(two)).grade).toBe("Grade 7");
    expect((await homeRoute(new Request(url))).status).toBe(401);
    expect((await homeRoute(get("x".repeat(43)))).status).toBe(401);
    switchTo(false);
    expect((await homeRoute(get(one.token))).status).toBe(404);
  }, 120_000);
});

describe("a tap on the invitation: the phone and the website ask again, and do the same", () => {
  type Tapped = { go: string; topicId?: string; next?: { kind: string; topicId: string } };
  const tap = (kid: Kid, topicId: string, subjectCode?: string): Promise<Tapped> =>
    json(tapRoute(post(kid.token, { topicId, ...(subjectCode && { subjectCode }) })));
  /** Where the website's button leads (redirect() throws its target). */
  const webTap = async (topicId: string) => {
    const e = await openInvitationAction(topicId).then(
      () => null,
      (error: { digest?: string }) => error,
    );
    return e?.digest?.split(";")[2];
  };
  const started = (kid: Kid) => db.practiceSession.count({ where: { learnerProfileId: kid.id } });

  it("unchanged: the same activity; asking starts nothing on the phone", async () => {
    const kid = await child(4);
    const [, topic] = await topics(4);
    await inClass(kid, topic.id);
    const shown = (await json(homeRoute(get(kid.token)))).next;
    const first = await tap(kid, topic.id);
    expect(first).toEqual({ version: 1, go: "activity", next: shown });
    expect(await tap(kid, topic.id)).toEqual(first);
    expect(await started(kid)).toBe(0);
    expect(await webTap(topic.id)).toMatch(/^\/kids\/(practice|checkup)\//);
  }, 120_000);

  it("the parent switched suggestions off after the home was shown: nothing opens", async () => {
    const kid = await child(4);
    const [, topic] = await topics(4);
    await inClass(kid, topic.id);
    expect((await tap(kid, topic.id)).go).toBe("activity");
    await db.learnerProfile.update({ where: { id: kid.id }, data: { missionsOn: false } });
    expect(await tap(kid, topic.id)).toEqual({ version: 1, go: "stay" });
    expect(await tap(kid, topic.id, "MATH")).toEqual({ version: 1, go: "stay" });
    expect(await webTap(topic.id)).toBe("/kids/home");
    expect(await started(kid)).toBe(0);
  }, 120_000);

  it("the class moved on: the topic the child tapped opens as a page, and nothing starts", async () => {
    const kid = await child(4);
    const [old, topic] = await topics(4);
    await inClass(kid, topic.id);
    const now = { version: 1, go: "topic", topicId: old.id, subjectCode: "MATH" };
    expect(await tap(kid, old.id)).toEqual(now);
    expect(await webTap(old.id)).toBe(`/kids/topics/${old.id}`);
    // On the subject's page the child is there already: it shows its new invitation.
    expect(await tap(kid, old.id, "MATH")).toEqual({ version: 1, go: "stay" });
    expect(await started(kid)).toBe(0);
  }, 120_000);

  it("a holiday began while the home stood open: the topic is there to choose, nothing starts", async () => {
    const kid = await child(4);
    const [, topic] = await topics(4);
    await inClass(kid, topic.id);
    expect((await tap(kid, topic.id)).go).toBe("activity");
    // Verified holidays are not switched on in the app yet; this is what happens when they are.
    vi.spyOn(dayKind, "activeDayKind").mockReturnValue("school_holiday");
    expect(await tap(kid, topic.id)).toMatchObject({ go: "topic", topicId: topic.id });
    expect(await tap(kid, topic.id, "MATH")).toEqual({ version: 1, go: "stay" });
    expect(await webTap(topic.id)).toBe(`/kids/topics/${topic.id}`);
    expect(await started(kid)).toBe(0);
  }, 120_000);

  it("a journey that rests for a grown-up is not opened by a home left open", async () => {
    const kid = await child();
    const held = await referredJourney(db, kid.id, new Date());
    await inClass(kid, held.topicId);
    const now = await tap(kid, held.topicId);
    expect(now.next).not.toMatchObject({ skillId: held.skillId });
    expect(JSON.stringify(now)).not.toMatch(/"why"|"on"|"skillIds"|resting|grown_up/);
  }, 120_000);

  it("the subject's own invitation: the same step while it is still the one", async () => {
    const kid = await child(4);
    await inClass(kid, (await topics(4))[1].id);
    const { invitation } = await json(subjectRoute(get(kid.token), at({ code: "MATH" })));
    const { step } = invitation;
    expect(await tap(kid, step.topicId, "MATH")).toEqual({
      ...{ version: 1, go: "activity", next: step },
    });
  }, 120_000);

  it("another grade's topic, a wrong body, no sign-in or the switch off open nothing", async () => {
    const kid = await child(4);
    const [other] = await topics(7);
    expect(await tap(kid, other.id)).toEqual({ version: 1, go: "stay" });
    const { token } = kid;
    for (const wrong of [{}, { topicId: "x" }, { topicId: other.id, learnerId: other.id }])
      expect((await tapRoute(post(token, wrong))).status).toBe(400);
    expect((await tapRoute(post("x".repeat(43), { topicId: other.id }))).status).toBe(401);
    switchTo(false);
    expect((await tapRoute(post(token, { topicId: other.id }))).status).toBe(404);
  }, 120_000);
});

describe("Wraggies World's tile", () => {
  it.each([
    [true, true],
    [true, false],
    [false, true],
    [false, false],
  ])(
    "switch %s, the game in the website %s: ready only when it can open",
    async (on, held) => {
      vi.stubEnv("PIZZA_SHOP", String(on));
      resetConfigForTests();
      vi.spyOn(game, "pizzaGameReady").mockResolvedValue(held);
      const kid = await child(4);
      const phone = await json(homeRoute(get(kid.token)));
      const tile = phone.destinations.find((d: { id: string }) => d.id === "world");
      // The phone holds its own copy of the game: it adds its own answer (mobile/sketchHome.cjs).
      expect(tile.ready).toBe(on);
      const html = await renderPage(
        (HomePage() as unknown as { props: { children: never } }).props.children,
      );
      expect(html.includes('href="/kids/world/pizza"')).toBe(on && held);
      if (on === held) expect(words(html)).toContain(`${tile.label} ${tile.note}`);
    },
    120_000,
  );
});

describe("My Calendar on the phone", () => {
  it.each(["en", "af"] as const)(
    "%s: what is coming up and the term or holiday, said once, in the website's words",
    async (language) => {
      const kid = await child(4, language);
      const calendar = () => json(calendarRoute(get(kid.token)));
      const web = async () =>
        words(await renderPage(CalendarPage({ searchParams: Promise.resolve({}) } as never)));
      const { page } = await calendar();
      expect(page.comingUp.events).toEqual([]);
      const html = await web();
      for (const said of [page.comingUp.title, page.comingUp.none, page.weekTitle])
        expect(html).toContain(said);
      if (page.period) expect(html).toContain(page.period);
      const day = addDays(todayInSA(), 3);
      await createEvent(
        db,
        kid.parentId,
        kid.id,
        { kind: "sport", title: "Netball", date: day, topicIds: [] } as never,
        opts,
      );
      const soon = (await calendar()).page.comingUp.events;
      expect(soon).toHaveLength(1);
      expect(soon[0]).toMatchObject({ title: "Netball", day });
      expect(await web()).toContain("Netball");
      // Another family's child has nothing of it.
      const other = await child(4);
      expect((await json(calendarRoute(get(other.token)))).page.comingUp.events).toEqual([]);
    },
    120_000,
  );
});

describe("a finished practice test on the phone", () => {
  it.each(["en", "af"] as const)(
    "says and offers what the website does (%s)",
    async (language) => {
      const kid = await child(6, language);
      const [a, b] = await topics();
      await inClass(kid, b.id);
      const testId = await takenTest(kid, [a.id, b.id], b.id);
      const { after } = await result(kid, testId);
      const web = words(await renderPage(TestPage(at({ testId }) as never)));
      expect(after.score).toMatch(/\d/);
      expect(web).toContain(after.score);
      expect(after.lines.length).toBeGreaterThan(0);
      for (const line of after.lines) expect(web).toContain(line);
      if (language === "en") expect(after.lines.join()).toContain(displayTitle(a.title));
      // The planner's one step, on the topic where not everything was right yet.
      expect(after.next.step).toEqual({ kind: "checkup", topicId: b.id, resume: false });
      expect(web).toContain(after.notYet);
      for (const said of [after.next.title, after.next.line, after.next.action])
        expect(web).toContain(said);
    },
    120_000,
  );

  it("says which chosen topics had no questions, and which questions were met before", async () => {
    const kid = await child();
    const [a, b] = await topics();
    const testId = await takenTest(kid, [a.id]);
    const { plan } = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
    await db.practiceTest.update({
      where: { id: testId },
      data: { plan: { ...(plan as object), missingTopicIds: [b.id] } },
    });
    // The same question answered once before, in practice.
    const seen = await db.practiceTestAnswer.findFirstOrThrow({
      where: { practiceTestId: testId },
    });
    const { objectiveId } = await db.question.findUniqueOrThrow({
      where: { id: seen.questionId },
    });
    const earlier = new Date(Date.now() - 86_400_000);
    const s = await db.practiceSession.create({
      data: { learnerProfileId: kid.id, topicId: a.id, startedAt: earlier, completedAt: earlier },
    });
    await db.attempt.create({
      data: {
        practiceSessionId: s.id,
        learnerProfileId: kid.id,
        objectiveId,
        questionId: seen.questionId,
        questionIndex: 0,
        shown: seen.shown as object,
        answerGiven: "1",
        isCorrect: false,
        answeredAt: earlier,
      },
    });
    const { after } = await result(kid, testId);
    const web = words(await renderPage(TestPage(at({ testId }) as never)));
    const line = (start: string) => after.lines.find((l: string) => l.startsWith(start));
    expect(line("This test had no questions on:")).toContain(displayTitle(b.title));
    expect(line("You had seen")).toBeDefined();
    for (const l of after.lines) expect(web).toContain(l);
  }, 120_000);

  it("never offers what the Brain rests, and gives no reason", async () => {
    const kid = await child();
    const [a, b] = await topics();
    const testId = await takenTest(kid, [a.id, b.id], b.id);
    const { topicId, skillId } = await referredJourney(db, kid.id, new Date());
    await inClass(kid, topicId);
    const { after } = await result(kid, testId);
    expect(after.next?.step.skillId).not.toBe(skillId);
    expect(JSON.stringify(after)).not.toMatch(/"why"|resting|excluded|grown_up|stopped/);
    expect(JSON.stringify(after)).not.toContain(REFERRED_SKILL);
  }, 120_000);

  it("another family sees nothing; switch off: the result as before", async () => {
    const kid = await child();
    const [a] = await topics();
    const testId = await takenTest(kid, [a.id]);
    const stranger = await child();
    expect((await resultRoute(get(stranger.token), at({ testId }))).status).toBe(404);
    switchTo(false);
    const plain = await result(kid, testId);
    expect(plain).not.toHaveProperty("after");
    expect(plain.marksTotal).toBeGreaterThan(0);
  }, 120_000);
});

describe("the end of a round on the phone", () => {
  const view = async (kid: Kid, sessionId: string) =>
    json(roundRoute(get(kid.token), at({ sessionId })));

  it.each(["en", "af"] as const)(
    "is the website's calm end (%s)",
    async (language) => {
      const kid = await child(6, language);
      const [a, b] = await topics();
      await inClass(kid, b.id);
      const sessionId = await round(kid, a.id);
      const { end } = await view(kid, sessionId);
      const web = words(await renderPage(PracticePage(at({ sessionId }) as never)));
      if (language === "en") expect(end.lines.join()).toContain(displayTitle(a.title));
      for (const said of [...end.lines, end.goodStop, end.stop, end.next.line, end.carryOn])
        expect(web).toContain(said);
      expect(end.next.step).toEqual({ kind: "checkup", topicId: b.id, resume: false });
    },
    120_000,
  );

  it.each(["en", "af"] as const)(
    "says 'getting better' in the same words, only after the child's own answers (%s)",
    async (language) => {
      const kid = await child(4, language);
      const question = await db.question.findFirstOrThrow({
        where: { templateKey: "divide-remainder", objective: { topic: { code: "G4-T2-02" } } },
        include: {
          objective: {
            select: { topicId: true, status: true, topic: { select: { status: true } } },
          },
        },
      });
      const { better } = sessionEndMessagesFor(language);
      const now = Date.now();
      const play = async (daysAgo: number, right: (i: number) => boolean) => {
        const when = (i: number) => new Date(now - daysAgo * 86_400_000 + i * 1000);
        const id = (await createSession(db, kid.learner, question.objective.topicId, [question], {
          ...opts,
          now: when(0),
          size: 10,
          activity: "round",
        }))!;
        for (let i = 0; i < 10; i++) {
          const answer = await scriptedAnswer(db, id, i, right(i));
          await submitAnswer(db, kid.id, { sessionId: id, index: i, answer }, when(i));
        }
        // Help on a wrong last answer comes before the end of the round.
        const { help } = (await practiceView(db, kid.id, id))!;
        if (help)
          await submitHelp(db, kid.id, { sessionId: id, index: 9, step: help.step, gaveUp: true });
        played.push(id);
        return says(id);
      };
      const played: string[] = [];
      const says = async (id: string) => {
        const { end } = await view(kid, id);
        const web = words(await renderPage(PracticePage(at({ sessionId: id }) as never)));
        expect(web.includes(better)).toBe(end.lines.includes(better));
        // Never that the child moved up, mastered it or remembers it.
        expect(end.lines.join(" ")).not.toMatch(/level|vlak|master|bemeester|remember|onthou/i);
        return end.lines.includes(better);
      };
      expect(await play(9, () => false)).toBe(false);
      expect(await play(6, () => false)).toBe(false);
      // Nine right, straight after an explanation: a good round, and nothing more is claimed.
      expect(await play(3, (i) => i > 0)).toBe(false);
      expect(await play(1, () => true)).toBe(true);
      // A bad round afterwards says nothing of its own, and takes nothing from the older one.
      expect(await play(0.5, () => false)).toBe(false);
      expect(await says(played[3])).toBe(true);
    },
    180_000,
  );

  it("only at the end, only for this child, and at most a stop when suggestions are off", async () => {
    const kid = await child();
    const [a] = await topics();
    const open = (await startPractice(db, kid.learner, a.id, opts))!;
    expect(await view(kid, open)).not.toHaveProperty("end");
    const sessionId = await round(kid, a.id);
    await db.learnerProfile.update({ where: { id: kid.id }, data: { missionsOn: false } });
    expect((await view(kid, sessionId)).end).toMatchObject({
      goodStop: "Carry on or stop? You choose.",
      next: null,
      again: { label: "Practise again", topicId: a.id },
    });
    const stranger = await child();
    const theirs = await roundRoute(get(stranger.token), at({ sessionId }));
    expect(theirs.status).toBe(404);
    switchTo(false);
    expect(await view(kid, sessionId)).not.toHaveProperty("end");
  }, 120_000);
});

describe("a subject's page on the phone", () => {
  const subject = (kid: Kid, code = "MATH") => json(subjectRoute(get(kid.token), at({ code })));

  it.each([
    ["MATH", "checkup"],
    ["ENGHL", "topic"],
  ])(
    "%s: the website's one invitation, opening the planner's own activity (%s)",
    async (code, kind) => {
      const kid = await child();
      const topic =
        code === "MATH"
          ? (await topics())[1]
          : await db.topic.findFirstOrThrow({
              where: {
                subject: { code },
                grade: { number: 6 },
                kind: "topic",
                objectives: { some: { questions: { some: { source: "authored" } } } },
              },
            });
      await inClass(kid, topic.id);
      const { invitation } = await subject(kid, code);
      const web = words(
        await renderPage(SubjectPage({ ...at({ code }), searchParams: at({}).params })),
      );
      for (const said of [invitation.title, invitation.line, invitation.action])
        expect(web).toContain(said);
      expect(invitation.step).toMatchObject({ kind, topicId: topic.id });
    },
    120_000,
  );

  it("where the Brain leads: the tutor's own step, never the skill it rests", async () => {
    const kid = await child();
    const { topicId, skillId } = await referredJourney(db, kid.id, new Date());
    await inClass(kid, topicId);
    const { invitation } = await subject(kid);
    expect(invitation.step).toMatchObject({ topicId });
    expect(["checkup", "journey", "step", "practice"]).toContain(invitation.step.kind);
    expect(invitation.step.skillId).not.toBe(skillId);
    expect(JSON.stringify(invitation)).not.toMatch(/"why"|resting|grown_up/);
  }, 120_000);

  it("none when the parent switched suggestions off, or with the switch off", async () => {
    const kid = await child();
    await inClass(kid, (await topics())[0].id);
    expect(await subject(kid)).toHaveProperty("invitation");
    await db.learnerProfile.update({ where: { id: kid.id }, data: { missionsOn: false } });
    expect(await subject(kid)).not.toHaveProperty("invitation");
    await db.learnerProfile.update({ where: { id: kid.id }, data: { missionsOn: true } });
    switchTo(false);
    expect(await subject(kid)).not.toHaveProperty("invitation");
  }, 120_000);
});

describe("the end of the welcome", () => {
  const tomorrow = async (kid: Kid) =>
    (await json(welcomeDoneRoute(post(kid.token, {})))).tomorrow as boolean;

  it("promises something only when the planner's own button has something", async () => {
    const kid = await child(5);
    const asked = vi.spyOn(tutor, "tutorNextStep");
    expect(await tomorrow(kid)).toBe((await json(nextRoute(get(kid.token)))).next.kind !== "none");
    await inClass(kid, (await topics(5))[0].id);
    expect((await json(nextRoute(get(kid.token)))).next.kind).toBe("topic");
    expect(await tomorrow(kid)).toBe(true);
    await db.learnerProfile.update({ where: { id: kid.id }, data: { missionsOn: false } });
    expect(await tomorrow(kid)).toBe(false);
    asked.mockClear();
    // Switch off: the older tutor answers, as before.
    switchTo(false);
    expect(await tomorrow(kid)).toBe((await json(nextRoute(get(kid.token)))).next.kind !== "none");
    expect(asked).toHaveBeenCalled();
  }, 120_000);
});

describe("My Progress on the phone", () => {
  /** Five right answers, new each time, on every practisable objective, on two days. */
  async function practised(kid: Kid, topicId: string) {
    const objectives = await db.objective.findMany({
      where: { topicId, questions: { some: {} } },
      include: { questions: { take: 1 } },
    });
    for (const o of objectives)
      for (const ago of [4, 1]) {
        const when = new Date(Date.now() - ago * 86_400_000);
        const s = await db.practiceSession.create({
          // A round of today keeps `allowDraft` in its plan; without it help was not recorded yet.
          data: {
            learnerProfileId: kid.id,
            topicId,
            startedAt: when,
            completedAt: when,
            plan: { allowDraft: true },
          },
        });
        await db.attempt.createMany({
          data: [0, 1, 2, 3, 4].map((i) => ({
            practiceSessionId: s.id,
            learnerProfileId: kid.id,
            objectiveId: o.id,
            questionId: o.questions[0].id,
            questionIndex: i,
            // The top level, as a round keeps it with each answer.
            shown: { prompt: `Question ${ago}-${i}`, level: 3 },
            answerGiven: "1",
            isCorrect: true,
            answeredAt: new Date(when.getTime() + i * 60_000),
          })),
        });
        await db.mastery.upsert({
          where: {
            learnerProfileId_objectiveId: { learnerProfileId: kid.id, objectiveId: o.id },
          },
          create: {
            learnerProfileId: kid.id,
            objectiveId: o.id,
            level: "strong",
            attemptsCount: 10,
            correctCount: 10,
            sessionsCount: 2,
          },
          update: {},
        });
      }
  }

  it.each(["en", "af"] as const)(
    "is the website's page, with no score (%s)",
    async (language) => {
      const kid = await child(5, language);
      const empty = await json(progressRoute(get(kid.token)));
      expect(empty.subjects).toEqual([]);
      expect(words(await renderPage(ProgressPage()))).toContain(empty.none);

      const [topic] = await topics(5);
      await practised(kid, topic.id);
      const data = await json(progressRoute(get(kid.token)));
      const web = words(await renderPage(ProgressPage()));
      expect(data.none).toBeNull();
      const items = data.subjects.flatMap((s: { items: { topicId: string }[] }) => s.items);
      expect(items).toMatchObject([{ topicId: topic.id, state: "alone" }]);
      for (const x of items) {
        expect(Object.keys(x).sort()).toEqual(["id", "says", "state", "title", "topicId"]);
        expect(web).toContain(x.title);
        expect(web).toContain(x.says);
      }
      // Another child's page shows nothing of it.
      const stranger = await child(5);
      expect((await json(progressRoute(get(stranger.token)))).subjects).toEqual([]);
    },
    120_000,
  );
});

describe("the Homework Helper on the phone", () => {
  const ask = (kid: Kid, body: unknown) => homeworkPost(post(kid.token, body));
  /** The number of rows in every table of the database. */
  async function kept() {
    const tables = await db.$queryRaw<{ name: string }[]>`
      SELECT format('%I.%I', table_schema, table_name) AS name FROM information_schema.tables
      WHERE table_schema IN ('app', 'curriculum') AND table_type = 'BASE TABLE'`;
    const out: Record<string, number> = {};
    for (const { name } of tables) {
      const [row] = await db.$queryRawUnsafe<{ n: bigint }[]>(`SELECT count(*) AS n FROM ${name}`);
      out[name] = Number(row.n);
    }
    return out;
  }

  it("a whole visit: helps, never sends the answer, and keeps nothing", async () => {
    const kid = await child();
    const before = await kept();
    const sum = "4 375 + 2 648"; // 7 023
    const said: Record<string, unknown>[] = [await json(homeworkGet(get(kid.token)))];
    said.push(await json(ask(kid, { do: "read", sum })));
    expect(said[1]).toMatchObject({ ok: true, answer: "whole" });
    for (let i = 0; i < 10; i++) said.push(await json(ask(kid, { do: "example", sum })));
    const example = said.at(-1) as { steps: { say: string; lines: string[] }[]; topic: unknown };
    expect(example.steps.length).toBeGreaterThan(1);
    expect(example.steps.some((s) => s.lines.length > 0)).toBe(true);
    expect(example.topic).toMatchObject({ id: expect.any(String), title: expect.any(String) });
    for (let tries = 0; tries < 3; tries++)
      said.push(await json(ask(kid, { do: "answer", sum, answer: "6 913", tries })));
    expect(said.at(-1)).toMatchObject({ status: "wrong", finished: true });
    expect(said.at(-2)).toMatchObject({ status: "wrong", finished: false });
    // A topic's random id may have these digits by chance; everything else is searched.
    const words = JSON.stringify(said).replace(/"id":"[0-9a-f-]{36}"/g, '"id":""');
    expect(words.replace(/[\s\u00a0\u202f]/g, "")).not.toContain("7023");
    expect(await json(ask(kid, { do: "answer", sum, answer: "7023", tries: 0 }))).toMatchObject({
      status: "right",
      finished: true,
    });
    expect(await kept()).toEqual(before);
  }, 120_000);

  it("the website's words and signs, for every grade and in both languages", async () => {
    for (const [grade, language] of [
      [1, "en"],
      [3, "af"],
      [4, "en"],
      [6, "af"],
    ] as const) {
      const kid = await child(grade, language);
      const data = await json(homeworkGet(get(kid.token)));
      const html = await renderPage(HomeworkPage());
      const web = words(html);
      expect(web).toContain(data.words.ask);
      expect(web).toContain(data.words.read);
      // The website puts the seldom-used signs in a second group ("More signs"): together the same.
      const groups = html.split('role="group"').slice(1);
      const keys = groups.flatMap((g) =>
        [...g.split("</div>")[0].matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map((x) => x[1]),
      );
      expect(keys).toHaveLength(data.signs.length);
      expect(new Set(keys)).toEqual(new Set(data.signs.map((s: string) => s.trim())));
    }
  }, 120_000);

  it("kind words when it cannot help: a check is open, a later grade, not a sum", async () => {
    const kid = await child(6, "af");
    const h = homeworkMessagesFor("af");
    const no = async (sum: string) => json(ask(kid, { do: "read", sum }));
    expect(await no("hallo")).toEqual({ version: 1, ok: false, say: h.problem.not_maths });
    expect(await no("1".repeat(500))).toMatchObject({ ok: false });
    const topic = (await topics())[0];
    const s = await db.practiceSession.create({
      data: {
        learnerProfileId: kid.id,
        topicId: topic.id,
        kind: "practice",
        plan: { items: [{ prompt: "24 + 13 = ?" }] },
      },
    });
    expect((await no("24+13")).say).toBe(h.inPractice);
    await db.practiceSession.update({
      where: { id: s.id },
      data: { kind: "checkup", plan: { items: [] } },
    });
    for (const body of [
      { do: "read", sum: "24+13" },
      { do: "example", sum: "24+13" },
      { do: "answer", sum: "24+13", answer: "37", tries: 0 },
    ])
      expect(await json(ask(kid, body))).toEqual({ version: 1, ok: false, say: h.checkOpen });
    // One with a question to answer: the button to exactly that check-up, as on the website.
    const real = await db.practiceSession.update({
      where: { id: s.id },
      data: { plan: { items: [{ prompt: "?" }] } },
    });
    const open = homeworkOpenFor("af");
    const refused = await json(ask(kid, { do: "read", sum: "24+13" }));
    expect(refused.say).toMatch(/^Jy het nog ’n Toets-jouself oop/);
    expect(refused.open).toEqual({
      ...{ kind: "checkup", id: real.id, topicId: topic.id, subjectCode: "MATH" },
      label: open.finish(null),
    });
    // Another family's child is not held back by it.
    const stranger = await child();
    expect(await json(ask(stranger, { do: "read", sum: "24+13" }))).toMatchObject({ ok: true });
    const young = await child(3);
    expect((await json(ask(young, { do: "read", sum: "1/2 + 1/3" }))).say).toBe(
      homeworkMessagesFor("en").laterGrade,
    );
  }, 120_000);

  it("version 2: more kinds, the forms, a fresh sum and the repeat; an older app is refused kindly", async () => {
    const kid = await child(7);
    const six = await child(6);
    const before = await kept();
    const h = homeworkMessagesFor("en");
    const page = await json(homeworkGet(get(kid.token)));
    expect(page).toMatchObject({ version: 1, leftOver: true, forms: formsFor(7, "en") });
    const story = "#story-share:96:4:each"; // 24
    for (const sum of [story, "3 - 8", "#compare:0,7:0,65"]) {
      for (const body of [
        { do: "read", sum },
        { do: "example", sum },
        { do: "answer", sum, answer: "1", tries: 0 },
      ])
        expect(await json(ask(kid, body))).toEqual({
          version: 1,
          ok: false,
          say: h.problem.not_yet,
        });
      expect(await json(ask(kid, { do: "read", sum, version: 2 }))).toMatchObject({ ok: true });
    }
    // A new kind with an answer box every app has is there for all of them, in the old shape.
    expect(await json(ask(kid, { do: "read", sum: "3 + 4 × 2" }))).toEqual({
      version: 1,
      ok: true,
      shown: "3 + 4 × 2",
      answer: "whole",
    });
    // Taking away in Grade 7: a − button in a newer app, the plain box an older app always had.
    for (const [version, answer] of [
      [1, "whole"],
      [2, "integer"],
    ] as const)
      expect(
        await json(
          ask(kid, { do: "read", sum: "500 - 248", ...(version === 2 ? { version } : {}) }),
        ),
      ).toMatchObject({
        ok: true,
        answer,
      });
    expect(
      await json(ask(kid, { do: "answer", sum: "500 - 248", answer: "252", tries: 0 })),
    ).toMatchObject({ ok: true, status: "right" });
    // Grade 7 has no topic of its own with word sums, so none is named there.
    const repeated = { do: "answer", sum: story, answer: "÷ 23", tries: 0, version: 2, missed: 2 };
    expect(await json(ask(kid, repeated))).toMatchObject({ status: "wrong", repeat: null });
    const said: unknown[] = [];
    const v2 = async (body: object) => {
      const r = await json(ask(six, { ...body, version: 2 }));
      said.push(r);
      return r;
    };
    expect(await v2({ do: "read", sum: story })).toMatchObject({
      answer: "story",
      kind: "story-share",
    });
    const example = await v2({ do: "example", sum: story });
    expect(example).toMatchObject({ topic: { id: expect.any(String) }, lesson: null });
    expect(example.steps[0].scene.kind).toBe("lines");
    const wrong = { do: "answer", sum: story, answer: "÷ 23", tries: 0 };
    expect(await v2(wrong)).toMatchObject({ status: "wrong", repeat: null });
    expect(await v2({ ...wrong, missed: 1 })).toMatchObject({ repeat: null });
    expect(await v2({ ...wrong, missed: 2 })).toMatchObject({
      repeat: { say: homeworkKindsFor("en").repeat, topic: example.topic },
    });
    const { fresh } = await v2({ do: "fresh", sum: story, seen: [example.prompt] });
    expect(fresh).toMatchObject({ answer: "story", shown: expect.any(String) });
    expect(await v2({ do: "read", sum: fresh.sum })).toMatchObject({ shown: fresh.shown });
    expect(JSON.stringify(said.filter((_, i) => i !== 1))).not.toMatch(/÷ ?24\b/);
    expect(await kept()).toEqual(before);
    for (const body of [
      { do: "read", sum: "1+1", version: 3 },
      { do: "fresh", sum: "1+1" },
      { do: "answer", sum: "1+1", answer: "2", tries: 0, missed: -1 },
    ])
      expect((await ask(kid, body)).status).toBe(400);
  }, 120_000);

  it("wrong requests are refused; only where drafts may be shown", async () => {
    const kid = await child();
    for (const body of [{}, [], { do: "read" }, { do: "solve", sum: "1+1" }])
      expect((await ask(kid, body)).status).toBe(400);
    switchTo(true, false);
    expect((await homeworkGet(get(kid.token))).status).toBe(404);
    expect((await ask(kid, { do: "read", sum: "24+13" })).status).toBe(404);
  }, 120_000);
});

it("new routes: switch off says not_available; signed out says unauthorized", async () => {
  const kid = await child();
  const all = (token: string) => [
    progressRoute(get(token)),
    homeworkGet(get(token)),
    homeworkPost(post(token, { do: "read", sum: "24+13" })),
  ];
  for (const r of await Promise.all(all("x".repeat(43)))) expect(r.status).toBe(401);
  switchTo(false);
  for (const r of await Promise.all(all(kid.token))) {
    expect(r.status).toBe(404);
    expect(await r.json()).toEqual({ error: "not_available" });
  }
});

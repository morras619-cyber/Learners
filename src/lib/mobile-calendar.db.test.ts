/**
 * #67 Q6-b, with a real database, through the real phone routes: the phone's My Calendar, study
 * plan and Exam Centre are the website's own; a child sees and changes only their own; the Brain's
 * rests apply; and with the intelligent homepage switch off every route says `not_available`.
 * Made-up families only.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});

import { GET as calendarRoute } from "@/app/api/mobile/v1/calendar/route";
import { POST as doneRoute } from "@/app/api/mobile/v1/calendar/done/route";
import { GET as examsRoute, POST as startRoute } from "@/app/api/mobile/v1/exams/route";
import { GET as subjectRoute } from "@/app/api/mobile/v1/exams/[code]/route";
import { GET as examRoute } from "@/app/api/mobile/v1/exams/[code]/[term]/route";
import { POST as studyDoneRoute } from "@/app/api/mobile/v1/study/done/route";
import { GET as profileRoute } from "@/app/api/mobile/v1/profile/route";
import { GET as nextRoute } from "@/app/api/mobile/v1/next/route";
import { POST as practiceRoute } from "@/app/api/mobile/v1/practice/route";
import { GET as testRoute } from "@/app/api/mobile/v1/tests/[testId]/route";
import { GET as resultRoute } from "@/app/api/mobile/v1/tests/[testId]/result/route";
import { displayTitle } from "@/components/kids/title";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { scriptedTestAnswer, submitTestAnswer } from "@/exams/practice-test";
import { examStart } from "@/exams/practice-exam";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { addDays, createEvent, mondayOf, todayInSA } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { learnerOptions } from "@/curriculum/browse";
import { homeMessagesFor } from "@/i18n/home";
import { homeBoard } from "@/learning/planner/home";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { inviterFor } from "@/lib/inviter";
import { createChild, getChild } from "@/lib/learners";
import { saveAvailability, todaysSession } from "@/lib/study";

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
async function parentUser() {
  const parent = await db.user.create({
    data: { email: `phone-cal-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  return parent.id;
}
async function phoneChild(gradeNumber = 6, parentId?: string) {
  const parent = parentId ?? (await parentUser());
  const c = await createChild(db, parent, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "lion",
    language: "en",
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  const { token: device } = await createFamilyDevice(db, parent);
  const login = await childLogin(db, device, c.id, "1234");
  if (!login.ok) throw new Error("login failed");
  return { parentId: parent, id: c.id, token: login.sessionToken };
}
type Kid = Awaited<ReturnType<typeof phoneChild>>;

const url = "https://example.test/api/mobile/v1";
const get = (token: string, query = "") =>
  new Request(url + query, { headers: { authorization: `Bearer ${token}` } });
const post = (token: string, body: unknown) =>
  new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
const code = (c: string) => ({ params: Promise.resolve({ code: c }) });
const json = async (r: Response | Promise<Response>) => (await r).json();

const subjectTopics = async (kid: Kid, c = "MATH") => {
  const data = await json(subjectRoute(get(kid.token), code(c)));
  return data.terms.flatMap((t: { topics: { id: string }[] }) => t.topics) as { id: string }[];
};
const add = async (kid: Kid, kind: "test" | "homework", inDays: number, topicIds: string[] = []) =>
  (
    await createEvent(
      db,
      kid.parentId,
      kid.id,
      {
        kind,
        title: `My ${kind}`,
        date: addDays(todayInSA(), inDays),
        ...(topicIds.length ? { subjectCode: "MATH", topicIds } : {}),
      },
      opts,
    )
  )[0];
type Day = { day: string; events: Record<string, unknown>[]; suggested: unknown[] };
const events = (calendar: { days: Day[] }) => calendar.days.flatMap((d) => d.events);

describe("the phone's calendar and study plan", () => {
  it("LE2.14: the profile says when the study plan is inside My Calendar, and only then", async () => {
    const kid = await phoneChild();
    const on = await json(profileRoute(get(kid.token)));
    expect(on.studyInCalendar).toBe(true);
    switchTo(false);
    const off = await json(profileRoute(get(kid.token)));
    expect(off).not.toHaveProperty("studyInCalendar");
    expect({ ...off, studyInCalendar: true }).toEqual(on);
  });

  it("shows the week, today's session of the one study plan, and labelled suggestions", async () => {
    const kid = await phoneChild();
    const topicIds = (await subjectTopics(kid)).slice(0, 3).map((t) => t.id);
    await db.studyAvailability.create({
      data: { learnerProfileId: kid.id, weekdays: [1, 2, 3, 4, 5, 6, 7], minutes: 20 },
    });
    const eventId = await add(kid, "test", 6, topicIds);
    const data = await json(calendarRoute(get(kid.token)));
    expect(data).toMatchObject({ version: 1, week: mondayOf(todayInSA()), showsDraft: true });
    expect(data.days).toHaveLength(7);

    // The same plan as the website's.
    const learner = (await getChild(db, kid.parentId, kid.id))!;
    const web = await todaysSession(db, learner, opts);
    expect(data.study.topics.map((t: { id: string }) => t.id)).toEqual(
      web.session!.topics.map((t) => t.id),
    );
    // The test is in this week or the next one shown.
    const next = await json(calendarRoute(get(kid.token, `?week=${data.nextWeek}`)));
    expect([...events(data), ...events(next)]).toContainEqual(
      expect.objectContaining({ id: eventId, kind: "test", canPractise: true, canTick: false }),
    );
    // Suggested study is only ever for coming days, never a day that was "missed".
    const suggested = [...data.days, ...next.days].filter((d: Day) => d.suggested.length);
    expect(suggested.length).toBeGreaterThan(0);
    for (const d of suggested) expect(d.day > todayInSA()).toBe(true);
  });

  it("two tests close together: the phone shows the website's shared day, never a longer one (#176)", async () => {
    const kid = await phoneChild();
    await db.studyAvailability.create({
      data: {
        learnerProfileId: kid.id,
        weekdays: [1, 2, 3, 4, 5, 6, 7],
        minutes: 20,
        busyDaysOff: false,
      },
    });
    const [a, b] = await subjectTopics(kid);
    await add(kid, "test", 2, [a.id]);
    await add(kid, "test", 4, [b.id]);
    const learner = (await getChild(db, kid.parentId, kid.id))!;
    const { session } = await todaysSession(db, learner, opts);
    const { study } = await json(calendarRoute(get(kid.token)));
    expect(session!.also).toBeTruthy();
    expect(study.also).toMatchObject({
      ifWanted: false,
      testDay: session!.also!.test.day,
      subjectCode: "MATH",
    });
    expect(study.also.topics.map((t: { id: string }) => t.id)).toEqual(
      session!.also!.topics.map((t) => t.id),
    );
    expect([study.minutes, study.also.minutes, study.rounds]).toEqual([10, 10, 2]);
  });

  it("a week far away or not a date shows this week", async () => {
    const kid = await phoneChild();
    for (const week of ["2031-01-06", "nonsense", ""])
      expect((await json(calendarRoute(get(kid.token, `?week=${week}`)))).week).toBe(
        mondayOf(todayInSA()),
      );
  });

  it("the child ticks their own homework; never a test, and never another child's", async () => {
    const kid = await phoneChild();
    const sibling = await phoneChild(6, kid.parentId);
    const stranger = await phoneChild();
    const homework = await add(kid, "homework", 0);
    const topicIds = (await subjectTopics(kid)).slice(0, 1).map((t) => t.id);
    const test = await add(kid, "test", 0, topicIds);
    const doneAt = async () =>
      (await db.calendarEvent.findUniqueOrThrow({ where: { id: homework } })).doneAt;

    for (const other of [sibling, stranger]) {
      const r = await doneRoute(post(other.token, { eventId: homework, done: true }));
      expect(r.status).toBe(404);
      expect(events(await json(calendarRoute(get(other.token))))).toEqual([]);
    }
    expect(await doneAt()).toBeNull();
    expect((await doneRoute(post(kid.token, { eventId: test, done: true }))).status).toBe(404);
    expect((await doneRoute(post(kid.token, { eventId: homework, done: true }))).status).toBe(200);
    expect(await doneAt()).not.toBeNull();
    expect((await doneRoute(post(kid.token, { eventId: homework, done: false }))).status).toBe(200);
    expect(await doneAt()).toBeNull();
    expect((await doneRoute(post(kid.token, { eventId: homework }))).status).toBe(400);
  });

  it("'I did it' without a school-book day is refused", async () => {
    const kid = await phoneChild();
    expect((await studyDoneRoute(post(kid.token, {}))).status).toBe(404);
  });
});

describe("the phone's Exam Centre", () => {
  it("a child with no calendar entry chooses topics, takes the test and tries another", async () => {
    const kid = await phoneChild();
    const centre = await json(examsRoute(get(kid.token)));
    expect(centre).toMatchObject({ canChooseTest: true, coming: [], carryOn: [], done: [] });
    expect(centre.subjects.map((s: { code: string }) => s.code)).toContain("MATH");
    const topicIds = (await subjectTopics(kid)).slice(0, 2).map((t) => t.id);
    const started = await startRoute(post(kid.token, { subjectCode: "MATH", topicIds }));
    expect(started.status).toBe(201);
    const { testId } = await started.json();
    const opened = await testRoute(get(kid.token), { params: Promise.resolve({ testId }) });
    expect(await opened.json()).toMatchObject({ id: testId, index: 0, completed: false });

    // Finish it, then ask for another one like it.
    let index = 0;
    for (let finished = false; !finished; index++) {
      const r = await submitTestAnswer(db, kid.id, {
        testId,
        index,
        answer: await scriptedTestAnswer(db, testId, index, true),
      });
      if (!r.ok) throw new Error(r.reason);
      finished = r.finished;
      if (index === 0)
        expect((await json(examsRoute(get(kid.token)))).carryOn).toMatchObject([
          { testId, answered: 1 },
        ]);
    }
    const after = await json(examsRoute(get(kid.token)));
    expect(after).toMatchObject({ carryOn: [], done: [{ testId }] });
    // No mark in the list.
    expect(Object.keys(after.done[0]).sort()).toEqual([
      "day",
      "examTerm",
      "subjectName",
      "testId",
      "title",
    ]);
    // Not a practice exam.
    expect(after.done[0].examTerm).toBeNull();
    const again = await startRoute(post(kid.token, { againTestId: testId }));
    expect(again.status).toBe(201);
    expect((await again.json()).testId).not.toBe(testId);

    // Nobody else can see it or build on it.
    const stranger = await phoneChild();
    expect((await json(examsRoute(get(stranger.token)))).done).toEqual([]);
    const copied = await startRoute(post(stranger.token, { againTestId: testId }));
    expect(copied.status).toBe(404);
  });

  it("a topic the Brain rests is not listed and cannot be asked for", async () => {
    const kid = await phoneChild();
    const { topicId } = await referredJourney(db, kid.id, new Date());
    expect((await subjectTopics(kid)).map((t) => t.id)).not.toContain(topicId);
    const r = await startRoute(post(kid.token, { subjectCode: "MATH", topicIds: [topicId] }));
    expect(r.status).toBe(404);
    expect(await r.json()).toEqual({ error: "not_available" });
    expect(await db.practiceTest.count()).toBe(0);
  });

  it("wrong requests are refused", async () => {
    const kid = await phoneChild();
    for (const body of [{}, { subjectCode: "MATH", topicIds: [] }, { againTestId: "x" }, []])
      expect((await startRoute(post(kid.token, body))).status).toBe(400);
    expect((await subjectRoute(get(kid.token), code("NOPE"))).status).toBe(404);
  });
});

describe("the phone's Start learning button (GET next)", () => {
  const next = (kid: Kid) => json(nextRoute(get(kid.token)));
  const board = async (kid: Kid) => {
    const learner = (await getChild(db, kid.parentId, kid.id))!;
    const device = await db.familyDevice.findFirstOrThrow({ where: { userId: kid.parentId } });
    // As the website's home page asks for it (src/app/kids/home/page.tsx).
    const inviter = inviterFor(learner);
    expect(inviter).toBeDefined();
    return homeBoard(db, device.id, learner, homeMessagesFor("en"), { ...opts, inviter });
  };

  it("opens the same invitation as the website's board, in the same words", async () => {
    const kid = await phoneChild();
    // A class topic the Brain does not lead yet: ordinary practice, in any subject.
    const topic = await db.topic.findFirstOrThrow({
      where: {
        subject: { code: "ENGHL" },
        grade: { number: 6 },
        kind: "topic",
        objectives: { some: { questions: { some: { source: "authored" } } } },
      },
    });
    const learner = (await getChild(db, kid.parentId, kid.id))!;
    expect(await setClassTopic(db, kid.id, topic.id, learnerOptions(learner, true))).toBe(true);
    const web = await board(kid);
    const phone = await next(kid);
    expect(web.target).toBe(`/kids/topics/${topic.id}`);
    expect(phone).toMatchObject({
      next: { kind: "topic", topicId: topic.id },
      board: { title: web.title, line: web.mission, action: web.action },
    });
    // The phone's own route can open it.
    expect((await practiceRoute(post(kid.token, { topicId: topic.id }))).status).toBeLessThan(300);

    // Switch off: the tutor alone, with no board, as before.
    switchTo(false);
    const before = await next(kid);
    expect(before.board).toBeUndefined();
    expect(before.next.kind).toBe("checkup");
  });

  it("where the Brain leads, the tutor's own step; what it rests is left out with no reason", async () => {
    const kid = await phoneChild();
    const { skillId } = await referredJourney(db, kid.id, new Date());
    const phone = await next(kid);
    expect(phone.next.kind).toBe("checkup");
    expect(phone.next.skillId).not.toBe(skillId);
    expect(JSON.stringify(phone)).not.toMatch(/resting|excluded|grown_up|pending|stopped/);
    expect(phone.board.line).toBe((await board(kid)).mission);
  });

  it("nothing when the parent switched suggestions off", async () => {
    const kid = await phoneChild();
    await db.learnerProfile.update({ where: { id: kid.id }, data: { missionsOn: false } });
    expect(await next(kid)).toMatchObject({ next: { kind: "none" }, showsDraft: false });
  });
});

describe("what a test really covers, on the phone (#176, steps 5 and 6)", () => {
  it("opens a round on the ticked parts only; a book is read, never practised", async () => {
    const kid = await phoneChild();
    const topics = await db.topic.findMany({
      where: { subject: { code: "MATH" }, grade: { number: 6 }, kind: "topic" },
      orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
      include: { objectives: { select: { id: true, _count: { select: { questions: true } } } } },
    });
    const t = topics.find((x) => x.objectives.filter((o) => o._count.questions > 0).length > 1)!;
    const part = t.objectives.find((o) => o._count.questions > 0)!.id;
    await saveAvailability(db, kid.parentId, kid.id, {
      weekdays: [1, 2, 3, 4, 5, 6, 7],
      minutes: 20,
      busyDaysOff: false,
    });
    const test = { kind: "test" as const, date: addDays(todayInSA(), 3) };
    await createEvent(
      db,
      kid.parentId,
      kid.id,
      {
        ...test,
        title: "Maths test",
        subjectCode: "MATH",
        scope: "partly",
        topicIds: [t.id],
        partIds: [part],
      },
      opts,
    );
    await createEvent(
      db,
      kid.parentId,
      kid.id,
      {
        ...test,
        date: addDays(test.date, 1),
        title: "English test",
        subjectCode: "ENGHL",
        works: [{ kind: "novel", title: "A made-up book", range: "chapters", from: 3, to: 5 }],
      },
      opts,
    );
    const { study } = await json(calendarRoute(get(kid.token)));
    const shown = [...study.topics, ...(study.also?.topics ?? [])];
    const maths = shown.find((x: { id: string }) => x.id === t.id);
    expect(maths.step.open).toMatchObject({ kind: "topic", topicId: t.id });
    const book = shown.find((x: { reads?: boolean }) => x.reads);
    expect(book).toMatchObject({ practise: false });
    expect(book.title).toContain("A made-up book");
    expect(book.step).toBeUndefined();

    const { forTest } = maths.step.open;
    const start = (token: string) => practiceRoute(post(token, { topicId: t.id, forTest }));
    const made = await start(kid.token);
    expect(made.status).toBeLessThan(300);
    const round = await db.practiceSession.findUniqueOrThrow({
      where: { id: (await made.json()).sessionId },
    });
    const { items } = round.plan as unknown as { items: { objectiveId: string }[] };
    expect(new Set(items.map((i) => i.objectiveId))).toEqual(new Set([part]));
    // Another child's test says nothing about this one: their round is an ordinary one, their own.
    const other = await phoneChild();
    const theirs = await start(other.token);
    if (theirs.ok) {
      const own = await db.practiceSession.findUniqueOrThrow({
        where: { id: (await theirs.json()).sessionId },
      });
      expect(own.learnerProfileId).toBe(other.id);
    }
  });
});

it("switch off: every route says not_available; signed out: unauthorized", async () => {
  const kid = await phoneChild();
  const all = (token: string) => [
    calendarRoute(get(token)),
    doneRoute(post(token, { eventId: crypto.randomUUID(), done: true })),
    studyDoneRoute(post(token, {})),
    examsRoute(get(token)),
    subjectRoute(get(token), code("MATH")),
    startRoute(post(token, { subjectCode: "MATH", topicIds: [crypto.randomUUID()] })),
  ];
  for (const r of await Promise.all(all("x".repeat(43)))) expect(r.status).toBe(401);
  switchTo(false);
  for (const r of await Promise.all(all(kid.token))) {
    expect(r.status).toBe(404);
    expect(await r.json()).toEqual({ error: "not_available" });
  }
});

describe("the practice exam on the phone (LE4.02)", () => {
  const exam = (kid: Kid, c: string, term: string) =>
    examRoute(get(kid.token), { params: Promise.resolve({ code: c, term }) });
  const start = (kid: Kid, subjectCode = "MATH", examTerm: unknown = 4) =>
    startRoute(post(kid.token, { subjectCode, examTerm }));
  const test = (kid: Kid, testId: string) => ({
    view: () => json(testRoute(get(kid.token), { params: Promise.resolve({ testId }) })),
    result: () => json(resultRoute(get(kid.token), { params: Promise.resolve({ testId }) })),
  });

  it("offers the same exams as the website, and says the same before starting", async () => {
    const kid = await phoneChild();
    const subject = await json(subjectRoute(get(kid.token), code("MATH")));
    expect(subject.exams).toEqual([
      { term: 2, title: "June practice exam", line: "Questions from the work of Terms 1 and 2" },
      { term: 4, title: "End-of-year practice exam", line: "Questions from the whole year's work" },
    ]);
    const learner = await getChild(db, kid.parentId, kid.id);
    const web = (await examStart(db, learner, "MATH", 4, opts))!.paper!;
    const said = await json(exam(kid, "MATH", "4"));
    expect(said.paper).toMatchObject({
      questions: web.questions,
      marks: web.marks,
      minutes: web.minutes,
      sections: web.sections,
    });
    expect(said.paper.lines).toContain(
      "This is only practice. Your school's paper can be different. Ask your teacher what it is about.",
    );
    expect(said.paper.lines).toContain("Not every topic is in this paper.");
    // How it works, in a list of its own and nowhere else.
    expect(said.paper.tips).toEqual([
      "Take your time. The clock never stops you.",
      "Every answer is saved. You can stop and come back.",
      "There are no hints. You see your marks at the end.",
    ]);
    expect(said.paper.lines).not.toContain(said.paper.tips[2]);
    // Nothing else is sent: no question and no answer.
    expect(Object.keys(said).sort()).toEqual([
      "carryOn",
      "covers",
      "paper",
      "showsDraft",
      "subjectCode",
      "term",
      "title",
      "version",
    ]);
    expect(Object.keys(said.paper).sort()).toEqual([
      "lines",
      "marks",
      "minutes",
      "questions",
      "sections",
      "tips",
    ]);
    expect(said).toMatchObject({ showsDraft: true, carryOn: null });
    expect(await db.practiceTest.count()).toBe(0);
  });

  it("says which parts are on paper, without calling it the real test", async () => {
    const kid = await phoneChild();
    const { lines } = (await json(exam(kid, "SSH", "4"))).paper;
    expect(lines.join(" ")).toContain("The draft pattern we follow also has parts on paper.");
    expect(lines.join(" ")).not.toContain("real test");
  });

  it("names a topic with no questions, as the website does", async () => {
    const kid = await phoneChild();
    const [topic] = await subjectTopics(kid, "NST");
    const { title } = await db.topic.findUniqueOrThrow({ where: { id: topic.id } });
    const { number } = (
      await db.topic.findUniqueOrThrow({ where: { id: topic.id }, include: { term: true } })
    ).term;
    const where = { objective: { topicId: topic.id }, status: "draft" as const };
    const ids = (await db.question.findMany({ where, select: { id: true } })).map((q) => q.id);
    await db.question.updateMany({ where: { id: { in: ids } }, data: { status: "retired" } });
    try {
      const said = await json(exam(kid, "NST", number <= 2 ? "2" : "4"));
      const line = said.paper.lines.find((l: string) => l.startsWith("These topics have no"));
      expect(line).toContain(displayTitle(title));
    } finally {
      await db.question.updateMany({ where: { id: { in: ids } }, data: { status: "draft" } });
    }
  });

  it("opens it, carries on, and gives a result with no other paper beside it", async () => {
    const kid = await phoneChild();
    const response = await start(kid);
    expect(response.status).toBe(201);
    const { testId } = await response.json();
    expect((await (await start(kid)).json()).testId).toBe(testId);
    const { view, result } = test(kid, testId);
    expect((await view()).exam).toMatchObject({ title: "End-of-year practice exam", marks: 1 });
    for (let i = 0; i < 20; i++) {
      if (i === 1) {
        expect((await json(exam(kid, "MATH", "4"))).carryOn).toMatchObject({ testId, answered: 1 });
        const centre = await json(examsRoute(get(kid.token)));
        expect(centre.carryOn[0].title).toBe("End-of-year practice exam");
        expect(centre.carryOn[0].examTerm).toBe(4);
      }
      const answer = await scriptedTestAnswer(db, testId, i, true);
      await submitTestAnswer(db, kid.id, { testId, index: i, answer });
    }
    expect(await result()).toMatchObject({
      exam: { term: 4, title: "End-of-year practice exam" },
      previous: null,
    });
    const { done } = await json(examsRoute(get(kid.token)));
    expect(done).toMatchObject([{ testId, title: "End-of-year practice exam", examTerm: 4 }]);
    const again = await startRoute(post(kid.token, { againTestId: testId }));
    expect(again.status).toBe(201);
    const next = (await again.json()).testId;
    expect(next).not.toBe(testId);
    expect((await test(kid, next).view()).exam.title).toBe("End-of-year practice exam");
    // Not another child's.
    const other = await phoneChild();
    expect(await test(other, next).view()).toEqual({ error: "not_found" });
    expect((await json(exam(other, "MATH", "4"))).carryOn).toBeNull();
    expect((await startRoute(post(other.token, { againTestId: testId }))).status).toBe(404);
  });

  it("says it all in Afrikaans to a child who uses Afrikaans", async () => {
    const kid = await phoneChild();
    await db.learnerProfile.update({ where: { id: kid.id }, data: { language: "af" } });
    const subject = await json(subjectRoute(get(kid.token), code("MATH")));
    expect(subject.exams[1]).toEqual({
      term: 4,
      title: "Jaareinde-oefeneksamen",
      line: "Vrae uit die hele jaar se werk",
    });
    const said = await json(exam(kid, "MATH", "4"));
    expect(said.title).toBe("Jaareinde-oefeneksamen");
    expect(said.paper.lines).toContain(
      "Dit is net oefening. Jou skool se vraestel kan anders wees. Vra jou onderwyser waaroor dit gaan.",
    );
  });

  it("an ordinary practice test has none of the new fields", async () => {
    const kid = await phoneChild();
    const [topic] = await subjectTopics(kid);
    const made = await startRoute(post(kid.token, { subjectCode: "MATH", topicIds: [topic.id] }));
    const view = await test(kid, (await made.json()).testId).view();
    expect(view).not.toHaveProperty("exam");
  });

  it("no exam: Grades 1-3, no pattern, a bad request, drafts off, or the switch off", async () => {
    const kid = await phoneChild();
    const small = await phoneChild(2);
    expect((await exam(small, "MATH", "4")).status).toBe(404);
    expect((await start(small)).status).toBe(404);
    expect((await exam(kid, "MATH", "1")).status).toBe(404);
    expect((await exam(kid, "MATH", "9")).status).toBe(404);
    expect((await start(kid, "MATH", 9)).status).toBe(400);
    expect((await start(kid, "MATH", "4")).status).toBe(400);
    expect((await examRoute(get("wrong"), code("MATH") as never)).status).toBe(401);
    vi.stubEnv("ALLOW_DRAFT_CONTENT", "false");
    resetConfigForTests();
    expect((await start(kid)).status).toBe(404);
    switchTo(false);
    for (const r of [await exam(kid, "MATH", "4"), await start(kid)]) {
      expect(r.status).toBe(404);
      expect(await r.json()).toEqual({ error: "not_available" });
    }
    expect(await db.practiceTest.count()).toBe(0);
  });
});

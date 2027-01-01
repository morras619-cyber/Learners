/**
 * LE8.01, LE8.33 with a real database and made-up families: what the phone's parent area would
 * read. It is the website's own account (parentProgress and the rest), in English and Afrikaans;
 * it is the parent's own children only; and the doors stay shut: without the switch, without the
 * website's parent sign-in, without consent, and for every child or phone token.
 */
import { createRequire } from "node:module";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  parentId: null as string | null,
  cookies: {} as Record<string, string>,
  /** Use the website's REAL sign-in check (src/lib/session.ts) with these request headers. */
  real: false,
  headers: new Headers(),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => state.headers,
  cookies: async () => ({
    get: (k: string) => (state.cookies[k] ? { value: state.cookies[k] } : undefined),
    set: () => undefined,
  }),
}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/session", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/session")>();
  return {
    getParentSession: async () =>
      state.real
        ? real.getParentSession()
        : state.parentId && {
            userId: state.parentId,
            email: "",
            role: "parent",
            twoFactorEnabled: false,
          },
  };
});

import * as calendarRoute from "@/app/api/mobile/v1/parent/calendar/route";
import * as lessonsRoute from "@/app/api/mobile/v1/parent/children/[childId]/lessons/route";
import * as monthRoute from "@/app/api/mobile/v1/parent/children/[childId]/month/route";
import * as progressRoute from "@/app/api/mobile/v1/parent/children/[childId]/progress/route";
import * as testRoute from "@/app/api/mobile/v1/parent/children/[childId]/tests/[testId]/route";
import * as testsRoute from "@/app/api/mobile/v1/parent/children/[childId]/tests/route";
import * as weekRoute from "@/app/api/mobile/v1/parent/children/[childId]/week/route";
import * as readyRoute from "@/app/api/mobile/v1/parent/events/[eventId]/ready/route";
import * as homeRoute from "@/app/api/mobile/v1/parent/home/route";
import { countedOf, type Counted } from "@/dashboard/day-work";
import { evidenceLines } from "@/i18n/parent/evidence";
import { parentProgress } from "@/dashboard/parent-progress";
import { parentWeek } from "@/dashboard/parent-week";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { scriptedDxAnswer, startSkillSession, submitDx } from "@/diagnosis/checkup";
import { scriptedTestAnswer, startChosenTest, submitTestAnswer } from "@/exams/practice-test";
import { startExam } from "@/exams/practice-exam";
import { checkupAnswers, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { createEvent, todayInSA } from "@/lib/calendar";
import { getAuth } from "@/lib/auth";
import { CHILD_COOKIE, DEVICE_COOKIE } from "@/lib/child-session";
import { getConfig, resetConfigForTests } from "@/lib/config";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { parentLearningInsights } from "@/lib/mobile-parent-insights";
import { getChild } from "@/lib/learners";
import { memoryOutbox } from "@/lib/mail";
import { seededRng } from "@/practice/numbers";
import {
  parentCalendar,
  parentChildProgress,
  parentHome,
  parentLessons,
  parentMonthPage,
  parentReady,
  parentTestReport,
  parentTests,
  parentWeekPage,
} from "./mobile-parent";

const load = createRequire(import.meta.url);
const { CHECKS } = load("../../mobile/parentView.cjs") as {
  CHECKS: Record<string, (d: unknown) => unknown>;
};
const { sampleParent, SAMPLE_CHILDREN } = load("../../mobile/parentSample.cjs") as {
  sampleParent: () => { load: (name: string, o: object) => Promise<Record<string, unknown>> };
  SAMPLE_CHILDREN: string[];
};
const db = testDb();
state.db = db;
const DAY = 86_400_000;
const opts = (language: "en" | "af" = "en") => ({
  language,
  allowDraftContent: true,
  teachingEngine: true,
});
const FORBIDDEN =
  /\d ?%|per ?cent|persent|master|bemeester|diagnos|struggl|sukkel|lazy|because of (the|our) (lesson|teaching)|danksy/i;

/**
 * What leaves the server, name by name: a new field in one of the website's functions must never
 * travel to the phone unnoticed. A list of names: the object comes in more than one kind.
 */
/** `why`: the line that connects what was hard with what comes next, already in words. */
const NEXT = [
  ...["", "allAlone "].flatMap((alone) =>
    ["", "testDay "].flatMap((day) =>
      ["", " withTeacher"].map((held) => `${alone}kind purpose ${day}title why${held}`),
    ),
  ),
  "kind situation why",
  "kind",
];
const YOU_CAN = ["count kind", "kind title", "kind needs title", "kind"];
/** On the child's own page a request also says how the teaching stands. */
const ASKED = [...YOU_CAN, "kind status title", "kind status teacher title", "kind teacher title"];
const EVENT = "child day done endTime hasWorks id kind startTime subjectName title topics weekly";
const COMING = "about childId day eventId kind ready sentence subjectName title topics";
const TOPIC = "id markedByParent onlyParts practise readiness title";
const KID = "avatarKey id nickname";
const LINES = "lines title";
const tallyAt = (at: string) => ({
  [at]: "helped own",
  [`${at}.own`]: "of right",
  [`${at}.helped`]: "of right",
});
/** The same with one line about written answers that are not marked yet. */
const countedAt = (at: string) => ({
  ...tallyAt(at),
  [at]: "after helped kinds note own",
  // What the answers can and cannot show, in words.
  [`${at}.kinds`]: "folded shown",
});
/** The bars and what went well or needed help: counts, and the website's own words. */
const storyAt = (at: string) => ({
  [`${at}.story`]: "bars key named none questions soFar title",
  [`${at}.story.bars[]`]: "ahead alone helped label now says",
  [`${at}.story.key`]: "alone helped",
  [`${at}.story.named[]`]: "heading id items judged",
  [`${at}.story.named[].items[]`]: "say title",
});
const learntAt = (at: string) => ({
  [`${at}.child`]: "grade id nickname",
  [`${at}.improved[]`]: "aloneOn day level title",
  [`${at}.lessons[]`]: "after before day mixed stillRight title verdict",
  [`${at}.lessons[].before`]: "of right",
  [`${at}.lessons[].after`]: "of right",
  [`${at}.journeys[]`]: "label status title",
  [`${at}.next`]: NEXT,
  [`${at}.youCan`]: ASKED,
  [`${at}.alsoAsked[]`]: ASKED,
  ...countedAt(`${at}.answers`),
  ...storyAt(at),
});
const PERIOD =
  "after alsoAsked answers before child from games helpLessons improved journeys kind language lessons minutes next sessions showsDraft story taught tests to toldElsewhere topics version youCan";
const KEYS: Record<string, string | string[]> = {
  home: "changed children coming reminders showsDraft today version",
  "home.changed": "text title",
  "progress.changed": "text title",
  "home.children[]": "avatarKey grade id lastActive learning locked nickname",
  "home.children[].lastActive": "day time",
  "home.children[].learning": "activity alsoAsked answer groups story youCan",
  ...storyAt("home.children[].learning"),
  "home.children[].learning.answer": "facts main more",
  "home.children[].learning.groups[]": "count group",
  "home.children[].learning.youCan": YOU_CAN,
  "home.children[].learning.alsoAsked[]": YOU_CAN,
  "home.coming[]": COMING,
  "home.coming[].topics[]": TOPIC,
  "home.reminders[]": EVENT,
  "home.reminders[].child": KID,
  calendar: "children items reminders today version weeks",
  "calendar.children[]": KID,
  "calendar.items[]": EVENT,
  "calendar.items[].child": KID,
  "calendar.reminders[]": EVENT,
  "calendar.reminders[].child": KID,
  ready: "card child event help showsDraft today version",
  "ready.child": "id nickname",
  "ready.event": "day id title",
  "ready.card":
    "about brief check childId day eventId kind metBefore notAlone ready rehearsal sentence shortOfDays subjectName title topics",
  "ready.card.topics[]": TOPIC,
  "ready.card.brief": "lines scope",
  "ready.card.brief.lines[]": "text title",
  "ready.card.check": "byParent got of waiting",
  "ready.card.rehearsal": "got of waiting",
  "ready.help": "questions topic watchOut",
  "ready.help.questions[]": "answer choices question",
  "ready.help.watchOut": "kind text",
  progress:
    "aloneBefore alsoAsked answer answers changed child choices coming family filter helpLessons improved journeys language lessons moreJourneys next practised showsDraft story subjects tests today version youCan",
  "progress.answer": "facts main more",
  ...learntAt("progress"),
  "progress.family[]": KID,
  "progress.filter": "period subject",
  "progress.choices[]": "code name",
  "progress.tests[]": "byParent day id marks metBefore of subject subjectName waiting",
  "progress.subjects[]": "code items name practised",
  "progress.subjects[].practised": "done of",
  "progress.subjects[].items[]":
    "answers group id notYetLater official says slippedSince steps title",
  "progress.subjects[].items[].says": "label lines means more moreTitle",
  "progress.subjects[].items[].says.lines[]": "text title",
  ...countedAt("progress.subjects[].items[].answers"),
  "progress.coming[]": COMING,
  "progress.coming[].topics[]": TOPIC,
  week: PERIOD,
  ...learntAt("week"),
  "week.topics[]": "id official subject title",
  month: PERIOD,
  ...learntAt("month"),
  "month.topics[]": "id official subject title",
  lessons: "child language lessons showsDraft version",
  "lessons.child": "id nickname",
  "lessons.lessons[]":
    "about asked episode headsUp label mixUp next nothingToDo practice seenElsewhere status steps timeline update",
  "lessons.lessons[].asked": "doTogether text",
  "lessons.lessons[].headsUp": LINES,
  "lessons.lessons[].timeline[]": "on text",
  "lessons.lessons[].update": "heading learning parts request",
  "lessons.lessons[].update.parts[]": LINES,
  "lessons.lessons[].update.request": LINES,
  tests: "child tests today version",
  "tests.child": "id nickname",
  "tests.tests[]":
    "answered byParent completed day id kind marks of subjectName time title total waiting",
  test: "answers child completed corrected day exam id language marks metBefore minutes minutesTaken missingTopics mixUps notKnownYet of onPaper partsNotAsked perTopic restsOn shapedLike showsDraft subjectName time title today total version workOnNext",
  "test.child": "id nickname",
  "test.exam": "about lines onPaper",
  "test.perTopic[]": "id marks notAnswered of title waiting waitingText",
  "test.mixUps[]": "count text",
  "test.answers[]":
    "correct given index markedBy marks marksAwarded nearMiss prompt right workedStep written",
  "test.answers[].written":
    "accept onPaper points pointsEn pointsTicked reasonNeedsFirst spellingCounts",
};
/** Never in any reply, wherever it is. */
const NEVER =
  /"(pin\w*|email|createdAt|saysEnjoys|saysHard|misconceptionCode|plan|password\w*|token\w*)":/i;
/** Nor a code of our own as a value, alone or inside a sentence: a mix-up's or a skill's. */
const CODE = /\b[A-Z][A-Z0-9]*_[A-Z0-9_]+\b|\bFR\d-[A-Z]+/;
/** Checks every object in a reply; returns the places it saw. */
function pinned(x: unknown, at: string, seen = new Set<string>()) {
  if (Array.isArray(x)) for (const y of x) pinned(y, `${at}[]`, seen);
  else if (x && typeof x === "object") {
    const allowed = [KEYS[at] ?? `not pinned: ${at}`].flat();
    expect(allowed, at).toContain(Object.keys(x).sort().join(" "));
    seen.add(at);
    for (const [k, y] of Object.entries(x)) pinned(y, `${at}.${k}`, seen);
  }
  return seen;
}

function switches(on: Record<string, string> = {}) {
  const all = {
    MOBILE_PARENT_AREA: "true",
    INTELLIGENT_HOME: "true",
    TEACHING_ENGINE: "true",
    ALLOW_DRAFT_CONTENT: "true",
    ...on,
  };
  for (const [k, v] of Object.entries(all)) vi.stubEnv(k, v);
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  state.parentId = null;
  state.cookies = {};
  state.real = false;
  state.headers = new Headers();
  switches();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
/** A family with something on every screen. */
async function family(nickname: string) {
  const f = await makeFamily(db, `phone-parent-${++made}@example.test`, nickname);
  await checkupAnswers(db, f.childId, "FR6-EQUIV", new Date(Date.now() - 2 * DAY), {
    answers: 6,
    right: 5,
    days: 2,
  });
  await referredJourney(db, f.childId, new Date());
  const topic = await db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  const [eventId] = await createEvent(
    db,
    f.parentId,
    f.childId,
    {
      kind: "test",
      title: `${nickname} se toets`,
      date: todayInSA(new Date(Date.now() + 5 * DAY)),
      subjectCode: "MATH",
      topicIds: [topic.id],
    },
    { allowDraftContent: true },
  );
  const learner = await db.learnerProfile.findUniqueOrThrow({ where: { id: f.childId } });
  const scope = { subjectCode: "MATH", topicIds: [topic.id] };
  const testId = (await startChosenTest(db, learner, scope, { allowDraftContent: true }))!;
  await submitTestAnswer(db, f.childId, { testId, index: 0, answer: "1" });
  return { ...f, eventId, testId };
}
/** A lesson on equivalent fractions, then right alone on later days. */
async function learntAfterLesson(childId: string) {
  const ago = (days: number, minutes = 0) => new Date(Date.now() - days * DAY + minutes * 60_000);
  await checkupAnswers(db, childId, "FR6-EQUIV", ago(9), { answers: 6, right: 1, days: 3 });
  const skill = await skillRow(db, "FR6-EQUIV");
  await db.practiceSession.create({
    data: {
      learnerProfileId: childId,
      topicId: skill.topicId,
      skillId: skill.id,
      kind: "lesson",
      startedAt: ago(8),
      completedAt: ago(8, 5),
    },
  });
  const learner = await db.learnerProfile.findUniqueOrThrow({ where: { id: childId } });
  for (const day of [5, 4, 3, 2]) {
    const at = (m: number) => ({
      allowDraftContent: true,
      now: ago(day, m),
      rng: seededRng(day * 100 + m + 1),
    });
    const r = await startSkillSession(db, learner, skill.id, "independent", at(0));
    if (!r.ok) throw new Error(r.reason);
    for (let index = 0; index < 20; index++) {
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
      if (s.completedAt) break;
      const answer = await scriptedDxAnswer(db, r.sessionId, index, "right");
      await submitDx(db, childId, { sessionId: r.sessionId, index, answer }, at(index + 1));
    }
  }
}
/** A finished science test: written answers wait for the parent, tapped ones show mix-ups. */
async function writtenTest(childId: string) {
  const topics = await db.topic.findMany({
    where: {
      subject: { code: "NST" },
      grade: { number: 6 },
      kind: "topic",
      term: { number: 1 },
    },
  });
  const learner = await db.learnerProfile.findUniqueOrThrow({ where: { id: childId } });
  const scope = { subjectCode: "NST", topicIds: topics.map((t) => t.id) };
  const testId = (await startChosenTest(db, learner, scope, { allowDraftContent: true }))!;
  for (let index = 0; index < 60; index++) {
    const test = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
    if (test.completedAt) break;
    const answer = await scriptedTestAnswer(db, testId, index, false);
    const r = await submitTestAnswer(db, childId, { testId, index, answer });
    expect(r.ok, `question ${index}`).toBe(true);
  }
  return testId;
}
type Family = Awaited<ReturnType<typeof family>>;

/** Every reply of the phone's parent area, as `parentId` asks for `f`'s child, test and event. */
async function everything(parentId: string, f: Family, language: "en" | "af" = "en") {
  const o = opts(language);
  return {
    progress: await parentChildProgress(db, parentId, f.childId, o),
    week: await parentWeekPage(db, parentId, f.childId, o),
    month: await parentMonthPage(db, parentId, f.childId, o),
    lessons: await parentLessons(db, parentId, f.childId, o),
    tests: await parentTests(db, parentId, f.childId, o),
    test: await parentTestReport(db, parentId, f.childId, f.testId, o),
    ready: await parentReady(db, parentId, f.eventId, o),
  };
}
const family2 = async (parentId: string, language: "en" | "af" = "en") => ({
  home: await parentHome(db, parentId, opts(language)),
  calendar: await parentCalendar(db, parentId, opts(language)),
});

describe("what the parent reads", () => {
  it("every screen has its reply, in both languages, and the phone accepts it", async () => {
    const f = await family("Neo");
    const before = await db.attempt.count();
    for (const language of ["en", "af"] as const) {
      const all = {
        ...(await everything(f.parentId, f, language)),
        ...(await family2(f.parentId, language)),
      };
      for (const [name, reply] of Object.entries(all)) {
        const sent = JSON.parse(JSON.stringify(reply));
        expect(() => CHECKS[name](sent), `${name} ${language}`).not.toThrow();
        pinned(sent, name);
        expect(JSON.stringify(sent), name).not.toMatch(NEVER);
        expect(JSON.stringify(sent), name).not.toMatch(CODE);
        // The planner's own code for a purpose is never shown: the phone's words stand for it.
        const shown = JSON.stringify(sent).replaceAll('"purpose":"diagnose"', "");
        expect(shown, `${name} ${language}`).not.toMatch(FORBIDDEN);
      }
      expect(all.home.children.map((c) => c.nickname)).toEqual(["Neo"]);
      expect(all.home.coming.map((c) => c.eventId)).toEqual([f.eventId]);
      expect(all.lessons?.lessons.length).toBe(1);
      expect(all.tests?.tests.map((t) => t.id)).toEqual([f.testId]);
      expect(all.ready?.card?.topics.length).toBe(1);
    }
    expect(await db.attempt.count(), "reading records no answer").toBe(before);
  });

  it("the preview build's made-up family sends the very same field names", async () => {
    const sample = sampleParent();
    const look = async (name: string, o: object = {}) =>
      pinned(await sample.load(name, { language: "en", ...o }), name);
    await look("home");
    await look("calendar", { weeks: "12" });
    await look("ready", { eventId: "ev2" });
    for (const childId of SAMPLE_CHILDREN)
      for (const name of ["progress", "week", "month", "lessons", "tests"])
        await look(name, { childId });
    const [childId] = SAMPLE_CHILDREN;
    const { tests } = await sample.load("tests", { language: "en", childId });
    for (const { id } of tests as { id: string }[]) await look("test", { childId, testId: id });
  });

  it("every field name is pinned, on replies rich enough to see them", async () => {
    const f = await family("Neo");
    await learntAfterLesson(f.childId);
    await writtenTest(f.childId);
    // The teaching journey asked for a grown-up's help: a request besides the written answers.
    const asking = await db.skillJourney.findFirstOrThrow({
      where: { learnerProfileId: f.childId },
    });
    await db.skillJourney.update({
      where: { id: asking.id },
      data: {
        decisions: {
          create: {
            learnerProfileId: f.childId,
            seq: 0,
            kind: "parent_suggested",
            day: 20,
            decidedOn: new Date(Date.now() - DAY),
            evidence: [],
            independentOnly: false,
            note: "test",
            rulesVersion: asking.rulesVersion,
          },
        },
      },
    });
    // Finish the test: marks, topics and answers to look at.
    for (let index = 1; index < 60; index++) {
      const r = await submitTestAnswer(db, f.childId, { testId: f.testId, index, answer: "0" });
      if (!r.ok) break;
    }
    const seen = new Set<string>();
    for (const language of ["en", "af"] as const) {
      const all = {
        ...(await everything(f.parentId, f, language)),
        ...(await family2(f.parentId, language)),
      };
      const { tests } = (await parentTests(db, f.parentId, f.childId, opts(language)))!;
      expect(tests.length).toBe(2);
      const replies: [string, unknown][] = Object.entries(all);
      for (const { id } of tests)
        replies.push([
          "test",
          await parentTestReport(db, f.parentId, f.childId, id, opts(language)),
        ]);
      for (const [name, reply] of replies) {
        const sent = JSON.parse(JSON.stringify(reply));
        expect(() => CHECKS[name](sent), `${name} ${language}`).not.toThrow();
        pinned(sent, name, seen);
        expect(JSON.stringify(sent), name).not.toMatch(NEVER);
        expect(JSON.stringify(sent), name).not.toMatch(CODE);
      }
      expect(all.progress?.lessons.map((l) => typeof l.mixed)).toContain("boolean");
      // Two requests: both are on the family home too.
      const [child] = all.home.children;
      expect([child.learning?.youCan.kind, child.learning?.alsoAsked.map((y) => y.kind)]).toEqual([
        "asked",
        ["check_answers"],
      ]);
    }
    for (const at of [
      "home.children[].learning.youCan",
      "home.children[].learning.alsoAsked[]",
      "home.coming[].topics[]",
      "calendar.items[].child",
      "ready.card.topics[]",
      "ready.card.brief.lines[]",
      "ready.help.questions[]",
      "progress.tests[]",
      "progress.subjects[].items[].answers.own",
      "progress.journeys[]",
      "progress.alsoAsked[]",
      "progress.improved[]",
      "progress.lessons[]",
      "lessons.lessons[]",
      "tests.tests[]",
      "test.perTopic[]",
      "test.answers[]",
      "test.answers[].written",
      "test.mixUps[]",
    ])
      expect([...seen], at).toContain(at);
  });

  it("a practice exam is named and explained as on the website, never as an ordinary test", async () => {
    const f = await family("Neo");
    vi.stubEnv("INTELLIGENT_HOME", "true");
    resetConfigForTests();
    onTestFinished(() => {
      vi.unstubAllEnvs();
      resetConfigForTests();
    });
    const learner = await getChild(db, f.parentId, f.childId);
    const id = await startExam(db, learner, "MATH", 2, { allowDraftContent: true });
    if (!id) throw new Error("no practice exam");
    for (const [language, name, warns] of [
      ["en", "June practice exam", "should not be compared"],
      ["af", "Junie-oefeneksamen", "moenie hul punte vergelyk"],
    ] as const) {
      const o = opts(language);
      const { tests } = (await parentTests(db, f.parentId, f.childId, o))!;
      expect(tests.find((t) => t.id === id)?.title).toBe(name);
      expect(tests.filter((t) => t.id !== id).map((t) => t.title)).not.toContain(name);
      const r = (await parentTestReport(db, f.parentId, f.childId, id, o))!;
      const sent = JSON.parse(JSON.stringify(r));
      expect(() => CHECKS.test(sent)).not.toThrow();
      pinned(sent, "test");
      expect(r.title).toBe(name);
      expect(r.exam!.onPaper).not.toMatch(/school test|skooltoets/);
      expect(r.exam!.lines.join(" ")).toContain(warns);
      expect(r.exam!.lines.join(" ")).not.toMatch(FORBIDDEN);
      expect((await parentTestReport(db, f.parentId, f.childId, f.testId, o))?.exam).toBeNull();
    }
  });

  it("the figures are the website's own: one source", async () => {
    const f = await family("Neo");
    const now = new Date();
    const web = await parentProgress(db, f.parentId, f.childId, { ...opts(), now });
    const phone = await parentChildProgress(db, f.parentId, f.childId, { ...opts(), now });
    const asSent = ({ unmarked, after, kinds, ...x }: Counted) => ({
      ...x,
      kinds: evidenceLines({ unmarked, kinds, ...x }, "en"),
      after: after ? expect.any(String) : null,
      note: unmarked ? expect.any(String) : null,
    });
    expect(phone?.answers).toEqual(asSent(countedOf(web.work)));
    expect(phone!.answers.own.of + phone!.answers.helped.of).toBeGreaterThan(0);
    expect(phone?.subjects.map((s) => s.items.map((x) => [x.id, x.group]))).toEqual(
      web.subjects.map((s) => s.items.map((x) => [x.id, x.group])),
    );
    expect(phone?.youCan.kind).toBe(web.youCan.kind);
    expect(phone?.alsoAsked.length).toBe(web.alsoAsked.length);
    expect(phone?.practised).toBe(web.subjects.length > 0);
    expect(phone?.subjects.flatMap((s) => s.items.map((x) => x.steps))).toEqual(
      web.subjects.flatMap((s) => s.items.map((x) => x.steps === true)),
    );
    expect(phone?.subjects.flatMap((s) => s.items).some((x) => x.steps)).toBe(true);
    expect(phone?.next.kind).toBe(web.next.kind);
    const week = await parentWeek(db, f.parentId, f.childId, { ...opts(), now });
    const phoneWeek = await parentWeekPage(db, f.parentId, f.childId, { ...opts(), now });
    expect(phoneWeek?.answers).toEqual(asSent(week.counted));
    // The bars and the answers count the same questions.
    const bars = (x: { alone: number; helped: number }[]) =>
      x.reduce((n, b) => n + b.alone + b.helped, 0);
    expect(week.counted.own.of + week.counted.helped.of).toBe(bars(week.work.bars));
    expect([phoneWeek?.from, phoneWeek?.to]).toEqual([week.from, week.to]);
    // Sent to the overall page only for a journey that this week's page does not show itself.
    expect(week.after).toBeNull();
    expect(phoneWeek?.toldElsewhere).toBe(
      week.taught > week.lessons.length && week.p.journeys.some((j) => !j.open),
    );
  });

  it("no mix-up is ever told with 'struggles', on any page or in the insights", async () => {
    const f = await family("Neo");
    const mixUps = await db.misconception.findMany({ select: { code: true } });
    expect(mixUps.length).toBeGreaterThan(15);
    let hard = 0;
    for (const { code } of mixUps) {
      await db.skillJourney.updateMany({
        where: { learnerProfileId: f.childId },
        data: { mixUp: code },
      });
      // Also as a finding of the check-up.
      await db.attempt.updateMany({
        where: { learnerProfileId: f.childId, isCorrect: false },
        data: { misconceptionCode: code },
      });
      const o = opts();
      const read = JSON.stringify([
        await parentLessons(db, f.parentId, f.childId, o),
        await parentChildProgress(db, f.parentId, f.childId, o),
        await parentLearningInsights(db, f.parentId, f.childId, o),
      ]);
      expect(read, code).not.toMatch(/struggl/i);
      if (read.includes("Mixes up how many parts are")) hard++;
    }
    expect(hard, "the reworded mix-up is really shown").toBe(1);
  });

  it("a mix-up without words of its own is said neutrally, never as its code", async () => {
    const f = await family("Neo");
    const testId = await writtenTest(f.childId);
    await db.skillJourney.updateMany({
      where: { learnerProfileId: f.childId },
      data: { mixUp: "BRAND_NEW" },
    });
    await db.practiceTestAnswer.updateMany({
      where: { practiceTestId: testId, misconceptionCode: { not: null } },
      data: { misconceptionCode: "BRAND_NEW" },
    });
    for (const [language, taught, mistake] of [
      ["en", "A mix-up in this work", "Another kind of mistake"],
      ["af", "'n Verwarring in hierdie werk", "'n Ander soort fout"],
    ] as const) {
      const o = opts(language);
      const lessons = await parentLessons(db, f.parentId, f.childId, o);
      const test = await parentTestReport(db, f.parentId, f.childId, testId, o);
      expect(lessons?.lessons[0].about).toContain(taught);
      expect(lessons?.lessons[0].mixUp).toBe(true);
      expect(test?.mixUps.map((m) => m.text)).toEqual([mistake]);
      expect(JSON.stringify([lessons, test])).not.toMatch(CODE);
    }
  });

  it("a subject without work and a made-up period are not obeyed blindly", async () => {
    const f = await family("Neo");
    const o = { ...opts(), subject: "NOPE", period: "forever" };
    const p = await parentChildProgress(db, f.parentId, f.childId, o);
    expect(p?.filter).toEqual({ subject: null, period: "all" });
  });

  it("another family's child, test and event read as not found, and home shows only one's own", async () => {
    const owner = await family("Neo");
    const nosy = await family("Sipho");
    for (const [name, reply] of Object.entries(await everything(nosy.parentId, owner)))
      expect(reply, name).toBeNull();
    // The other family's test through one's own child is not found either.
    expect(
      await parentTestReport(db, nosy.parentId, nosy.childId, owner.testId, opts()),
    ).toBeNull();
    const own = JSON.stringify(await family2(nosy.parentId));
    expect(own).toContain("Sipho");
    expect(own).not.toMatch(new RegExp(`Neo|${owner.childId}|${owner.eventId}`));
  });
});

describe("the doors", () => {
  /** Ask every route for this family; the statuses and the replies. */
  async function ask(f: Family, headers: Record<string, string> = {}) {
    const request = () => new Request("https://test.invalid/x?language=af", { headers });
    const child = { params: Promise.resolve({ childId: f.childId }) };
    const all = await Promise.all([
      homeRoute.GET(request()),
      calendarRoute.GET(request()),
      progressRoute.GET(request(), child),
      weekRoute.GET(request(), child),
      monthRoute.GET(request(), child),
      lessonsRoute.GET(request(), child),
      testsRoute.GET(request(), child),
      testRoute.GET(request(), {
        params: Promise.resolve({ childId: f.childId, testId: f.testId }),
      }),
      readyRoute.GET(request(), { params: Promise.resolve({ eventId: f.eventId }) }),
    ]);
    return {
      statuses: [...new Set(all.map((r) => r.status))],
      text: (await Promise.all(all.map((r) => r.text()))).join("\n"),
      kept: all.map((r) => r.headers.get("cache-control")),
    };
  }

  it("open only for the website's own signed-in parent, and nothing is kept in a cache", async () => {
    const f = await family("Neo");
    state.parentId = f.parentId;
    const r = await ask(f);
    expect(r.statuses).toEqual([200]);
    expect(r.text).toContain("Neo");
    for (const kept of r.kept) expect(kept).toContain("no-store");
  });

  it.each([
    ["the switch is off", { MOBILE_PARENT_AREA: "false" }],
    ["the website's own parent pages are off", { INTELLIGENT_HOME: "false" }],
  ])("not there when %s, even for a signed-in parent", async (_, off) => {
    const f = await family("Neo");
    state.parentId = f.parentId;
    switches(off);
    const r = await ask(f);
    expect(r.statuses).toEqual([404]);
    expect(r.text).not.toContain("Neo");
  });

  it("shut without a parent sign-in, and without current consent", async () => {
    const f = await family("Neo");
    expect((await ask(f)).statuses).toEqual([401]);
    state.parentId = f.parentId;
    await db.consentRecord.updateMany({
      where: { userId: f.parentId, learnerProfileId: null },
      data: { withdrawnAt: new Date() },
    });
    const r = await ask(f);
    expect(r.statuses).toEqual([403]);
    expect(r.text).not.toContain("Neo");
  });

  it("a child's session or a linked phone never opens it, as a token or as a cookie", async () => {
    const f = await family("Neo");
    const { token: device } = await createFamilyDevice(db, f.parentId);
    const login = await childLogin(db, device, f.childId, "1234");
    if (!login.ok) throw new Error("the child could not sign in");
    state.cookies = { [DEVICE_COOKIE]: device, [CHILD_COOKIE]: login.sessionToken };
    expect((await ask(f)).statuses).toEqual([401]);
    for (const token of [login.sessionToken, device]) {
      const r = await ask(f, { authorization: `Bearer ${token}` });
      expect(r.statuses).toEqual([401]);
      expect(r.text).not.toContain("Neo");
    }
    // Not even together with a parent's sign-in: a token is refused as such.
    state.parentId = f.parentId;
    const both = await ask(f, { authorization: `Bearer ${login.sessionToken}` });
    expect(both.statuses).toEqual([401]);
  });

  it("the website's REAL sign-in check: a child's or phone's cookies are nobody, a parent's opens", async () => {
    const f = await family("Neo");
    const { token: device } = await createFamilyDevice(db, f.parentId);
    const login = await childLogin(db, device, f.childId, "1234");
    if (!login.ok) throw new Error("the child could not sign in");
    state.real = true;
    const own = `${DEVICE_COOKIE}=${device}; ${CHILD_COOKIE}=${login.sessionToken}`;
    for (const cookie of [
      own,
      // Their tokens put in the parent's own cookie do not pass for a parent either.
      `learners.session_token=${login.sessionToken}`,
      `learners.session_token=${device}`,
      `${own}; learners.session_token=${login.sessionToken}.made-up`,
    ]) {
      state.headers = new Headers({ cookie });
      const r = await ask(f, { cookie });
      expect(r.statuses).toEqual([401]);
      expect(r.text).not.toContain("Neo");
    }

    // The control: the same check lets a really signed-in parent in, so the 401s mean something.
    const { appUrl } = getConfig();
    const email = `real-${made}@example.test`;
    const send = (path: string, body?: object) =>
      getAuth().handler(
        new Request(`${appUrl}/api/auth${path}`, {
          method: body ? "POST" : "GET",
          headers: { "content-type": "application/json", origin: appUrl },
          body: body && JSON.stringify(body),
        }),
      );
    await send("/sign-up/email", {
      email,
      password: "a-good-long-password",
      name: "",
      acceptTerms: true,
      acceptPrivacy: true,
    });
    const mail = memoryOutbox.findLast((m) => m.to === email)!;
    const link = await send(`/verify-email${new URL(mail.text.match(/http\S+/)![0]).search}`);
    const cookie = link.headers
      .getSetCookie()
      .map((c) => c.split(";")[0])
      .join("; ");
    expect(cookie).toContain("learners.session_token=");
    state.headers = new Headers({ cookie });
    const home = await homeRoute.GET(
      new Request("https://test.invalid/x", { headers: { cookie } }),
    );
    expect(home.status).toBe(200);
    expect((await home.json()).children).toEqual([]);
    // And that parent, really signed in, still never sees this other family's child.
    const other = await ask(f, { cookie });
    expect(other.text).not.toMatch(new RegExp(`Neo|${f.childId}`));
  });

  it("another family's child through the doors is not found", async () => {
    const owner = await family("Neo");
    const nosy = await family("Sipho");
    state.parentId = nosy.parentId;
    const r = await ask(owner);
    expect(r.statuses.sort()).toEqual([200, 404]); // 200: home and calendar, their own
    expect(r.text).toContain("Sipho");
    expect(r.text).not.toMatch(new RegExp(`Neo|${owner.childId}|${owner.testId}`));
  });
});

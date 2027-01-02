/**
 * LE9.19, the youngest children and other subjects: a second made-up family lives six weeks through
 * the phone's own routes (src/app/api/mobile/v1), and the website's real pages are read beside them.
 * mobile-family-journey.db.test.ts does this for Mathematics in Grades 3 to 7.
 *
 *   Zola, Grade 1: understands after the first explanation. Practises Life Skills too.
 *   Mieke, Grade 2, in Afrikaans: right only when help came first, in Mathematics and Life Skills.
 *   Kagiso, Grade 6: Natural Sciences and Technology is what his class does; Geography by choice
 *   (some right, some wrong, some after a hint); a practice test, and a practice exam in History.
 *   Vusi, Grade 6, is another family's child who practises the same topic as Kagiso, all wrong.
 *
 * Every answer is kept in the test's own list, with whether the question was new to the child and
 * whether help came first. What the pages say is held against that list and the approved rules
 * (src/practice/mastery.ts, src/learning/independence.ts, docs/standards, sections 1.3 and 5), never
 * against what the app returned before. The clock and Math.random are fixed, and nothing depends
 * on which question was chosen.
 *
 * Invented children and software only. It is NOT evidence that the app helps real children learn.
 */
import { createRequire } from "node:module";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  parentId: "",
  learner: undefined as unknown,
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
/** Who is signed in on the website: a parent on the parent's pages, a child on the child's. */
vi.mock("@/lib/session", () => {
  const parent = async () => ({ userId: state.parentId, email: "", role: "parent" });
  return { getParentSession: parent, requireParent: parent };
});
vi.mock("@/lib/child-session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/child-session")>()),
  requireChild: async () => ({ learner: state.learner, deviceId: "none" }),
}));

import { evidenceLines } from "@/i18n/parent/evidence";
import { GET as checkupView } from "@/app/api/mobile/v1/checkups/[sessionId]/route";
import { POST as checkupAnswer } from "@/app/api/mobile/v1/checkups/[sessionId]/answer/route";
import { POST as checkupHelp } from "@/app/api/mobile/v1/checkups/[sessionId]/help/route";
import { POST as checkupStart } from "@/app/api/mobile/v1/checkups/route";
import { POST as linkRoute } from "@/app/api/mobile/v1/device/link/route";
import { GET as examStartRoute } from "@/app/api/mobile/v1/exams/[code]/[term]/route";
import { GET as examSubjectRoute } from "@/app/api/mobile/v1/exams/[code]/route";
import { GET as examsRoute, POST as examStart } from "@/app/api/mobile/v1/exams/route";
import { GET as journeyView } from "@/app/api/mobile/v1/journeys/[sessionId]/route";
import { POST as journeyAnswer } from "@/app/api/mobile/v1/journeys/[sessionId]/answer/route";
import { POST as journeyHelp } from "@/app/api/mobile/v1/journeys/[sessionId]/help/route";
import { POST as journeyLesson } from "@/app/api/mobile/v1/journeys/[sessionId]/lesson-done/route";
import { POST as journeyExtra } from "@/app/api/mobile/v1/journeys/extra/route";
import { POST as journeyStart } from "@/app/api/mobile/v1/journeys/route";
import { GET as nextRoute } from "@/app/api/mobile/v1/next/route";
import { GET as parentLessonsRoute } from "@/app/api/mobile/v1/parent/children/[childId]/lessons/route";
import { GET as parentMonthRoute } from "@/app/api/mobile/v1/parent/children/[childId]/month/route";
import { GET as parentProgressRoute } from "@/app/api/mobile/v1/parent/children/[childId]/progress/route";
import { GET as parentTestRoute } from "@/app/api/mobile/v1/parent/children/[childId]/tests/[testId]/route";
import { GET as parentTestsRoute } from "@/app/api/mobile/v1/parent/children/[childId]/tests/route";
import { GET as parentWeekRoute } from "@/app/api/mobile/v1/parent/children/[childId]/week/route";
import { GET as parentHomeRoute } from "@/app/api/mobile/v1/parent/home/route";
import { GET as practiceView } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { POST as practiceAnswer } from "@/app/api/mobile/v1/practice/[sessionId]/answer/route";
import { POST as practiceHelp } from "@/app/api/mobile/v1/practice/[sessionId]/help/route";
import { POST as practiceMemory } from "@/app/api/mobile/v1/practice/memory/route";
import { POST as practiceStart } from "@/app/api/mobile/v1/practice/route";
import { POST as practiceExample } from "@/app/api/mobile/v1/practice/[sessionId]/example/route";
import { GET as progressRoute } from "@/app/api/mobile/v1/progress/route";
import { POST as loginRoute } from "@/app/api/mobile/v1/session/login/route";
import { GET as subjectRoute } from "@/app/api/mobile/v1/subjects/[code]/route";
import { GET as testView } from "@/app/api/mobile/v1/tests/[testId]/route";
import { POST as testAnswer } from "@/app/api/mobile/v1/tests/[testId]/answer/route";
import { GET as testResult } from "@/app/api/mobile/v1/tests/[testId]/result/route";
import { GET as testsRoute, POST as testStart } from "@/app/api/mobile/v1/tests/route";
import { GET as topicRoute } from "@/app/api/mobile/v1/topics/[topicId]/route";
import LearningPage from "@/app/account/children/[childId]/learning/page";
import ProgressDetailsPage from "@/app/account/children/[childId]/progress/details/page";
import ParentProgressPage from "@/app/account/children/[childId]/progress/page";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import ExamCentrePage from "@/app/kids/exams/page";
import ChildProgressPage from "@/app/kids/progress/page";
import { displayTitle } from "@/components/kids/title";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import type { DxQuestion } from "@/diagnosis/generators";
import { checkTestAnswer, scriptedTestAnswer } from "@/exams/practice-test";
import { createEvent } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { createLinkCode } from "@/lib/phone-link";
import { seededRng } from "@/practice/numbers";
import { scriptedAnswer, scriptedHelpAnswer } from "@/practice/session";

const { CHECKS } = createRequire(import.meta.url)("../../mobile/parentView.cjs") as {
  CHECKS: Record<string, (d: unknown) => unknown>;
};
const db = testDb();
state.db = db;

// ─── The made-up families ───

/** One answer in an everyday round. `own`: first try, no hint, a question the child never met. */
type Practised = {
  day: number;
  sessionId: string;
  topicId: string;
  objectiveId: string;
  own: boolean;
  /** Another try at the same question after help: right or not, never one more question. */
  again?: true;
  /** New to the child and no hint, but its answer had been explained earlier in this round. */
  taught: boolean;
  /** First try without a hint, new question or not: what the stored progress counts. */
  unaided: boolean;
  right: boolean;
};
type Kid = {
  name: string;
  grade: number;
  language: "en" | "af";
  pin: string;
  /** What the class does now: a topic (code), and for the young ones the skill that is hard. */
  classTopic: { subject: string; code: string };
  skill: string | null;
  knows: (m: { explained: boolean; helped: boolean }) => boolean;
  id: string;
  parentId: string;
  deviceToken: string;
  skillId: string;
  /** The first explanation of the hard skill was read. */
  explained: boolean;
  taught: { day: number; explanation: 1 | 2 }[];
  ends: { day: number; memoryAsked: boolean; finished: string | null; howItWent: string | null }[];
  /** Answers on the hard skill outside everyday rounds. */
  onSkill: { day: number; where: string; helped: boolean; right: boolean }[];
  practised: Practised[];
  /** Lessons that were opened, each on one part of a topic (approved rule #94: a whole day). */
  lessons: { day: number; objectiveId: string }[];
  /** Questions the child has met anywhere (practice, a second question after help, a test). */
  met: Set<string>;
  offered: {
    day: number;
    kind: string;
    skillId: string | null;
    topicId: string | null;
    begin: string | null;
  }[];
};
const kid = (
  k: Pick<Kid, "name" | "grade" | "language" | "pin" | "classTopic" | "skill" | "knows">,
): Kid => ({
  ...k,
  ...{ id: "", parentId: "", deviceToken: "", skillId: "" },
  ...{
    explained: false,
    taught: [],
    ends: [],
    onSkill: [],
    practised: [],
    offered: [],
    lessons: [],
  },
  met: new Set(),
});
const Zola = kid({
  ...{ name: "Zola", grade: 1, language: "en", pin: "1357", skill: "ADD1-TO5" },
  classTopic: { subject: "MATH", code: "G1-T1-08" },
  knows: (m) => m.explained,
});
const Mieke = kid({
  ...{ name: "Mieke", grade: 2, language: "af", pin: "2468", skill: "ADD2-TO20" },
  classTopic: { subject: "MATH", code: "G2-T1-08" },
  knows: (m) => m.helped,
});
const Kagiso = kid({
  ...{ name: "Kagiso", grade: 6, language: "en", pin: "8642", skill: null },
  classTopic: { subject: "NST", code: "NST-G6-T2-04" },
  knows: () => true,
});
const Vusi = kid({
  ...{ name: "Vusi", grade: 6, language: "en", pin: "9753", skill: null },
  classTopic: { subject: "NST", code: "NST-G6-T2-04" },
  knows: () => true,
});
const KIDS = [Zola, Mieke, Kagiso];

/** Topics of other subjects, by code (ids after the seed). */
const T = {
  school: "LS-G1-T1-02", // Life Skills Grade 1, "At school": one objective, 8 questions
  animals: "LS-G2-T2-02", // Life Skills Grade 2, "Animals"
  dissolving: "NST-G6-T2-04", // Natural Sciences and Technology Grade 6, "Dissolving"
  maps: "SSG-G6-T1-01", // Geography Grade 6, "Map skills"
};
const topic = {} as Record<keyof typeof T, { id: string; title: string; objectiveIds: string[] }>;

// ─── The phone ───

const url = "https://example.test/api/mobile/v1";
const post = (token: string | null, body: unknown) =>
  new Request(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token && { authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(body),
  });
const at = <P>(params: P) => ({ params: Promise.resolve(params) });
/** What the phone got back. Its fields are read as the app reads them: without types. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Reply = any;
async function got(r: Response | Promise<Response>, ...statuses: number[]): Promise<Reply> {
  const response = await r;
  const body = await response.json();
  expect(statuses.length ? statuses : [200, 201], JSON.stringify(body)).toContain(response.status);
  return body;
}
/** The child who is signed in now. */
let token = "";
const get = () => new Request(url, { headers: { authorization: `Bearer ${token}` } });

const FIRST_DAY = Date.parse("2027-04-12T13:00:00Z"); // a Monday, 15:00 in South Africa
const DAY = 86_400_000;
const LAST_DAY = 40;
/**
 * A child whose skill rested comes back to it later since decision #95: no check-up asks the resting
 * skill, so what the app needs to know is only collected after the rest. These children go on until
 * here, to be taught again.
 */
const RESTED_UNTIL = 50;
let today = 0;
const dateOf = (day: number) => new Date(FIRST_DAY + (day - 1) * DAY).toISOString().slice(0, 10);
/** A child needs time for every answer: no two are given in the same moment. */
const secondsLater = (n: number) => vi.setSystemTime(Date.now() + n * 1000);

async function signIn(k: Kid) {
  const r = await got(loginRoute(post(k.deviceToken, { childId: k.id, pin: k.pin })));
  token = r.sessionToken;
}

/** Common English words that an Afrikaans sentence never has. */
const ENGLISH = /\b(the|and|you|your|which|what|how many|with|from|each)\b/i;
function inChildsLanguage(k: Kid, ...texts: (string | null | undefined)[]) {
  if (k.language === "af") for (const t of texts) expect(t ?? "").not.toMatch(ENGLISH);
}

type StoredPlan = {
  items: {
    q: DxQuestion;
    skillId?: string;
    skillCode?: string;
    questionId: string;
    objectiveId: string;
  }[];
  pending?: { twin?: { q: DxQuestion; questionId: string } };
};
/** The server's own record, read only to know which button a made-up child would press. */
const planOf = async (id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as StoredPlan;

/** A wrong answer that names no mix-up (a plain gap), or "I'm not sure" where there is none. */
function wrongTo(q: DxQuestion): { answer: string; notSure?: true } {
  const coded = (k: string) => !!(q.wrong as Record<string, string | undefined>)[k];
  if (q.type === "multiple_choice") {
    const other = q.choices.find((c) => c.key !== q.answer && !coded(c.key));
    return other ? { answer: other.key } : { answer: "", notSure: true };
  }
  return {
    answer: [1, 2, 3, 5, 7].map((d) => String(Number(q.answer) + d)).find((x) => !coded(x))!,
  };
}

const skillCodes = new Map<string, string>();
const CHECKUP = { view: checkupView, answer: checkupAnswer, help: checkupHelp, lesson: null };
const JOURNEY = {
  ...{ view: journeyView, answer: journeyAnswer, help: journeyHelp, lesson: journeyLesson },
};
/** One check-up, teaching sitting or practice of a skill to its end, as the phone does it. */
async function sitting(k: Kid, sessionId: string, door: typeof CHECKUP | typeof JOURNEY) {
  const s = () => at({ sessionId });
  let memoryAsked = false;
  for (let guard = 0; guard < 120; guard++) {
    secondsLater(20);
    const v = await got(door.view(get(), s()));
    if (v.completed) return { end: v.end, memoryAsked };
    if (v.lessonExplanation) {
      expect(v.lesson).toMatchObject({ explanation: v.lessonExplanation, english: false });
      inChildsLanguage(k, v.lesson.title, ...v.lesson.steps.map((x: Reply) => x.text));
      if (v.lesson.skillId === k.skillId) {
        k.taught.push({ day: today, explanation: v.lessonExplanation });
        k.explained = true;
      }
      await got(door.lesson!(post(token, { explanation: v.lessonExplanation }), s()));
      continue;
    }
    const plan = await planOf(sessionId);
    const { q, skillId, skillCode } = plan.items[v.index];
    const hard = (skillCode ?? skillCodes.get(skillId!)) === k.skill;
    const would = (helped: boolean, where: string) => {
      const right = !hard || k.knows({ explained: k.explained, helped });
      if (hard) k.onSkill.push({ day: today, where, helped, right });
      return right;
    };
    if (v.help) {
      const asked = v.help.step === "twin" ? plan.pending!.twin!.q : q;
      const does = would(true, "help") ? { answer: asked.answer } : { gaveUp: true };
      await got(door.help(post(token, { index: v.index, step: v.help.step, ...does }), s()));
      continue;
    }
    inChildsLanguage(k, v.current.prompt, v.current.hint);
    if (v.mode === "memory") memoryAsked = true;
    const right = would(!!v.current.hint || !!v.example, door === CHECKUP ? "checkup" : "lesson");
    const answer = right ? { answer: q.answer } : wrongTo(q);
    const hint = v.current.hint ? { hintShown: true } : {};
    const r = await got(door.answer(post(token, { index: v.index, ...answer, ...hint }), s()));
    if (r.help) expect(r.feedback).toMatchObject({ correct: false, correctAnswer: "" });
  }
  throw new Error("the sitting did not end");
}

/** How a child answers the n-th question of a round before any help. */
type Way = (n: number) => { right: boolean; hint?: boolean };
const RIGHT: Way = () => ({ right: true });
const WRONG: Way = () => ({ right: false });

/** How the home's round begins (mobile/LiveTutor.js): its lesson, the memory challenge, or neither. */
type Begin = { begin?: "lesson" | "memory"; subjectCode: string };

/** An everyday round, to its end. After a wrong first answer the child gets it right with help. */
async function round(k: Kid, chosen: string, way: Way, b?: Begin) {
  const { sessionId } = await got(
    b?.begin === "memory"
      ? practiceMemory(post(token, { subjectCode: b.subjectCode }))
      : practiceStart(
          post(token, { topicId: chosen, ...(b?.begin === "lesson" && { lesson: true }) }),
        ),
  );
  const s = () => at({ sessionId });
  const { items } = await planOf(sessionId);
  // Approved rule (#94, FD-0096): once a wrong answer was explained, the rest of the round on that
  // work is "straight after teaching", not the child's own. Kept here from the answers given.
  const taughtNow = new Set<string>();
  let last: Practised | undefined;
  for (let guard = 0; guard < 60; guard++) {
    secondsLater(20);
    const v = await got(practiceView(get(), s()));
    if (v.help) {
      // A second question after help is met too. Right with help is never the child's own.
      const { pending } = await planOf(sessionId);
      if (v.help.step === "twin") k.met.add(pending!.twin!.questionId);
      const answer = (await scriptedHelpAnswer(db, sessionId, true))!;
      expect((await got(practiceHelp(post(token, answer), s()))).outcome).toMatch(
        /^(got_it|twin_right)$/,
      );
      k.practised.push({
        ...last!,
        own: false,
        again: true,
        unaided: false,
        taught: false,
        right: true,
      });
      continue;
    }
    if (v.completed) return sessionId;
    inChildsLanguage(k, v.current.prompt);
    const { questionId, objectiveId } = items[v.index];
    // A memory challenge asks about more than one topic.
    const { topicId } = await db.objective.findUniqueOrThrow({ where: { id: objectiveId } });
    // The phone opens the lesson by itself where the server says so (LivePractice.js).
    if (v.startWithTutor) await got(practiceExample(post(token, {}), s()));
    const shown = !!v.startWithTutor;
    const { right, hint = false } = way(v.index);
    const answer = await scriptedAnswer(db, sessionId, v.index, right);
    const r = await got(
      practiceAnswer(post(token, { index: v.index, answer, hintShown: hint }), s()),
    );
    expect(r.correct).toBe(right);
    // While help is open the answer stays on the server.
    if (r.help) expect([r.correctAnswer, r.workedStep]).toEqual(["", ""]);
    // A lesson counts for that whole day, also in the next round; help only for its own round.
    const isTaught =
      taughtNow.has(objectiveId) ||
      k.lessons.some((x) => x.day === today && x.objectiveId === objectiveId);
    const unaided = !hint && !shown;
    const fresh = unaided && !k.met.has(questionId);
    const [own, taught] = [fresh && !isTaught, fresh && isTaught];
    if (!right) taughtNow.add(objectiveId);
    if (shown) k.lessons.push({ day: today, objectiveId });
    last = { day: today, sessionId, topicId, objectiveId, own, taught, unaided, right };
    k.practised.push(last);
    k.met.add(questionId);
  }
  throw new Error("the round did not end");
}

/** The same child, whoever chose the round: what is hard for them is hard here too. */
const HINTED: Way = (n) => ({ right: n % 3 !== 0, hint: n % 3 === 1 });
const abilityOn = (k: Kid, topicId: string): Way =>
  k === Mieke && topicId === topic.animals.id
    ? WRONG
    : k === Kagiso && topicId === topic.maps.id
      ? HINTED
      : RIGHT;

/** Opens what the home offers and does it. False when the home offers nothing now. */
async function doNext(k: Kid) {
  const { next, board, skillName } = await got(nextRoute(get()));
  for (const x of [board.title, board.line, board.action]) expect(x).toMatch(/\S/);
  inChildsLanguage(k, board.title, board.line, board.action, skillName);
  const { kind, skillId = null, topicId = null } = next;
  k.offered.push({ day: today, kind, skillId, topicId, begin: next.begin ?? null });
  if (kind === "none") return false;
  if (kind === "checkup") {
    const s = await got(checkupStart(post(token, { topicId })));
    await sitting(k, s.sessionId, CHECKUP);
  } else if (kind === "journey" || kind === "practice") {
    const start = kind === "journey" ? journeyStart : journeyExtra;
    const s = await got(start(post(token, { skillId })));
    const { end, memoryAsked } = await sitting(k, s.sessionId, JOURNEY);
    if (kind === "journey" && skillId === k.skillId)
      k.ends.push({ day: today, memoryAsked, finished: end.finished, howItWent: end.howItWent });
  } else if (kind === "topic") {
    await round(k, topicId, abilityOn(k, topicId), next);
  } else throw new Error(`the home offered something this family does not know: ${kind}`);
  secondsLater(120);
  return true;
}

/** The child's own choice: the subject, a topic on its page, and "practise". */
async function chooses(k: Kid, subject: string, topicId: string, way: Way) {
  const page = await got(subjectRoute(get(), at({ code: subject })));
  const listed = page.terms.flatMap((t: Reply) => t.topics.map((x: Reply) => x.id));
  expect(listed).toContain(topicId);
  const about = await got(topicRoute(get(), at({ topicId })));
  expect(about.activities.practice).toBe(true);
  return round(k, topicId, way);
}

type Asked = { questionId: string; right: boolean; waits: boolean };
/** A practice test to its end. `wrongOn`: the questions answered wrong. */
async function takeTest(k: Kid, testId: string, wrongOn: number[]) {
  const t = () => at({ testId });
  const asked: Asked[] = [];
  const metBefore: string[] = [];
  const row = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
  const { items } = row.plan as unknown as StoredPlan;
  for (let index = 0; index < 100; index++) {
    secondsLater(20);
    const v = await got(testView(get(), t()));
    if (v.completed || !v.current) break;
    expect(await got(testResult(get(), t()), 404)).toEqual({ error: "not_finished" });
    const right = !wrongOn.includes(index);
    const answer = await scriptedTestAnswer(db, testId, index, right);
    const r = await got(testAnswer(post(token, { index, answer }), t()));
    // Thanks, and nothing about right or wrong.
    expect(Object.keys(r).sort()).toEqual(["finished", "replayed", "version"]);
    const { questionId } = items[index];
    // Whole sentences and work on paper wait for a grown-up: the app never marks them.
    const waits = ["written", "on_paper"].includes(v.current.written?.format);
    asked.push({ questionId, right, waits });
    if (k.met.has(questionId)) metBefore.push(questionId);
    k.met.add(questionId);
  }
  return { testId, asked, metBefore, result: await got(testResult(get(), t())) };
}

// ─── What the parent and the child read ───

const FORBIDDEN =
  /\d ?%|per ?cent|persent|master|bemeester|proven|diagnos|struggl|sukkel|lazy|\blui\b|behind|agter|fail|undefined|\bNaN\b/i;
/** The page's own promise that it is no such thing: the only place the word may stand. */
const NOT_A_DIAGNOSIS =
  /This is a guide for parents, not a diagnosis\.|Dit is 'n gids vir ouers, nie 'n diagnose nie\./;
/** A Grade 6 skill has the word in its own name. */
const SKILL_NAME = /Fractions and percentages|Breuke en persentasies/gi;
/** "Can do it without help", in the teaching pages' own words. */
const CLAIMS_ALONE =
  /can do this without help|did (this|it) without help|used this without help|still do it without help|questions right alone|kan dit sonder hulp doen|(het|kon) .{0,40}(dit|steeds) (ook )?sonder hulp (gedoen|gebruik|doen)/;
const words = (html: string) =>
  html
    .replace(/<script[^]*?<\/script>/g, "")
    .replace(/<!--.*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ");

/** The line about tries that were right after help, in either language, with the number. */
const rightAfter = (xs: Practised[]) => {
  const n = xs.filter((x) => x.again && x.right).length;
  if (n === 0) return null;
  return expect.stringMatching(
    n === 1
      ? /^(Then right after help: once|Ná hulp is dit een keer wel reg beantwoord)\.$/
      : new RegExp(
          `^(Then right after help: ${n} times|Ná hulp is dit ${n} keer wel reg beantwoord)\\.$`,
        ),
  );
};
const count = (xs: { right: boolean }[]) => ({
  right: xs.filter((x) => x.right).length,
  of: xs.length,
});
/** The truth about a topic's everyday answers, from the test's own list. */
/**
 * Why answers counted as they did, worked out from the children's own lists and never from the app:
 * - "taught": explained earlier in the same round;
 * - "later": the child's own, after 7 days or more without that work, once shown alone before;
 * - "unsure": none, because every round here was played through the app, which kept its records.
 */
const kindsOf = (all: Practised[], xs: Practised[]) => {
  const later = xs.filter((a) => {
    if (!a.own) return false;
    const before = all.filter(
      (b) => b.objectiveId === a.objectiveId && b.sessionId !== a.sessionId && b.day <= a.day,
    );
    const last = Math.max(-Infinity, ...before.map((b) => b.day));
    return before.some((b) => b.own && b.right) && a.day - last >= 7;
  });
  return { taught: count(xs.filter((a) => a.taught)), later: count(later), unsure: 0 };
};
const saysOf = (all: Practised[], xs: Practised[], language: "en" | "af") =>
  evidenceLines(
    {
      own: count(xs.filter((a) => a.own)),
      helped: count(xs.filter((a) => !a.own && !a.again)),
      kinds: kindsOf(all, xs),
    },
    language,
  );
const truth = (k: Kid, topicId: string, until = today, language: "en" | "af" = "en") => {
  const mine = k.practised.filter((a) => a.topicId === topicId && a.day <= until);
  return {
    own: count(mine.filter((a) => a.own)),
    helped: count(mine.filter((a) => !a.own && !a.again)),
    after: rightAfter(mine),
    note: null,
    kinds: saysOf(k.practised, mine, language),
  };
};
/**
 * What the approved rules allow the parent to read of a topic so far (src/practice/mastery.ts):
 * - "alone": in EVERY part of the topic at least 8 answers in 2 sessions, with 8 in 10 of the last
 *   ten right, counting only questions that were new to the child (own-work.ts);
 * - "needs": in some part at least 6 answers in 2 sessions, under half of the last ten right;
 * - "unknown": no part has the child's own new answers in 2 sessions yet. Else "learning".
 * The child reads "needs" as "I'm still learning this".
 */
function allowed(k: Kid, t: { id: string; objectiveIds: string[] }, until = today) {
  const mine = k.practised.filter((a) => a.topicId === t.id && a.unaided && a.day <= until);
  const parts = t.objectiveIds.map((id) => mine.filter((a) => a.objectiveId === id));
  const sessions = (xs: Practised[]) => new Set(xs.map((a) => a.sessionId)).size;
  const share = (xs: Practised[]) => {
    const last = count(xs.slice(-10));
    return last.right / last.of;
  };
  const strong = (xs: Practised[]) => xs.length >= 8 && sessions(xs) >= 2 && share(xs) >= 0.8;
  const own = parts.map((xs) => xs.filter((a) => a.own));
  if (parts.every(strong) && own.every(strong)) return "alone";
  // Difficulty is known however little was done alone (#117, WP01), and one bad round is never
  // enough: without any single round, under half of the last ten that remain must still be right;
  // or two of the newest rounds were each under half right, with six answers between them.
  const bad = (xs: Practised[]) => share(xs) < 0.5;
  const rounds = (xs: Practised[]) => [...Map.groupBy(xs, (a) => a.sessionId).values()];
  const hard = (xs: Practised[]) => {
    if (xs.length < 6 || sessions(xs) < 2 || !bad(xs)) return false;
    const newest: Practised[][] = [];
    for (const r of rounds(xs).reverse())
      if (newest.length < 2 || newest.flat().length < 10) newest.push(r);
    const two = newest.filter(bad);
    return (
      (two.length >= 2 && two.flat().length >= 6) ||
      rounds(xs).every((r) => bad(xs.filter((a) => a.sessionId !== r[0].sessionId)))
    );
  };
  // Once it is there, only right answers of the child's own can end it: never one with help or
  // straight after a lesson (approved, #117). Looked at after every round.
  const stays = (xs: Practised[]) => {
    let [weak, counted, sofar] = [false, [] as Practised[], [] as Practised[]];
    for (const r of rounds(xs)) {
      sofar = [...sofar, ...r];
      counted = [...counted, ...r.filter((a) => !weak || !a.right || a.own)];
      const now = hard(counted);
      if (weak && !now) counted = sofar;
      weak = now;
    }
    return weak;
  };
  const first = k.practised.filter((a) => a.topicId === t.id && !a.again && a.day <= until);
  const weak = t.objectiveIds.some((id) => {
    const xs = first.filter((a) => a.objectiveId === id);
    return stays(xs.filter((a) => a.unaided)) || stays(xs);
  });
  if (weak) return "needs";
  if (!own.some((xs) => sessions(xs) >= 2)) return "unknown";
  return "learning";
}

/** My Progress on the phone, held against the website's own page. */
async function childReads(k: Kid) {
  await signIn(k);
  const own = await got(progressRoute(get()));
  state.learner = await getChild(db, k.parentId, k.id);
  const page = words(await renderPage(ChildProgressPage()));
  const items = own.subjects.flatMap((s: Reply) => s.items);
  for (const x of items) expect(page).toContain(`${x.title} `);
  // No mark, number of answers or word for a weakness: neither on the phone nor on the website.
  for (const s of own.subjects) {
    const said = [s.note, ...s.items.map((x: Reply) => x.says)].join(" ");
    expect(said).not.toMatch(/\d/);
    expect(said).not.toMatch(FORBIDDEN);
    inChildsLanguage(k, said);
  }
  expect(page).not.toMatch(FORBIDDEN);
  expect(page).not.toMatch(/\d+ (of|out of|van|uit) \d+/);
  return { items, page, none: own.none } as Reply;
}

async function parentReads(k: Kid) {
  state.parentId = k.parentId;
  const found: Record<string, Reply> = {};
  for (const language of ["en", "af"] as const) {
    const ask = () => new Request(`${url}?language=${language}`);
    const child = () => at({ childId: k.id });
    const reply: Record<string, Reply> = {
      progress: await got(parentProgressRoute(ask(), child())),
      week: await got(parentWeekRoute(ask(), child())),
      month: await got(parentMonthRoute(ask(), child())),
      lessons: await got(parentLessonsRoute(ask(), child())),
      tests: await got(parentTestsRoute(ask(), child())),
    };
    for (const [name, r] of Object.entries(reply)) {
      expect(() => CHECKS[name](r), `${k.name} ${name} ${language}`).not.toThrow();
      const said = JSON.stringify(r).replaceAll('"purpose":"diagnose"', "").replace(SKILL_NAME, "");
      expect(said, `${k.name} ${name} ${language}`).not.toMatch(FORBIDDEN);
    }
    const props = () =>
      ({ ...child(), searchParams: Promise.resolve({ lang: language }) }) as never;
    reply.site = {
      progress: words(await renderPage(ParentProgressPage(props()))),
      details: words(await renderPage(ProgressDetailsPage(props()))),
      learning: words(await renderPage(LearningPage(props()))),
    };
    for (const [name, text] of Object.entries(reply.site as Record<string, string>)) {
      const said = text.replace(NOT_A_DIAGNOSIS, "").replace(SKILL_NAME, "");
      expect(said, `${k.name} website ${name} ${language}`).not.toMatch(FORBIDDEN);
      expect(text).toContain(k.name);
    }
    found[language] = reply;
  }
  return found;
}
const itemOf = (r: Reply, id: string) =>
  r.progress.subjects.flatMap((s: Reply) => s.items).find((x: Reply) => x.id === id);

// ─── The six weeks ───

const seen: Record<string, Reply> = {};
const parentRead: Record<string, Record<number, Reply>> = {};
const childRead: Record<string, Record<number, Reply>> = {};
const PARENT_READS_ON = [3, 17, LAST_DAY];

/** After the child's own afternoon, on these days. */
const HAPPENS: { kid: Kid; days: number[]; what: () => Promise<void> }[] = [
  {
    // The same eight questions, on three days.
    kid: Zola,
    days: [2, 9, 16],
    what: async () => void (await chooses(Zola, "LS", topic.school.id, RIGHT)),
  },
  {
    // A test the parent wrote down: for a Grade 1 child, the short check and nothing she starts.
    kid: Zola,
    days: [22],
    what: async () => {
      const eventId = await record(Zola, "Our school", 36, "LS", topic.school.id);
      const { tests } = await got(testsRoute(get()));
      seen.zolaOffer = tests.find((t: Reply) => t.eventId === eventId);
      const s = await got(testStart(post(token, { eventId, kind: "check" })), 201);
      seen.zolaCheck = await takeTest(Zola, s.testId, []);
    },
  },
  {
    kid: Mieke,
    days: [3, 10, 17],
    what: async () => void (await chooses(Mieke, "LS", topic.animals.id, WRONG)),
  },
  {
    // Geography: wrong, right with a hint, right, and so on.
    kid: Kagiso,
    days: [3, 10, 17, 24],
    what: async () => void (await chooses(Kagiso, "SSG", topic.maps.id, HINTED)),
  },
  {
    // The practice test for a test at school, on work he practised.
    kid: Kagiso,
    days: [26],
    what: async () => {
      const eventId = await record(Kagiso, "Science test", 29, "NST", topic.dissolving.id);
      const before = await childReads(Kagiso);
      const s = await got(testStart(post(token, { eventId })), 201);
      seen.test = await takeTest(Kagiso, s.testId, [0, 1]);
      seen.testChangesNothing = [before.items, (await childReads(Kagiso)).items];
      seen.testParent = await parentReads(Kagiso);
      // The parent marks the written answers with the marking points: every point, each time.
      for (const a of seen.test.result.answers.filter((x: Reply) => x.markedBy === "waiting"))
        expect(
          await checkTestAnswer(db, Kagiso.parentId, {
            ...{ childId: Kagiso.id, testId: s.testId, index: a.index },
            ticked: Array.from({ length: a.marks }, (_, i) => i),
          }),
        ).toEqual({ ok: true, marksAwarded: a.marks });
      seen.testMarked = await parentReads(Kagiso);
    },
  },
  {
    // A practice exam in a subject he has never practised.
    kid: Kagiso,
    days: [31],
    what: async () => {
      const { exams } = await got(examSubjectRoute(get(), at({ code: "SSH" })));
      expect(exams.length).toBeGreaterThan(0);
      const { term } = exams[0];
      const s = await got(examStart(post(token, { subjectCode: "SSH", examTerm: term })), 201);
      seen.exam = await takeTest(Kagiso, s.testId, []);
    },
  },
  {
    // The hard skill rests after a grown-up was asked: a test at school is no way round that.
    kid: Mieke,
    days: [],
    what: async () => {
      const eventId = await record(Mieke, "Wiskundetoets", today + 7, "MATH", seen.miekeTopic);
      const { tests } = await got(testsRoute(get()));
      seen.restingTest = tests.find((t: Reply) => t.eventId === eventId);
      await got(testStart(post(token, { eventId })), 404);
    },
  },
];
const whileResting = HAPPENS.pop()!;

async function record(k: Kid, title: string, day: number, subjectCode: string, topicId: string) {
  const input = { kind: "test" as const, title, date: dateOf(day), subjectCode };
  const opts = { allowDraftContent: true };
  return (await createEvent(db, k.parentId, k.id, { ...input, topicIds: [topicId] }, opts))[0];
}

/** On the website: the account, the children, what each class does; then the phone is linked. */
async function family(email: string, kids: Kid[]) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  for (const k of kids) {
    const about = {
      nickname: k.name,
      gradeNumber: k.grade,
      pin: k.pin,
      avatarKey: "lion" as const,
    };
    const speaks = { language: k.language, homeLanguage: k.language };
    const child = await createChild(db, parent.id, { ...about, ...speaks, consent: true });
    const t = await db.topic.findFirstOrThrow({
      where: { code: k.classTopic.code, subject: { code: k.classTopic.subject } },
    });
    const opts = { gradeNumber: k.grade, homeLanguage: k.language, allowDraftContent: true };
    expect(await setClassTopic(db, child.id, t.id, opts)).toBe(true);
    Object.assign(k, { id: child.id, parentId: parent.id });
    if (k.skill)
      k.skillId = (
        await db.diagnosticSkill.findFirstOrThrow({ where: { code: k.skill, topicId: t.id } })
      ).id;
  }
  const code = await createLinkCode(
    db,
    parent.id,
    kids.map((k) => k.id),
  );
  if (!code.ok) throw new Error(code.reason);
  const { deviceToken } = await got(linkRoute(post(null, { code: code.code })));
  for (const k of kids) k.deviceToken = deviceToken;
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  for (const x of await db.diagnosticSkill.findMany({ select: { id: true, code: true } }))
    skillCodes.set(x.id, x.code);
  for (const [name, code] of Object.entries(T)) {
    const t = await db.topic.findFirstOrThrow({
      where: { code },
      include: { objectives: { where: { questions: { some: { source: "authored" } } } } },
    });
    const objectiveIds = t.objectives.map((o) => o.id);
    topic[name as keyof typeof T] = { id: t.id, title: displayTitle(t.title), objectiveIds };
  }
  seen.miekeTopic = (await db.topic.findFirstOrThrow({ where: { code: "G2-T1-08" } })).id;
  const switches = {
    // As in mobile-family-journey.db.test.ts: teaching in Grades 1 and 2 needs engine "v4.4", a
    // switch that is off by default and refused in production, like the homepage and parent area.
    ...{ RETEACH_V44: "true", TEACHING_ENGINE: "true", INTELLIGENT_HOME: "true" },
    ...{ MOBILE_PARENT_AREA: "true", ALLOW_DRAFT_CONTENT: "true" },
    ...{ TEACHING_V45: "false", B51_SLICE1: "false", B51_TRANSFER: "false" },
    // The founder's test view (never in production) is not what a parent reads.
    ...{ NEXT_ENGINE_SHADOW: "false" },
  };
  for (const [name, on] of Object.entries(switches)) vi.stubEnv(name, on);
  resetConfigForTests();
  vi.useFakeTimers({ toFake: ["Date"], now: FIRST_DAY - DAY });

  await family("young-family@example.test", KIDS);
  await family("other-family@example.test", [Vusi]);

  // Before anybody did anything: nothing is said of anybody.
  for (const k of KIDS) {
    childRead[k.name] = { 0: await childReads(k) };
    parentRead[k.name] = { 0: await parentReads(k) };
  }

  let restSeen = false;
  for (let day = 1; day <= LAST_DAY; day++) {
    if (day % 7 === 6 || day % 7 === 0) continue; // weekends off
    today = day;
    for (const [i, k] of KIDS.entries()) {
      vi.setSystemTime(FIRST_DAY + (day - 1) * DAY + i * 45 * 60_000);
      vi.spyOn(Math, "random").mockImplementation(seededRng(1000 * (i + 1) + day));
      await signIn(k);
      // The young ones do up to three things the home offers; Kagiso one, in the first two weeks.
      if (k !== Kagiso) for (let n = 0; n < 3; n++) if (!(await doNext(k))) break;
      if (k === Kagiso && day <= 12) {
        await doNext(k);
        const { items } = await childReads(k);
        (seen.dissolving ??= []).push({
          day,
          says: items.find((x: Reply) => x.id === topic.dissolving.id)?.state,
          may: allowed(k, topic.dissolving),
        });
      }
      for (const h of HAPPENS) if (h.kid === k && h.days.includes(day)) await h.what();
      if (
        k === Mieke &&
        !restSeen &&
        k.ends.some((e) => e.finished === "grown-up" && e.day < day)
      ) {
        restSeen = true;
        await whileResting.what();
      }
    }
    if (day === 4) {
      vi.setSystemTime(FIRST_DAY + (day - 1) * DAY + 4 * 3_600_000);
      await signIn(Vusi);
      seen.vusiRound = await round(Vusi, topic.dissolving.id, WRONG);
    }
    if (PARENT_READS_ON.includes(day)) {
      vi.setSystemTime(FIRST_DAY + (day - 1) * DAY + 5 * 3_600_000);
      for (const k of KIDS) {
        childRead[k.name][day] = await childReads(k);
        parentRead[k.name][day] = await parentReads(k);
      }
    }
  }
  for (let day = LAST_DAY + 1; day <= RESTED_UNTIL; day++) {
    if (day % 7 === 6 || day % 7 === 0) continue;
    today = day;
    vi.setSystemTime(FIRST_DAY + (day - 1) * DAY);
    vi.spyOn(Math, "random").mockImplementation(seededRng(1000 + day));
    await signIn(Mieke);
    for (let n = 0; n < 3; n++) if (!(await doNext(Mieke))) break;
  }
}, 600_000);
afterAll(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  resetConfigForTests();
  await db.$disconnect();
});

// ─── What must have happened ───

const memoryDays = (k: Kid) => k.ends.filter((e) => e.memoryAsked).map((e) => e.day);
const askedOn = (k: Kid) => k.ends.filter((e) => e.finished === "grown-up").map((e) => e.day);
const childItem = (k: Kid, day: number, id: string) =>
  childRead[k.name][day].items.find((x: Reply) => x.id === id);
const taughtText = (k: Kid, day: number, language: "en" | "af") => {
  const { lessons, progress } = parentRead[k.name][day][language];
  return JSON.stringify([lessons.lessons, progress.journeys]);
};

it("before anything is done, nothing is said about any of them", () => {
  for (const k of KIDS) {
    expect(childRead[k.name][0].items).toEqual([]);
    expect(childRead[k.name][0].none).toMatch(/\S/);
    const { progress, lessons, tests } = parentRead[k.name][0].en;
    expect([progress.subjects, progress.improved, progress.tests]).toEqual([[], [], []]);
    expect([progress.journeys, lessons.lessons, tests.tests]).toEqual([[], [], []]);
    expect(progress.answers).toEqual({
      ...{ own: { right: 0, of: 0 }, helped: { right: 0, of: 0 } },
      ...{ after: null, note: null, kinds: { shown: [], folded: [] } },
    });
  }
});

it("every topic of another subject says exactly what the approved rules allow, on every day read", () => {
  const read = [
    ...[Zola].map((k) => [k, topic.school] as const),
    ...[Mieke].map((k) => [k, topic.animals] as const),
    ...[topic.dissolving, topic.maps].map((t) => [Kagiso, t] as const),
  ];
  const said = new Set<string>();
  for (const [k, t] of read)
    for (const day of PARENT_READS_ON) {
      const may = allowed(k, t, day);
      said.add(may);
      for (const language of ["en", "af"] as const) {
        const item = itemOf(parentRead[k.name][day][language], t.id);
        expect(item, `${k.name} ${t.title} day ${day}`).toMatchObject({
          ...{ group: may, answers: truth(k, t.id, day, language) },
        });
      }
      expect(childItem(k, day, t.id).state).toBe(may === "needs" ? "learning" : may);
    }
  // All four were really seen: otherwise the comparison above would hold for one of them only.
  expect([...said].sort()).toEqual(["alone", "learning", "needs", "unknown"]);
});

describe("Zola, Grade 1: understands after the first explanation", () => {
  it("is looked at on more than one day first, taught once, and still knows it twice later", () => {
    const [first, ...more] = Zola.taught;
    expect(more).toEqual([]);
    expect(first.explanation).toBe(1);
    const before = Zola.onSkill.filter((a) => a.where === "checkup" && a.day <= first.day);
    expect(new Set(before.map((a) => a.day)).size).toBeGreaterThan(1);
    const [week, threeWeeks, ...others] = memoryDays(Zola);
    expect(others).toEqual([]);
    expect(week - first.day).toBeGreaterThan(7);
    expect(threeWeeks - week).toBe(14);
    expect(Zola.ends.at(-1)).toMatchObject({ day: threeWeeks, finished: "alone" });
    expect(askedOn(Zola)).toEqual([]);
  });

  it("'on my own' is said to her and her parent only after the last check", () => {
    const done = "Zola can do this without help, and it was still there at the later checks.";
    expect(taughtText(Zola, 17, "en")).not.toContain(done);
    expect(childItem(Zola, 17, Zola.skillId).state).toBe("learning");
    expect(taughtText(Zola, LAST_DAY, "en")).toContain(done);
    expect(childItem(Zola, LAST_DAY, Zola.skillId)).toMatchObject({
      ...{ state: "alone", says: "I can do this on my own" },
    });
    expect(itemOf(parentRead.Zola[LAST_DAY].en, Zola.skillId).group).toBe("alone");
  });

  it("Life Skills: the same questions right again and again are not called 'on my own'", () => {
    // Eight questions, all right, on three days and before a test: new to her only the first time.
    const { own, helped } = truth(Zola, topic.school.id);
    expect(own).toEqual({ right: 8, of: 8 });
    expect(helped.of).toBeGreaterThanOrEqual(16);
    expect(helped.right).toBe(helped.of);
    for (const day of PARENT_READS_ON) {
      expect(childItem(Zola, day, topic.school.id)).toMatchObject({
        ...{ state: "unknown", says: "We don't know yet" },
      });
      const item = itemOf(parentRead.Zola[day].en, topic.school.id);
      expect(item).toMatchObject({
        ...{ group: "unknown", answers: truth(Zola, topic.school.id, day) },
      });
    }
    expect(parentRead.Zola[LAST_DAY].en.site.details).toContain(topic.school.title);
  });

  it("gets no exam and no test of her own; the short check for a test at school gives no mark", async () => {
    vi.setSystemTime(FIRST_DAY + (LAST_DAY - 1) * DAY + 6 * 3_600_000);
    for (const k of [Zola, Mieke]) {
      await signIn(k);
      expect((await got(examsRoute(get()))).canChooseTest).toBe(false);
      for (const code of ["MATH", "LS"]) {
        await got(examSubjectRoute(get(), at({ code })), 404);
        for (const term of ["1", "2", "3", "4"]) {
          await got(examStartRoute(get(), at({ code, term })), 404);
          const examTerm = Number(term);
          await got(examStart(post(token, { subjectCode: code, examTerm })), 404);
        }
      }
      const topicIds = [k === Zola ? topic.school.id : topic.animals.id];
      await got(examStart(post(token, { subjectCode: "LS", topicIds })), 404);
      state.learner = await getChild(db, k.parentId, k.id);
      const html = await renderPage(ExamCentrePage());
      // Only recorded tests or the way to Learn: never a list of subjects, never a test to make.
      expect(html).not.toContain("?from=exams");
      expect(html).toContain('href="/kids/home');
      expect(html).not.toContain('href="/kids/exams/');
    }
    expect(seen.zolaOffer).toMatchObject({ title: "Our school", check: { offered: true } });
    const { asked, result } = seen.zolaCheck;
    expect(asked).toHaveLength(6);
    expect(asked.some((a: Asked) => a.waits)).toBe(false);
    for (const key of ["correct", "total", "marksAwarded", "answers", "score"])
      expect(result).not.toHaveProperty(key);
    // Nor is it shown to the parent as a result.
    expect(parentRead.Zola[LAST_DAY].en.progress.tests).toEqual([]);
  });
});

describe("Mieke, Grade 2, in Afrikaans: right only with help", () => {
  it("her parent never reads that the topic of these lessons is 'not started yet'", () => {
    // Taught on five days, a grown-up asked, and a test at school on that very topic.
    const { en, af } = parentRead.Mieke[17];
    const [test] = en.progress.coming;
    expect(test.title).toBe("Wiskundetoets");
    expect(test.topics).toMatchObject([{ id: seen.miekeTopic, readiness: "too_early" }]);
    expect(en.site.progress).not.toMatch(/Not started yet/);
    expect(af.site.progress).not.toMatch(/Nog nie begin nie/);
  });

  it("nor, of any child taught in steps, that this is only done in Grade 6 fractions", () => {
    for (const k of [Zola, Mieke])
      for (const day of [17, LAST_DAY]) {
        const { en, af } = parentRead[k.name][day];
        expect(en.progress.journeys.length).toBeGreaterThan(0);
        expect(en.site.progress).not.toMatch(/only in Grade 6 fractions/);
        expect(af.site.progress).not.toMatch(/net in Graad 6-breuke/);
      }
    // Kagiso was only practising, and there it is true.
    expect(parentRead.Kagiso[17].en.site.progress).toMatch(/only in Grade 6 fractions/);
  });

  it("hears both explanations before a grown-up is asked; then it rests, and comes again", () => {
    expect(Mieke.taught.map((t) => t.explanation)).toEqual([1, 2, 1, 2]);
    const [asked] = askedOn(Mieke);
    expect(Mieke.taught[1].day).toBeLessThan(asked);
    // The approved rest of 14 days (RULES.rounds.pauseDays): not offered, not taught.
    expect(Mieke.taught[2].day - asked).toBeGreaterThanOrEqual(14);
    const resting = Mieke.offered.filter((o) => o.day > asked && o.day < asked + 14);
    expect(resting.length).toBeGreaterThan(0);
    expect(resting.filter((o) => o.skillId === Mieke.skillId)).toEqual([]);
    expect(memoryDays(Mieke)).toEqual([]);
    expect(seen.restingTest).toMatchObject({ title: "Wiskundetoets", canPractise: false });
  });

  it("no page, in either language, says she can do it alone; the parent is asked for help", () => {
    expect(Mieke.onSkill.filter((a) => a.right && !a.helped)).toEqual([]);
    expect(Mieke.onSkill.some((a) => a.right && a.helped)).toBe(true);
    for (const day of PARENT_READS_ON)
      for (const language of ["en", "af"] as const) {
        const read = parentRead.Mieke[day][language];
        expect(taughtText(Mieke, day, language)).not.toMatch(CLAIMS_ALONE);
        expect(read.site.learning).not.toMatch(CLAIMS_ALONE);
        expect(itemOf(read, Mieke.skillId)?.group).not.toBe("alone");
        expect(read.progress.improved).toEqual([]);
      }
    expect(parentRead.Mieke[LAST_DAY].en.progress.youCan.kind).toBe("asked");
    expect(childItem(Mieke, LAST_DAY, Mieke.skillId)).toMatchObject({
      ...{ state: "learning", says: "Ek leer dit nog" },
    });
  });

  it("Life Skills: every right answer came after help, and it is counted so", () => {
    for (const day of PARENT_READS_ON) {
      const real = truth(Mieke, topic.animals.id, day);
      expect(real.own.right).toBe(0);
      // Fewer than one for each question: a second question comes only where one of the same idea
      // exists (src/practice/fair-twin.ts); the others end with the explanation.
      const tries = Mieke.practised.filter(
        (a) => a.topicId === topic.animals.id && a.day <= day && a.again && a.right,
      );
      expect(tries.length).toBeGreaterThanOrEqual(5);
      const item = itemOf(parentRead.Mieke[day].en, topic.animals.id);
      expect(item.answers, `day ${day}`).toEqual(real);
      expect(childItem(Mieke, day, topic.animals.id).state).not.toBe("alone");
      const { af } = parentRead.Mieke[day];
      expect(af.site.details).toContain(`0 van ${real.own.of} reg`);
    }
  });

  it("one bad afternoon is not a weakness; several, on more than one day, ask for teaching", () => {
    // Ten wrong answers in one round: too early to say (standards, section 5; mastery.ts WEAK).
    const one = parentRead.Mieke[3];
    expect(itemOf(one.en, topic.animals.id).group).toBe("unknown");
    expect(childItem(Mieke, 3, topic.animals.id).says).toBe("Ons weet nog nie");
    const three = parentRead.Mieke[17];
    expect(itemOf(three.en, topic.animals.id).group).toBe("needs");
    expect(three.af.site.details).toContain("Het nog onderrig nodig");
    // The child is only told that she is still learning it.
    expect(childItem(Mieke, 17, topic.animals.id).says).toBe("Ek leer dit nog");
  });
});

describe("Kagiso, Grade 6: Natural Sciences and Social Sciences", () => {
  it("the home invites him to what his class does, until Geography was hard on two days", () => {
    expect(Kagiso.offered.length).toBeGreaterThan(5);
    // Geography went badly on days 3 and 10: one bad round changes nothing, two do (FD-0098). Then
    // it leads, first with its lesson. That lesson's round went well enough (one of his two answers
    // without help), so the next day asks for a round without the lesson (question 533).
    for (const o of Kagiso.offered)
      expect(o).toMatchObject({
        kind: "topic",
        topicId: o.day <= 10 ? topic.dissolving.id : topic.maps.id,
        begin: o.day === 11 ? "lesson" : null,
      });
    expect(Kagiso.offered.map((o) => o.day).slice(-2)).toEqual([11, 12]);
  });

  it("'on my own' comes on the day his own new answers allow it, and not a day sooner", () => {
    for (const { day, says, may } of seen.dissolving) expect(says, `day ${day}`).toBe(may);
    const said = seen.dissolving.map((x: Reply) => x.says);
    // All of it right from the first day, and still "we don't know yet" that day.
    expect(said[0]).toBe("unknown");
    expect(said).toContain("learning");
    expect(said.at(-1)).toBe("alone");
  });

  it("Geography: right after a hint, and right after help, is counted as help", () => {
    for (const day of PARENT_READS_ON) {
      const real = truth(Kagiso, topic.maps.id, day);
      expect(real.helped.right).toBeGreaterThan(0);
      const read = parentRead.Kagiso[day].en;
      expect(itemOf(read, topic.maps.id).answers, `day ${day}`).toEqual(real);
      expect(itemOf(read, topic.maps.id).group).not.toBe("alone");
      expect(childItem(Kagiso, day, topic.maps.id).state).not.toBe("alone");
      expect(read.site.details).toContain(`${real.own.right} of ${real.own.of} right`);
      expect(read.site.details).toContain(`${real.helped.right} of ${real.helped.of} right`);
    }
    expect(itemOf(parentRead.Kagiso[3].en, topic.maps.id).group).toBe("unknown");
  });

  it("the practice test: his mark, what waits for the parent, and which questions were not new", () => {
    const { asked, metBefore, result, testId } = seen.test;
    const marked = result.answers.filter((_: Reply, i: number) => !asked[i].waits);
    for (const a of marked) expect(a.correct, `question ${a.index}`).toBe(asked[a.index].right);
    const marks = (xs: Reply[]) => xs.reduce((n, a) => n + a.marks, 0);
    const waiting = asked.filter((a: Asked) => a.waits).length;
    expect(waiting).toBeGreaterThan(0);
    const right = marks(marked.filter((a: Reply) => a.correct));
    expect(result).toMatchObject({ title: "Science test", waitingCount: waiting });
    expect([result.marksAwarded, result.marksTotal]).toEqual([right, marks(result.answers)]);
    expect(metBefore.length).toBeGreaterThan(0);

    for (const language of ["en", "af"] as const) {
      const row = {
        id: testId,
        subject: "NST",
        of: result.marksTotal,
        metBefore: metBefore.length,
      };
      const { progress } = seen.testParent[language];
      expect(progress.tests).toMatchObject([
        // What waits is not in "out of" yet: it is not lost marks.
        { ...row, marks: right, of: marks(marked), waiting },
      ]);
      expect(progress.youCan).toEqual({ kind: "check_answers", count: waiting });
      // After the parent's own marking the mark is final, and nothing more is asked.
      const after = seen.testMarked[language].progress;
      const all = right + marks(result.answers.filter((_: Reply, i: number) => asked[i].waits));
      expect(after.tests).toMatchObject([{ ...row, marks: all, waiting: 0 }]);
      expect(after.youCan.kind).not.toBe("check_answers");
    }
    const { progress: page } = seen.testMarked.en.site;
    expect(page).toContain("Latest practice test");
    const [{ marks: got, of }] = seen.testMarked.en.progress.tests;
    expect(page).toContain(`${got}/${of}`);
    expect(page).toContain(`${metBefore.length} questions in the latest test were not new`);
  });

  it("a test changes nothing on My Progress, and gives no practice answers", () => {
    const [before, after] = seen.testChangesNothing;
    expect(after).toEqual(before);
    const read = parentRead.Kagiso[LAST_DAY].en;
    expect(itemOf(read, topic.dissolving.id).answers).toEqual(truth(Kagiso, topic.dissolving.id));
    const all = [topic.dissolving, topic.maps].map((t) => truth(Kagiso, t.id));
    const sum = (which: "own" | "helped") => ({
      right: all.reduce((n, x) => n + x[which].right, 0),
      of: all.reduce((n, x) => n + x[which].of, 0),
    });
    // The totals are the questions of the bars: also those of his practice tests, where a question
    // met before is not his own new work, and an answer not marked yet is neither right nor wrong.
    const tests = [
      // The parent gave every written answer of the first test its marks.
      ...seen.test.asked.map((a: Asked) => ({
        own: !seen.test.metBefore.includes(a.questionId),
        right: a.right || a.waits,
        waits: false,
      })),
      ...seen.exam.asked.map((a: Asked) => ({ own: true, right: a.right, waits: a.waits })),
    ];
    const plus = (which: "own" | "helped") => {
      const t = tests.filter((a) => a.own === (which === "own") && !a.waits);
      const x = sum(which);
      return { right: x.right + count(t).right, of: x.of + t.length };
    };
    const waiting = tests.filter((a) => a.waits).length;
    expect(read.progress.answers).toMatchObject({ own: plus("own"), helped: plus("helped") });
    if (waiting > 0) expect(read.progress.answers.note).toContain(`${waiting} written answer`);
    else expect(read.progress.answers.note).toBeNull();
  });

  it("a practice exam in History shows as an exam, and says nothing about what he can do", () => {
    const { testId, asked, result } = seen.exam;
    expect(result.exam.title).toMatch(/\S/);
    expect(asked.length).toBeGreaterThan(0);
    expect(asked.length).toBeLessThanOrEqual(20);
    const { progress, tests } = parentRead.Kagiso[LAST_DAY].en;
    expect(tests.tests.map((t: Reply) => t.id)).toContain(testId);
    const checked = result.answers.filter((a: Reply) => a.markedBy !== "waiting");
    expect(tests.tests.find((t: Reply) => t.id === testId)).toMatchObject({
      ...{ title: result.exam.title, marks: result.marksAwarded },
      of: checked.reduce((n: number, a: Reply) => n + a.marks, 0),
      waiting: asked.filter((a: Asked) => a.waits).length,
    });
    // Never set beside the other tests, and History, never practised, has no line anywhere.
    expect(progress.tests.map((t: Reply) => t.id)).toEqual([seen.test.testId]);
    expect(progress.subjects.map((s: Reply) => s.code).sort()).toEqual(["NST", "SSG"]);
    expect(new Set(childRead.Kagiso[LAST_DAY].items.map((x: Reply) => x.id as string))).toEqual(
      new Set([topic.dissolving.id, topic.maps.id]),
    );
  });
});

describe("another family", () => {
  const parentDoors = [
    ...[parentProgressRoute, parentWeekRoute, parentMonthRoute],
    ...[parentLessonsRoute, parentTestsRoute],
  ];
  it("neither parent can open the other's child, on the phone or on the website", async () => {
    for (const [mine, theirs] of [[Zola, Vusi], ...KIDS.map((k) => [Vusi, k])]) {
      state.parentId = mine.parentId;
      const child = () => at({ childId: theirs.id });
      for (const door of parentDoors) await got(door(new Request(url), child()), 404);
      const props = () => ({ ...child(), searchParams: Promise.resolve({}) }) as never;
      for (const page of [ParentProgressPage, ProgressDetailsPage, LearningPage])
        await expect(renderPage(page(props()))).rejects.toMatchObject({
          digest: expect.stringContaining("404"),
        });
      const home = await got(parentHomeRoute(new Request(url)));
      const names = home.children.map((c: Reply) => c.nickname);
      expect(names).toContain(mine.name);
      expect(names).not.toContain(theirs.name);
    }
    const { testId } = seen.test;
    state.parentId = Vusi.parentId;
    await got(parentTestRoute(new Request(url), at({ childId: Kagiso.id, testId })), 404);
    // Not by putting the test under a child of one's own either.
    await got(parentTestRoute(new Request(url), at({ childId: Vusi.id, testId })), 404);
    await expect(
      checkTestAnswer(db, Vusi.parentId, {
        ...{ childId: Kagiso.id, testId, index: 0, ticked: [] },
      }),
    ).rejects.toThrow();
  });

  it("a child reaches no round or test of another family, and cannot sign in on its phone", async () => {
    vi.setSystemTime(FIRST_DAY + (LAST_DAY - 1) * DAY + 7 * 3_600_000);
    await signIn(Vusi);
    const { testId } = seen.test;
    const round = Kagiso.practised[0].sessionId;
    await got(testView(get(), at({ testId })), 404);
    await got(testResult(get(), at({ testId })), 404);
    await got(practiceView(get(), at({ sessionId: round })), 404);
    await signIn(Kagiso);
    await got(practiceView(get(), at({ sessionId: seen.vusiRound })), 404);
    // The right PIN, on the wrong family's phone.
    const wrongPhone = post(Vusi.deviceToken, { childId: Kagiso.id, pin: Kagiso.pin });
    expect((await loginRoute(wrongPhone)).status).toBeGreaterThanOrEqual(400);
  });

  it("the same topic, the other way round: Vusi's wrong answers are only on his own pages", async () => {
    const his = await parentReads(Vusi);
    const real = truth(Vusi, topic.dissolving.id);
    expect(real.own.right).toBe(0);
    expect(itemOf(his.en, topic.dissolving.id)).toMatchObject({ group: "unknown", answers: real });
    expect(his.en.progress.answers).toEqual(real);
    expect(his.en.progress.tests).toEqual([]);
    expect(JSON.stringify(his)).not.toContain("Kagiso");
    for (const k of KIDS) expect(JSON.stringify(parentRead[k.name])).not.toContain("Vusi");
  });
});

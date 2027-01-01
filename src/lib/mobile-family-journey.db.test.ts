/**
 * LE9.19, on the phone's server: ONE made-up family lives six weeks with the app, and every single
 * thing the children do goes through the phone's own routes (src/app/api/mobile/v1): the phone is
 * linked with a code, a child signs in with a PIN, the home names one activity, and the child does
 * it. Five children in Grades 3 to 7, two of them in Afrikaans, each with another made-up way of
 * learning (KIDS below). The e2e journey (e2e/full-journey.spec.ts) does this on the website, for
 * Grade 6 in English.
 *
 * What it holds: each child is taught what THEIR answers ask for (one explanation, a second one, a
 * grown-up, teaching again after forgetting); a skill rests after a grown-up was asked; the
 * calendar, practice test, practice exam and Homework Helper fit in with that; no answer is ever
 * sent before the child has answered; and the parent's phone area says what the website's own
 * pages say, never "alone" for a child who was only right with help.
 *
 * Only what a parent does on the website (the account, the class topic, the calendar entry) is set
 * up with the website's own functions. The clock and Math.random are fixed, so every run lives the
 * same weeks. Nothing below depends on which question was chosen.
 *
 * Invented children and software only. It is NOT evidence that the app helps real children learn.
 */
import { createRequire } from "node:module";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, parentId: "" }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
/** The parent's own sign-in on the website. No child's request ever uses it. */
vi.mock("@/lib/session", () => {
  const parent = async () => ({ userId: state.parentId, email: "", role: "parent" });
  return { getParentSession: parent, requireParent: parent };
});

import { GET as calendarRoute } from "@/app/api/mobile/v1/calendar/route";
import { GET as checkupView } from "@/app/api/mobile/v1/checkups/[sessionId]/route";
import { POST as checkupAnswer } from "@/app/api/mobile/v1/checkups/[sessionId]/answer/route";
import { POST as checkupHelp } from "@/app/api/mobile/v1/checkups/[sessionId]/help/route";
import { POST as checkupStart } from "@/app/api/mobile/v1/checkups/route";
import { GET as childrenRoute } from "@/app/api/mobile/v1/device/children/route";
import { POST as linkRoute } from "@/app/api/mobile/v1/device/link/route";
import { GET as examSubjectRoute } from "@/app/api/mobile/v1/exams/[code]/route";
import { POST as examStart } from "@/app/api/mobile/v1/exams/route";
import { POST as homeworkAsk } from "@/app/api/mobile/v1/homework/route";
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
import { GET as testView } from "@/app/api/mobile/v1/tests/[testId]/route";
import { POST as testAnswer } from "@/app/api/mobile/v1/tests/[testId]/answer/route";
import { GET as testResult } from "@/app/api/mobile/v1/tests/[testId]/result/route";
import { GET as testsRoute, POST as testStart } from "@/app/api/mobile/v1/tests/route";
import LearningPage from "@/app/account/children/[childId]/learning/page";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { countedOf, type Counted } from "@/dashboard/day-work";
import { evidenceLines } from "@/i18n/parent/evidence";
import { parentProgress } from "@/dashboard/parent-progress";
import { parentMonth, parentWeek } from "@/dashboard/parent-week";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import type { DxQuestion } from "@/diagnosis/generators";
import { scriptedTestAnswer } from "@/exams/practice-test";
import { createEvent } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { createLinkCode } from "@/lib/phone-link";
import { seededRng } from "@/practice/numbers";
import { scriptedAnswer } from "@/practice/session";

const { CHECKS } = createRequire(import.meta.url)("../../mobile/parentView.cjs") as {
  CHECKS: Record<string, (d: unknown) => unknown>;
};
const db = testDb();
state.db = db;

// ─── The made-up family ───

type Met = {
  /** The explanations of the skill the child has read on the phone. */
  read: Set<1 | 2>;
  /** Help is on the screen: a hint, a worked example, or a try after a wrong first answer. */
  helped: boolean;
  /** Forgotten: until the skill is explained again. */
  lost: boolean;
};
type Answered = { day: number; where: string; skill: string; helped: boolean; right: boolean };
type Kid = {
  name: string;
  grade: number;
  language: "en" | "af";
  pin: string;
  skill: string;
  /** The child's made-up rule: right on this skill now? On every other skill always right. */
  knows: (m: Met) => boolean;
  id: string;
  topicId: string;
  skillId: string;
  met: Met;
  /** The explanations of the skill, in the order the phone gave them. */
  taught: { day: number; explanation: 1 | 2 }[];
  /** Every answer, as the child gave it: the truth the parent's pages are held against. */
  answered: Answered[];
  /** What the phone's home offered, day by day. */
  offered: {
    day: number;
    kind: string;
    skill: string | null;
    topicId: string | null;
    begin: string | null;
  }[];
  /** How each teaching sitting on the skill ended, as the phone said it. */
  ends: { day: number; memoryAsked: boolean; finished: string | null; howItWent: string | null }[];
};
const kid = (k: Pick<Kid, "name" | "grade" | "language" | "pin" | "skill" | "knows">): Kid => ({
  ...k,
  id: "",
  topicId: "",
  skillId: "",
  met: { read: new Set(), helped: false, lost: false },
  taught: [],
  answered: [],
  offered: [],
  ends: [],
});

/** Understands after the first explanation. */
const Thabo = kid({
  ...{ name: "Thabo", grade: 3, language: "en", pin: "1357", skill: "ADD3-TO400" },
  knows: (m) => m.read.has(1),
});
/** Does not understand the first explanation; the second one helps. */
const Anika = kid({
  ...{ name: "Anika", grade: 4, language: "af", pin: "2468", skill: "DIV4-2BY1" },
  knows: (m) => m.read.has(2),
});
/** Does not get there on the app's teaching. */
const Lwazi = kid({
  ...{ name: "Lwazi", grade: 5, language: "en", pin: "8642", skill: "FRA5-OFNUM" },
  knows: () => false,
});
/** Right only when help came first. */
const Pieter = kid({
  ...{ name: "Pieter", grade: 6, language: "af", pin: "9753", skill: "DEC6-COMPARE" },
  knows: (m) => m.helped,
});
/** Understands at once, has forgotten it at the first memory check, and learns it again. */
const Naledi = kid({
  ...{ name: "Naledi", grade: 7, language: "en", pin: "7531", skill: "FUN7-RULE" },
  knows: (m) => m.read.size > 0 && !m.lost,
});
const KIDS = [Thabo, Anika, Lwazi, Pieter, Naledi];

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
const at = <T>(params: T) => ({ params: Promise.resolve(params) });
/** What the phone got back. Its fields are read as the app reads them: without types. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Reply = any;
async function got(r: Response | Promise<Response>, ...statuses: number[]): Promise<Reply> {
  const response = await r;
  const body = await response.json();
  expect(statuses.length ? statuses : [200, 201], JSON.stringify(body)).toContain(response.status);
  return body;
}

let deviceToken = "";
/** Each child's own session on the family's phone, from today's PIN. */
let token = "";
const get = (query = "") =>
  new Request(url + query, { headers: { authorization: `Bearer ${token}` } });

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
const dateOf = (day: number) =>
  new Date(FIRST_DAY + (day - 1) * DAY).toISOString().slice(0, 10) as string;
const minutesLater = (n: number) => vi.setSystemTime(Date.now() + n * 60_000);
const at15 = (day: number, minutes = 0) => {
  today = day;
  vi.setSystemTime(FIRST_DAY + (day - 1) * DAY + minutes * 60_000);
};

function keysOf(v: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(v)) for (const x of v) keysOf(x, out);
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) {
      out.add(k);
      keysOf(x, out);
    }
  return out;
}
/** Would give away an answer, the marking, or why the Brain chose something. */
const SECRET =
  /^(answer|correct|correctAnswer|right|workedStep|wrong|plan|mark|memo|accept|points|facts|tutor|misconception\w*|why|resting|excluded)$/;
/**
 * The question still open on the screen: neither its answer nor its working was sent. (A worked
 * example, and the first question once its twin is asked, are finished with and may be explained.)
 */
function keepsItsAnswer(v: Reply, workedStep?: string) {
  const open = [v.current, v.help?.step === "twin" ? v.help.twin : v.help];
  expect([...keysOf(open)].filter((k) => SECRET.test(k))).toEqual([]);
  if (workedStep)
    expect(JSON.stringify(open)).not.toContain(JSON.stringify(workedStep).slice(1, -1));
}

/** Common English words that an Afrikaans sentence never has. */
const ENGLISH = /\b(the|and|you|your|which|what|how many|with|from|each)\b/i;
/** What an Afrikaans child reads is Afrikaans. */
function inChildsLanguage(k: Kid, ...texts: (string | null | undefined)[]) {
  if (k.language === "af") for (const t of texts) expect(t ?? "").not.toMatch(ENGLISH);
}

type Item = { q: DxQuestion; skillId?: string; skillCode?: string };
type StoredPlan = { items: Item[]; pending?: { twin?: { q: DxQuestion } } };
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
  const near =
    q.type === "numeric"
      ? [1, 2, 3, 5, 7].map((d) => String(Number(q.answer) + d))
      : ["1/97", "1/89", "1/83"];
  return { answer: near.find((x) => !coded(x))! };
}

const skillCodes = new Map<string, string>();

/** Would the child get this right now? Kept in the child's own list, the truth of these weeks. */
function decides(k: Kid, skill: string, helped: boolean, where: string) {
  let right = true;
  if (skill === k.skill) {
    if (k === Naledi && where === "memory" && k.taught.length === 1) k.met.lost = true;
    right = k.knows({ ...k.met, helped });
  }
  k.answered.push({ day: today, where, skill, helped, right });
  return right;
}

const CHECKUP = { view: checkupView, answer: checkupAnswer, help: checkupHelp, lesson: null };
const JOURNEY = {
  ...{ view: journeyView, answer: journeyAnswer, help: journeyHelp, lesson: journeyLesson },
};
/** One check-up, teaching sitting or practice to its end, as the phone does it. */
async function sitting(k: Kid, sessionId: string, door: typeof CHECKUP | typeof JOURNEY) {
  const s = () => at({ sessionId });
  let memoryAsked = false;
  for (let guard = 0; guard < 120; guard++) {
    const v = await got(door.view(get(), s()));
    if (v.completed) return { end: v.end, memoryAsked };
    if (v.lessonExplanation) {
      // The explanation the server asked for, whole, in the child's own language.
      expect(v).toMatchObject({ current: null, scene: null });
      expect(v.lesson).toMatchObject({ explanation: v.lessonExplanation, english: false });
      expect(v.lesson.steps.length).toBeGreaterThan(1);
      inChildsLanguage(k, v.lesson.title, ...v.lesson.steps.map((x: Reply) => x.text));
      if (v.lesson.skillId === k.skillId) {
        k.taught.push({ day: today, explanation: v.lessonExplanation });
        k.met.read.add(v.lessonExplanation);
        k.met.lost = false;
      }
      // Questions wait until it is read.
      const early = { index: v.index, answer: "1" };
      expect(await got(door.answer(post(token, early), s()), 409)).toEqual({
        error: "lesson_first",
      });
      await got(door.lesson!(post(token, { explanation: v.lessonExplanation }), s()));
      continue;
    }
    const plan = await planOf(sessionId);
    const { q, skillId, skillCode } = plan.items[v.index];
    // A teaching sitting may also ask about an earlier skill (a step back): its own skill counts.
    const skill = skillCode ?? skillCodes.get(skillId!)!;
    const asked = v.help?.step === "twin" ? plan.pending!.twin!.q : q;
    keepsItsAnswer(v, asked.workedStep);
    if (v.help) {
      // Another try with help on the screen, or "Show me the answer".
      const right = skill !== k.skill || k.knows({ ...k.met, helped: true });
      const does = right ? { answer: asked.answer } : { gaveUp: true };
      if (right) k.answered.push({ day: today, where: "help", skill, helped: true, right });
      const r = await got(
        door.help(post(token, { index: v.index, step: v.help.step, ...does }), s()),
      );
      // Only now is it explained.
      expect(r.explained.correctAnswer).not.toBe("");
      continue;
    }
    inChildsLanguage(k, v.current.prompt, v.current.hint);
    if (v.mode === "memory") memoryAsked = true;
    const helped = !!v.current.hint || !!v.example;
    const right = decides(k, skill, helped, v.mode ?? v.kind);
    const answer = right ? { answer: q.answer } : wrongTo(q);
    const hint = v.current.hint ? { hintShown: true } : {};
    const r = await got(door.answer(post(token, { index: v.index, ...answer, ...hint }), s()));
    // Right or wrong is said only where the screen says it will be, and with help still to come
    // the answer itself stays on the server.
    if (r.help)
      expect(r.feedback).toMatchObject({ correct: false, correctAnswer: "", workedStep: "" });
    else if (v.feedback !== true) expect(r.feedback).toBeNull();
    else expect(r.feedback.correct).toBe(right);
  }
  throw new Error("the sitting did not end");
}

/** How the home's round begins (mobile/LiveTutor.js): its lesson, the memory challenge, or neither. */
type Begin = { begin?: "lesson" | "memory"; subjectCode: string };
const startAs = (topicId: string, b?: Begin) =>
  b?.begin === "memory"
    ? practiceMemory(post(token, { subjectCode: b.subjectCode }))
    : practiceStart(post(token, { topicId, ...(b?.begin === "lesson" && { lesson: true }) }));

/** An ordinary practice round on a topic, to its end. After a wrong answer: "Show me the answer". */
async function round(k: Kid, topicId: string, begin?: Begin) {
  const { sessionId } = await got(startAs(topicId, begin));
  const s = () => at({ sessionId });
  for (let guard = 0; guard < 60; guard++) {
    const v = await got(practiceView(get(), s()));
    if (v.help) {
      keepsItsAnswer(v);
      await got(
        practiceHelp(post(token, { index: v.index, step: v.help.step, gaveUp: true }), s()),
      );
      continue;
    }
    if (v.completed) return;
    keepsItsAnswer(v);
    inChildsLanguage(k, v.current.prompt);
    // The phone opens the lesson by itself where the server says so (LivePractice.js).
    if (v.startWithTutor) await got(practiceExample(post(token, {}), s()));
    const helped = !!v.startWithTutor;
    const { objectiveId } = (await planOf(sessionId)).items[v.index] as { objectiveId?: string };
    const about = await db.objective.findUniqueOrThrow({ where: { id: objectiveId } });
    const skill = about.topicId === k.topicId ? k.skill : "another topic";
    const right = decides(k, skill, helped, "round");
    const answer = await scriptedAnswer(db, sessionId, v.index, right);
    const r = await got(
      practiceAnswer(post(token, { index: v.index, answer, hintShown: false }), s()),
    );
    expect(r.correct).toBe(right);
    if (r.help) expect([r.correctAnswer, r.workedStep]).toEqual(["", ""]);
  }
  throw new Error("the round did not end");
}

/** Opens what the home offers and does it. False when the home offers nothing now. */
async function doNext(k: Kid) {
  const { next, board, skillName } = await got(nextRoute(get()));
  expect([...keysOf(next)].filter((x) => SECRET.test(x))).toEqual([]);
  for (const x of [board.title, board.line, board.action]) expect(x).toMatch(/\S/);
  inChildsLanguage(k, board.title, board.line, board.action, skillName);
  const skill = next.skillId
    ? await db.diagnosticSkill.findUniqueOrThrow({ where: { id: next.skillId } })
    : null;
  if (skill) expect(skillName).toBe(k.language === "af" ? skill.childNameAf : skill.childName);
  const offer = { day: today, kind: next.kind, skill: skill?.code ?? null };
  k.offered.push({ ...offer, topicId: next.topicId ?? null, begin: next.begin ?? null });
  switch (next.kind) {
    case "none":
      return false;
    case "checkup": {
      const s = await got(checkupStart(post(token, { topicId: next.topicId })));
      await sitting(k, s.sessionId, CHECKUP);
      break;
    }
    case "journey":
    case "practice": {
      const start = next.kind === "journey" ? journeyStart : journeyExtra;
      const s = await got(start(post(token, { skillId: next.skillId })));
      const { end, memoryAsked } = await sitting(k, s.sessionId, JOURNEY);
      if (next.kind === "journey" && skill!.code === k.skill)
        k.ends.push({ day: today, memoryAsked, finished: end.finished, howItWent: end.howItWent });
      break;
    }
    case "topic":
      await round(k, next.topicId, next);
      break;
    default:
      // A new kind of invitation must be lived too, never passed over.
      throw new Error(`the home offered something this family does not know: ${next.kind}`);
  }
  minutesLater(4);
  return true;
}

/** A child's afternoon: signs in with the PIN, does at most three things the home offers. */
async function afternoon(k: Kid) {
  const r = await got(loginRoute(post(deviceToken, { childId: k.id, pin: k.pin })));
  token = r.sessionToken;
  for (let n = 0; n < 3; n++) if (!(await doNext(k))) break;
}

// ─── What the parent reads ───

const FORBIDDEN =
  /\d ?%|per ?cent|persent|master|bemeester|diagnos|struggl|sukkel|lazy|\blui\b|behind|agter|fail|undefined|\bNaN\b/i;
/** Two Grade 6 topics, and two parts of a topic (part-names.ts), have the word in their own name. */
const TOPIC_NAMES =
  /Fractions(, decimals)? and percentages|Breuke(, desimale)? en persentasies|Percentages of an amount|Persentasies van 'n bedrag/g;
/** "Can do it without help", in the parent area's own words. The "not yet" sentences differ. */
const CLAIMS_ALONE =
  /can do this without help|did (this|it) without help|used this without help|still do it without help|questions right alone|kan dit sonder hulp doen|(het|kon) .{0,40}(dit|steeds) (ook )?sonder hulp (gedoen|gebruik|doen)/;

const words = (html: string) =>
  html
    .replace(/<!--.*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ");
const plain = (s: string) => s.replace(/\s+/g, " ");

type Read = { day: number; en: Reply; af: Reply };
const reads = new Map<string, Read[]>();
/** The parent opens the phone's pages for this child, in both languages, beside the website. */
async function parentReads(k: Kid) {
  const found: Record<string, Reply> = {};
  for (const language of ["en", "af"] as const) {
    const ask = () => new Request(`${url}?language=${language}`);
    const child = () => at({ childId: k.id });
    const page = {
      progress: await got(parentProgressRoute(ask(), child())),
      week: await got(parentWeekRoute(ask(), child())),
      month: await got(parentMonthRoute(ask(), child())),
      lessons: await got(parentLessonsRoute(ask(), child())),
      tests: await got(parentTestsRoute(ask(), child())),
    };
    for (const [name, reply] of Object.entries(page)) {
      expect(() => CHECKS[name](reply), `${k.name} ${name} ${language}`).not.toThrow();
      const said = JSON.stringify(reply).replaceAll('"purpose":"diagnose"', "");
      expect(said.replace(TOPIC_NAMES, ""), `${k.name} ${name}`).not.toMatch(FORBIDDEN);
    }

    // The same facts as the website: its numbers…
    const o = { language, allowDraftContent: true, teachingEngine: true };
    const web = await parentProgress(db, state.parentId, k.id, o);
    const { progress, week, month } = page;
    const asSent = ({ unmarked, after, kinds, ...x }: Counted) => ({
      ...x,
      kinds: evidenceLines({ unmarked, kinds, ...x }, language),
      after: after ? expect.any(String) : null,
      note: unmarked ? expect.any(String) : null,
    });
    expect(progress.answers).toEqual(asSent(countedOf(web.work)));
    const groups = (xs: Reply[]) => xs.flatMap((s) => s.items.map((x: Reply) => [x.id, x.group]));
    expect(groups(progress.subjects)).toEqual(groups(web.subjects));
    const states = (xs: Reply[]) => xs.map((j) => [j.label, j.status]);
    expect(states(progress.journeys)).toEqual(states(web.journeys));
    expect([progress.youCan.kind, progress.next.kind]).toEqual([web.youCan.kind, web.next.kind]);
    for (const [phone, site] of [
      [week, await parentWeek(db, state.parentId, k.id, o)],
      [month, await parentMonth(db, state.parentId, k.id, o)],
    ] as const) {
      expect([phone.from, phone.to, phone.sessions]).toEqual([site.from, site.to, site.sessions]);
      expect(phone.answers).toEqual(asSent(site.counted));
    }
    // …and, sentence by sentence, the words of its real "What Wraggies knows" page.
    const props = { ...child(), searchParams: Promise.resolve({ lang: language }) };
    const site = words(await renderPage(LearningPage(props as never)));
    for (const l of page.lessons.lessons)
      for (const line of [l.about, l.status, l.practice, ...l.timeline.map((t: Reply) => t.text)])
        expect(site, `${k.name} ${language}`).toContain(plain(line));

    // Never more "alone" than the child really did: held against the child's own list.
    const { own, helped } = progress.answers;
    // The bars count the questions of a practice test too: there is no help in one.
    const alone = [
      ...k.answered.filter((a) => !a.helped),
      ...inTests.filter((a) => a.kid === k.name),
    ];
    expect(own.of).toBeLessThanOrEqual(alone.length);
    expect(own.right).toBeLessThanOrEqual(alone.filter((a) => a.right).length);
    // Right with help: a question met with help first, or another try after help (told apart).
    expect(helped.right + countedOf(web.work).after).toBeGreaterThanOrEqual(
      k.answered.filter((a) => a.where === "help" && a.right).length,
    );
    found[language] = page;
  }
  reads.set(k.name, [
    ...(reads.get(k.name) ?? []),
    { day: today, en: found.en, af: found.af } as Read,
  ]);
}
const readOn = (k: Kid, day: number) => reads.get(k.name)!.find((r) => r.day === day)!;
const saidOn = (k: Kid, day: number, language: "en" | "af") => {
  const { lessons, progress } = readOn(k, day)[language];
  return JSON.stringify([lessons.lessons, progress.journeys]);
};

/** The child's own "My progress" on the phone. */
async function childReads(k: Kid) {
  const r = await got(loginRoute(post(deviceToken, { childId: k.id, pin: k.pin })));
  token = r.sessionToken;
  const own = await got(progressRoute(get()));
  expect(JSON.stringify(own).replace(TOPIC_NAMES, "")).not.toMatch(/\d ?%|percent|persent/i);
  seen[`own${k.name}`] = own;
}

// ─── The six weeks ───

const PARENT_READS_ON = [12, 26, LAST_DAY];
/** Things that happen once, after that child's own afternoon. */
const HAPPENS: { day: number; kid: Kid; what: () => Promise<void> }[] = [];
const seen: Record<string, Reply> = {};

async function recordTest(k: Kid, title: string, day: number) {
  const input = {
    ...{ kind: "test" as const, title, date: dateOf(day) },
    ...{ subjectCode: "MATH", topicIds: [k.topicId] },
  };
  return (await createEvent(db, state.parentId, k.id, input, { allowDraftContent: true }))[0];
}

/** Takes a practice test through the phone. `wrongOn`: the questions answered wrong. */
/** What each child answered in practice tests, by the test's own list. */
const inTests: { kid: string; right: boolean }[] = [];
async function takeTest(k: Kid, testId: string, wrongOn: number[], during?: () => Promise<void>) {
  const t = () => at({ testId });
  for (let index = 0; index < 100; index++) {
    const v = await got(testView(get(), t()));
    if (v.completed || !v.current) return got(testResult(get(), t()));
    keepsItsAnswer(v);
    inChildsLanguage(k, v.current.prompt);
    // No result before the end.
    expect(await got(testResult(get(), t()), 404)).toEqual({ error: "not_finished" });
    if (index === 1) await during?.();
    const answer = await scriptedTestAnswer(db, testId, index, !wrongOn.includes(index));
    const r = await got(testAnswer(post(token, { index, answer }), t()));
    inTests.push({ kid: k.name, right: !wrongOn.includes(index) });
    // Thanks, and nothing about right or wrong.
    expect(Object.keys(r).sort()).toEqual(["finished", "replayed", "version"]);
  }
  throw new Error("the test did not end");
}

HAPPENS.push(
  {
    // Homework, on a day with nothing open: an example of the kind, never the child's own answer.
    day: 11,
    kid: Thabo,
    what: async () => {
      const kept = () => Promise.all([db.attempt.count(), db.practiceSession.count()]);
      const before = await kept();
      const ask = (body: object) => got(homeworkAsk(post(token, { sum: "124 + 137", ...body })));
      const read = await ask({ do: "read" });
      const example = await ask({ do: "example" });
      const wrong = await ask({ do: "answer", answer: "251", tries: 0 });
      const right = await ask({ do: "answer", answer: "261", tries: 1 });
      seen.homework = { read, example, wrong, right, kept: [before, await kept()] };
    },
  },
  {
    day: 15,
    kid: Anika,
    what: async () => {
      seen.eventId = await recordTest(Anika, "Wiskundetoets", 24);
      seen.calendar = await got(calendarRoute(get()));
      seen.testWeek = await got(calendarRoute(get(`?week=${dateOf(22)}`)));
    },
  },
  {
    // The practice test for the recorded test; homework help waits while it is open.
    day: 22,
    kid: Anika,
    what: async () => {
      const homework = () => got(homeworkAsk(post(token, { do: "read", sum: "96 ÷ 4" })));
      const { tests } = await got(testsRoute(get()));
      seen.offered = tests.find((t: Reply) => t.eventId === seen.eventId);
      const s = await got(testStart(post(token, { eventId: seen.eventId })), 201);
      seen.testResult = await takeTest(Anika, s.testId, [0], async () => {
        seen.homeworkDuring = await homework();
      });
      seen.homeworkAfter = await homework();
    },
  },
  {
    // A test is recorded on the very topic that rests after a grown-up was asked.
    day: 17,
    kid: Lwazi,
    what: async () => {
      const eventId = await recordTest(Lwazi, "Fractions test", 25);
      const { tests } = await got(testsRoute(get()));
      seen.restingTest = tests.find((t: Reply) => t.eventId === eventId);
      await got(testStart(post(token, { eventId })), 404);
      seen.restingTopics = await got(examSubjectRoute(get(), at({ code: "MATH" })));
    },
  },
  {
    // A whole practice exam while decimals rest: the exam does not ask about them.
    day: 17,
    kid: Pieter,
    what: async () => {
      const s = await got(examStart(post(token, { subjectCode: "MATH", examTerm: 2 })), 201);
      seen.exam = await takeTest(Pieter, s.testId, [0, 1]);
      const { plan } = await db.practiceTest.findUniqueOrThrow({ where: { id: s.testId } });
      seen.examTopics = (plan as { items: { topicId: string }[] }).items.map((i) => i.topicId);
    },
  },
);

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  for (const x of await db.diagnosticSkill.findMany({ select: { id: true, code: true } }))
    skillCodes.set(x.id, x.code);
  const switches = {
    // Teaching in Grades 3, 4, 5 and 7 needs the engine version "v4.4", a switch that is off by
    // default and refused in production, like the homepage and the parent area.
    ...{ RETEACH_V44: "true", TEACHING_ENGINE: "true", INTELLIGENT_HOME: "true" },
    ...{ MOBILE_PARENT_AREA: "true", ALLOW_DRAFT_CONTENT: "true" },
    ...{ TEACHING_V45: "false", B51_SLICE1: "false", B51_TRANSFER: "false" },
  };
  for (const [name, on] of Object.entries(switches)) vi.stubEnv(name, on);
  resetConfigForTests();
  vi.useFakeTimers({ toFake: ["Date"], now: FIRST_DAY - DAY });

  // On the website: the account, the children, what the class does now, and a code for the phone.
  const parent = await db.user.create({
    data: { email: "phone-family@example.test", emailVerified: true },
  });
  state.parentId = parent.id;
  await giveAccountConsent(db, parent.id);
  for (const k of KIDS) {
    const { name: nickname, grade: gradeNumber, language, pin } = k;
    const about = { nickname, gradeNumber, language, homeLanguage: language, pin };
    k.id = (await createChild(db, parent.id, { ...about, avatarKey: "lion", consent: true })).id;
    const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { code: k.skill } });
    Object.assign(k, { topicId: skill.topicId, skillId: skill.id });
    const opts = { gradeNumber, homeLanguage: language, allowDraftContent: true };
    expect(await setClassTopic(db, k.id, skill.topicId, opts)).toBe(true);
  }
  const code = await createLinkCode(
    db,
    parent.id,
    KIDS.map((k) => k.id),
  );
  if (!code.ok) throw new Error(code.reason);

  // On the phone: linked once, then everything the family lives.
  deviceToken = (await got(linkRoute(post(null, { code: code.code })))).deviceToken;
  token = deviceToken;
  const { children } = await got(childrenRoute(get()));
  expect(children.map((c: Reply) => c.nickname).sort()).toEqual(KIDS.map((k) => k.name).sort());
  const nobody = { childId: Thabo.id, pin: "0000" };
  expect(await got(loginRoute(post(deviceToken, nobody)), 401)).toMatchObject({
    error: "wrong_pin",
  });

  for (let day = 1; day <= LAST_DAY; day++) {
    if (day % 7 === 6 || day % 7 === 0) continue; // weekends off
    for (const [i, k] of KIDS.entries()) {
      at15(day, i * 30);
      vi.spyOn(Math, "random").mockImplementation(seededRng(1000 * (i + 1) + day));
      await afternoon(k);
      for (const h of HAPPENS) if (h.day === day && h.kid === k) await h.what();
    }
    if (PARENT_READS_ON.includes(day)) {
      at15(day, 5 * 60);
      for (const k of KIDS) await parentReads(k);
      for (const k of KIDS) await childReads(k);
      seen[`home${day}`] = await got(parentHomeRoute(new Request(url)));
    }
  }
  for (let day = LAST_DAY + 1; day <= RESTED_UNTIL; day++) {
    if (day % 7 === 6 || day % 7 === 0) continue;
    at15(day);
    vi.spyOn(Math, "random").mockImplementation(seededRng(1000 + day));
    for (const [i, k] of [Lwazi, Pieter].entries()) {
      at15(day, i * 30);
      await afternoon(k);
    }
  }
  for (const k of [Lwazi, Pieter]) await parentReads(k);
}, 600_000);
afterAll(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  resetConfigForTests();
  await db.$disconnect();
});

// ─── What must have happened ───

const explanations = (k: Kid) => k.taught.map((t) => t.explanation);
const memoryDays = (k: Kid) => k.ends.filter((e) => e.memoryAsked).map((e) => e.day);
const askedOn = (k: Kid) => k.ends.filter((e) => e.finished === "grown-up").map((e) => e.day);
/** Every answer on the child's own hard skill. */
const onSkill = (k: Kid, where?: string) =>
  k.answered.filter((a) => a.skill === k.skill && (!where || a.where === where));
/** These two children's lessons are read once the grown-up was asked the second time. */
const lessonsOf = (k: Kid, language: "en" | "af") =>
  readOn(k, k === Lwazi || k === Pieter ? RESTED_UNTIL : LAST_DAY)[language].lessons.lessons;
const told = (k: Kid, language: "en" | "af" = "en"): string[] =>
  lessonsOf(k, language).flatMap((l: Reply) => l.timeline.map((t: Reply) => t.text));

describe("Thabo, Grade 3: understands after the first explanation", () => {
  it("is explained once, shows it alone, and it is still there after a week and three weeks", () => {
    // Nothing is taught before a check-up showed the gap, and only wrong answers show one.
    const firstLesson = Thabo.taught[0].day;
    const before = onSkill(Thabo, "checkup").filter((a) => a.day <= firstLesson);
    expect(new Set(before.map((a) => a.day)).size).toBeGreaterThan(1);
    expect(before.every((a) => !a.right)).toBe(true);

    expect(explanations(Thabo)).toEqual([1]);
    const [week, threeWeeks, ...more] = memoryDays(Thabo);
    expect(more).toEqual([]);
    expect(week - firstLesson).toBeGreaterThan(7);
    expect(threeWeeks - week).toBe(14);
    expect(Thabo.ends.at(-1)).toMatchObject({ day: threeWeeks, finished: "alone" });
    expect(askedOn(Thabo)).toEqual([]);
  });

  it("the parent reads that it is learnt, but not before the last check", () => {
    const done = "Thabo can do this without help, and it was still there at the later checks.";
    expect(saidOn(Thabo, 12, "en")).toContain("Now we wait, to see whether it stays.");
    expect(saidOn(Thabo, 12, "en")).not.toContain(done);
    expect(saidOn(Thabo, 26, "en")).not.toContain(done);
    expect(saidOn(Thabo, LAST_DAY, "en")).toContain(done);
    expect(told(Thabo).at(-1)).toContain("At the three-week check");
  });

  it("homework: an example with other numbers, a hint after a mistake, and nothing is kept", () => {
    const { read, example, wrong, right, kept } = seen.homework;
    expect(read).toMatchObject({ ok: true, shown: "124 + 137" });
    expect(example.ok).toBe(true);
    // Neither this child's sum nor its answer, not even in the steps.
    expect(JSON.stringify([example.prompt, example.steps])).not.toMatch(/\b(124|137|261)\b/);
    expect(wrong).toMatchObject({ status: "wrong", finished: false, show: null });
    expect(JSON.stringify(wrong)).not.toContain("261");
    expect(right).toMatchObject({ status: "right", finished: true });
    expect(kept[1]).toEqual(kept[0]);
  });
});

describe("Anika, Grade 4, in Afrikaans: needs the second explanation", () => {
  it("is explained another way after the first did not work, and then learns it", () => {
    expect(explanations(Anika)).toEqual([1, 2]);
    const [first, second] = Anika.taught;
    // It was the wrong answers in between that brought the other way.
    const between = Anika.ends.filter((e) => e.day >= first.day && e.day < second.day);
    expect(between.map((e) => e.howItWent)).toEqual(["not-yet", "another-way"]);
    expect(memoryDays(Anika)).toHaveLength(2);
    expect(Anika.ends.at(-1)).toMatchObject({ finished: "alone" });
    expect(askedOn(Anika)).toEqual([]);
  });

  it("the parent reads it in Afrikaans too, without a claim about which explanation helped", () => {
    expect(saidOn(Anika, LAST_DAY, "af")).toContain(
      "Anika kan dit sonder hulp doen, en dit was by die latere toetse nog daar.",
    );
    const story = told(Anika, "af");
    expect(story[0]).toMatch(/^Die eerste verduideliking het nie vir Anika gewerk nie/);
    expect(story[1]).toMatch(/Ons kan nie sê watter verduideliking die verskil gemaak het nie/);
  });

  it("her test is on her calendar, with study days before it and a practice test", () => {
    const testDay = seen.testWeek.days.find((d: Reply) => d.day === dateOf(24));
    expect(testDay.events).toMatchObject([{ id: seen.eventId, title: "Wiskundetoets" }]);
    expect(seen.calendar.study).toMatchObject({ eventId: seen.eventId, testDay: dateOf(24) });
    const planned = seen.calendar.days.filter((d: Reply) => d.suggested.length);
    expect(planned.length).toBeGreaterThan(0);
    for (const d of planned) expect(d.day < dateOf(24)).toBe(true);
    // And her home then invites her to practise for it, up to the day itself.
    const practised = Anika.offered.filter((o) => o.kind === "topic");
    // (Recorded on day 15. In her first days she also practises other topics, just after their
    // first check-up: #143.)
    const before = practised.filter((o) => o.day > 15 && o.day <= 24);
    expect(before.length).toBeGreaterThan(0);
    for (const o of before) expect(o.topicId, `day ${o.day}`).toBe(Anika.topicId);
    // After the test she is not sent back to a topic she has finished: her home goes on. Only a
    // memory challenge, which looks back at a whole subject, may ask about it again (FD-0098).
    for (const o of practised.filter((x) => x.day > 24 && x.begin !== "memory"))
      expect(o.topicId, `day ${o.day}`).not.toBe(Anika.topicId);
    expect(seen.offered).toMatchObject({ canPractise: true, day: dateOf(24) });
  });

  it("the practice test counts the one wrong answer, and explains only at the end", () => {
    const { correct, total, answers, title } = seen.testResult;
    expect([title, correct]).toEqual(["Wiskundetoets", total - 1]);
    const wrong = answers.filter((a: Reply) => a.correct === false);
    expect(wrong).toHaveLength(1);
    expect(wrong[0]).toMatchObject({ index: 0 });
    expect(wrong[0].right).toMatch(/\S/);
    for (const language of ["en", "af"] as const)
      expect(readOn(Anika, 26)[language].tests.tests).toMatchObject([
        { title: "Wiskundetoets", marks: total - 1, of: total },
      ]);
  });

  it("Homework Helper waits while the test is open, and helps again after it", () => {
    // It says what is open, and gives the way back to exactly that test.
    expect(seen.homeworkDuring).toMatchObject({ ok: false, open: { kind: "test" } });
    expect(seen.homeworkDuring.say).toMatch(/^Jy het nog ’n toets oop/);
    expect(seen.homeworkDuring.open.label).toMatch(/^Maak dit nou klaar: nog \d+ vra/);
    expect(seen.homeworkAfter).toMatchObject({ ok: true, shown: "96 ÷ 4" });
  });
});

/** What holds for a child the app could not help: both explanations, a grown-up, rest, again. */
function restsAndIsTaughtAgain(k: Kid) {
  expect(explanations(k)).toEqual([1, 2, 1, 2]);
  const [asked, askedAgain, ...more] = askedOn(k);
  expect(more).toEqual([]);
  // Both explanations came before a grown-up was asked, each time.
  expect(k.taught[1].day).toBeLessThan(asked);
  // The rest is the approved 14 days: no lesson, practice or round on the skill, and since
  // decision #95 no check-up question about it either.
  const back = k.taught[2].day;
  expect(back - asked).toBeGreaterThanOrEqual(14);
  const resting = (day: number) => day > asked && day < asked + 14;
  expect(onSkill(k).filter((a) => resting(a.day))).toEqual([]);
  const offers = k.offered.filter((o) => resting(o.day));
  expect(offers.filter((o) => o.skill === k.skill)).toEqual([]);
  expect(offers.filter((o) => o.kind === "topic" && o.topicId === k.topicId)).toEqual([]);
  // The child is not left without anything to do: other work goes on.
  expect(offers.filter((o) => o.kind !== "none").length).toBeGreaterThan(0);
  expect(k.taught[3].day).toBeLessThan(askedAgain);
  expect(memoryDays(k)).toEqual([]);
  expect(k.ends.filter((e) => e.howItWent === "alone" || e.finished === "alone")).toEqual([]);

  for (const day of PARENT_READS_ON)
    for (const language of ["en", "af"] as const) {
      const { progress } = readOn(k, day)[language];
      expect(progress.youCan.kind, `day ${day}`).toBe("asked");
      expect(saidOn(k, day, language)).not.toMatch(CLAIMS_ALONE);
    }
  for (const { asked: request } of lessonsOf(k, "en")) {
    expect(request.text).toContain(`${k.name} can't yet do it without help`);
    expect(request.text).toContain("A chat with the teacher, or doing it together, could help.");
  }
  const onHome = seen[`home${LAST_DAY}`].children.find((c: Reply) => c.id === k.id);
  expect(onHome.learning.youCan.kind).toBe("asked");
}

describe("Lwazi, Grade 5: does not get there on the app's teaching", () => {
  it("hears both explanations, then a grown-up is asked; it rests, and is taught again", () => {
    expect(onSkill(Lwazi).some((a) => a.right)).toBe(false);
    restsAndIsTaughtAgain(Lwazi);
    // An earlier skill was looked at before the grown-up was asked, and it was not the reason.
    expect(told(Lwazi).filter((t) => t.startsWith("We checked an earlier step"))).toHaveLength(2);
  });

  it("a test on the resting topic is no way round the rest", () => {
    expect(seen.restingTest).toMatchObject({ title: "Fractions test", canPractise: false });
    const topics = seen.restingTopics.terms.flatMap((t: Reply) => t.topics);
    expect(topics.length).toBeGreaterThan(3);
    expect(topics.map((t: Reply) => t.id)).not.toContain(Lwazi.topicId);
  });
});

describe("Pieter, Grade 6, in Afrikaans: right only with help", () => {
  it("gets answers right with help, never alone, and a grown-up is asked", () => {
    expect(onSkill(Pieter, "help").some((a) => a.right)).toBe(true);
    expect(onSkill(Pieter).filter((a) => a.right && !a.helped)).toEqual([]);
    restsAndIsTaughtAgain(Pieter);
  });

  it("his right answers with help are counted with help, and nothing says he can do it", async () => {
    const { progress } = readOn(Pieter, LAST_DAY).en;
    // Beside those, only a check-up answer that was not new work (a question met before).
    // Another try after help is told on a line of its own ("Then right after help: 3 times.").
    const { helped, after } = progress.answers;
    const tries = after === null ? 0 : Number(after.match(/\d+/)?.[0] ?? 1);
    const helpedRight = helped.right + tries;
    const withHelp = onSkill(Pieter, "help").length;
    expect(helpedRight).toBeGreaterThanOrEqual(withHelp);
    expect(helpedRight - withHelp).toBeLessThanOrEqual(
      Pieter.answered.filter((a) => a.where === "checkup" && a.right).length,
    );
    // His wrong check-up answers on decimals count too: never "all of them right alone".
    const { own } = progress.answers;
    expect(own.of - own.right).toBeGreaterThanOrEqual(3);
    const title = progress.youCan.title;
    expect(title).toBe("Comparing decimals and their place value");
    const items = progress.subjects.flatMap((s: Reply) => s.items);
    const alone = items.filter((i: Reply) => i.group === "alone").map((i: Reply) => i.title);
    // He IS good at fractions, and that is said; the decimals are not among them.
    expect(alone.length).toBeGreaterThan(0);
    expect(alone).not.toContain(title);
    expect(progress.improved.map((x: Reply) => x.title)).not.toContain(title);
    // His own page neither.
    const mine = seen.ownPieter.subjects.flatMap((x: Reply) => x.items);
    const { childNameAf } = await db.diagnosticSkill.findUniqueOrThrow({
      where: { id: Pieter.skillId },
    });
    expect(childNameAf).toMatch(/\S/);
    const says = mine.filter((i: Reply) => i.state === "alone").map((i: Reply) => i.title);
    expect(says.length).toBeGreaterThan(0);
    expect(says).not.toContain(childNameAf);
  });

  it("a practice exam while the decimals rest does not ask about them", () => {
    expect(seen.exam).toMatchObject({ exam: { title: "Junie-oefeneksamen" } });
    expect(seen.exam.correct).toBe(seen.exam.total - 2);
    expect(new Set(seen.examTopics).size).toBeGreaterThan(3);
    expect(seen.examTopics).not.toContain(Pieter.topicId);
  });
});

describe("Naledi, Grade 7: learns, forgets, and learns again", () => {
  it("is taught again after the one-week check, with the explanation that helped before", () => {
    const [forgot, still, ...more] = memoryDays(Naledi);
    expect(more).toEqual([]);
    expect(Naledi.ends.find((e) => e.day === forgot)!.howItWent).toBe("not-yet");
    expect(explanations(Naledi)).toEqual([1, 1]);
    const again = Naledi.taught[1].day;
    expect(again).toBeGreaterThan(forgot);
    // A new week goes by before it is asked again, and now it stayed.
    expect(still - again).toBeGreaterThan(7);
    expect(Naledi.ends.find((e) => e.day === still)!.howItWent).toBe("alone");
    expect(askedOn(Naledi)).toEqual([]);
  });

  it("the parent reads that she forgot, that this is normal, and never that it is finished", () => {
    const story = told(Naledi).join("\n");
    expect(story).toMatch(
      /couldn't yet do this without help after a break\. That is normal; we will teach it again\.[^]*teaching it again, starting with the explanation that helped before\.[^]*still do it without help/,
    );
    // The three-week check has not come yet, so nothing says it is there to stay.
    for (const day of PARENT_READS_ON)
      expect(saidOn(Naledi, day, "en")).not.toContain("still there at the later checks");
  });
});

it("nobody's own 'My progress' is empty after six weeks, and it says what the lessons showed", async () => {
  const skills = await db.diagnosticSkill.findMany({
    where: { id: { in: KIDS.map((k) => k.skillId) } },
    select: { id: true, childName: true, childNameAf: true },
  });
  const state = (k: Kid) => {
    expect(seen[`own${k.name}`].none, k.name).toBeNull();
    const items = seen[`own${k.name}`].subjects.flatMap((s: Reply) => s.items);
    const s = skills.find((x) => x.id === k.skillId)!;
    const item = items.find((i: Reply) => i.id === k.skillId);
    expect(item?.title, k.name).toBe(k.language === "af" ? s.childNameAf : s.childName);
    return item.state;
  };
  // Finished, and still known at the last check.
  expect(state(Thabo)).toBe("alone");
  // Not finished yet, or a grown-up was asked.
  for (const k of [Lwazi, Pieter, Naledi]) expect(state(k), k.name).toBe("learning");
});

it("the words that claim 'alone' are found where they belong, in both languages", () => {
  // Otherwise "never claims alone" above would hold for a sentence nobody uses any more.
  for (const k of [Thabo, Anika, Naledi])
    for (const language of ["en", "af"] as const)
      expect(saidOn(k, LAST_DAY, language), k.name).toMatch(CLAIMS_ALONE);
});

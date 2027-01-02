/**
 * LE9.19, the languages and the Grade 7 subjects: a third made-up family lives three weeks through
 * the phone's own routes (src/app/api/mobile/v1), and the parent's pages are read beside them. The
 * other two files are mobile-family-journey.db.test.ts (Mathematics) and
 * mobile-family-young.db.test.ts (Life Skills, NST, Social Sciences); this one keeps their style.
 *
 *   Lindiwe, Grade 3, in English: English Home Language and Afrikaans First Additional Language.
 *   Ruan, Grade 5, in Afrikaans: Afrikaans Home Language (all wrong) and English First Additional
 *   Language (always with the hint).
 *   Sipho, Grade 7, in English: EMS, Technology, Natural Sciences, Life Orientation, Dance and
 *   Drama, both languages, a test at school with a study plan, and tests in the Exam Centre.
 *   Zintle, Grade 7: the app in Afrikaans, but English is their Home Language; Music and Visual Arts.
 *   Themba, Grade 7, is another family's child who practises the same EMS topic as Sipho.
 *
 * What a question, its right answer and its explanation must be is read from the question FILES
 * (data/questions), in the language the subject is taught in, never from what the app returned.
 * Every answer is kept in the test's own list, with whether it was the child's own, and the pages
 * are held against that list and the approved rules (src/practice/mastery.ts, own-work.ts).
 *
 * Invented children and software only. It is NOT evidence that the app helps real children learn.
 */
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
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
vi.mock("@/lib/session", () => {
  const parent = async () => ({ userId: state.parentId, email: "", role: "parent" });
  return { getParentSession: parent, requireParent: parent };
});

import { evidenceLines, taughtLine } from "@/i18n/parent/evidence";
import { GET as calendarRoute } from "@/app/api/mobile/v1/calendar/route";
import { POST as linkRoute } from "@/app/api/mobile/v1/device/link/route";
import { GET as examSubjectRoute } from "@/app/api/mobile/v1/exams/[code]/route";
import { GET as examsRoute, POST as examStart } from "@/app/api/mobile/v1/exams/route";
import { GET as nextRoute } from "@/app/api/mobile/v1/next/route";
import { GET as parentLessonsRoute } from "@/app/api/mobile/v1/parent/children/[childId]/lessons/route";
import { GET as parentMonthRoute } from "@/app/api/mobile/v1/parent/children/[childId]/month/route";
import { GET as parentProgressRoute } from "@/app/api/mobile/v1/parent/children/[childId]/progress/route";
import { GET as parentTestRoute } from "@/app/api/mobile/v1/parent/children/[childId]/tests/[testId]/route";
import { GET as parentTestsRoute } from "@/app/api/mobile/v1/parent/children/[childId]/tests/route";
import { GET as parentWeekRoute } from "@/app/api/mobile/v1/parent/children/[childId]/week/route";
import { GET as practiceView } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { POST as practiceAnswer } from "@/app/api/mobile/v1/practice/[sessionId]/answer/route";
import { POST as practiceHelp } from "@/app/api/mobile/v1/practice/[sessionId]/help/route";
import { POST as practiceMemory } from "@/app/api/mobile/v1/practice/memory/route";
import { POST as practiceStart } from "@/app/api/mobile/v1/practice/route";
import { POST as practiceExample } from "@/app/api/mobile/v1/practice/[sessionId]/example/route";
import { GET as progressRoute } from "@/app/api/mobile/v1/progress/route";
import { POST as loginRoute } from "@/app/api/mobile/v1/session/login/route";
import { GET as subjectRoute } from "@/app/api/mobile/v1/subjects/[code]/route";
import { GET as subjectsRoute } from "@/app/api/mobile/v1/subjects/route";
import { GET as testView } from "@/app/api/mobile/v1/tests/[testId]/route";
import { POST as testAnswer } from "@/app/api/mobile/v1/tests/[testId]/answer/route";
import { GET as testResult } from "@/app/api/mobile/v1/tests/[testId]/result/route";
import { GET as testsRoute, POST as testStart } from "@/app/api/mobile/v1/tests/route";
import { GET as topicRoute } from "@/app/api/mobile/v1/topics/[topicId]/route";
import { GET as stepsRoute } from "@/app/api/mobile/v1/topics/[topicId]/steps/route";
import ProgressDetailsPage from "@/app/account/children/[childId]/progress/details/page";
import ParentProgressPage from "@/app/account/children/[childId]/progress/page";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { checkTestAnswer, scriptedTestAnswer } from "@/exams/practice-test";
import { createEvent } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { createLinkCode } from "@/lib/phone-link";
import { childTopicName } from "@/lib/topic-name";
import { seededRng } from "@/practice/numbers";
import { scriptedAnswer, scriptedHelpAnswer } from "@/practice/session";

const { CHECKS } = createRequire(import.meta.url)("../../mobile/parentView.cjs") as {
  CHECKS: Record<string, (d: unknown) => unknown>;
};
const db = testDb();
state.db = db;

// ─── The question files: what is asked, what is right and why ───

type Lang = "en" | "af";
type Words = {
  prompt: string;
  options?: Record<string, string>;
  targets?: Record<string, string>;
  hint?: string;
  why?: string;
  model?: string;
  points?: string[];
};
type FileQuestion = {
  id: string;
  format: string;
  passage?: string;
  answer: string | string[] | Record<string, string>;
  marks?: number;
  closed?: boolean;
} & Partial<Record<Lang, Words>>;
type Written = {
  q: FileQuestion;
  only?: Lang;
  passages: Record<string, Partial<Record<Lang, { text: string }>>>;
};
const FILES = new Map<string, Written>();
const DIR = join(process.cwd(), "data/questions");
for (const folder of readdirSync(DIR, { withFileTypes: true }).filter((x) => x.isDirectory())) {
  const inFolder = readdirSync(join(DIR, folder.name)).filter((f) => f.endsWith(".json"));
  const files = inFolder.map((name) => ({
    name,
    json: JSON.parse(readFileSync(join(DIR, folder.name, name), "utf8")),
  }));
  for (const { name, json } of files) {
    // Written answers may use a passage of the subject's own practice file.
    const beside = files.find((f) => f.name === name.replace("-written", ""))?.json.passages;
    for (const q of json.questions)
      FILES.set(q.id, { q, only: json.language, passages: { ...beside, ...json.passages } });
  }
}
const TRUE_FALSE = { en: { true: "True", false: "False" }, af: { true: "Waar", false: "Onwaar" } };
/** One question as THIS child must read it: a language subject only ever in its own language. */
function asWritten(k: Kid, key: string) {
  const { q, only, passages } = FILES.get(key)!;
  const lang = only ?? k.language;
  const w = q[lang]!;
  const options: Record<string, string> =
    q.format === "true_false" ? TRUE_FALSE[lang] : (w.options ?? {});
  const parts =
    q.format === "spell" || q.format === "build_word"
      ? [q.answer as string]
      : Array.isArray(q.answer)
        ? q.answer.map((x) => options[x])
        : typeof q.answer === "string"
          ? [options[q.answer]]
          : Object.entries(q.answer ?? {}).flatMap(([l, r]) => [options[l], w.targets![r]]);
  const passage = q.passage ? passages[q.passage][lang]!.text : null;
  return { q, lang, w, options, parts, passage };
}
/** The answer the child is shown is the file's: every right part, and nothing else in words. */
function isTheRightAnswer(k: Kid, key: string, shown: string) {
  let left = shown;
  for (const part of [...asWritten(k, key).parts].sort((a, b) => b.length - a.length)) {
    expect(left, key).toContain(part);
    left = left.replace(part, () => " ");
  }
  expect(left, `${key}: ${shown}`).not.toMatch(/[\p{L}\p{N}]/u);
}

// ─── The made-up families ───

type Practised = {
  day: number;
  sessionId: string;
  topicId: string;
  objectiveId: string;
  /** First try, no hint, a question the child never met. */
  own: boolean;
  /** Another try at the same question after help: right or not, never one more question. */
  again?: true;
  /** New to the child and no hint, but its answer had been explained earlier in this round. */
  taught: boolean;
  /** First try without a hint, new or not. */
  unaided: boolean;
  right: boolean;
};
type Kid = {
  name: string;
  grade: number;
  /** The app's language, and the child's Home Language subject. */
  language: Lang;
  home: Lang;
  artForms?: ("CADANCE" | "CADRAMA" | "CAMUSIC" | "CAVISUAL")[];
  pin: string;
  /** The subjects of this grade, with the names the child reads. */
  subjects: Record<string, string>;
  classTopic: string;
  id: string;
  parentId: string;
  deviceToken: string;
  practised: Practised[];
  /** Lessons that were opened, each on one part of a topic (approved rule #94: a whole day). */
  lessons: { day: number; objectiveId: string }[];
  /** How the child did on a topic they chose: the same when the home invites them to it. */
  ways: Map<string, Way>;
  met: Set<string>;
  offered: { kind: string; topicId: string | null; subjectCode: string | null }[];
};
const kid = (
  k: Omit<
    Kid,
    "id" | "parentId" | "deviceToken" | "practised" | "met" | "offered" | "lessons" | "ways"
  >,
): Kid => ({
  ...k,
  ...{ id: "", parentId: "", deviceToken: "", practised: [], met: new Set(), offered: [] },
  ...{ lessons: [], ways: new Map() },
});
const Lindiwe = kid({
  ...{ name: "Lindiwe", grade: 3, language: "en", home: "en", pin: "1357" },
  classTopic: "ENGHL-G3-T1-02",
  subjects: {
    MATH: "Mathematics",
    LS: "Life Skills",
    ENGHL: "English Home Language",
    AFRFAL: "Afrikaans Eerste Addisionele Taal",
  },
});
const Ruan = kid({
  ...{ name: "Ruan", grade: 5, language: "af", home: "af", pin: "2468" },
  classTopic: "ENGFAL-G5-T1-04",
  subjects: {
    MATH: "Wiskunde",
    LS: "Lewensvaardigheid",
    NST: "Natuurwetenskappe en Tegnologie",
    SSG: "Sosiale Wetenskappe (Geografie)",
    SSH: "Sosiale Wetenskappe (Geskiedenis)",
    AFRHL: "Afrikaans Huistaal",
    ENGFAL: "English First Additional Language",
  },
});
const Sipho = kid({
  ...{ name: "Sipho", grade: 7, language: "en", home: "en", pin: "8642" },
  artForms: ["CADANCE", "CADRAMA"],
  classTopic: "EMS-G7-T1-03",
  subjects: {
    MATH: "Mathematics",
    NS: "Natural Sciences",
    SSG: "Social Sciences (Geography)",
    SSH: "Social Sciences (History)",
    EMS: "Economic and Management Sciences",
    TECH: "Technology",
    LO: "Life Orientation",
    CADANCE: "Creative Arts (Dance)",
    CADRAMA: "Creative Arts (Drama)",
    ENGHL: "English Home Language",
    AFRFAL: "Afrikaans Eerste Addisionele Taal",
  },
});
const Zintle = kid({
  ...{ name: "Zintle", grade: 7, language: "af", home: "en", pin: "7531" },
  artForms: ["CAMUSIC", "CAVISUAL"],
  classTopic: "ENGHL-G7-T1-04",
  subjects: {
    MATH: "Wiskunde",
    NS: "Natuurwetenskappe",
    SSG: "Sosiale Wetenskappe (Geografie)",
    SSH: "Sosiale Wetenskappe (Geskiedenis)",
    EMS: "Ekonomiese en Bestuurswetenskappe",
    TECH: "Tegnologie",
    LO: "Lewensoriëntering",
    CAMUSIC: "Skeppende Kunste (Musiek)",
    CAVISUAL: "Skeppende Kunste (Visuele Kunste)",
    ENGHL: "English Home Language",
    AFRFAL: "Afrikaans Eerste Addisionele Taal",
  },
});
const Themba = kid({
  ...{ name: "Themba", grade: 7, language: "en", home: "en", pin: "9753" },
  classTopic: "EMS-G7-T1-02",
  subjects: {},
});
const KIDS = [Lindiwe, Ruan, Sipho, Zintle];
const LANGUAGE_SUBJECTS: Record<string, Lang> = {
  ...{ ENGHL: "en", ENGFAL: "en", AFRHL: "af", AFRFAL: "af" },
};
const ALL_SUBJECTS = [
  ...["MATH", "LS", "NST", "NS", "SSG", "SSH", "EMS", "TECH", "LO"],
  ...["CADANCE", "CADRAMA", "CAMUSIC", "CAVISUAL", ...Object.keys(LANGUAGE_SUBJECTS)],
];

/** Topics by code: ids after the seed, and the parts that can be practised. */
type Topic = {
  id: string;
  code: string;
  subject: string;
  grade: number;
  title: string;
  objectiveIds: string[];
};
const topics = new Map<string, Topic>();
const T = (code: string) => topics.get(code)!;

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
let token = "";
const get = (query = "") =>
  new Request(url + query, { headers: { authorization: `Bearer ${token}` } });

const FIRST_DAY = Date.parse("2027-04-12T13:00:00Z"); // a Monday, 15:00 in South Africa
const DAY = 86_400_000;
const LAST_DAY = 19;
let today = 0;
const dateOf = (day: number) => new Date(FIRST_DAY + (day - 1) * DAY).toISOString().slice(0, 10);
const secondsLater = (n: number) => vi.setSystemTime(Date.now() + n * 1000);

async function signIn(k: Kid) {
  const r = await got(loginRoute(post(k.deviceToken, { childId: k.id, pin: k.pin })));
  token = r.sessionToken;
}

/** Common words of one language that a sentence in the other never has. */
const NOT_IN: Record<Lang, RegExp> = {
  af: /\b(the|and|you|your|which|what|how many|with|from|each)\b/i,
  en: /\b(nie|jy|jou|watter|hierdie|het|vir|hulle|dieselfde|beteken|waar|onwaar)\b/i,
};

/** Would give away an answer, the marking or the memo. */
const SECRET =
  /^(answer|correct|correctAnswer|right|workedStep|wrong|plan|mark|memo|model|accept|points|pointsEn|key|keys|facts|tutor|mixUps?|misconception\w*|why)$/;
function keysOf(v: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(v)) for (const x of v) keysOf(x, out);
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) {
      if (x === undefined) continue;
      out.add(k);
      keysOf(x, out);
    }
  return out;
}
/** Every question a child saw, by subject: how often in the subject's own language (counted). */
const sawInOwnLanguage: Record<string, number> = {};

/**
 * A question still open on the screen: the file's own words in the one right language, and neither
 * its answer nor its explanation. (An option's `key` only names a button.)
 */
function openQuestion(k: Kid, key: string, view: Reply) {
  const { q, lang, w, options, parts, passage } = asWritten(k, key);
  const buttons = (xs: Reply[]) => xs.map((x) => ({ ...x, key: undefined }));
  const { tap } = view;
  const bare = tap
    ? {
        ...view,
        tap: { ...tap, options: buttons(tap.options), targets: buttons(tap.targets ?? []) },
      }
    : view;
  expect([...keysOf(bare)].filter((x) => SECRET.test(x))).toEqual([]);
  const sent = JSON.stringify(view);
  // An explanation in the very words of one of the choices is on the screen as that choice.
  const choice = (x: string) => (tap?.options ?? []).some((o: Reply) => o.text === x);
  for (const secret of [w.why, w.model, ...(w.points ?? [])])
    if (secret && !passage?.includes(secret) && !w.prompt.includes(secret) && !choice(secret))
      expect(sent, key).not.toContain(JSON.stringify(secret).slice(1, -1));

  expect(view.prompt).toBe(w.prompt);
  const shown = tap ?? view.written;
  expect(shown).toMatchObject({ format: q.format, language: lang });
  expect(shown.passage?.text ?? null).toBe(passage);
  if (tap) {
    if (q.format !== "spell" && q.format !== "build_word")
      expect(Object.fromEntries(tap.options.map((o: Reply) => [o.key, o.text])), key).toEqual(
        options,
      );
    // Nothing on the screen says which one is right: a sequence never starts in its right order.
    if (q.format === "order") expect(tap.options.map((o: Reply) => o.text)).not.toEqual(parts);
  }
  const subject = key.split("-")[0];
  if (subject in LANGUAGE_SUBJECTS) {
    const { prompt, hint } = { hint: "", ...shown, ...view };
    const read = [prompt, hint, ...(tap?.options ?? []).map((o: Reply) => o.text)].join(" | ");
    expect(read, key).not.toMatch(NOT_IN[LANGUAGE_SUBJECTS[subject]]);
  }
  const seenIn = `${subject} ${lang}`;
  sawInOwnLanguage[seenIn] = (sawInOwnLanguage[seenIn] ?? 0) + 1;
}

type StoredItem = {
  questionId: string;
  objectiveId: string;
  authoredKey?: string;
  written?: { memo: { model: string } };
};
type StoredPlan = { items: StoredItem[]; pending?: { twin?: StoredItem } };
/** The server's own record, read only to know which question it is. */
const planOf = async (id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as StoredPlan;

/**
 * How a child answers one question: right alone; right after opening the hint; wrong, then right
 * with help; wrong twice, then the second question right; or wrong and "Show me the answer".
 */
type How = "right" | "hint" | "wrong" | "twice" | "show";
type Way = (n: number) => How;
const RIGHT: Way = () => "right";
const WRONG: Way = () => "wrong";
const HINT: Way = () => "hint";
const MIX: Way = (n) => (["right", "wrong", "hint", "show", "twice"] as const)[n % 5];

/** Every wrong first answer, and whether the child was shown what is right, and why. */
const wrongs: { kid: string; key: string; explained: boolean }[] = [];

/** How the home's round begins (mobile/LiveTutor.js): its lesson, the memory challenge, or neither. */
type Begin = { begin?: "lesson" | "memory"; subjectCode: string };

/** An everyday round, to its end, as the phone does it. */
async function round(k: Kid, code: string, way: Way, size?: 5, b?: Begin) {
  const start = { topicId: T(code).id, ...(size && { size }) };
  const { sessionId } = await got(
    b?.begin === "memory"
      ? practiceMemory(post(token, { subjectCode: b.subjectCode }))
      : practiceStart(post(token, { ...start, ...(b?.begin === "lesson" && { lesson: true }) })),
  );
  const s = () => at({ sessionId });
  const { items } = await planOf(sessionId);
  // Approved rule (#94, FD-0096): once a wrong answer was explained, the rest of the round on that
  // work is "straight after teaching", not the child's own. Kept here from the answers given.
  const taughtNow = new Set<string>();
  let last: Practised | undefined;
  let open: (typeof wrongs)[number] | undefined;
  const explained = (key: string, e: Reply) => {
    isTheRightAnswer(k, key, e.correctAnswer);
    expect(e.workedStep, key).toBe(asWritten(k, key).w.why);
    if (open?.key === key) open.explained = true;
  };
  for (let guard = 0; guard < 80; guard++) {
    secondsLater(20);
    const v = await got(practiceView(get(), s()));
    if (v.help) {
      const how = way(v.index);
      const { pending } = await planOf(sessionId);
      const key = items[v.index].authoredKey!;
      if (v.help.step === "twin") {
        // The first question is over and explained; the second one keeps its answer.
        k.met.add(pending!.twin!.questionId);
        explained(key, v.help.first);
        openQuestion(k, pending!.twin!.authoredKey!, v.help.twin);
      } else openQuestion(k, key, v.current);
      const asked = v.help.step === "twin" ? pending!.twin!.authoredKey! : key;
      const right = how !== "twice" || v.help.step === "twin";
      const answer =
        how === "show"
          ? { index: v.index, step: v.help.step, gaveUp: true }
          : (await scriptedHelpAnswer(db, sessionId, right))!;
      const r = await got(practiceHelp(post(token, answer), s()));
      if (r.outcome !== "twin") explained(asked, r.explained);
      // A try after help is told as help, and "Show me the answer" is no answer at all.
      if (how !== "show")
        k.practised.push({
          ...last!,
          own: false,
          again: true,
          unaided: false,
          taught: false,
          right,
        });
      continue;
    }
    if (v.completed) return sessionId;
    const { questionId, objectiveId, authoredKey } = items[v.index];
    // A memory challenge asks about more than one topic.
    const { topicId } = await db.objective.findUniqueOrThrow({ where: { id: objectiveId } });
    // The phone opens the lesson by itself where the server says so (LivePractice.js).
    if (v.startWithTutor) await got(practiceExample(post(token, {}), s()));
    const shown = !!v.startWithTutor;
    openQuestion(k, authoredKey!, v.current);
    const how = way(v.index);
    const right = how === "right" || how === "hint";
    const hint = how === "hint" && !!v.current.tap.hint;
    const answer = await scriptedAnswer(db, sessionId, v.index, right);
    const sent = { index: v.index, answer, hintShown: hint };
    const r = await got(practiceAnswer(post(token, sent), s()));
    expect(r.correct).toBe(right);
    if (!right) wrongs.push((open = { kid: k.name, key: authoredKey!, explained: false }));
    // While help is open the answer stays on the server; otherwise it is told now.
    if (r.help) expect([r.correctAnswer, r.workedStep]).toEqual(["", ""]);
    else explained(authoredKey!, r);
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

/** What the home offers; the child does it when it is everyday practice. */
async function home(k: Kid) {
  const { next, board } = await got(nextRoute(get()));
  for (const x of [board.title, board.line, board.action]) expect(x).toMatch(/\S/);
  const { kind, topicId = null, subjectCode = null } = next;
  k.offered.push({ kind, topicId, subjectCode });
  // The home's own words are the app's language, also around the name of a language topic.
  if (k.language === "af") expect(board.action).not.toMatch(NOT_IN.af);
  if (kind !== "topic") return;
  const code = [...topics.values()].find((t) => t.id === topicId)!.code;
  if (code.startsWith("MATH")) return;
  await round(k, code, k.ways.get(code) ?? RIGHT, undefined, next);
}

/** The child's own choice: the subject's page, the topic on it, and "practise". */
async function chooses(k: Kid, code: string, way: Way, size?: 5) {
  const { id: topicId, subject } = T(code);
  const page = await got(subjectRoute(get(), at({ code: subject })));
  const listed = page.terms.flatMap((t: Reply) => t.topics.map((x: Reply) => x.id));
  expect(listed).toContain(topicId);
  expect((await got(topicRoute(get(), at({ topicId })))).activities.practice).toBe(true);
  k.ways.set(code, way);
  return round(k, code, way, size);
}

type Asked = {
  key: string;
  format: string;
  /** What the child did: "model": the memo's own model answer, word for word. */
  did: "right" | "wrong" | "model";
  closed: boolean;
  marks: number;
  /** Never met before this test: the child's own new work. */
  fresh: boolean;
};
/** A practice test to its end: the first question of each kind wrong, everything else right. */
async function takeTest(k: Kid, testId: string) {
  const t = () => at({ testId });
  const asked: Asked[] = [];
  const row = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
  const { items } = row.plan as unknown as StoredPlan;
  for (let index = 0; index < 100; index++) {
    secondsLater(20);
    const v = await got(testView(get(), t()));
    if (v.completed || !v.current) break;
    const { authoredKey, questionId } = items[index];
    const item = await db.question.findUniqueOrThrow({ where: { id: questionId } });
    const key = authoredKey ?? item.authoredKey!;
    const { q, w } = asWritten(k, key);
    openQuestion(k, key, v.current);
    expect(await got(testResult(get(), t()), 404)).toEqual({ error: "not_finished" });
    let answer: string;
    let did: Asked["did"];
    if (q.format === "written" || q.format === "on_paper") {
      did = "model";
      answer = q.format === "on_paper" ? "" : w.model!.slice(0, 300);
    } else {
      did = asked.some((a) => a.format === q.format) ? "right" : "wrong";
      answer = v.current.written && did === "wrong" ? "qqqq" : "";
      answer ||= await scriptedTestAnswer(db, testId, index, did === "right");
    }
    const r = await got(testAnswer(post(token, { index, answer }), t()));
    // Thanks, and nothing about right or wrong.
    expect(Object.keys(r).sort()).toEqual(["finished", "replayed", "version"]);
    const fresh = !k.met.has(questionId);
    asked.push({ key, format: q.format, did, closed: !!q.closed, marks: q.marks ?? 1, fresh });
    k.met.add(questionId);
  }
  const result = await got(testResult(get(), t()));
  return { testId, asked, result };
}

// ─── What the parent and the child read ───

const FORBIDDEN =
  /\d ?%|per ?cent|persent|master|bemeester|proven|bewys gelewer|diagnos|struggl|sukkel|lazy|\blui\b|undefined|\bNaN\b/i;
/** The page's own promise that it is no such thing: the only place the word may stand. */
const NOT_A_DIAGNOSIS =
  /This is a guide for parents, not a diagnosis\.|Dit is 'n gids vir ouers, nie 'n diagnose nie\./;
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
const tallyOf = (xs: Practised[]) => ({
  own: count(xs.filter((a) => a.own)),
  helped: count(xs.filter((a) => !a.own && !a.again)),
  after: rightAfter(xs),
  note: null,
});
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
  return { ...tallyOf(mine), kinds: saysOf(k.practised, mine, language) };
};
/**
 * The topics of which something may be said: at least one answer without a hint. A topic done only
 * with the hint has no line of its own (child-progress.db.test.ts, "only answers with a hint").
 */
const practisedCodes = (k: Kid, until = today) =>
  [...topics.values()].filter((t) => k.practised.some((a) => a.topicId === t.id && a.day <= until));
/** What the approved rules allow to be said: see mobile-family-young.db.test.ts, `allowed`. */
function allowed(k: Kid, t: Topic, until = today) {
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

const childReads = async (k: Kid) => {
  await signIn(k);
  return got(progressRoute(get()));
};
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
      const said = JSON.stringify(r).replaceAll('"purpose":"diagnose"', "");
      expect(said, `${k.name} ${name} ${language}`).not.toMatch(FORBIDDEN);
    }
    const props = () =>
      ({ ...child(), searchParams: Promise.resolve({ lang: language }) }) as never;
    reply.site = {
      progress: words(await renderPage(ParentProgressPage(props()))),
      details: words(await renderPage(ProgressDetailsPage(props()))),
    };
    for (const [name, text] of Object.entries(reply.site as Record<string, string>)) {
      const said = text.replace(NOT_A_DIAGNOSIS, "");
      expect(said, `${k.name} website ${name} ${language}`).not.toMatch(FORBIDDEN);
      expect(text).toContain(k.name);
    }
    found[language] = reply;
  }
  return found;
}
const itemOf = (r: Reply, id: string) =>
  r.progress.subjects.flatMap((s: Reply) => s.items).find((x: Reply) => x.id === id);

// ─── The three weeks ───

/** Who practises what, on which days. */
const PLAN: [Kid, number[], string, Way, 5?][] = [
  [Lindiwe, [1, 8, 15], "ENGHL-G3-T1-02", MIX],
  [Lindiwe, [1, 3, 5, 8, 10, 12, 15], "AFRFAL-G3-T1-04", RIGHT],
  [Ruan, [1, 3, 8, 10], "AFRHL-G5-T1-04", WRONG],
  [Ruan, [1, 3, 10], "ENGFAL-G5-T1-02", HINT],
  [Ruan, [12], "ENGFAL-G5-T1-04", MIX],
  [Sipho, [1, 3, 5, 8, 10, 12], "LO-G7-T1-01", RIGHT, 5],
  [Sipho, [1, 8], "EMS-G7-T1-02", MIX],
  [Sipho, [3], "TECH-G7-T1-05", WRONG],
  [Sipho, [3, 10], "NS-G7-T2-02", RIGHT],
  [Sipho, [3], "CADRAMA-G7-T1-02", RIGHT],
  [Sipho, [5], "CADANCE-G7-T1-02", () => "show"],
  [Sipho, [5, 12], "ENGHL-G7-T1-04", MIX],
  [Sipho, [5, 12], "AFRFAL-G7-T1-04", MIX],
  [Zintle, [1, 8], "ENGHL-G7-T1-02", MIX],
  [Zintle, [1, 10], "EMS-G7-T1-02", MIX],
  [Zintle, [3], "AFRFAL-G7-T1-02", MIX],
  [Zintle, [3], "CAMUSIC-G7-T1-01", RIGHT],
  [Zintle, [5], "CAVISUAL-G7-T1-02", MIX],
  [Zintle, [5], "TECH-G7-T1-02", MIX],
  [Zintle, [8], "LO-G7-T1-02", WRONG],
  [Zintle, [10], "NS-G7-T2-02", MIX],
];
const HOME_ON = [1, 10];
const READ_ON = [1, 10, LAST_DAY];
/** Tests in the Exam Centre on the child's own choice of topics. */
const CHOSEN: [Kid, string, string[]][] = [
  [Sipho, "ENGHL", ["ENGHL-G7-T1-02", "ENGHL-G7-T1-04"]],
  [Sipho, "AFRFAL", ["AFRFAL-G7-T1-02", "AFRFAL-G7-T1-04"]],
  [Sipho, "TECH", ["TECH-G7-T1-02"]],
  [Sipho, "NS", ["NS-G7-T2-01", "NS-G7-T2-03"]],
  [Sipho, "LO", ["LO-G7-T1-01", "LO-G7-T1-02"]],
  [Sipho, "CADRAMA", ["CADRAMA-G7-T1-01"]],
  [Zintle, "ENGHL", ["ENGHL-G7-T1-02", "ENGHL-G7-T1-04"]],
  [Zintle, "EMS", ["EMS-G7-T1-02", "EMS-G7-T1-03"]],
  [Ruan, "ENGFAL", ["ENGFAL-G5-T1-02", "ENGFAL-G5-T1-04"]],
  [Ruan, "AFRHL", ["AFRHL-G5-T1-02"]],
];

const childRead: Record<string, Record<number, Reply>> = {};
const parentRead: Record<string, Record<number, Reply>> = {};
type Taken = Awaited<ReturnType<typeof takeTest>> & {
  kid: Kid;
  subject: string;
  day: number;
};
const taken: Taken[] = [];
const seen: Record<string, Reply> = {};

async function family(email: string, kids: Kid[]) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  for (const k of kids) {
    const child = await createChild(db, parent.id, {
      ...{ nickname: k.name, gradeNumber: k.grade, pin: k.pin, avatarKey: "lion" as const },
      ...{ language: k.language, homeLanguage: k.home, artForms: k.artForms, consent: true },
    });
    const opts = { gradeNumber: k.grade, homeLanguage: k.home, allowDraftContent: true };
    expect(await setClassTopic(db, child.id, T(k.classTopic).id, opts)).toBe(true);
    Object.assign(k, { id: child.id, parentId: parent.id });
  }
  const ids = kids.map((k) => k.id);
  const code = await createLinkCode(db, parent.id, ids);
  if (!code.ok) throw new Error(code.reason);
  const { deviceToken } = await got(linkRoute(post(null, { code: code.code })));
  for (const k of kids) k.deviceToken = deviceToken;
}

/** The test at school the parent wrote down: the plan before it, and the practice test for it. */
async function emsTest() {
  const topicIds = [T("EMS-G7-T1-02").id, T("EMS-G7-T1-03").id];
  const about = { kind: "test" as const, title: "EMS test", date: dateOf(17), subjectCode: "EMS" };
  const opts = { allowDraftContent: true };
  const [eventId] = await createEvent(db, Sipho.parentId, Sipho.id, { ...about, topicIds }, opts);
  seen.week = await got(calendarRoute(get(`?week=${dateOf(15)}`)));
  const { tests } = await got(testsRoute(get()));
  seen.offer = tests.find((t: Reply) => t.eventId === eventId);
  const s = await got(testStart(post(token, { eventId })), 201);
  taken.push({ ...(await takeTest(Sipho, s.testId)), kid: Sipho, subject: "EMS", day: today });
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  const rows = await db.topic.findMany({
    where: { curriculumVersion: { isActive: true }, kind: "topic" },
    select: {
      ...{ id: true, code: true, title: true },
      subject: { select: { code: true } },
      grade: { select: { number: true } },
      objectives: {
        where: { questions: { some: { authoredKey: { contains: "-Q" } } } },
        select: { id: true },
      },
    },
  });
  for (const t of rows)
    topics.set(t.code, {
      ...{ id: t.id, code: t.code, title: t.title, grade: t.grade.number },
      ...{ subject: t.subject.code, objectiveIds: t.objectives.map((o) => o.id) },
    });
  const switches = {
    ...{ RETEACH_V44: "true", TEACHING_ENGINE: "true", INTELLIGENT_HOME: "true" },
    ...{ MOBILE_PARENT_AREA: "true", ALLOW_DRAFT_CONTENT: "true" },
    ...{ TEACHING_V45: "false", B51_SLICE1: "false", B51_TRANSFER: "false" },
    ...{ NEXT_ENGINE_SHADOW: "false" },
  };
  for (const [name, on] of Object.entries(switches)) vi.stubEnv(name, on);
  resetConfigForTests();
  vi.useFakeTimers({ toFake: ["Date"], now: FIRST_DAY - DAY });

  await family("language-family@example.test", KIDS);
  await family("other-language-family@example.test", [Themba]);
  for (const k of KIDS) {
    childRead[k.name] = {};
    parentRead[k.name] = {};
  }

  for (let day = 1; day <= LAST_DAY; day++) {
    today = day;
    for (const [i, k] of KIDS.entries()) {
      const mine = PLAN.filter(([who, days]) => who === k && days.includes(day));
      const tests = day === 15 ? CHOSEN.filter(([who]) => who === k) : [];
      if (mine.length + tests.length === 0) continue;
      vi.setSystemTime(FIRST_DAY + (day - 1) * DAY + i * 75 * 60_000);
      vi.spyOn(Math, "random").mockImplementation(seededRng(1000 * (i + 1) + day));
      await signIn(k);
      if (HOME_ON.includes(day)) await home(k);
      if (k === Sipho && day === 15) seen.study = (await got(calendarRoute(get()))).study;
      for (const [, , code, way, size] of mine) await chooses(k, code, way, size);
      if (k === Sipho && day === 12) await emsTest();
      for (const [, subject, codes] of tests) {
        const topicIds = codes.map((c) => T(c).id);
        const s = await got(examStart(post(token, { subjectCode: subject, topicIds })), 201);
        taken.push({ ...(await takeTest(k, s.testId)), kid: k, subject, day });
      }
    }
    if (day === 1) {
      vi.setSystemTime(FIRST_DAY + 5.5 * 3_600_000);
      await signIn(Themba);
      seen.thembaRound = await round(Themba, "EMS-G7-T1-02", WRONG);
    }
    if (READ_ON.includes(day)) {
      vi.setSystemTime(FIRST_DAY + (day - 1) * DAY + 6 * 3_600_000);
      for (const k of KIDS) {
        childRead[k.name][day] = await childReads(k);
        parentRead[k.name][day] = await parentReads(k);
      }
    }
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

describe("which subjects, in which language", () => {
  it("each child has the subjects of their grade and languages, by the right names, and no other", async () => {
    for (const k of KIDS) {
      await signIn(k);
      const { subjects } = await got(subjectsRoute(get()));
      const names = Object.fromEntries(subjects.map((s: Reply) => [s.code, s.name]));
      expect(names, k.name).toEqual(k.subjects);
      for (const code of ALL_SUBJECTS.filter((c) => !(c in k.subjects))) {
        await got(subjectRoute(get(), at({ code })), 404);
        await got(examSubjectRoute(get(), at({ code })), 404);
      }
    }
  });

  it("no topic of another grade or subject is listed, opened, practised or tested", async () => {
    const byId = new Map([...topics.values()].map((t) => [t.id, t]));
    for (const k of KIDS) {
      await signIn(k);
      for (const code of Object.keys(k.subjects)) {
        const page = await got(subjectRoute(get(), at({ code })));
        const listed = page.terms.flatMap((t: Reply) => t.topics);
        expect(listed.length).toBeGreaterThan(0);
        for (const x of listed)
          expect(byId.get(x.id), `${k.name} ${code}`).toMatchObject({
            ...{ grade: k.grade, subject: code },
          });
      }
      // One topic with questions of every other grade in the same subject, and of every subject
      // of the child's own grade that is not theirs.
      const foreign = [...topics.values()].filter(
        (t) => t.objectiveIds.length > 0 && (t.grade !== k.grade || !(t.subject in k.subjects)),
      );
      const onePerKind = new Map(foreign.map((t) => [`${t.grade} ${t.subject}`, t]));
      expect(onePerKind.size).toBeGreaterThan(20);
      for (const { id: topicId, subject } of onePerKind.values()) {
        await got(topicRoute(get(), at({ topicId })), 404);
        await got(examStart(post(token, { subjectCode: subject, topicIds: [topicId] })), 404);
        // Also a subject of the child's own grade that is not theirs, asked for directly.
        await got(practiceStart(post(token, { topicId })), 404);
      }
    }
  });

  it("a language subject keeps its own language on its pages, also in an Afrikaans app", async () => {
    for (const k of KIDS) {
      await signIn(k);
      for (const [code, lang] of Object.entries(LANGUAGE_SUBJECTS)) {
        if (!(code in k.subjects)) continue;
        const page = await got(subjectRoute(get(), at({ code })));
        const named = childTopicName({ gradeNumber: k.grade, language: k.language });
        for (const x of page.terms.flatMap((t: Reply) => t.topics)) {
          const t = [...topics.values()].find((y) => y.id === x.id)!;
          // As on the website: the same words, not in the plan's capitals (Grade 3: friendly).
          expect(x.title).toBe(named(t.title));
          const { topic, objectives } = await got(topicRoute(get(), at({ topicId: x.id })));
          expect(topic.title).toBe(named(t.title));
          for (const o of objectives) {
            expect(o.afrikaans, `${k.name} ${t.code}`).toBe(lang === "af");
            // The official wording of the plan itself, never a translation.
            const stored = await db.objective.findUniqueOrThrow({ where: { id: o.id } });
            expect([o.concept, o.text]).toEqual([stored.concept, stored.text]);
          }
        }
      }
    }
  });

  it("every question was read in the one right language, and every kind was really met", () => {
    // The comparison with the question files is in openQuestion, on every question of these weeks.
    const met = Object.keys(sawInOwnLanguage).sort();
    expect(met).toEqual(
      [
        ...["ENGHL en", "ENGFAL en", "AFRHL af", "AFRFAL af"],
        ...["EMS en", "EMS af", "TECH en", "TECH af", "NS en", "NS af", "LO en", "LO af"],
        ...["CADANCE en", "CADRAMA en", "CAMUSIC af", "CAVISUAL af"],
      ].sort(),
    );
  });

  it("the home offers only subjects of the child's own", () => {
    for (const k of KIDS) {
      expect(k.offered.length, k.name).toBe(HOME_ON.length);
      for (const o of k.offered)
        if (o.subjectCode) expect(Object.keys(k.subjects)).toContain(o.subjectCode);
      // The class is busy with it, so it is offered: a language or an EMS topic, not only maths.
      expect(k.offered[0], k.name).toMatchObject({ kind: "topic", topicId: T(k.classTopic).id });
    }
  });
});

describe("a wrong answer", () => {
  it("is always shown the right answer and why, in the question's language", () => {
    // What was shown is held against the question file in round (`explained`).
    expect(wrongs.filter((w) => !w.explained)).toEqual([]);
    const subjects = new Set(wrongs.map((w) => w.key.split("-")[0]));
    for (const s of ["ENGHL", "ENGFAL", "AFRHL", "AFRFAL", "EMS", "TECH", "LO", "NS", "CADANCE"])
      expect(subjects, s).toContain(s);
    const trueFalse = wrongs.filter((w) => FILES.get(w.key)!.q.format === "true_false");
    expect(trueFalse.some((w) => w.kid === "Zintle" && w.key.startsWith("ENGHL"))).toBe(true);
    expect(trueFalse.some((w) => w.kid === "Lindiwe" || w.kid === "Sipho")).toBe(true);
  });
});

describe("what is said of a topic", () => {
  it("is what the approved rules allow of the child's own new answers, on every day read", () => {
    const said = new Set<string>();
    for (const k of KIDS)
      for (const day of READ_ON) {
        const items = childRead[k.name][day].subjects.flatMap((s: Reply) => s.items);
        const practised = practisedCodes(k, day);
        // A topic nobody practised has no line: neither "able" nor anything else.
        expect(items.map((x: Reply) => x.id).sort()).toEqual(practised.map((t) => t.id).sort());
        for (const t of practised) {
          const may = allowed(k, t, day);
          said.add(may);
          const mine = items.find((x: Reply) => x.id === t.id);
          expect(mine.state, `${k.name} ${t.code} day ${day}`).toBe(
            may === "needs" ? "learning" : may,
          );
          for (const language of ["en", "af"] as const)
            expect(
              itemOf(parentRead[k.name][day][language], t.id),
              `${k.name} ${t.code} day ${day}`,
            ).toMatchObject({ group: may, answers: truth(k, t.id, day, language) });
        }
      }
    expect([...said].sort()).toEqual(["alone", "learning", "needs", "unknown"]);
  });

  it("all right in one round is still 'we don't know yet', in words, to child and parent", () => {
    for (const [k, code] of [
      [Sipho, "CADRAMA-G7-T1-02"],
      [Zintle, "CAMUSIC-G7-T1-01"],
    ] as const) {
      const real = truth(k, T(code).id);
      expect(real.own.of).toBeGreaterThanOrEqual(8);
      expect(real).toMatchObject({
        ...{ own: { right: real.own.of, of: real.own.of }, helped: count([]) },
        after: null,
      });
      const af = k.language === "af";
      const subject = childRead[k.name][LAST_DAY].subjects.find(
        (s: Reply) => s.code === T(code).subject,
      );
      expect(subject.items).toMatchObject([
        { state: "unknown", says: af ? "Ons weet nog nie" : "We don't know yet" },
      ]);
      expect(subject.note).toBe(
        af
          ? "Ons weet nog nie: Nuwe vrae sal ons help om te sien."
          : "We don't know yet: New questions will help us see.",
      );
      const read = parentRead[k.name][LAST_DAY];
      expect(read.en.site.details).toContain(
        "We cannot say yet. We need more answers alone, on more than one day.",
      );
    }
  });

  it("right only with the hint never counts as alone, however often", () => {
    const reading = T("ENGFAL-G5-T1-02");
    const real = truth(Ruan, reading.id);
    expect(real).toMatchObject({ own: count([]), helped: { right: 30, of: 30 } });
    for (const day of READ_ON) {
      const said = childRead.Ruan[day].subjects.flatMap((x: Reply) => x.items);
      // Done, so it has a line; but nothing is known of what the child can do alone (#117, WP01).
      expect(said.find((x: Reply) => x.id === reading.id).state).toBe("unknown");
      for (const language of ["en", "af"] as const) {
        const { progress } = parentRead.Ruan[day][language];
        expect(itemOf(parentRead.Ruan[day][language], reading.id).group).toBe("unknown");
        // The parent does read the answers, with help, in the totals.
        expect(progress.answers.helped.right).toBeGreaterThanOrEqual(
          truth(Ruan, reading.id, day).helped.right,
        );
      }
    }
  });

  it("several wrong answers on more than one day ask for teaching; the child reads it kindly", () => {
    const language = T("AFRHL-G5-T1-04");
    expect(itemOf(parentRead.Ruan[1].en, language.id).group).toBe("unknown");
    const late = parentRead.Ruan[LAST_DAY];
    expect(itemOf(late.en, language.id).group).toBe("needs");
    expect(late.en.site.details).toContain("Needs more teaching");
    const mine = childRead.Ruan[LAST_DAY].subjects.find((s: Reply) => s.code === "AFRHL");
    expect(mine.items).toMatchObject([{ says: "Ek leer dit nog" }]);
  });

  it("adds up: the parent's totals are exactly the answers of these weeks", () => {
    for (const k of KIDS)
      for (const day of READ_ON) {
        const all = tallyOf(k.practised.filter((a) => a.day <= day));
        expect(all.own.of + all.helped.of).toBeGreaterThan(0);
        // And, as in the bars, of the practice tests: a question met before is not the child's own
        // new work, and an answer not marked yet is neither right nor wrong.
        const inTests = taken
          .filter((t) => t.kid === k && t.day <= day)
          .flatMap((t) =>
            t.asked.map((a, i) => ({
              own: a.fresh,
              waits: t.result.answers[i].markedBy === "waiting",
              right: a.did === "model" ? t.result.answers[i].correct === true : a.did === "right",
            })),
          );
        const plus = (x: { right: number; of: number }, own: boolean) => {
          const t = count(inTests.filter((a) => a.own === own && !a.waits));
          return { right: x.right + t.right, of: x.of + t.of };
        };
        const waiting = inTests.filter((a) => a.waits).length;
        for (const language of ["en", "af"] as const) {
          const { note, kinds, ...said } = parentRead[k.name][day][language].progress.answers;
          // Explained earlier in the round: only in practice, a test explains nothing.
          const done = k.practised.filter((a) => a.day <= day);
          const { taught } = kindsOf(k.practised, done);
          expect(kinds.shown.includes(taughtLine(taught, language))).toBe(taught.of > 0);
          if (inTests.length === 0) expect(kinds).toEqual(saysOf(k.practised, done, language));
          expect(said, `${k.name} day ${day}`).toEqual({
            ...{ own: plus(all.own, true), helped: plus(all.helped, false), after: all.after },
          });
          if (waiting > 0) expect(note).toContain(`${waiting} `);
          else expect(note).toBeNull();
        }
      }
  });

  it("no teaching in steps exists for these subjects, and nobody is told that it does", async () => {
    for (const k of KIDS) {
      await signIn(k);
      for (const t of practisedCodes(k)) {
        await got(stepsRoute(get(), at({ topicId: t.id })), 404);
        const { activities } = await got(topicRoute(get(), at({ topicId: t.id })));
        expect(activities.checkup).toBe(false);
      }
      for (const day of READ_ON) {
        const { progress, lessons, week } = parentRead[k.name][day].en;
        expect([progress.journeys, progress.lessons, progress.improved]).toEqual([[], [], []]);
        expect([lessons.lessons, week.lessons, week.improved]).toEqual([[], [], []]);
      }
    }
  });
});

describe("practice tests: what the app marks, and what only a parent can", () => {
  const waits = (a: Asked) =>
    a.did === "model" || (a.format.startsWith("type_") && a.did === "wrong" && !a.closed);

  it("the test at school is in the study plan, with its own two topics", () => {
    expect(seen.offer).toMatchObject({ title: "EMS test", subjectCode: "EMS", canPractise: true });
    const mine = [T("EMS-G7-T1-02"), T("EMS-G7-T1-03")];
    // From the Friday: next week's study days before the test, and nothing on or after it.
    const suggested = seen.week.days.filter((d: Reply) => d.suggested.length > 0);
    expect(suggested.map((d: Reply) => d.day)).toEqual([dateOf(15), dateOf(16)]);
    for (const x of suggested.flatMap((d: Reply) => d.suggested))
      expect(x.subjectName).toBe("Economic and Management Sciences");
    // On the Monday itself, today's study is that test, with topics that can be practised.
    expect(seen.study).toMatchObject({ testTitle: "EMS test", subjectCode: "EMS" });
    expect(seen.study.topics.length).toBeGreaterThan(0);
    for (const t of seen.study.topics) {
      expect(mine.map((x) => x.id)).toContain(t.id);
      expect(t.practise).toBe(true);
    }
  });

  it("a sentence or a paper answer is never marked by the app, not even the memo's own words", () => {
    const sentences = taken.flatMap((t) =>
      t.asked.flatMap((a, i) => (a.did === "model" ? [{ a, r: t.result.answers[i] }] : [])),
    );
    expect(sentences.length).toBeGreaterThan(10);
    for (const { a, r } of sentences)
      expect(r, a.key).toMatchObject({
        ...{ markedBy: "waiting", correct: false, marksAwarded: null },
        ...{ marks: a.marks, writtenFormat: a.format },
      });
    for (const s of ["ENGHL", "AFRFAL", "EMS", "TECH", "NS", "LO"])
      expect(sentences.map((x) => x.a.key.split("-")[0])).toContain(s);
  });

  it("everything else is marked as the files say; a word it does not know waits, unless closed", () => {
    const kinds = new Set<string>();
    for (const { asked, result, kid: k } of taken) {
      asked.forEach((a, i) => {
        const r = result.answers[i];
        if (a.did === "model") return;
        kinds.add(`${a.format.startsWith("type_") ? "typed" : "tapped"} ${a.did}`);
        expect(r.markedBy, a.key).toBe(waits(a) ? "waiting" : "app");
        expect(r.correct, a.key).toBe(a.did === "right");
        if (waits(a)) return void kinds.add("typed and waiting");
        expect(r.marksAwarded).toBe(a.did === "right" ? a.marks : 0);
        if (a.did === "right") expect(r.right).toBeNull();
        else if (a.format.startsWith("type_")) expect(r.right).toBe(asWritten(k, a.key).w.model);
        else {
          isTheRightAnswer(k, a.key, r.right);
          expect(r.workedStep).toBe(asWritten(k, a.key).w.why);
        }
      });
      const marks = (xs: Asked[]) => xs.reduce((n, a) => n + a.marks, 0);
      expect(result).toMatchObject({
        marksAwarded: marks(asked.filter((a) => a.did === "right")),
        marksTotal: marks(asked),
        waitingCount: asked.filter(waits).length,
      });
    }
    expect([...kinds].sort()).toEqual([
      ...["tapped right", "tapped wrong", "typed and waiting", "typed right", "typed wrong"],
    ]);
  });

  it("the parent reads the same marks and is asked to mark; then only their ticks change it", async () => {
    vi.setSystemTime(FIRST_DAY + (LAST_DAY - 1) * DAY + 7 * 3_600_000);
    for (const k of [Ruan, Sipho, Zintle]) {
      const mine = taken.filter((t) => t.kid === k);
      const waiting = mine.reduce((n, t) => n + t.result.waitingCount, 0);
      const { progress } = parentRead[k.name][LAST_DAY].en;
      for (const t of mine)
        expect(progress.tests.find((x: Reply) => x.id === t.testId)).toMatchObject({
          ...{ subject: t.subject, marks: t.result.marksAwarded },
          // Only checked answers are in "out of": what waits is not lost marks.
          of: t.result.answers
            .filter((a: Reply) => a.markedBy !== "waiting")
            .reduce((n: number, a: Reply) => n + a.marks, 0),
          waiting: t.result.waitingCount,
        });
      if (k === Ruan)
        expect([waiting, progress.youCan.kind === "check_answers"]).toEqual([0, false]);
      else expect(progress.youCan).toEqual({ kind: "check_answers", count: waiting });
    }

    // Two-mark sentences, marked by the parent: the first point only.
    const test = taken.find((t) => t.subject === "EMS" && t.kid === Sipho)!;
    const index = test.asked.findIndex((a) => a.format === "written" && a.marks > 1);
    expect(index).toBeGreaterThanOrEqual(0);
    state.parentId = Sipho.parentId;
    const report = () =>
      got(parentTestRoute(new Request(url), at({ childId: Sipho.id, testId: test.testId })));
    const before = await report();
    const { w } = asWritten(Sipho, test.asked[index].key);
    expect(before.answers[index]).toMatchObject({
      ...{ markedBy: "waiting", marksAwarded: null, right: w.model },
      written: { pointsEn: w.points, pointsTicked: [] },
    });
    const tick = { childId: Sipho.id, testId: test.testId, index, ticked: [0] };
    expect(await checkTestAnswer(db, Sipho.parentId, tick)).toEqual({ ok: true, marksAwarded: 1 });
    const after = await report();
    expect(after.answers[index]).toMatchObject({
      ...{ markedBy: "parent", marksAwarded: 1, correct: false },
    });
    expect(after.marks).toBe(before.marks + 1);
    expect(JSON.stringify(after)).not.toMatch(FORBIDDEN);
  });

  it("a Grade 3 child is offered no test, and a test changes nothing in My Progress", async () => {
    await signIn(Lindiwe);
    expect((await got(examsRoute(get()))).canChooseTest).toBe(false);
    for (const subjectCode of ["ENGHL", "AFRFAL"]) {
      const topicIds = [T(subjectCode === "ENGHL" ? "ENGHL-G3-T1-02" : "AFRFAL-G3-T1-04").id];
      await got(examSubjectRoute(get(), at({ code: subjectCode })), 404);
      await got(examStart(post(token, { subjectCode, topicIds })), 404);
    }
    // Drama, Theme 1 was asked in a test only: no line about it.
    const items = childRead.Sipho[LAST_DAY].subjects.flatMap((s: Reply) => s.items);
    expect(taken.some((t) => t.subject === "CADRAMA")).toBe(true);
    expect(items.map((x: Reply) => x.id)).not.toContain(T("CADRAMA-G7-T1-01").id);
  });
});

describe("another family", () => {
  it("no parent reads, and no child opens, what belongs to the other family", async () => {
    vi.setSystemTime(FIRST_DAY + (LAST_DAY - 1) * DAY + 8 * 3_600_000);
    const doors = [parentProgressRoute, parentWeekRoute, parentMonthRoute];
    const { testId } = taken.find((t) => t.kid === Sipho)!;
    for (const [mine, theirs] of [[Sipho, Themba], ...KIDS.map((k) => [Themba, k])]) {
      state.parentId = mine.parentId;
      const child = () => at({ childId: theirs.id });
      for (const door of [...doors, parentLessonsRoute, parentTestsRoute])
        await got(door(new Request(url), child()), 404);
      const props = () => ({ ...child(), searchParams: Promise.resolve({}) }) as never;
      for (const page of [ParentProgressPage, ProgressDetailsPage])
        await expect(renderPage(page(props()))).rejects.toMatchObject({
          digest: expect.stringContaining("404"),
        });
    }
    state.parentId = Themba.parentId;
    for (const childId of [Sipho.id, Themba.id])
      await got(parentTestRoute(new Request(url), at({ childId, testId })), 404);
    const tick = { childId: Sipho.id, testId, index: 0, ticked: [] };
    await expect(checkTestAnswer(db, Themba.parentId, tick)).rejects.toThrow();

    await signIn(Themba);
    await got(testView(get(), at({ testId })), 404);
    await got(testResult(get(), at({ testId })), 404);
    await got(practiceView(get(), at({ sessionId: Sipho.practised[0].sessionId })), 404);
    await signIn(Sipho);
    await got(practiceView(get(), at({ sessionId: seen.thembaRound })), 404);
    const wrongPhone = post(Themba.deviceToken, { childId: Sipho.id, pin: Sipho.pin });
    expect((await loginRoute(wrongPhone)).status).toBeGreaterThanOrEqual(400);
  });

  it("the same EMS topic, both ways round: each parent reads only their own child's answers", async () => {
    const ems = T("EMS-G7-T1-02");
    const his = await parentReads(Themba);
    const real = truth(Themba, ems.id);
    // Ten wrong answers, none hidden: the first of each kind alone, the rest after its explanation.
    expect([real.own.right, real.helped.right]).toEqual([0, 0]);
    // Exactly one of each kind of question was asked before any of that kind was explained.
    const firsts = new Set(Themba.practised.map((a) => a.objectiveId)).size;
    expect([real.own.of, real.kinds.shown.length]).toEqual([firsts, firsts < 10 ? 1 : 0]);
    expect(real.own.of + real.helped.of).toBe(10);
    expect(itemOf(his.en, ems.id)).toMatchObject({ group: "unknown", answers: real });
    expect(his.en.progress.answers).toEqual(real);
    expect(his.en.progress.tests).toEqual([]);
    for (const k of KIDS) {
      expect(JSON.stringify(his)).not.toContain(k.name);
      expect(JSON.stringify(parentRead[k.name])).not.toContain("Themba");
    }
  });
});

/**
 * The UEI comparator: plays made-up children (docs/review/uei2/case-format.md) through the app's
 * own functions on a local database, writes down what the app then says, and compares that with
 * what is true about each child. Nothing of the app is replaced: the same functions as the website
 * (practice, "Show me how", check-up, the tutor's next step, the parent's page). Only the clock and
 * chance are fixed, so that two runs give the same file. Results: docs/review/uei2/baseline.md.
 *
 *   npx tsx --conditions=react-server --tsconfig tsconfig.json scripts/review/uei-compare.ts \
 *     --cases data/simulation/uei/dev-cases.json --out <file> [--settings default|joined|all]
 *   ... --cases <file> --compare <baseline>     every difference, case by case
 *
 * It needs a migrated and seeded database on this machine whose name contains "uei". It makes its
 * own made-up families there and removes them again. A result says how the software behaves. It is
 * never proof that a child learns.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { format, resolveConfig } from "prettier";
import { storedContentFingerprint } from "@/db/content-version";
import { createDb, type Db } from "@/db/client";
import { parentProgress } from "@/dashboard/parent-progress";
import { RETEST_LENGTH } from "@/diagnosis/checkup";
import { RULES, saDay } from "@/diagnosis/evidence";
import { topicDiagnosis } from "@/diagnosis/report";
import { helpTonight } from "@/exams/help-tonight";
import { newJourneyRules } from "@/learning/engine/store";
import { parentHeadsUps, startSkillSitting } from "@/learning/engine/sitting";
import { grade6Fractions } from "@/learning/packs/grade6-fractions";
import { topicHelp } from "@/learning/planner/home";
import { startLessonRound } from "@/learning/planner/start-help";
import { PLAN_VERSION } from "@/learning/planner/types";
import { tutorStepInTopic } from "@/learning/tutor";
import { getConfig, resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { answerFairly, helpFairly } from "@/practice/fair-twin";
import { opensWithLesson } from "@/practice/lesson-first";
import { practiceView, type Variant } from "@/practice/session";
import { subjectOffers } from "@/practice/activities";
import { startMemoryCheck } from "@/practice/remember-help";
import { startOwnPractice } from "@/practice/todays-holds";
import { openWordLesson } from "@/practice/words/open";
import { rightAnswer } from "@/questions/formats";
import { contentFingerprint } from "../db/content-fingerprint";
import { syntheticChildren, type Child, type Item } from "../test-environment/synthetic-child";
import {
  ABOUT_THE_IDEA,
  CaseFile,
  chance,
  compareRuns,
  judge,
  madeAnswer,
  memory,
  LONG_VOWEL_OBJECTIVES,
  PLURAL_OBJECTIVES,
  pluralAnswer,
  pluralShowing,
  showing,
  sittingShows,
  STORIES,
  table,
  type Case,
  type Day,
  type MadeQuestion,
  type Played,
  type Result,
  type TapQuestion,
} from "./uei-compare-rules";

/** Day 0: a Monday in the first term of 2027, 14:00 in South Africa. */
const START = Date.UTC(2027, 1, 1, 12);
const DAY = 86_400_000;
/** As the made-up child of the guided journey: at most this many check-up activities a day. */
const ACTIVITIES_A_DAY = 3;
const TOPICS = {
  "afrikaans-plurals": { codes: ["AFRFAL-G3-T1-07", "AFRFAL-G3-T3-04"], grade: 3, use: "af" },
  "decimals-compare": { codes: ["G6-T2-06"], grade: 6, use: "as the app" },
  fractions: { codes: ["G6-T2-05"], grade: 6, use: "as the app" },
} as const;

/** Every switch that changes what is compared, written out, so that no machine's .env decides. */
const OFF = {
  ALLOW_DRAFT_CONTENT: "true",
  TEACHING_ENGINE: "true",
  EARLY_HELP: "true",
  INTELLIGENT_HOME: "false",
  PARENT_DASHBOARD: "false",
  B51_SLICE1: "false",
  B51_JOINED: "false",
  B51_TRANSFER: "false",
  B51_REPEATED_KIND: "false",
  RETEACH_V44: "false",
  TEACHING_V45: "false",
};
const SETTINGS = {
  /** The code's own defaults, with drafts allowed as in the tests. */
  default: OFF,
  /** The recorded preview setting (docs/decisions/register.md): "v4.3-b51-joined". */
  joined: {
    ...OFF,
    INTELLIGENT_HOME: "true",
    PARENT_DASHBOARD: "true",
    B51_SLICE1: "true",
    B51_JOINED: "true",
  },
} as const;
type Setting = keyof typeof SETTINGS;

// ---------------------------------------------------------------------------------------
// The clock, chance and new record ids. Some app functions ask for the time and for chance
// without a parameter, and a journey's questions are drawn with a seed made from its record id
// (sitting.ts). Some queries also ask for no order of rows. The engine's own regression kit found
// all this (src/learning/engine-regression/__fixtures__/repeatable.ts); it only loads inside a
// test run, so the same few lines stand here.

const RealDate = Date;
let clock = START;
function fixClockAndChance() {
  globalThis.Date = class extends RealDate {
    constructor(...a: unknown[]) {
      // Later readings are later, so two updates of a record never tie.
      super(...((a.length ? a : [clock++]) as [number]));
    }
    static now() {
      return clock++;
    }
    static [Symbol.hasInstance](x: unknown) {
      return x instanceof RealDate;
    }
  } as unknown as DateConstructor;
}
/** Records of a child (all removed with the family) and the check-up's own tables. */
const FIXED = [
  "learnerProfile",
  "practiceSession",
  "attempt",
  "helpTry",
  "skillJourney",
  "learningDecision",
  "diagnosticItem",
  "diagnosticSkill",
  "skillLesson",
];
/**
 * The same database, with two things settled that it leaves open: rows asked for in no order, or
 * in one that can tie, come by id; and new records of a child get an id from the fixed chance.
 */
function repeatable(db: Db): Db {
  type Ask = { args: { orderBy?: unknown }; query: (a: object) => unknown };
  const byId = ({ args, query }: Ask) => {
    const given = args.orderBy === undefined ? [] : [args.orderBy].flat();
    const has = given.some((o) => o && typeof o === "object" && "id" in o);
    return query(has ? args : { ...args, orderBy: [...given, { id: "asc" }] });
  };
  type New = { args: { data: object | object[] }; query: (a: object) => unknown };
  const withId = ({ args, query }: New) =>
    query({
      ...args,
      data: Array.isArray(args.data)
        ? args.data.map((d) => ({ id: nextId(), ...d }))
        : { id: nextId(), ...args.data },
    });
  const rules = {
    findMany: byId,
    findFirst: byId,
    create: withId,
    createMany: withId,
    createManyAndReturn: withId,
  };
  const query = Object.fromEntries(FIXED.map((m) => [m, rules]));
  return db.$extends({ query } as never) as unknown as Db;
}
let ids = 0;
let idRng = chance("ids");
function nextId() {
  const h = Array.from({ length: 20 }, () => Math.floor(idRng() * 16).toString(16)).join("");
  const end = (++ids).toString(16).padStart(12, "0");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17)}-${end}`;
}
const setChance = (...about: (string | number)[]) => {
  const rng = chance(...about);
  Math.random = rng;
  return rng;
};

// ---------------------------------------------------------------------------------------
// One child

type Ctx = { db: Db; c: Case; child: Awaited<ReturnType<typeof getChild>>; parentId: string };

async function family(db: Db, c: Case, setting: Setting) {
  const email = `uei-${setting}-${c.id.toLowerCase()}@example.test`;
  await removeFamily(db, email);
  const parent = await db.user.create({
    data: { email, emailVerified: true, createdAt: new Date(START - DAY) },
  });
  await giveAccountConsent(db, parent.id);
  const plurals = c.area === "afrikaans-plurals";
  const { id } = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: TOPICS[c.area].grade,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
    language: c.language,
    // Afrikaans First Additional Language is for a child with another home language.
    homeLanguage: plurals ? "en" : c.language,
  });
  await db.learnerProfile.update({ where: { id }, data: { createdAt: new Date(START - DAY) } });
  const device = await db.familyDevice.create({
    data: { userId: parent.id, tokenHash: email, createdAt: new Date(START - DAY) },
  });
  const ctx: Ctx = { db, c, child: await getChild(db, parent.id, id), parentId: parent.id };
  return { ctx, email, deviceId: device.id };
}
/** Only the made-up families of this script, by their own addresses. */
async function removeFamily(db: Db, email: string) {
  const user = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (!user) return;
  await db.learnerProfile.deleteMany({ where: { guardianLinks: { some: { userId: user.id } } } });
  await db.user.delete({ where: { id: user.id } });
}

type Memory = ReturnType<typeof memory>;
const topicIdOf = async (db: Db, code: string) =>
  (
    await db.topic.findFirstOrThrow({
      where: { code, curriculumVersion: { isActive: true } },
      select: { id: true },
    })
  ).id;

/** Questions answered on a day: first answers, as the app stored them. */
async function questionsOn({ db, child }: Ctx, day: number) {
  const on = saDay(new RealDate(START + day * DAY));
  const all = await db.attempt.findMany({
    where: { learnerProfileId: child.id },
    select: { answeredAt: true },
  });
  return all.filter((a) => saDay(a.answeredAt) === on).length;
}
/** One question as it is written down: kind, what the child did, and if it could show the idea. */
const askedOne = (kind: string, right: boolean, shows: string | null) =>
  `${kind}: ${right ? "right" : "wrong"}${shows ? `, ${shows}` : ""}`;
const unique = (xs: string[]) => [...new Set(xs)].sort();

// ---- ordinary practice: Afrikaans plurals ------------------------------------------------

type Slot = Partial<Variant> & { questionId: string; authoredKey?: string };
type RoundPlan = {
  items: Slot[];
  pending?: { index: number; step: "again" | "twin"; ruledOut: string[]; twin?: Slot };
};

async function pluralDay(
  ctx: Ctx,
  deviceId: string,
  m: Memory,
  day: number,
  later: Played["laterChecks"],
) {
  const { db, c, child } = ctx;
  const did: string[] = [];
  const asked: Day["asked"] = [];
  const opts = { allowDraftContent: getConfig().allowDraftContent };
  // The subject's page offers a memory challenge on older work: taken first whenever it is there.
  clock = START + day * DAY - 1_800_000;
  const memoryRng = setChance(c.id, "memory", day);
  if ((await subjectOffers(db, child, "AFRFAL", { ...opts, now: new Date() })).memory) {
    const id = await startMemoryCheck(
      db,
      child,
      { subjectCode: "AFRFAL" },
      { ...opts, now: new Date(), rng: memoryRng },
    );
    if (id) {
      const went = await round(ctx, m, id, day);
      did.push(`memory challenge: ${went.said}`);
      asked.push({ in: "memory challenge", questions: went.asked });
      if (went.asked.length)
        later.push({ day, what: "memory challenge", passed: null, asked: went.asked });
    }
  }
  for (const [turn, code] of TOPICS["afrikaans-plurals"].codes.entries()) {
    const topicId = await topicIdOf(db, code);
    clock = START + day * DAY + turn * 1_800_000;
    const rng = setChance(c.id, "round", day, code);
    const now = new Date();
    // The topic's page: where the planner has help, that button comes first; else "Start practice".
    const help =
      c.usesHelp === "never"
        ? null
        : await topicHelp(db, deviceId, child, topicId, { ...opts, now });
    const sessionId = help?.way
      ? await startLessonRound(db, deviceId, child, topicId, { ...opts, now })
      : await startOwnPractice(db, child, topicId, { ...opts, now, rng });
    if (!sessionId) {
      did.push(`${code}: nothing to practise`);
      continue;
    }
    const went = await round(ctx, m, sessionId, day);
    asked.push({ in: `${code}: round`, questions: went.asked });
    did.push(`${code}: round${help?.way ? ` with help (${help.way})` : ""} ${went.said}`);
  }
  return { did, asked };
}

async function round({ db, c, child }: Ctx, m: Memory, sessionId: string, day: number) {
  const drafts = getConfig().allowDraftContent;
  let [first, right] = [0, 0];
  /** The questions about plurals, in order. */
  const asked: string[] = [];
  const aboutPlurals = (s: Slot) =>
    PLURAL_OBJECTIVES.some((o) => s.authoredKey!.startsWith(`${o}-`));
  /** The way on the lesson's screen last, sent back with the answer as the website does. */
  const open = async (slot: Slot) => {
    const lesson = await openWordLesson(db, child.id, sessionId, { drafts, pictures: true });
    if (!lesson) return undefined;
    if (aboutPlurals(slot) && !lesson.own)
      m.shown({
        day,
        id: `${lesson.subject?.kind ?? "words"}: ${lesson.prompt} (${lesson.way})`,
        about: "plurals",
        way: lesson.way,
      });
    return lesson.way;
  };
  for (let n = 0; n < 200; n++) {
    clock += 30_000;
    const view = (await practiceView(db, child.id, sessionId))!;
    if (view.completed && !view.help)
      return {
        said: `${right}/${first} right at first`,
        asked,
      };
    const plan = (await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } }))
      .plan as unknown as RoundPlan;
    const p = plan.pending;
    const index = p?.index ?? view.index;
    const slot = p?.step === "twin" ? p.twin! : plan.items[index];
    const rng = setChance(c.id, "answer", sessionNumber(day, slot), p?.step ?? "first", index);
    const q: TapQuestion = {
      id: slot.authoredKey!,
      format: slot.tap!.format,
      prompt: slot.tap!.prompt,
      options: slot.tap!.options,
      targets: slot.tap!.targets,
      // A word made of tiles is sent as its tiles, in order.
      answer:
        slot.tap!.format === "build_word"
          ? rightAnswer(slot.mark!).split(",")
          : (slot.mark!.answer as TapQuestion["answer"]),
      ruledOut: p?.ruledOut,
    };
    const ofWord = (w: string) => chance(c.id, "word", w);
    const reply = () => pluralAnswer(q, m.way(day), rng, ofWord);
    if (p) {
      if (c.usesHelp === "never") {
        // "Show me the answer": no lesson, no second try.
        const r = await helpFairly(
          db,
          child.id,
          { sessionId, index, step: p.step, gaveUp: true },
          { now: new Date(), rng },
        );
        if (!r.ok) throw new Error(`${c.id}: help refused (${r.reason})`);
        continue;
      }
      const way = await open(slot);
      const r = await helpFairly(
        db,
        child.id,
        { sessionId, index, step: p.step, answer: reply(), ...(way && { way }) },
        { now: new Date(), rng },
      );
      if (!r.ok)
        throw new Error(`${c.id}: try after help with ${slot.authoredKey} refused (${r.reason})`);
      continue;
    }
    const begins = c.usesHelp === "always" || (await opensWithLesson(db, child.id, sessionId));
    const way = begins ? await open(slot) : undefined;
    const r = await answerFairly(
      db,
      child.id,
      {
        sessionId,
        index,
        answer: reply(),
        hintShown: c.usesHelp === "always",
        ...(way && { way }),
      },
      { now: new Date(), rng },
    );
    if (!r.ok) throw new Error(`${c.id}: ${slot.authoredKey} refused (${r.reason})`);
    first++;
    if (r.correct) right++;
    if (aboutPlurals(slot))
      asked.push(askedOne(q.id, r.correct, pluralShowing(q, m.way(day).how, ofWord)));
  }
  throw new Error(`${c.id}: the round did not end`);
}
/** Chance by day and question, so that another order of questions does not change an answer. */
const sessionNumber = (day: number, slot: Slot) => `${day}:${slot.authoredKey}`;

/** What the parent's page and the evening note say about the plural parts of the two topics. */
async function pluralState(
  ctx: Ctx,
  day: number,
  { did, asked }: Pick<Day, "did" | "asked">,
): Promise<Day> {
  const { db, c, child, parentId } = ctx;
  const cfg = getConfig();
  const now = new Date();
  const out: Day = { ...emptyDay(day, did, asked), questions: await questionsOn(ctx, day) };
  const p = await parentProgress(db, parentId, child.id, {
    language: c.language,
    allowDraftContent: cfg.allowDraftContent,
    teachingEngine: cfg.teachingEngine,
    now,
  });
  // Where the idea cannot show (only short words), the child can do it: nothing hard is there.
  const hard = ["always-doubles", "keeps-both-vowels"].includes(c.truth.reason ?? "")
    ? LONG_VOWEL_OBJECTIVES
    : PLURAL_OBJECTIVES;
  const objectives = new Map(
    (
      await db.objective.findMany({
        where: { code: { in: hard } },
        select: { id: true, code: true },
      })
    ).map((o) => [o.id, o.code]),
  );
  for (const code of TOPICS["afrikaans-plurals"].codes) {
    const id = await topicIdOf(db, code);
    const codeOf = await mixUpCodes(db, id);
    const item = p.subjects.flatMap((s) => s.items).find((x) => x.id === id);
    if (item) {
      out.parent.push(`${code}: ${item.group}`);
      if (item.group === "needs" && hard.some((o) => o.startsWith(code)))
        out.difficulty.push(`topic ${code}`);
      for (const part of item.parts ?? [])
        for (const o of (part.objectiveIds ?? []).flatMap((x) => objectives.get(x) ?? [])) {
          if (part.state !== "unknown") out.known.push(o);
          if (part.state === "needs") out.difficulty.push(o);
          if (part.state === "well") out.alone.push(o);
        }
      for (const text of item.mixUps ?? []) {
        const name = codeOf.get(text) ?? "unknown mix-up";
        if (PLURAL_CODES.includes(name)) out.reasons.push(name);
        out.parent.push(`${code}: page says a mix-up came back (${name})`);
      }
    }
    const night = await helpTonight(db, child, { id, title: code }, "AFRFAL", {
      allowDraftContent: cfg.allowDraftContent,
      now,
      language: c.language,
    });
    if (night.watchOut?.kind === "own") {
      const name = codeOf.get(night.watchOut.text) ?? "unknown mix-up";
      if (PLURAL_CODES.includes(name)) out.reasons.push(name);
      out.parent.push(`${code}: evening note says watch out (${name})`);
    }
  }
  return tidy(out);
}
const PLURAL_CODES = [
  "MEERVOUD_DUBBEL",
  "DUBBEL_ONNODIG",
  "VOKAAL_BLY",
  "MEERVOUD_S_E",
  "MEERVOUD_EEN",
];
/** Which code stands behind each sentence a parent reads about a mix-up. */
async function mixUpCodes(db: Db, topicId: string) {
  const rows = await db.question.findMany({
    where: { objective: { topicId } },
    select: { content: true },
  });
  return new Map(
    rows.flatMap((r) =>
      Object.entries(
        (r.content as { mixUpText?: Record<string, Record<string, string>> } | null)?.mixUpText ??
          {},
      ).flatMap(([code, said]) => Object.values(said).map((t) => [t, code] as const)),
    ),
  );
}

const emptyDay = (day: number, did: string[], asked: Day["asked"]): Day => ({
  day,
  did,
  asked: asked.filter((a) => a.questions.length > 0),
  questions: 0,
  difficulty: [],
  known: [],
  alone: [],
  reasons: [],
  earlier: false,
  // Ordinary practice has no such rule; the check-up says its own below.
  stories: "not enough answers",
  parent: [],
});
const tidy = (d: Day): Day => ({
  ...d,
  difficulty: unique(d.difficulty),
  known: unique(d.known),
  alone: unique(d.alone),
  reasons: unique(d.reasons),
});

// ---- the check-up and what follows it: decimals and fractions ------------------------------

/**
 * The skills this child's difficulty is in: those with a kind of question that is about the idea
 * (declared in uei-compare-rules.ts). For a child without one idea, and for decimals: every target.
 */
function focusSkills(c: Case, skills: { code: string; kind: string; items: string[] }[]) {
  const kinds = ABOUT_THE_IDEA[c.truth.reason ?? ""];
  return skills
    .filter((s) => s.kind === "target" && (!kinds || s.items.some((k) => kinds.includes(k))))
    .map((s) => s.code);
}

async function checkupChild(ctx: Ctx, m: Memory) {
  const { db, c, child, parentId } = ctx;
  const area = c.area as "decimals-compare" | "fractions";
  const topicId = await topicIdOf(db, TOPICS[area].codes[0]);
  const skills = (
    await db.diagnosticSkill.findMany({
      where: { topicId },
      orderBy: { sortOrder: "asc" },
      select: { id: true, code: true, kind: true, items: { select: { generatorKey: true } } },
    })
  ).map((s) => ({ ...s, items: s.items.map((i) => i.generatorKey) }));
  const focus = focusSkills(c, skills);
  // Where the gap is in the earlier step, only teaching of that step can close it.
  const teaches = c.truth.earlierGap
    ? skills.filter((s) => s.kind === "earlier").map((s) => s.code)
    : focus;
  const earlierSteps = new Set(skills.filter((s) => s.kind === "earlier").map((s) => s.code));
  const driver = syntheticChildren(db, new RealDate(START), {
    allowDraftContent: getConfig().allowDraftContent,
  });
  let day = 0;
  let n = 0;
  /** The questions of the activity going on, and of today's later checks by skill. */
  let questions: string[] = [];
  const laterAsked = new Map<string, string[]>();
  const notModelled: Record<string, number> = {};
  let sitting: ReturnType<typeof sittingShows> | null = null;
  const explained = (about: string, way: string) => {
    if (teaches.includes(about) || focus.includes(about))
      m.shown({ day, id: `${about}: ${way}`, about, way }, teaches.includes(about));
  };
  const player: Child = {
    name: c.id,
    gap: {},
    takesHints: c.usesHelp === "always",
    // The driver asks for an answer; the child's own choice is handed over under a name of ours,
    // in the driver's copy of the question only. The app marks what was sent, as always.
    behave: ({ item, skill }) => {
      const planned = item as Item & {
        generatorKey?: string;
        laterRecheck?: boolean;
        purpose?: string;
      };
      const kind = planned.generatorKey ?? "";
      sitting?.question();
      // The child gets the question without the app's list of mix-ups (`wrong`).
      const { type, prompt, answer } = item.q;
      const choices = "choices" in item.q ? item.q.choices : undefined;
      const q: MadeQuestion = { generatorKey: kind, type, prompt, choices, answer };
      const fine = !c.truth.earlierGap && earlierSteps.has(skill ?? "");
      const way = m.way(day);
      const a = madeAnswer(area, q, way, chance(c.id, "answer", day, n++, prompt), fine);
      const shows = showing(area, q, way.how, fine);
      if (shows === "not modelled") notModelled[kind] = (notModelled[kind] ?? 0) + 1;
      const line = askedOne(kind, a === answer, shows);
      questions.push(line);
      if (planned.laterRecheck || planned.purpose === "later-check") {
        const key = `${day} ${skill}`;
        laterAsked.set(key, [...(laterAsked.get(key) ?? []), line]);
      }
      if (a === answer) return "right";
      item.q.wrong = { [a]: "chosen" } as unknown as typeof item.q.wrong;
      return "chosen";
    },
    learner: child,
    parentId,
    // The driver adds a skill's code when its lesson is finished, or a scene's when that is done.
    taught: new (class extends Set<string> {
      add(what: string) {
        const way = sitting?.named(what);
        if (way) explained(sitting!.code, way);
        return super.add(what);
      }
    })(),
    headsUp: new Set(),
    newPictures: new Set(),
    withHelp: new Set(),
    log: [],
  };

  const days: Day[] = [];
  const hardOn: number[] = [];
  for (day of c.days) {
    const did: string[] = [];
    const asked: Day["asked"] = [];
    for (let k = 0; k < ACTIVITIES_A_DAY; k++) {
      clock = START + day * DAY + k * 3_600_000;
      setChance(c.id, "activity", day, k);
      const now = new Date();
      const step = await tutorStepInTopic(db, child, topicId, driver.opts(now));
      sitting = null;
      questions = [];
      if (step.kind === "journey") {
        const code = skills.find((s) => s.id === step.skillId)!.code;
        // Opening it is what the driver does next; opened once, the same sitting is given again.
        const r = await startSkillSitting(db, child, step.skillId, now);
        const plan = r.ok
          ? ((await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } }))
              .plan as unknown as { lesson?: { explanation: 1 | 2; skillId?: string } })
          : null;
        sitting = sittingShows(code, plan?.lesson?.explanation ?? 1);
      } else if (step.kind === "practice")
        // Extra practice can stop for a scene as well.
        sitting = sittingShows(skills.find((s) => s.id === step.skillId)!.code, 1);
      const line = await driver.act(player, step, now);
      if (line === null) {
        did.push(`rest${step.kind === "rest" ? ` (${step.why})` : ""}`);
        break;
      }
      did.push(line);
      asked.push({ in: line, questions });
      if (step.kind === "step" && step.step === "lesson") {
        const code = skills.find((s) => s.id === step.skillId)!.code;
        explained(code, `explanation ${step.explanation}`);
      }
      if (/refused/.test(line)) break;
    }
    days.push(await checkupState(ctx, topicId, focus, day, { did, asked }));
    if (isHard(c, m, day)) hardOn.push(day);
  }
  const later = (await laterChecks(ctx, topicId, focus)).map(({ skill, ...l }) => ({
    ...l,
    asked: laterAsked.get(`${l.day} ${skill}`) ?? [],
  }));
  return { days, hardOn, laterChecks: later, notModelled };
}
const isHard = (c: Case, m: Memory, day: number) => {
  const { how, guess } = m.way(day);
  return c.truth.difficulty && (how !== "right" || guess >= 0.5);
};

async function checkupState(
  ctx: Ctx,
  topicId: string,
  focus: string[],
  day: number,
  { did, asked }: Pick<Day, "did" | "asked">,
): Promise<Day> {
  const { db, c, child, parentId } = ctx;
  const cfg = getConfig();
  const now = new Date();
  const out: Day = { ...emptyDay(day, did, asked), questions: await questionsOn(ctx, day) };
  const d = (await topicDiagnosis(db, child, topicId, {
    allowDraftContent: cfg.allowDraftContent,
    now,
  }))!;
  for (const s of d.skills.filter((x) => x.kind === "target")) {
    if (s.evidence.answers > 0) out.parent.push(`check-up page, ${s.code}: ${s.word}`);
    if (!focus.includes(s.code)) continue;
    if (s.evidence.state !== "not_enough_evidence") out.known.push(s.code);
    if (s.evidence.state === "needs_help") out.difficulty.push(s.code);
    if (s.word === "strong" || s.word === "learnt") out.alone.push(s.code);
    if (s.earlier?.verdict === "starts_earlier") out.earlier = true;
  }
  for (const f of d.findings.filter((x) => x.status === "likely")) out.reasons.push(f.code);
  const { flagged, application: told, calculation: sums } = d.wordProblems;
  const rule = RULES.wordProblems;
  if (flagged) {
    out.stories = "flagged";
    out.reasons.push(STORIES);
    out.parent.push("check-up page: word problems are the hard part");
  } else if (
    told.answers >= rule.answers &&
    told.days >= rule.days &&
    sums.answers >= rule.calcAnswers
  )
    out.stories = "not flagged";
  if (d.resting.length) out.parent.push("check-up page: a teacher could help");
  const p = await parentProgress(db, parentId, child.id, {
    language: c.language,
    allowDraftContent: cfg.allowDraftContent,
    teachingEngine: cfg.teachingEngine,
    now,
  });
  const codes = new Map(d.skills.map((s) => [s.id, s.code]));
  for (const x of p.subjects.flatMap((s) => s.items))
    out.parent.push(`progress page, ${codes.get(x.id) ?? "whole topic"}: ${x.group}`);
  for (const h of await parentHeadsUps(db, parentId, child.id))
    out.parent.push(`note to the parent: ${h.note}`);
  return tidy(out);
}

/** The checks that come later than the teaching: a week after, and the journey's own. */
async function laterChecks({ db, child }: Ctx, topicId: string, focus: string[]) {
  const dayOf = (at: Date) =>
    Math.round((Date.parse(saDay(at)) - Date.parse(saDay(new RealDate(START)))) / DAY);
  const skills = await db.diagnosticSkill.findMany({
    where: { topicId, code: { in: focus } },
    select: { id: true, code: true },
  });
  const codeOf = (id: string | null) => skills.find((s) => s.id === id)?.code;
  const week = await db.attempt.findMany({
    where: {
      learnerProfileId: child.id,
      laterRecheck: true,
      skillId: { in: skills.map((s) => s.id) },
    },
    orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
    select: { practiceSessionId: true, skillId: true, isCorrect: true, answeredAt: true },
  });
  const sittings = [...Map.groupBy(week, (a) => a.practiceSessionId).values()]
    .filter((xs) => xs.length >= RULES.retention.questions)
    .map((xs) => ({
      day: dayOf(xs[0].answeredAt),
      skill: codeOf(xs[0].skillId),
      what: `${codeOf(xs[0].skillId)}: a week later`,
      passed: xs.filter((x) => x.isCorrect).length >= RULES.retention.passRight,
    }));
  const kinds = {
    remembered: true,
    late_check_passed: true,
    forgotten: false,
    late_check_failed: false,
  };
  const decided = await db.learningDecision.findMany({
    where: {
      learnerProfileId: child.id,
      kind: { in: Object.keys(kinds) as (keyof typeof kinds)[] },
      journey: { skillId: { in: skills.map((s) => s.id) } },
    },
    orderBy: [{ decidedOn: "asc" }, { seq: "asc" }],
    select: { kind: true, decidedOn: true, journey: { select: { skillId: true } } },
  });
  return [
    ...sittings,
    ...decided.map((d) => ({
      day: dayOf(d.decidedOn),
      skill: codeOf(d.journey.skillId),
      what: `${codeOf(d.journey.skillId)}: ${d.kind}`,
      passed: kinds[d.kind as keyof typeof kinds],
    })),
  ].sort((a, b) => a.day - b.day || a.what.localeCompare(b.what));
}

// ---------------------------------------------------------------------------------------
// The whole run

async function play(db: Db, c: Case, setting: Setting): Promise<Result> {
  clock = START;
  setChance(c.id, "family");
  ids = 0;
  idRng = chance(c.id, "ids");
  const { ctx, email, deviceId } = await family(db, c, setting);
  const m = memory(c);
  let played: Omit<Played, "explanations" | "taughtDay">;
  if (c.area === "afrikaans-plurals") {
    const days: Day[] = [];
    const hardOn: number[] = [];
    const laterChecks: Played["laterChecks"] = [];
    for (const day of c.days) {
      const went = await pluralDay(ctx, deviceId, m, day, laterChecks);
      days.push(await pluralState(ctx, day, went));
      if (isHard(c, m, day)) hardOn.push(day);
    }
    played = { days, hardOn, laterChecks, notModelled: {} };
  } else played = await checkupChild(ctx, m);
  await removeFamily(db, email);
  const all: Played = {
    ...played,
    explanations: m.explanations,
    taughtDay: m.taughtDay,
  };
  const { grade, use } = TOPICS[c.area];
  return {
    id: c.id,
    area: c.area,
    grade,
    language: c.language,
    languageOfUse: use === "af" ? "af" : c.language,
    truth: c.truth,
    verdict: judge(c, all),
    played: all,
  };
}

const git = (...a: string[]) => execFileSync("git", a, { encoding: "utf8" }).trim();
/** What the app is made of, without the simulation's own files. */
const APP = ["--", "src", "prisma", "data", ":(exclude)data/simulation"];
const sameApp = (a: string, b?: string) => {
  try {
    git("diff", "--quiet", a, ...(b ? [b] : []), ...APP);
    return true;
  } catch {
    return false;
  }
};
/** The commit this app came with: documents and review scripts after it change nothing here. */
function appCommit() {
  if (!sameApp("HEAD")) return `${git("rev-parse", "HEAD")} with changes not committed`;
  const line = git("rev-list", "--first-parent", "-n", "200", "HEAD").split("\n");
  const other = line.findIndex((x) => !sameApp(x, "HEAD"));
  return line[(other === -1 ? line.length : other) - 1];
}

async function main() {
  const { values: o } = parseArgs({
    options: {
      cases: { type: "string" },
      out: { type: "string" },
      compare: { type: "string" },
      settings: { type: "string", default: "all" },
    },
  });
  if (!o.cases || (!o.out && !o.compare))
    throw new Error("Give --cases <file> and --out <file> or --compare <baseline>.");
  const wanted = (Object.keys(SETTINGS) as Setting[]).filter((s) =>
    [s, "all"].includes(o.settings),
  );
  if (!wanted.length) throw new Error(`--settings is ${Object.keys(SETTINGS).join(", ")} or all`);
  const { cases } = CaseFile.parse(JSON.parse(readFileSync(o.cases, "utf8")));

  const url = new URL(getConfig().databaseUrl);
  if (!["localhost", "127.0.0.1"].includes(url.hostname) || !url.pathname.includes("uei"))
    throw new Error('Only on a database on this machine whose name contains "uei".');
  const db = repeatable(createDb(getConfig().databaseUrl));
  const contentVersion = await storedContentFingerprint(db);
  const { isProduction } = getConfig();
  if (isProduction) throw new Error("Never in production.");
  if (contentVersion !== (await contentFingerprint(process.cwd(), { isProduction })))
    throw new Error("The database does not hold this checkout's content: seed it first.");

  const commit = appCommit();
  fixClockAndChance();
  const runs = [];
  for (const setting of wanted) {
    Object.assign(process.env, SETTINGS[setting]);
    resetConfigForTests();
    const results: Result[] = [];
    for (const c of cases) results.push(await play(db, c, setting));
    runs.push({
      setting,
      switches: SETTINGS[setting],
      rulesVersion: newJourneyRules(grade6Fractions).version,
      plannerVersion: PLAN_VERSION,
      table: table(results),
      results,
    });
  }
  await db.$disconnect();
  const all = {
    note: "Made-up children. How the software behaves, never proof that a child learns.",
    commit,
    contentVersion,
    clock: {
      day0: new RealDate(START).toISOString(),
      checkUpActivitiesADay: ACTIVITIES_A_DAY,
      questionsInShowWhatYouLearnt: RETEST_LENGTH,
    },
    runs,
  };
  if (o.out) {
    const style = { ...(await resolveConfig("package.json")), parser: "json" };
    writeFileSync(o.out, await format(JSON.stringify(all), style));
  }
  for (const r of runs) {
    console.log(`\nSetting ${r.setting} (rules ${r.rulesVersion})`);
    for (const g of r.table) console.log(JSON.stringify(g));
  }
  if (!o.compare) return;
  const before = JSON.parse(readFileSync(o.compare, "utf8")) as typeof all;
  for (const k of ["commit", "contentVersion"] as const)
    if (before[k] !== all[k]) console.log(`\n${k}: ${before[k]} -> ${all[k]}`);
  for (const r of runs) {
    const old = before.runs.find((x) => x.setting === r.setting);
    if (!old) {
      console.log(`\nSetting ${r.setting}: not in the baseline, nothing compared`);
      continue;
    }
    const found = compareRuns(old.results, r.results);
    console.log(`\nSetting ${r.setting}: ${found.length} of ${r.results.length} cases differ`);
    for (const f of found) console.log([f.id, ...f.differences.map((x) => `  ${x}`)].join("\n"));
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

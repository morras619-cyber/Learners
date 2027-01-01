/**
 * "Ready for Friday?" (Stage 47): how ready a child is, topic by topic, for a test on the
 * calendar. A plain function: no database. The numbers are in RULES so a teacher can change them.
 *
 * - Never "needs more work" from one session: that word comes only from the existing cautious
 *   mastery flag (several answers over at least two sessions), and only after RULES.minSessions.
 * - A practice test can also show a topic is ready (enough questions on it, a good share right),
 *   but never that it is not: one test is one sitting.
 * - The child never sees these words.
 */

import type { Difficulty } from "@/evidence/child";

export const RULES = {
  /** Practice sessions on a topic before it is described at all. */
  minSessions: 2,
  /** Share of a topic's marks in the latest dress rehearsal that counts as ready... */
  readyTestShare: 0.7,
  /** ...when the topic had at least this many marks in that test. */
  minTestMarks: 3,
} as const;

export type Readiness = "ready" | "nearly" | "needs_work" | "not_started" | "too_early";

/** The parent's own language (LE8.25). English unless a page asks for Afrikaans. */
type Lang = "en" | "af";

export const READINESS_WORDS: Record<Readiness, string> = {
  ready: "Ready",
  nearly: "Nearly there",
  needs_work: "Needs more work",
  not_started: "Not started yet",
  too_early: "Too early to tell",
};

/** The order a parent reads them in: what needs attention first. */
export const READINESS_ORDER: Record<Readiness, number> = {
  needs_work: 0,
  nearly: 1,
  too_early: 2,
  not_started: 3,
  ready: 4,
};

export type TopicEvidence = {
  /** Practice sessions on the topic so far (the most on any one of its objectives). */
  sessions: number;
  /** Mastery levels of the objectives practised so far. */
  levels: ("getting_started" | "building_confidence" | "strong")[];
  /** The existing cautious "weak topic" flag on any of its objectives. */
  needsPractice: boolean;
  /** Difficulty in several rounds, whoever helped (src/evidence/child.ts). Not read: undefined. */
  difficulty?: Difficulty;
  /** Marks on this topic in the latest finished dress rehearsal for this test: checked marks
   * (which ones count: src/exams/ready-evidence.ts). */
  test: { got: number; of: number } | null;
  /** Worked on, with nothing to judge by: only questions met before in that dress rehearsal, or
   * only a check-up or lesson so far. */
  triedOnly?: boolean;
};

/** The dress rehearsal alone makes the topic "ready". */
export const readyByTest = (test: TopicEvidence["test"]) =>
  !!test && test.of >= RULES.minTestMarks && test.got / test.of >= RULES.readyTestShare;

export function readiness(e: TopicEvidence): Readiness {
  if (readyByTest(e.test)) return "ready";
  if (e.difficulty === "established") return "needs_work";
  if (e.sessions === 0) return e.triedOnly ? "too_early" : "not_started";
  if (e.sessions < RULES.minSessions || e.difficulty === "cannot_tell") return "too_early";
  if (e.difficulty === undefined && e.needsPractice) return "needs_work";
  if (e.levels.length > 0 && e.levels.every((l) => l !== "getting_started")) return "ready";
  return "nearly";
}

export type ReadyTopic = {
  id: string;
  title: string;
  readiness: Readiness;
  practise: boolean;
  /** The Educational Brain rests this topic now, so nothing is planned on it (LE5 section 4). */
  resting?: boolean;
  /** Work the Brain or a test has seen, so the sentence never says "not practised yet". */
  tried?: boolean;
  /** "Ready", and some of its marks in the dress rehearsal were given by a parent (FD-0124). */
  markedByParent?: boolean;
  /** Only these parts (objectives) of it are in the test, as the parent ticked (#176). */
  parts?: string[];
};

/** "Friday", "tomorrow", "today" or "Friday 12 June" (more than a week away), for a "YYYY-MM-DD". */
export function dayName(day: string, today: string, language: Lang = "en") {
  const locale = language === "af" ? "af-ZA" : "en-ZA";
  const d = new Date(`${day}T00:00:00Z`);
  const t = new Date(`${today}T00:00:00Z`);
  const days = Math.round((d.getTime() - t.getTime()) / 86_400_000);
  if (days === 0) return language === "af" ? "vandag" : "today";
  if (days === 1) return language === "af" ? "môre" : "tomorrow";
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(d);
  if (days < 7) return weekday;
  const date = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(d);
  return `${weekday} ${date}`;
}

const list = (words: string[], and = "and") =>
  words.length <= 1
    ? (words[0] ?? "")
    : `${words.slice(0, -1).join(", ")} ${and} ${words[words.length - 1]}`;

type SentenceInput = {
  today: string;
  testDay: string;
  topics: ReadyTopic[];
  sessions: Map<string, number>;
  rehearsal: string | null;
  language?: Lang;
};

/**
 * One plain sentence about what the app is doing, for the parent. `sessions` counts the study
 * sessions still planned per topic before the test; `rehearsal` is the day of the dress
 * rehearsal (null when there is none left).
 */
export function planSentence(input: SentenceInput): string {
  if (input.language === "af") return planSentenceAf(input);
  const { today, testDay, sessions, rehearsal } = input;
  const topics = input.topics.filter((t) => !t.resting);
  const resting = input.topics.filter((t) => t.resting);
  const when = dayName(testDay, today);
  if (testDay === today) return "The test is today. A short warm-up is all that is planned.";
  const rehearsalWords = rehearsal
    ? `the dress rehearsal is ${dayName(rehearsal, today).replace(/^(?!today|tomorrow)/, "on ")}`
    : "";
  const work = topics.filter((t) => t.readiness === "needs_work");
  const notYet = topics.filter((t) => t.readiness === "not_started" || t.readiness === "too_early");
  const planned = (ts: ReadyTopic[]) => ts.reduce((s, t) => s + (sessions.get(t.id) ?? 0), 0);
  const parts: string[] = [];
  const rests = resting.length
    ? `${list(resting.map((t) => t.title))} ${resting.length === 1 ? "is" : "are"} resting for now, so nothing is planned on ${resting.length === 1 ? "it" : "them"}.`
    : "";
  if (topics.length === 0 && rests) return rests;
  if (work.length > 0) {
    const n = planned(work);
    parts.push(
      `${list(work.map((t) => t.title))} ${work.length === 1 ? "needs" : "need"} more work: ` +
        (n > 0
          ? `${n} more short ${n === 1 ? "session is" : "sessions are"} planned before ${when}`
          : `there are no study days left for ${work.length === 1 ? "it" : "them"} before ${when}`),
    );
  } else if (notYet.some((t) => t.tried)) {
    const n = planned(notYet);
    parts.push(
      n > 0
        ? `${n} short ${n === 1 ? "session is" : "sessions are"} planned on the topics we cannot judge yet`
        : `it is too early to judge ${notYet.length === 1 ? "one topic" : `${notYet.length} topics`}, and there are no study days left for ${notYet.length === 1 ? "it" : "them"}`,
    );
  } else if (notYet.length > 0) {
    const n = planned(notYet);
    parts.push(
      n > 0
        ? `${n} short ${n === 1 ? "session is" : "sessions are"} planned on the topics not practised yet`
        : `${notYet.length === 1 ? "One topic has" : `${notYet.length} topics have`} not been practised yet, and there are no study days left for ${notYet.length === 1 ? "it" : "them"}`,
    );
  } else if (topics.length > 0 && topics.every((t) => t.readiness === "ready")) {
    parts.push("Every topic looks ready; short refreshers keep it that way");
  } else {
    parts.push(`Practice continues on each topic before ${when}`);
  }
  if (rehearsalWords) parts.push(rehearsalWords);
  const sentence = parts.join(", and ");
  return `${sentence[0].toUpperCase()}${sentence.slice(1)}.${rests && ` ${rests}`}`;
}

/**
 * The same sentence in Afrikaans, case for case (draft: a first-language reader must check it).
 * After "en" the verb moves to the end or the subject behind it, so it is written out in full
 * instead of being glued together from English parts.
 */
function planSentenceAf({ today, testDay, topics: all, sessions, rehearsal }: SentenceInput) {
  const topics = all.filter((t) => !t.resting);
  const resting = all.filter((t) => t.resting);
  if (testDay === today) return "Die toets is vandag. Net 'n kort opwarming is beplan.";
  const when = dayName(testDay, today, "af");
  const names = (ts: ReadyTopic[]) =>
    list(
      ts.map((t) => t.title),
      "en",
    );
  const planned = (ts: ReadyTopic[]) => ts.reduce((s, t) => s + (sessions.get(t.id) ?? 0), 0);
  const rests = resting.length
    ? `${names(resting)} rus vir eers, so niks word daarvoor beplan nie.`
    : "";
  if (topics.length === 0 && rests) return rests;
  const work = topics.filter((t) => t.readiness === "needs_work");
  const notYet = topics.filter((t) => t.readiness === "not_started" || t.readiness === "too_early");
  let first: string;
  if (work.length > 0) {
    const n = planned(work);
    first =
      `${names(work)} het nog werk nodig: ` +
      (n > 0
        ? `nog ${n} kort ${n === 1 ? "sessie is" : "sessies is"} voor ${when} beplan`
        : `daar is geen studiedae voor ${when} daarvoor oor nie`);
  } else if (notYet.some((t) => t.tried)) {
    const n = planned(notYet);
    first =
      n > 0
        ? `${n} kort ${n === 1 ? "sessie" : "sessies"} is beplan vir die onderwerpe waaroor ons nog nie kan oordeel nie`
        : `Dit is te vroeg om oor ${notYet.length === 1 ? "een onderwerp" : `${notYet.length} onderwerpe`} te oordeel, en daar is geen studiedae daarvoor oor nie`;
  } else if (notYet.length > 0) {
    const n = planned(notYet);
    first =
      n > 0
        ? `${n} kort ${n === 1 ? "sessie" : "sessies"} is beplan vir die onderwerpe wat nog nie geoefen is nie`
        : `${notYet.length === 1 ? "Een onderwerp is" : `${notYet.length} onderwerpe is`} nog nie geoefen nie, en daar is geen studiedae daarvoor oor nie`;
  } else if (topics.length > 0 && topics.every((t) => t.readiness === "ready")) {
    first = "Elke onderwerp lyk gereed; kort opknappings hou dit so";
  } else {
    first = `Oefening gaan voor ${when} met elke onderwerp voort`;
  }
  const last = rehearsal
    ? `, en die kleedrepetisie is ${rehearsal === today ? "vandag" : dayName(rehearsal, today, "af").replace(/^(?!môre)/, "op ")}`
    : "";
  return `${first}${last}.${rests && ` ${rests}`}`;
}

/** True when the plan has fewer study days than the topics that are not ready need. */
export function shortOfDays(topics: ReadyTopic[], sessions: Map<string, number>) {
  return topics.some(
    (t) =>
      !t.resting &&
      (t.readiness === "needs_work" || t.readiness === "not_started") &&
      (sessions.get(t.id) ?? 0) === 0,
  );
}

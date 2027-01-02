/**
 * Putting one practice exam together (LE4.02, LE4.07, LE4.09, LE4.22). Plain functions, no
 * database: the pattern (blueprint), the questions the child may be asked and the draft format of
 * the grade go in, the chosen questions per section come out. practice-exam.ts reads and stores.
 *
 * - The sections, their order and their weights are the blueprint's. A section keeps its share of
 *   the questions; what a section cannot fill goes to the others; a section with no questions is
 *   named as missing, never filled from another part of the work.
 * - New questions before ones the child has met (LE4.09), then the topic asked least so far, then
 *   the draft thinking level the pattern is most short of. Reading stays on a text for a few
 *   questions, as a school paper does, so a child does not read a new text for every question.
 * - Nothing here is a promise about the school's own paper.
 */
import { shuffle, type Rng } from "@/practice/numbers";
import { mathsContentArea, type Blueprint, type Pool } from "./blueprints";
import type { ExamFormat } from "./exam-format";
import { shareByWeight } from "./share";
import { thinkingLevel, type Level } from "./thinking-levels";

export type PaperTopic = { id: string; title: string; term: number };
export type PaperQuestion = {
  id: string;
  topicId: string;
  /** The stored question type (written questions keep their format here). */
  type: string;
  source: string;
  templateKey: string | null;
  content: unknown;
};
export type PickedQuestion<Q> = { question: Q; section: string; level: Level };

const LANGUAGES = ["ENGHL", "ENGFAL", "AFRHL", "AFRFAL"];

/**
 * The terms a paper covers, from the pattern's own words. "The whole year" in a June paper can
 * only be the year so far. Null for a pattern written in words we do not know (a test forbids it).
 */
export function termsCovered(blueprint: Pick<Blueprint, "covers">, term: number): number[] | null {
  const upTo = Array.from({ length: term }, (_, i) => i + 1);
  switch (blueprint.covers.en) {
    case "This term's topics":
      return [term];
    case "Term 1 and Term 2 topics":
      return [1, 2];
    case "Term 3 and Term 4 topics":
      return [3, 4];
    case "The whole year's topics":
      return upTo;
    default:
      return null;
  }
}

/** Which skill area a language topic is, from the ATP's own headings. */
const languageArea = (title: string) =>
  /READING AND VIEWING|LEES EN KYK/i.test(title)
    ? "reading"
    : /LANGUAGE STRUCTURES|TAALSTRUKTURE/i.test(title)
      ? "language"
      : null;

/**
 * A "visual text" (docs/research/exam-blueprints.md, section 3: an advertisement, poster, cartoon
 * or graph), known by the name of the text it belongs to in the question file ("t1-advert").
 */
export const VISUAL_TEXT =
  /advert|poster|plakkaat|comic|cartoon|strokie|spotprent|graph|grafiek|pie|map|kaart|diagram|infogra|flyer|strooibiljet/;

const passageOf = (q: PaperQuestion) => (q.content as { passage?: string } | null)?.passage ?? null;
const isSummary = (q: PaperQuestion) => !!(q.content as { summary?: boolean } | null)?.summary;
const WRITTEN = ["type_word", "type_short", "written", "on_paper"];
export const isWritten = (q: { type: string }) => WRITTEN.includes(q.type);
/** Answers a parent marks, or may have to. */
const needsParent = (q: { type: string }) => q.type === "written" || q.type === "on_paper";

/** Can this topic belong to this part of the paper at all? */
export function topicFits(pool: Pool, topic: PaperTopic, subject: string, term: number): boolean {
  switch (pool) {
    case "reading":
    case "visual":
      return languageArea(topic.title) === "reading";
    case "language":
      return languageArea(topic.title) === "language";
    case "summary":
      return LANGUAGES.includes(subject);
    case "ems_economy":
      return /the economy|history of money/i.test(topic.title);
    case "ems_financial_literacy":
      return /financial literacy/i.test(topic.title);
    case "ems_entrepreneurship":
      return /entrepreneurship/i.test(topic.title);
    case "earlier_term":
      return topic.term < term;
    case "current_term":
      return topic.term === term;
    case "topics":
      // Life Skills: only Personal and Social Well-being is written (the blueprint's own note).
      return subject !== "LS" || /development of the self|responsibility/i.test(topic.title);
    default:
      return mathsContentArea(topic.title) === pool;
  }
}

/** Can this question stand in this section (once its topic fits)? */
export function questionFits(section: Blueprint["sections"][number], q: PaperQuestion) {
  if (section.pool === "summary") return isSummary(q);
  if (isSummary(q)) return false;
  if (section.pool === "reading") return !VISUAL_TEXT.test(passageOf(q) ?? "");
  if (section.pool === "visual") return VISUAL_TEXT.test(passageOf(q) ?? "");
  // "Section A: short questions on all topics": tapped, or a word or a few words typed.
  if (section.pool === "topics" && section.markedBy === "app") return !needsParent(q);
  return true;
}

/** Give what a section cannot hold to those that can, in the paper's order. */
export function withinCapacity(counts: number[], capacity: number[]) {
  const out = counts.map((c, i) => Math.min(c, capacity[i]));
  let spare = counts.reduce((s, c) => s + c, 0) - out.reduce((s, c) => s + c, 0);
  for (let moved = true; spare > 0 && moved;) {
    moved = false;
    for (let i = 0; i < out.length && spare > 0; i++) {
      if (out[i] >= capacity[i]) continue;
      out[i]++;
      spare--;
      moved = true;
    }
  }
  return out;
}

export function assemblePaper<Q extends PaperQuestion>(input: {
  blueprint: Blueprint;
  subject: string;
  term: number;
  topics: PaperTopic[];
  questions: Q[];
  /** Questions this child has met before. */
  met: ReadonlySet<string>;
  format: ExamFormat;
  rng: Rng;
}): {
  picked: PickedQuestion<Q>[];
  missing: Blueprint["sections"];
  onPaper: Blueprint["sections"];
} {
  const { blueprint, subject, term, topics, met, format, rng } = input;
  const topicById = new Map(topics.map((t) => [t.id, t]));
  // A different order every time, so equal choices are not always the first in the bank.
  const bank = shuffle(rng, input.questions);
  const levelOf = new Map(bank.map((q) => [q.id, thinkingLevel(q, blueprint)]));
  const sections = blueprint.sections.map((section) => ({
    section,
    fits: bank.filter((q) => {
      const topic = topicById.get(q.topicId);
      return !!topic && topicFits(section.pool, topic, subject, term) && questionFits(section, q);
    }),
  }));
  // Parts done on paper stay on paper, except a summary the app has a marking guide for.
  const inApp = sections.filter(
    (s) => s.section.markedBy !== "paper" || (s.section.pool === "summary" && s.fits.length > 0),
  );
  const open = inApp.filter((s) => s.fits.length > 0);
  const capacity = open.map((s) =>
    s.section.pool === "summary"
      ? format.maxOnPaper
      : s.fits.some((q) => q.source === "template")
        ? Infinity
        : s.fits.length,
  );
  const different = new Set(open.flatMap((s) => s.fits.map((q) => q.id))).size;
  const n = Math.min(
    format.maxQuestions,
    blueprint.totalMarks,
    capacity.includes(Infinity) ? Infinity : different,
  );
  const counts = withinCapacity(
    shareByWeight(
      n,
      open.map((s) => s.section.marks),
    ),
    capacity,
  );

  const picked: PickedQuestion<Q>[] = [];
  const used = new Map<string, number>();
  let parentChecks = 0;
  let onPaper = 0;
  // Marks per draft level so far, to see which level the pattern is most short of.
  const levelMarks = (blueprint.cognitiveLevels ?? []).map(() => 0);
  const marksOf = (q: Q) => (q.content as { marks?: number } | null)?.marks ?? 1;
  const shortOf = (level: Level) => {
    if (level === null || !blueprint.cognitiveLevels) return 0;
    const total = levelMarks.reduce((s, m) => s + m, 0) + 1;
    return (blueprint.cognitiveLevels[level].percent / 100) * total - levelMarks[level];
  };

  open.forEach(({ section, fits }, i) => {
    const want = counts[i];
    const mine: PickedQuestion<Q>[] = [];
    const perTopic = new Map<string, number>();
    const perText = new Map<string, number>();
    let text: string | null = null;
    const allowed = (q: Q) => {
      if (q.source !== "template" && used.has(q.id)) return false;
      if (needsParent(q) && parentChecks >= format.maxParentChecks) return false;
      return q.type !== "on_paper" || onPaper < format.maxOnPaper;
    };
    /** Smaller is better, first difference decides. */
    const rank = (q: Q) => {
      const p = passageOf(q);
      const more = p !== null && p === text && (perText.get(p) ?? 0) < format.questionsPerText;
      return [
        met.has(q.id) ? 1 : 0,
        more ? 0 : 1,
        perTopic.get(q.topicId) ?? 0,
        used.get(q.id) ?? 0,
        -shortOf(levelOf.get(q.id) ?? null),
      ];
    };
    const best = (list: Q[]) => {
      let win: Q | null = null;
      let winRank: number[] = [];
      for (const q of list) {
        if (!allowed(q)) continue;
        const r = rank(q);
        const d = r.findIndex((x, k) => x !== winRank[k]);
        if (!win || (d >= 0 && r[d] < winRank[d])) [win, winRank] = [q, r];
      }
      return win;
    };
    const take = (q: Q) => {
      const level = levelOf.get(q.id) ?? null;
      mine.push({ question: q, section: section.key, level });
      used.set(q.id, (used.get(q.id) ?? 0) + 1);
      perTopic.set(q.topicId, (perTopic.get(q.topicId) ?? 0) + 1);
      text = passageOf(q);
      if (text) perText.set(text, (perText.get(text) ?? 0) + 1);
      if (needsParent(q)) parentChecks++;
      if (q.type === "on_paper") onPaper++;
      if (level !== null) levelMarks[level] += marksOf(q);
    };
    const written = fits.filter(isWritten);
    const tap = fits.filter((q) => !isWritten(q));
    const writtenWanted = tap.length === 0 ? want : Math.ceil(want * format.writtenShare);
    for (let k = 0; k < writtenWanted; k++) {
      const q = best(written);
      if (!q) break;
      take(q);
    }
    while (mine.length < want) {
      const q = best(tap) ?? best(written);
      if (!q) break;
      take(q);
    }
    // Questions on one text together, in the order the texts were opened; then by topic in the
    // year's order; in each, tapped before written and on paper last (as in a school test).
    const texts = [...perText.keys()];
    const order = (x: PickedQuestion<Q>) => [
      texts.indexOf(passageOf(x.question) ?? ""),
      topics.findIndex((t) => t.id === x.question.topicId),
      x.question.type === "on_paper" ? 2 : isWritten(x.question) ? 1 : 0,
    ];
    mine.sort((a, b) => {
      const [x, y] = [order(a), order(b)];
      return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
    });
    picked.push(...mine);
  });
  const asked = new Set(picked.map((p) => p.section));
  return {
    picked,
    missing: inApp.map((s) => s.section).filter((s) => !asked.has(s.key)),
    onPaper: sections.filter((s) => !inApp.includes(s)).map((s) => s.section),
  };
}

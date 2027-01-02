/**
 * "Show me first": an ordinary practice round whose first question opens its lesson by itself. The
 * child chooses it, or the planner offers it; it is never forced, and the lesson can be closed at
 * once. Opening the lesson counts as help with that question exactly as "Show me how" always does
 * (session.ts, words/open.ts), so its answer is never the child's own evidence.
 */
import "@/practice/fair-draw";
import type { Prisma } from "@/generated/prisma/client";
import type { Db } from "@/db/client";
import type { Learner } from "@/diagnosis/checkup";
import { heldObjectives } from "@/learning/planner/held-objectives";
import { toLanguage } from "@/i18n/languages";
import { HOW_TO_KINDS } from "./how-to";
import { LEVELS, type Level } from "./levels";
import { shuffle, type Rng } from "./numbers";
import {
  createSession,
  isPuzzle,
  questionsForTopics,
  SESSION_LENGTH,
  tapVariant,
  type PracticeQuestion,
  type RoundSize,
} from "./session";
import { onlySkill, skillsAt, type Made } from "./skill-asked";
import { hasMethods, kindIn, skillName, stepIsOn } from "./skill-kinds";
import { hasWordLesson, lessonKindOf, lessonSkillOf } from "./words/open";

type Opts = {
  allowDraftContent: boolean;
  heldObjectives?: ReadonlySet<string>;
  /** A question: the lesson must be about its kind (look-again.ts). */
  like?: string;
  /** A question explained before (help-round.ts): its kind goes first, where it may be asked. */
  explained?: string;
  /**
   * Questions this child had wrong lately, newest first (planner/difficulty.ts, `hardParts`). Their
   * kinds go first, the kind that went wrong most often before the others. It only chooses between
   * lessons on work that is hard already; it says nothing about the child.
   */
  missed?: readonly string[];
  rng?: Rng;
  now?: Date;
  /** The planner's help round (help-round.ts): only questions that suit its way may come first. */
  suits?: (q: PracticeQuestion) => boolean;
  /** Also a kind of sum with no written lesson yet: "Show me how" then does an example of it. */
  examples?: boolean;
};

/** The kind of question this is: what its lesson is about. Null: no lesson knows it. */
export function kindOf(q: PracticeQuestion, subject: string, learner: Learner) {
  if (q.templateKey) return q.templateKey;
  const { authoredKey } = q;
  const item = tapVariant(authoredKey!, q.content, toLanguage(learner.language), () => 0.5);
  return lessonKindOf({ authoredKey, ...item }, subject, learner.gradeNumber);
}

/**
 * The skill this question asks where it may be checked alone (skill-kinds.ts): its kind and, where that
 * holds more than one task, the task ("sound-true#end", "times-table#times"). Null: with the step off,
 * for another subject, for every kind or setting that is not allowed, and for a setting whose sums ask
 * more than one skill (skill-asked.ts).
 */
export function checkedSkill(q: PracticeQuestion, subject: string, learner: Learner) {
  if (!stepIsOn(subject)) return null;
  if (q.templateKey && hasMethods(subject, q.templateKey))
    return onlySkill(madeFor(q, subject, learner));
  if (q.templateKey) return skillName(subject, q.templateKey, { params: q.params });
  const { authoredKey } = q;
  const item = tapVariant(authoredKey!, q.content, toLanguage(learner.language), () => 0.5);
  const skill = lessonSkillOf({ authoredKey, ...item }, subject, learner.gradeNumber);
  return skill && skillName(subject, skill.kind, skill);
}
/** What skill-asked.ts needs to know of a question made by code. */
export const madeFor = (q: PracticeQuestion, subject: string, learner: Learner): Made => ({
  subject,
  templateKey: q.templateKey!,
  params: q.params,
  grade: learner.gradeNumber,
  language: toLanguage(learner.language),
});
/** Can this question ask this skill, at one of these levels? */
export function canAsk(
  q: PracticeQuestion,
  skill: string,
  subject: string,
  learner: Learner,
  levels: readonly Level[] = LEVELS,
) {
  if (!q.templateKey || !hasMethods(subject, q.templateKey))
    return checkedSkill(q, subject, learner) === skill;
  if (!stepIsOn(subject) || q.templateKey !== kindIn(skill)) return false;
  return levels.some((level) => skillsAt(madeFor(q, subject, learner), level).has(skill));
}
/**
 * What a lesson and the questions after it are matched by: that skill, so that a lesson and its later
 * check are about the same thing; everywhere else the kind, as it always was.
 */
export const askedSkill = (q: PracticeQuestion, subject: string, learner: Learner) =>
  checkedSkill(q, subject, learner) ?? kindOf(q, subject, learner);

/** The kinds of these questions (newest first), the one missed most often first. */
export function kindsMissed(
  missed: readonly string[],
  among: readonly PracticeQuestion[],
  subject: string,
  learner: Learner,
): string[] {
  const byId = new Map(among.map((q) => [q.id, q]));
  const times = new Map<string, number>();
  for (const id of missed) {
    const q = byId.get(id);
    const kind = q && askedSkill(q, subject, learner);
    if (kind) times.set(kind, (times.get(kind) ?? 0) + 1);
  }
  // A stable sort: as often wrong, then the one that went wrong last.
  return [...times].sort(([, a], [, b]) => b - a).map(([kind]) => kind);
}

/** Does a lesson exist for this question? The lessons are drafts: none where drafts are off. */
function teaches(q: PracticeQuestion, subject: string, learner: Learner, rng: Rng) {
  if (q.templateKey) return HOW_TO_KINDS.includes(q.templateKey);
  const { tap, mark } = tapVariant(q.authoredKey!, q.content, toLanguage(learner.language), rng);
  return hasWordLesson({ authoredKey: q.authoredKey, tap, mark }, subject, learner.gradeNumber);
}

/** The questions a round may ask today, and the first of them has a lesson. */
async function questionsAndFirst(db: Db, learner: Learner, topicId: string, opts: Opts) {
  const rng = opts.rng ?? Math.random;
  if (!opts.allowDraftContent) return null;
  const topic = await db.topic.findUnique({
    where: { id: topicId },
    select: { subject: { select: { code: true } } },
  });
  if (!topic) return null;
  const [found, weak, held] = await Promise.all([
    questionsForTopics(db, learner, [topicId], opts.allowDraftContent),
    db.mastery.findMany({
      where: { learnerProfileId: learner.id, needsPractice: true, objective: { topicId } },
      select: { objectiveId: true },
    }),
    // #98: never what the child stopped for today, by this door either.
    heldObjectives(db, learner, [topicId], opts.now),
  ]);
  const asked = (q: PracticeQuestion) =>
    !isPuzzle(q) && !held.has(q.objectiveId) && !opts.heldObjectives?.has(q.objectiveId);
  const questions = shuffle(rng, found.filter(asked));
  // What this child still needs practice with comes first: that is where a lesson may help.
  const needs = new Set(weak.map((w) => w.objectiveId));
  const inTurn = [
    ...questions.filter((q) => needs.has(q.objectiveId)),
    ...questions.filter((q) => !needs.has(q.objectiveId)),
  ];
  const kind = (q: PracticeQuestion) => askedSkill(q, topic.subject.code, learner);
  // The same setting of a sum gets new numbers; a hand-written one can only be asked again.
  const ofTheKind = (one: PracticeQuestion) => {
    const about = kind(one);
    const own = inTurn.filter((q) => q === one);
    return [
      ...(one.templateKey ? own : []),
      ...inTurn.filter((q) => q !== one && about && kind(q) === about),
      ...own,
    ];
  };
  const like = opts.like && inTurn.find((q) => q.id === opts.like);
  if (opts.like && !like) return null;
  // It may rest today, or be no longer hard, while another question of its kind may be asked.
  const explained = opts.explained && found.find((q) => q.id === opts.explained);
  const wrong = kindsMissed(opts.missed ?? [], found, topic.subject.code, learner);
  const candidates = like
    ? ofTheKind(like)
    : [
        ...(explained ? ofTheKind(explained) : []),
        ...wrong.flatMap((k) => inTurn.filter((q) => kind(q) === k)),
        ...inTurn,
      ];
  const first = candidates.find(
    (q) =>
      ((opts.examples && !!q.templateKey) || teaches(q, topic.subject.code, learner, rng)) &&
      (opts.suits?.(q) ?? true),
  );
  if (!first) return null;
  const others = questions.filter((q) => q !== first);
  if (!opts.missed) return { questions: [first, ...others] };
  // Straight after the lesson the child tries that kind alone, then another part, turn by turn. So
  // whether the lesson helped is read from what it was about. A sum made by code gets new numbers
  // every time, so one kind can come twice; a hand-written question is asked once.
  const alike = ofTheKind(first).filter((q) => q !== first);
  const same = !first.templateKey ? alike : alike.length > 0 ? [...alike, first] : [first, first];
  const rest = others.filter((q) => !same.includes(q));
  const turns = same.flatMap((q, i) => (rest[i] ? [q, rest[i]] : [q]));
  return { questions: [first, ...turns, ...rest.slice(same.length)] };
}

const isId = (id: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

/**
 * Can this topic start with a lesson, and does what is on record already say one may help? That is
 * so when an objective of the topic needs practice, or when the child has not practised it yet.
 */
export async function lessonFirstOffer(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: Opts,
): Promise<{ advised: boolean } | null> {
  if (!isId(topicId) || !(await questionsAndFirst(db, learner, topicId, opts))) return null;
  const known = await db.mastery.findMany({
    where: { learnerProfileId: learner.id, objective: { topicId } },
    select: { needsPractice: true },
  });
  return { advised: known.length === 0 || known.some((k) => k.needsPractice) };
}

/**
 * Starts a round on this topic with the lesson of its first question open. Null when there is
 * nothing to practise or no lesson (then start an ordinary round). The page and the phone open the
 * lesson when they see `lessonFirst`. Give a learner that belongs to the signed-in session.
 */
export async function startWithLesson(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: Opts & { size?: RoundSize; fixedLevel?: Level },
): Promise<string | null> {
  const found = isId(topicId) ? await questionsAndFirst(db, learner, topicId, opts) : null;
  if (!found) return null;
  const id = await createSession(db, learner, topicId, found.questions, {
    ...opts,
    size: opts.size ?? SESSION_LENGTH,
    activity: "round",
    inOrder: true,
  });
  if (!id) return null;
  const { plan } = await db.practiceSession.findFirstOrThrow({
    where: { id, learnerProfileId: learner.id },
    select: { plan: true },
  });
  await db.practiceSession.updateMany({
    where: { id, learnerProfileId: learner.id },
    data: { plan: { ...(plan as Prisma.JsonObject), lessonFirst: true } },
  });
  return id;
}

/** Is this round still at its first question, with the promised lesson not opened yet? */
export async function opensWithLesson(
  db: Db,
  learnerId: string,
  sessionId: string,
): Promise<boolean> {
  if (!isId(sessionId)) return false;
  const s = await db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId, kind: "practice" },
    select: { plan: true, _count: { select: { attempts: true } } },
  });
  const plan = s?.plan as { lessonFirst?: boolean; exampleBefore?: number[] } | undefined;
  return !!plan?.lessonFirst && s?._count.attempts === 0 && !plan.exampleBefore?.includes(0);
}

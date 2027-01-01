/**
 * Check-ups and skill practice: the sessions behind the diagnosis.
 *
 *  - CHECK-UP: 2 questions per skill of the topic, kinds of question chosen so that, over
 *    several check-ups, every skill is seen from every side. No right/wrong is shown, and
 *    "I'm not sure yet" is always allowed (an honest "not sure" beats a guess).
 *    FOLLOW-UPS (at most 4): after a wrong answer that MAY show a known misunderstanding, the
 *    check-up adds a different kind of question that could show the same one; after any
 *    other wrong or "not sure" answer, it adds a question on the earlier-grade skill, to see
 *    where the gap starts. One check-up a day per topic, so evidence comes from several days.
 *  - LESSON: reading a short picture lesson to the end (no answers).
 *  - GUIDED: practise one skill with hints and feedback (does not count as evidence).
 *  - INDEPENDENT: practise one skill without hints, with feedback (counts as evidence).
 *  - RETEST: fresh check-up questions on one skill, no feedback (counts as evidence).
 *
 * The questions and their answers are made when the session starts and kept on the server;
 * the child's screen never receives an answer before the child has answered. Every function
 * checks that the session belongs to the signed-in child.
 */
import { stableText } from "@/lib/stable-text";
import { isServed } from "./retired-forms";
import { z } from "zod";
import type { Db } from "@/db/client";
import { topicFilter } from "@/curriculum/browse";
import { visibleStatuses } from "@/curriculum/status";
import { Prisma } from "@/generated/prisma/client";
import { messagesFor, type Messages } from "@/i18n";
import { toLanguage, type Language } from "@/i18n/languages";
import { pick, randomInt, shuffle, type Rng } from "@/practice/numbers";
import { awardXp, XP_SESSION_COMPLETED } from "@/practice/xp";
import type { Visual } from "@/practice/visuals";
import { RULES, saDay, type Category } from "./evidence";
import { usable } from "@/evidence/corrections";
import { getConfig } from "@/lib/config";
import { bandOf, SAME_DAY_V45 } from "@/learning/engine/same-day-rules";
import { questionsLeftToday } from "@/learning/engine/daily-limit";
import { BRAIN_RULES } from "@/learning/brain";
import {
  freshForms,
  recentForms,
  retentionDue,
  retentionOutcome,
  type RetentionOutcome,
} from "./progression";
import { markDx, type DxQuestion, type Misconception } from "./generators";
import { lessonScreen, type LessonStep } from "./import";
import { twinStrictness, type HelpStep } from "@/practice/help";
import { shouldAskCheckupReason } from "@/learning/why";
import { questionTraits } from "./question-traits";
import { RIGHT_STORIES, storyApart } from "./stories";
import { generateAny, isAnyGeneratorKey } from "./registry";
import {
  checkupReasonChoices,
  planReasons,
  reasonChoiceLabels,
  reasonsShowable,
  type ReasonChoice,
} from "@/learning/checkup-reasons";
import type { ReasonCode } from "@/learning/fractions-ideas";

export const QUESTIONS_PER_SKILL = 2;
export const MAX_FOLLOW_UPS = 4;
export const SKILL_PRACTICE_LENGTH = 6;
export const RETEST_LENGTH = 5;
/** Answers from these sessions count as evidence (see evidence.ts). */
export const EVIDENCE_KINDS = ["checkup", "independent", "retest"] as const;
export const DX_KINDS = ["checkup", "guided", "independent", "retest"] as const;
export type DxKind = (typeof DX_KINDS)[number];

export type Learner = {
  id: string;
  gradeNumber: number;
  language?: string;
  homeLanguage?: string;
  artForms?: string[];
};
type Opts = { allowDraftContent: boolean; rng?: Rng; now?: Date };

type PlanItem = {
  itemId: string;
  skillId: string;
  skillCode: string;
  objectiveId: string;
  category: Category;
  generatorKey: string;
  q: DxQuestion;
  followUp?: true;
  /** v4.5: a follow-up on the SAME skill in another form (asked straight after the answer). */
  sameSkill?: true;
  /** v4.5: the target skill whose wrong answer this follow-up investigates. */
  forSkill?: string;
  /** One of the questions mixed in about a week after the skill was learnt (Stage 24c). */
  laterRecheck?: true;
};

type DxPlan = {
  items: PlanItem[];
  language: Language;
  showsDraft: boolean;
  /** Misunderstandings already followed up in this check-up. */
  askedCodes: string[];
  /** Earlier-grade skills already asked about in this check-up. */
  askedEarlier: string[];
  followUps: number;
  /** A re-check had to use a form practised in the last few days (none fresh were left). */
  reusedForms?: true;
  /** Stage 49a: the open help step after a wrong first answer (server only). */
  pending?: DxPending;
  /**
   * Founder decision 271: check-up questions after which "How did you choose your answer?" was
   * asked, and the reasons chosen (codes from a fixed list, never free text). Observation only.
   */
  reasonAsks?: number[];
  reasons?: { index: number; code: ReasonCode }[];
};

/**
 * Stage 49a, help then try again, in "practise with hints" and "practise on my own" (never in
 * check-ups and "show what you learnt", which find out rather than teach). The same ladder as
 * everyday practice (src/practice/help.ts): a hint and the same question again, then the first
 * question explained and a twin to try alone. Only the first try is evidence.
 */
type DxPending = {
  index: number;
  step: HelpStep;
  /** Step "again": the wrong first choice (multiple choice only). */
  ruledOut: string[];
  /** Step "again": what the child answered first, as shown to them; null for "not sure". */
  given: string | null;
  /** The mix-up the last wrong answer showed, if any (explained in the help). */
  misconception: string | null;
  /** Step "twin": the twin, with its answer (never sent to the phone). */
  twin?: PlanItem;
};

/** Practice kinds with help after a wrong answer. */
const HELP_KINDS: readonly DxKind[] = ["guided", "independent"];

const readPlan = (json: Prisma.JsonValue) => json as unknown as DxPlan;
const asJson = (plan: DxPlan) => plan as unknown as Prisma.InputJsonValue;

/** The check-up content of a topic this child may see; null if there is none. */
export async function topicContent(db: Db, learner: Learner, topicId: string, allowDraft: boolean) {
  if (!z.uuid().safeParse(topicId).success) return null;
  const statuses = visibleStatuses(allowDraft);
  const topic = await db.topic.findFirst({
    where: {
      id: topicId,
      ...topicFilter({
        gradeNumber: learner.gradeNumber,
        allowDraftContent: allowDraft,
        homeLanguage: learner.homeLanguage ? toLanguage(learner.homeLanguage) : undefined,
        artForms: learner.artForms,
      }),
    },
    select: { id: true, status: true },
  });
  if (!topic) return null;
  const skills = await db.diagnosticSkill.findMany({
    where: { topicId, status: { in: statuses } },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      code: true,
      kind: true,
      status: true,
      name: true,
      childName: true,
      childNameAf: true,
      earlier: { select: { earlierSkillId: true } },
      items: {
        where: { status: { in: statuses }, objective: { status: { in: statuses } } },
        // A fixed order, so the same seed always picks the same questions (an unordered list
        // follows where rows happen to sit in the database, which changes when one is updated).
        orderBy: [{ category: "asc" }, { generatorKey: "asc" }],
        select: {
          id: true,
          category: true,
          generatorKey: true,
          params: true,
          use: true,
          objectiveId: true,
          status: true,
          objective: { select: { status: true } },
        },
      },
    },
  });
  const usable = skills
    // Retired and moved forms (see retired-forms.ts) are never served.
    .map((s) => ({
      ...s,
      items: s.items.filter((i) => isAnyGeneratorKey(i.generatorKey) && isServed(i)),
    }))
    .filter((s) => s.items.length > 0);
  if (!usable.some((s) => s.kind === "target")) return null;
  const showsDraft =
    topic.status !== "approved" ||
    usable.some(
      (s) =>
        s.status !== "approved" ||
        s.items.some((i) => i.status !== "approved" || i.objective.status !== "approved"),
    );
  return { topicId: topic.id, skills: usable, showsDraft };
}
type Content = NonNullable<Awaited<ReturnType<typeof topicContent>>>;
type SkillRow = Content["skills"][number];
type ItemRow = SkillRow["items"][number];

/** Question forms for check-ups and practice. */
const practiceItems = (skill: SkillRow) => skill.items.filter((i) => i.use === "practice");
/** Question forms kept for re-checks, so a re-check shows what stuck (Stage 24c). */
const recheckItems = (skill: SkillRow) => skill.items.filter((i) => i.use === "recheck");

function makeItem(
  skill: SkillRow,
  item: ItemRow,
  rng: Rng,
  m: Messages,
  followUp = false,
  laterRecheck = false,
): PlanItem {
  return {
    itemId: item.id,
    skillId: skill.id,
    skillCode: skill.code,
    objectiveId: item.objectiveId,
    category: item.category,
    generatorKey: item.generatorKey,
    q: generateAny(item.generatorKey, item.params, rng, m),
    ...(followUp && { followUp: true as const }),
    ...(laterRecheck && { laterRecheck: true as const }),
  };
}

/** How often this child has answered each kind of question per skill (evidence only). */
async function answeredCounts(db: Db, learnerId: string, skillIds: string[]) {
  const rows = await db.attempt.groupBy({
    by: ["skillId", "category"],
    where: {
      learnerProfileId: learnerId,
      skillId: { in: skillIds },
      practiceSession: { kind: { in: [...EVIDENCE_KINDS] } },
    },
    _count: { _all: true },
  });
  const map = new Map<string, number>();
  for (const r of rows) map.set(`${r.skillId}:${r.category}`, r._count._all);
  return (skillId: string, category: string) => map.get(`${skillId}:${category}`) ?? 0;
}

/** Items of one skill, least-answered kinds first (random among equals). */
function rankItems(
  skill: SkillRow,
  items: ItemRow[],
  count: (s: string, c: string) => number,
  rng: Rng,
) {
  return shuffle(rng, items).sort(
    (a, b) => count(skill.id, a.category) - count(skill.id, b.category),
  );
}

export type StartResult =
  | { ok: true; sessionId: string }
  | { ok: false; reason: "not_available" | "done_today" | "not_unlocked" };

/** Today's check-up for a topic (an unfinished one is carried on). */
/** A "look back" check-up asks this many questions on each earlier skill (P0.1). */
export const LOOK_BACK_QUESTIONS = 3;

/**
 * Today's check-up for a topic. `focus` (P0.1, the tutor's "look back": src/learning/tutor.ts
 * lookBackSkills): instead of every skill, ask about the skills a struggling skill builds on,
 * LOOK_BACK_QUESTIONS each, so the Brain can see where the trouble starts. The same check-up in
 * every other way: no right or wrong shown, "not sure" allowed, follow-ups, one a day, evidence.
 */
export async function startCheckup(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: Opts & { focus?: readonly string[] },
): Promise<StartResult> {
  const now = opts.now ?? new Date();
  const rng = opts.rng ?? Math.random;
  const content = await topicContent(db, learner, topicId, opts.allowDraftContent);
  if (!content) return { ok: false, reason: "not_available" };
  const status = await checkupStatus(db, learner.id, topicId, now);
  if (status.unfinishedId) return { ok: true, sessionId: status.unfinishedId };
  if (status.doneToday) return { ok: false, reason: "done_today" };

  const language = toLanguage(learner.language);
  const m = messagesFor(language);
  const focus = (opts.focus ?? [])
    .map((id) => content.skills.find((s) => s.id === id))
    .filter((s): s is (typeof content.skills)[number] => !!s && practiceItems(s).length > 0);
  const targets = focus.length ? focus : content.skills.filter((s) => s.kind === "target");
  const perSkill = focus.length ? LOOK_BACK_QUESTIONS : QUESTIONS_PER_SKILL;
  const count = await answeredCounts(
    db,
    learner.id,
    targets.map((s) => s.id),
  );
  const rounds: PlanItem[][] = Array.from({ length: perSkill }, () => []);
  for (const skill of targets) {
    const ranked = rankItems(skill, practiceItems(skill), count, rng);
    // Different kinds of question for the same skill where possible.
    const chosen: ItemRow[] = [];
    for (const item of ranked) {
      if (chosen.length === perSkill) break;
      if (!chosen.some((c) => c.category === item.category)) chosen.push(item);
    }
    for (const item of ranked) {
      if (chosen.length === perSkill) break;
      if (!chosen.includes(item)) chosen.push(item);
    }
    chosen.forEach((item, i) => rounds[i].push(makeItem(skill, item, rng, m)));
  }
  const checkupItems = rounds.flatMap((r) => shuffle(rng, r));
  await mixInLaterRecheck(db, learner, content, opts.allowDraftContent, checkupItems, rng, m, now);
  // v4.5: the child's daily question limit counts check-up questions too (same-day-rules.ts).
  const left = await questionsLeftToday(db, learner.id, now);
  if (left !== null) {
    if (left < 1) return { ok: false, reason: "done_today" };
    if (checkupItems.length > left) checkupItems.length = left;
  }
  const plan: DxPlan = {
    items: checkupItems,
    language,
    showsDraft: content.showsDraft,
    askedCodes: [],
    askedEarlier: [],
    followUps: 0,
  };
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learner.id,
      topicId,
      kind: "checkup",
      startedAt: now,
      plan: asJson(plan),
    },
  });
  return { ok: true, sessionId: session.id };
}

const aboutTheSkill = (skill: SkillRow, items: ItemRow[]) =>
  items.filter((i) => !storyApart({ skillCode: skill.code, category: i.category }));

/** Practice attempts that make a question form "not fresh" for a re-check (spec 6.7). */
async function recentPractice(db: Db, learnerId: string, skill: SkillRow, now: Date) {
  const since = new Date(now.getTime() - (RULES.fresh.avoidDays + 1) * 24 * 3600_000);
  const rows = await db.attempt.findMany({
    where: {
      learnerProfileId: learnerId,
      diagnosticItemId: { in: skill.items.map((i) => i.id) },
      practiceSession: { kind: { in: ["guided", "independent"] } },
      answeredAt: { gte: since },
    },
    select: { diagnosticItemId: true, answeredAt: true },
  });
  return rows.map((r) => ({ form: r.diagnosticItemId!, at: r.answeredAt }));
}

/**
 * The question forms for a re-check of one skill: its own re-check forms (never used in
 * practice), least-answered first. Forms practised in the last few days are avoided; only if
 * none is left is the longest-ago one used, and \`reused\` says so.
 */
async function freshRecheckForms(
  db: Db,
  learnerId: string,
  skill: SkillRow,
  count: (s: string, c: string) => number,
  rng: Rng,
  now: Date,
  wanted: number,
): Promise<{ items: ItemRow[]; reused: boolean }> {
  // Never a story where the word problems are read apart: the check is about the skill (stories.ts).
  const own = aboutTheSkill(skill, recheckItems(skill));
  const candidates = rankItems(
    skill,
    own.length > 0 ? own : aboutTheSkill(skill, practiceItems(skill)),
    count,
    rng,
  );
  const practised = await recentPractice(db, learnerId, skill, now);
  const recent = recentForms(practised, now);
  const fresh = candidates.filter((i) => !recent.has(i.id));
  if (fresh.length > 0) return { items: fresh, reused: false };
  const { forms } = freshForms(
    candidates.map((i) => i.id),
    practised,
    now,
    Math.max(1, Math.min(wanted, candidates.length)),
  );
  return { items: forms.map((id) => candidates.find((i) => i.id === id)!), reused: true };
}

export type LaterRecheck = {
  skillId: string;
  /** When the skill was last counted as learnt (a passed "show what you learnt"). */
  learntAt: Date;
  /** The re-check about a week later can be mixed in now (never twice on one day: askNow). */
  due: boolean;
  /** The child's own work only. */
  answered: number;
  right: number;
  /** When the last of its questions was answered (null if none yet). */
  lastAnsweredAt: Date | null;
  /** The last time it was asked at all, also where that sitting cannot be judged. */
  lastAskedAt: Date | null;
  /** Once all its questions are answered. */
  outcome: RetentionOutcome | null;
};

/**
 * The sittings of the later check that decide, at most one for each time the skill was learnt
 * (`passes`): the first one finished, so that an old one the child comes back to is never judged as
 * well. One rule for the report's history and for what is due. Judged only when it is complete, all
 * the child's own work, and every answer came after the wait (retentionDue, as when the questions
 * were mixed in) since the skill was learnt and since it was last taught: questions made in time may
 * be answered much later. Any other is asked again when due.
 */
export function decidingRechecks<A extends { at: Date; own: boolean }>(
  sittings: readonly (readonly A[])[],
  passes: readonly Date[],
  lastTaught: (at: Date) => Date | null,
): (readonly A[])[] {
  const learntBefore = (at: Date) => Math.max(...passes.filter((p) => p < at).map(Number));
  const out = new Map<number, readonly A[]>();
  const whole = sittings.filter((s) => s.length >= RULES.retention.questions);
  for (const s of whole.toSorted((a, b) => +a.at(-1)!.at - +b.at(-1)!.at)) {
    const learnt = learntBefore(s[0].at);
    const inTime = ({ at, own }: A) =>
      own &&
      learntBefore(at) === learnt &&
      retentionDue(new Date(Math.max(learnt, +(lastTaught(at) ?? learnt))), at);
    if (Number.isFinite(learnt) && !out.has(learnt) && s.every(inTime)) out.set(learnt, s);
  }
  return [...out.values()];
}

/**
 * The re-check about a week later (spec 6.4), per skill of a topic that has been learnt for
 * now. Worked out from the stored sessions and answers every time.
 *
 * It counts only answers that were the child's own work (founder, 20 December 2026): one given
 * straight after teaching shows recall, not memory. The Brain's own classification says which, and it
 * is asked here, so that the report and the choice of questions can never count differently.
 */
export async function laterRecheckStatus(
  db: Db,
  learnerId: string,
  skillIds: string[],
  now = new Date(),
): Promise<LaterRecheck[]> {
  const passed = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      skillId: { in: skillIds },
      kind: "retest",
      completedAt: { not: null },
      correctCount: { gte: RULES.recheck.passRight },
    },
    orderBy: { completedAt: "desc" },
    select: {
      skillId: true,
      completedAt: true,
      topicId: true,
      correctCount: true,
      _count: { select: { attempts: { where: RIGHT_STORIES } } },
    },
  });
  if (passed.length === 0) return [];
  // Loaded here: fractions-brain.ts itself reads this file.
  const brain = await import("@/learning/fractions-brain");
  // One topic's skills, nearly always: its history is read once.
  const histories = new Map<string, ReturnType<typeof brain.loadTopicHistory>>();
  const out: LaterRecheck[] = [];
  for (const id of skillIds) {
    // Passed without a right story, where those say nothing about the skill (stories.ts).
    const last = passed.find(
      (p) => p.skillId === id && p.correctCount - p._count.attempts >= RULES.recheck.passRight,
    );
    if (!last) continue;
    const learntAt = last.completedAt!;
    const found = await db.attempt.findMany({
      where: {
        learnerProfileId: learnerId,
        skillId: id,
        laterRecheck: true,
        answeredAt: { gt: learntAt },
      },
      orderBy: { answeredAt: "asc" },
      select: {
        id: true,
        isCorrect: true,
        category: true,
        answeredAt: true,
        practiceSessionId: true,
        practiceSession: { select: { kind: true, completedAt: true } },
        questionId: true,
        question: { select: { authoredKey: true } },
        shown: true,
        diagnosticItemId: true,
        diagnosticItem: { select: { generatorKey: true } },
        skill: { select: { code: true } },
      },
    });
    if (!histories.has(last.topicId))
      histories.set(last.topicId, brain.loadTopicHistory(db, learnerId, last.topicId));
    const history = await histories.get(last.topicId)!;
    const uses = brain.usesIn(history);
    // The child's own work on the skill itself: a story never counts where those are read apart (stories.ts).
    const own = (a: (typeof found)[number]) =>
      uses.get(a.id) === "independent" &&
      !storyApart({ skillCode: a.skill?.code, category: a.category });
    // Teaching or help on the skill starts the wait again, as in the Brain ("no teaching in between").
    const taught = brain.lastTaught(history, id, now);
    // A re-check that held a faulty question (#117, corrections.ts), or an answer that was not the
    // child's own work, cannot be finished or judged: it is asked again, by the same rule for the
    // report and for choosing the questions.
    const sittings = [...Map.groupBy(found, (a) => a.practiceSessionId).values()].filter((s) =>
      s.every((a) => usable(a, a.question, a.skill?.code).mark),
    );
    // So is one that ended with fewer answers (a part was taken out). An unfinished check-up is always
    // carried on, so it is waited for; an unfinished practice only while it is offered (mixInLaterRecheck).
    const [decides] = decidingRechecks(
      sittings.map((s) => s.map((a) => ({ ...a, at: a.answeredAt, own: own(a) }))),
      [learntAt],
      (at) => brain.lastTaught(history, id, at),
    );
    const goesOn = ([{ practiceSession: s }]: typeof found) =>
      s.kind === "checkup" && s.completedAt === null;
    const whole = decides ?? sittings.find((s) => goesOn(s) && s.every(own)) ?? [];
    // Nothing to judge yet: what the child did show alone is still told.
    const later = whole.length > 0 ? whole : sittings.flat().filter(own);
    const right = later.filter((a) => a.isCorrect).length;
    out.push({
      skillId: id,
      learntAt,
      due: whole.length === 0 && retentionDue(taught && taught > learntAt ? taught : learntAt, now),
      answered: later.length,
      right,
      lastAnsweredAt: later.length ? later[later.length - 1].answeredAt : null,
      lastAskedAt: found.at(-1)?.answeredAt ?? null,
      outcome: decides ? retentionOutcome(right) : null,
    });
  }
  return out;
}

/**
 * The re-checks that may be mixed in now: due, and none of it asked today, so one that could not be
 * judged waits for another day. Those not asked yet come first, then the one asked longest ago, so
 * that one that keeps coming back never holds up another; else the longest-learnt first.
 */
export function askNow(status: readonly LaterRecheck[], now: Date): LaterRecheck[] {
  return status
    .filter((x) => x.due && !(x.lastAskedAt && saDay(x.lastAskedAt) === saDay(now)))
    .sort((a, b) => +(a.lastAskedAt ?? 0) - +(b.lastAskedAt ?? 0) || +a.learntAt - +b.learntAt);
}

/**
 * Mix the re-check about a week later into a new check-up or "practise on my own": a few
 * questions on ONE learnt skill that is due (askNow: the longest-learnt first), at random places but
 * never first. The child sees nothing special. Skipped if those questions already wait in an
 * unfinished session that the child can still go on with.
 */
async function mixInLaterRecheck(
  db: Db,
  learner: Learner,
  content: Content,
  allowDraftContent: boolean,
  items: PlanItem[],
  rng: Rng,
  m: Messages,
  now: Date,
  exceptSkillId?: string,
) {
  const learnerId = learner.id;
  const targets = content.skills.filter((s) => s.kind === "target" && s.id !== exceptSkillId);
  const status = await laterRecheckStatus(
    db,
    learnerId,
    targets.map((s) => s.id),
    now,
  );
  const due = askNow(status, now);
  if (due.length === 0) return;
  const open = await db.practiceSession.findMany({
    where: { learnerProfileId: learnerId, topicId: content.topicId, completedAt: null },
    select: { kind: true, skillId: true, plan: true },
  });
  const later = open.flatMap((o) =>
    (readPlan(o.plan).items ?? []).flatMap((i) =>
      i.laterRecheck ? [{ ...o, asks: i.skillId }] : [],
    ),
  );
  // "Practise on my own" is carried on only through the child's plan. Once the plan has no such step
  // left for that skill, its later check is asked elsewhere. (Loaded here: report.ts reads this file.)
  const practice = later.some((o) => o.kind === "independent")
    ? await import("./report").then((r) =>
        r.topicDiagnosis(db, learner, content.topicId, { allowDraftContent, now }),
      )
    : null;
  const offered = new Set(
    practice?.plans
      .filter((p) => p.steps.some((s) => s.kind === "independent" && s.status !== "done"))
      .map((p) => p.skillId),
  );
  const waiting = new Set(
    later
      .filter((o) => o.kind !== "independent" || offered.has(o.skillId ?? ""))
      .map((o) => o.asks),
  );
  // Only questions that are new to this child (the Brain's own "seen before"): one met before says
  // nothing about remembering. Those waiting in open work, and in this one, count as met.
  const brain = await import("@/learning/fractions-brain");
  const keyOf = ({ generatorKey, q }: PlanItem) =>
    brain.questionKey({
      ...{ generatorKey, prompt: q.prompt, correctAnswer: q.answer },
      choices: q.type === "multiple_choice" ? q.choices : null,
    });
  const met = brain.questionsSeen(await brain.loadTopicHistory(db, learnerId, content.topicId));
  for (const i of [...open.flatMap((o) => readPlan(o.plan).items ?? []), ...items])
    if (i.q) met.add(keyOf(i));
  for (const { skillId } of due.filter((d) => !waiting.has(d.skillId))) {
    const skill = targets.find((s) => s.id === skillId)!;
    const count = await answeredCounts(db, learnerId, [skill.id]);
    const { items: forms } = await freshRecheckForms(
      db,
      learnerId,
      skill,
      count,
      rng,
      now,
      RULES.retention.questions,
    );
    const mixed = [...items];
    const seen = new Set(met);
    for (let i = 0; i < RULES.retention.questions; i++) {
      const item = newQuestion(skill, forms, i, rng, m, (x) => !seen.has(keyOf(x)));
      if (!item) break;
      seen.add(keyOf(item));
      mixed.splice(randomInt(rng, 1, mixed.length), 0, item);
    }
    // Too few new ones left: none is asked, and the later check stays open. Never called learnt.
    if (mixed.length - items.length < RULES.retention.questions) continue;
    items.splice(0, items.length, ...mixed);
    return;
  }
}

/** A new question in the `turn`th form, else in another one; null: none was found. */
function newQuestion(
  skill: SkillRow,
  forms: ItemRow[],
  turn: number,
  rng: Rng,
  m: Messages,
  isNew: (made: PlanItem) => boolean,
): PlanItem | null {
  for (let f = 0; f < forms.length; f++)
    for (let tries = 0; tries < 30; tries++) {
      const made = makeItem(skill, forms[(turn + f) % forms.length], rng, m, false, true);
      if (isNew(made)) return made;
    }
  return null;
}

/** Is there a check-up to carry on, or was one finished today (South African time)? */
export async function checkupStatus(db: Db, learnerId: string, topicId: string, now = new Date()) {
  const sessions = await db.practiceSession.findMany({
    where: { learnerProfileId: learnerId, topicId, kind: "checkup" },
    orderBy: { startedAt: "desc" },
    select: { id: true, completedAt: true },
  });
  const unfinished = sessions.find((s) => !s.completedAt);
  const finished = sessions.filter((s) => s.completedAt);
  // v4.5: the child's daily question limit was reached (no new check-up today).
  const left = unfinished ? null : await questionsLeftToday(db, learnerId, now);
  return {
    unfinishedId: unfinished?.id ?? null,
    doneToday: finished.some((s) => saDay(s.completedAt!) === saDay(now)),
    dailyLimit: left !== null && left < 1,
    finishedCount: finished.length,
  };
}

/** Practice or a retest for one skill of a topic (an unfinished one is carried on). */
export async function startSkillSession(
  db: Db,
  learner: Learner,
  skillId: string,
  kind: "guided" | "independent" | "retest",
  opts: Opts & { earlierSkillIds?: string[] },
): Promise<StartResult> {
  if (!z.uuid().safeParse(skillId).success) return { ok: false, reason: "not_available" };
  const now = opts.now ?? new Date();
  const rng = opts.rng ?? Math.random;
  const row = await db.diagnosticSkill.findUnique({
    where: { id: skillId },
    select: { topicId: true, kind: true },
  });
  // Earlier-grade skills too: "go back a step" (Stage 24d). The caller checks the plan offers it.
  if (!row) return { ok: false, reason: "not_available" };
  const content = await topicContent(db, learner, row.topicId, opts.allowDraftContent);
  const skill = content?.skills.find((s) => s.id === skillId);
  if (!content || !skill) return { ok: false, reason: "not_available" };

  const open = await db.practiceSession.findFirst({
    where: { learnerProfileId: learner.id, skillId, kind, completedAt: null },
    select: { id: true },
  });
  if (open) return { ok: true, sessionId: open.id };

  const language = toLanguage(learner.language);
  const m = messagesFor(language);
  const items: PlanItem[] = [];
  if (kind === "guided") {
    // When the gap seems to start earlier, begin with a little of the earlier skill.
    for (const id of opts.earlierSkillIds ?? []) {
      const earlier = content.skills.find((s) => s.id === id);
      if (earlier) items.push(makeItem(earlier, pick(rng, practiceItems(earlier)), rng, m));
    }
  }
  const length = kind === "retest" ? RETEST_LENGTH : SKILL_PRACTICE_LENGTH;
  const count = await answeredCounts(db, learner.id, [skill.id]);
  let reusedForms = false;
  let forms: ItemRow[];
  if (kind === "retest") {
    // "Show what you learnt": forms the child has not just practised (spec 6.7).
    const fresh = await freshRecheckForms(db, learner.id, skill, count, rng, now, length);
    forms = fresh.items;
    reusedForms = fresh.reused;
  } else {
    forms = rankItems(skill, practiceItems(skill), count, rng);
  }
  if (forms.length === 0) return { ok: false, reason: "not_available" };
  // A spread of kinds of question, in turn; the same form again gets new numbers.
  let ranked = [...forms];
  while (items.length < length + (kind === "guided" ? (opts.earlierSkillIds?.length ?? 0) : 0)) {
    if (ranked.length === 0) ranked = shuffle(rng, forms);
    items.push(makeItem(skill, ranked.shift()!, rng, m));
  }
  // The re-check about a week later rides along with practising on my own.
  if (kind === "independent") {
    await mixInLaterRecheck(
      db,
      learner,
      content,
      opts.allowDraftContent,
      items,
      rng,
      m,
      now,
      skill.id,
    );
  }
  const plan: DxPlan = {
    items,
    language,
    showsDraft: content.showsDraft,
    askedCodes: [],
    askedEarlier: [],
    followUps: 0,
    ...(reusedForms && { reusedForms: true }),
  };
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learner.id,
      topicId: row.topicId,
      skillId,
      kind,
      startedAt: now,
      plan: asJson(plan),
    },
  });
  return { ok: true, sessionId: session.id };
}

/** A lesson of this skill the child opened today and has not finished (MIF1.2). */
async function openLessonsToday(
  db: Db,
  learnerId: string,
  skillId: string,
  explanation: number,
  now: Date,
) {
  return db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      skillId,
      kind: "lesson",
      completedAt: null,
      // Reuse an opening only from the same South African day AND within the teaching window,
      // so a second opening late at night is its own record (MIF1.2 review pass 3, F1).
      startedAt: {
        gte: new Date(
          Math.max(
            new Date(`${saDay(now)}T00:00:00+02:00`).getTime(),
            now.getTime() - BRAIN_RULES.afterTeaching.withinHours * 3600_000,
          ),
        ),
        lte: now,
      },
      // The explanation is kept apart, so reading "another way" never relabels the first one.
      plan: { path: ["explanation"], equals: explanation },
    },
    orderBy: [{ startedAt: "asc" }, { id: "asc" }],
    select: { id: true },
  });
}

/**
 * Two "opened" calls at the same moment (a retry, a double effect) can each create a row:
 * keep the earliest and remove the others, so one opening is one record.
 */
async function keepOneOpen(db: Db, rows: { id: string }[]) {
  if (rows.length > 1)
    await db.practiceSession.deleteMany({ where: { id: { in: rows.slice(1).map((r) => r.id) } } });
  return rows[0] ?? null;
}

/**
 * The child opened a lesson (MIF1.2). Recorded at once, finished or not, so the Brain knows the
 * answers that follow it came straight after teaching (src/learning/brain.ts,
 * afterTeachingFlags). Opening the same explanation again the same day records nothing new;
 * duplicates from retries are removed. Not a lesson "read": that needs completeLesson.
 */
export async function openLesson(
  db: Db,
  learner: Learner,
  skillId: string,
  opts: Opts & { explanation?: 1 | 2 },
) {
  const lesson = await lessonFor(db, learner, skillId, opts.allowDraftContent, opts.explanation);
  if (!lesson) return false;
  const now = opts.now ?? new Date();
  const open = await openLessonsToday(db, learner.id, skillId, lesson.explanation, now);
  if (open.length) {
    await keepOneOpen(db, open);
    return true;
  }
  await db.practiceSession.create({
    data: {
      learnerProfileId: learner.id,
      topicId: lesson.topicId,
      skillId,
      kind: "lesson",
      startedAt: now,
      plan: { explanation: lesson.explanation },
    },
  });
  await keepOneOpen(db, await openLessonsToday(db, learner.id, skillId, lesson.explanation, now));
  return true;
}

/** The child read a lesson to the end (finishing the one opened today, if there is one). */
export async function completeLesson(
  db: Db,
  learner: Learner,
  skillId: string,
  opts: Opts & { explanation?: 1 | 2 },
) {
  const lesson = await lessonFor(db, learner, skillId, opts.allowDraftContent, opts.explanation);
  if (!lesson) return false;
  const now = opts.now ?? new Date();
  const opened = await keepOneOpen(
    db,
    await openLessonsToday(db, learner.id, skillId, lesson.explanation, now),
  );
  if (opened) {
    await db.practiceSession.update({ where: { id: opened.id }, data: { completedAt: now } });
    return true;
  }
  await db.practiceSession.create({
    data: {
      learnerProfileId: learner.id,
      topicId: lesson.topicId,
      skillId,
      kind: "lesson",
      startedAt: now,
      completedAt: now,
      // Which explanation the child read (2 = "Learn it another way"; Stage 24d).
      plan: { explanation: lesson.explanation },
    },
  });
  return true;
}

/**
 * A skill's lesson in the child's language (English if there is none yet). `explanation` 2 is
 * "Learn it another way" (Stage 24): a different method. If a skill has no second explanation,
 * the first is shown.
 */
export async function lessonFor(
  db: Db,
  learner: Learner,
  skillId: string,
  allowDraft: boolean,
  explanation: 1 | 2 = 1,
) {
  if (!z.uuid().safeParse(skillId).success) return null;
  const statuses = visibleStatuses(allowDraft);
  const row = await db.diagnosticSkill.findUnique({
    where: { id: skillId },
    select: {
      id: true,
      topicId: true,
      childName: true,
      childNameAf: true,
      lessons: {
        where: { status: { in: statuses } },
        select: { language: true, explanation: true, steps: true, status: true },
      },
    },
  });
  if (!row) return null;
  const content = await topicContent(db, learner, row.topicId, allowDraft);
  if (!content?.skills.some((s) => s.id === skillId)) return null;
  const language = toLanguage(learner.language);
  const find = (lang: string, e: number) =>
    row.lessons.find((l) => l.language === lang && l.explanation === e);
  const lesson =
    find(language, explanation) ?? find("en", explanation) ?? find(language, 1) ?? find("en", 1);
  if (!lesson) return null;
  return {
    skillId: row.id,
    topicId: row.topicId,
    title: language === "af" ? row.childNameAf : row.childName,
    explanation: lesson.explanation,
    /** There is a second explanation ("Learn it another way"). */
    hasOtherWay: row.lessons.some((l) => l.explanation === 2),
    steps: (lesson.steps as unknown as LessonStep[]).map(lessonScreen),
    /** Shown in English because there is no lesson in the child's language yet. */
    english: lesson.language !== language,
    showsDraft: content.showsDraft || lesson.status !== "approved",
  };
}

async function ownSession(db: Db, learnerId: string, sessionId: string) {
  if (!z.uuid().safeParse(sessionId).success) return null;
  return db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId, kind: { in: [...DX_KINDS] } },
    include: {
      topic: { select: { id: true, title: true, subject: { select: { code: true } } } },
      skill: { select: { id: true, childName: true, childNameAf: true } },
      _count: { select: { attempts: true } },
      xpEntries: { select: { amount: true } },
    },
  });
}

export type DxScreenQuestion = {
  type: DxQuestion["type"];
  prompt: string;
  choices: { key: string; label: string }[] | null;
  visual: Visual | null;
  allowWhole: boolean;
  /** Only in "practise with hints". */
  hint: string | null;
};

/** The question as the screen shows it: never its answer. */
function screenQuestion(q: DxQuestion, kind: DxKind): DxScreenQuestion {
  return {
    type: q.type,
    prompt: q.prompt,
    choices: q.type === "multiple_choice" ? q.choices : null,
    visual: q.visual ?? null,
    allowWhole: q.type === "fraction" ? q.allowWhole : false,
    hint: kind === "guided" && q.hint ? q.hint : null,
  };
}

/** The right answer as the child reads it (a choice's words, not its key). */
export const answerLabel = (q: DxQuestion) =>
  q.type === "multiple_choice"
    ? (q.choices.find((c) => c.key === q.answer)?.label ?? q.answer)
    : q.answer;

/** Why a wrong answer that matches a known mix-up is wrong, in the child's words. */
export const mixUpText = (language: Language, code: string | null) =>
  code ? (messagesFor(language).dx.mixUp[code as Misconception] ?? null) : null;

/** A question explained: its answer, the worked step, and the mix-up the child's answer showed. */
export type DxExplained = { correctAnswer: string; workedStep: string; mixUp: string | null };

/** Stage 49a: the open help step, as the screen shows it (no answer while a try is open). */
export type DxHelpView =
  | { step: "again"; ruledOut: string[]; hint: string; given: string | null }
  | { step: "twin"; first: DxExplained; twin: DxScreenQuestion };

function dxHelpView(plan: DxPlan, kind: DxKind): DxHelpView | null {
  const p = plan.pending;
  if (!p) return null;
  const q = plan.items[p.index].q;
  if (p.step === "again") {
    return {
      step: "again",
      ruledOut: p.ruledOut,
      // The mix-up the first answer showed says most; otherwise the question's own hint.
      hint: mixUpText(plan.language, p.misconception) ?? q.hint,
      given: p.given,
    };
  }
  return {
    step: "twin",
    first: {
      correctAnswer: answerLabel(q),
      workedStep: q.workedStep,
      mixUp: mixUpText(plan.language, p.misconception),
    },
    twin: screenQuestion(p.twin!.q, kind),
  };
}

/** What the check-up/practice screen shows. Never includes the answer to the current question. */
export async function dxView(db: Db, learnerId: string, sessionId: string) {
  const s = await ownSession(db, learnerId, sessionId);
  if (!s) return null;
  const plan = readPlan(s.plan);
  const kind = s.kind as DxKind;
  // While help is open the child is still on that question (even if it was the last one).
  const p = plan.pending;
  const index = p ? p.index : s._count.attempts;
  const item = p ? plan.items[p.index] : s.completedAt ? undefined : plan.items[index];
  const rightWithHelp = HELP_KINDS.includes(kind)
    ? await db.helpTry.count({
        where: {
          learnerProfileId: learnerId,
          isCorrect: true,
          attempt: { practiceSessionId: s.id },
        },
      })
    : 0;
  return {
    sessionId: s.id,
    kind,
    topic: s.topic,
    skillId: s.skill?.id ?? null,
    skillName: s.skill ? (plan.language === "af" ? s.skill.childNameAf : s.skill.childName) : null,
    showsDraft: plan.showsDraft,
    total: plan.items.length,
    index,
    completed: !!s.completedAt,
    xpEarned: s.xpEntries.reduce((n, x) => n + x.amount, 0),
    // During the twin step the twin is on screen.
    current: item ? screenQuestion(p?.step === "twin" ? p.twin!.q : item.q, kind) : null,
    help: dxHelpView(plan, kind),
    rightWithHelp,
  };
}

export type DxAnswerResult =
  | {
      ok: true;
      finished: boolean;
      /** Right/wrong and the worked step: only in practice, never in check-ups and retests. */
      feedback: {
        correct: boolean;
        correctAnswer: string;
        workedStep: string;
        /** "Practise with hints" only: why a wrong answer that matches a common mix-up is wrong. */
        mixUp: string | null;
      } | null;
      xp?: { earned: number; reachedDailyCap: boolean };
      /**
       * Stage 49a: a wrong first answer in practice opens help; the feedback then has no
       * answer or worked step yet (the child has not finished with this question).
       */
      help: DxHelpView | null;
      /**
       * Founder decision 271: check-ups only, on a few flagged questions, whether the answer was
       * right or wrong: "How did you choose your answer?" with these choices (and Skip).
       */
      reasonAsk?: { choices: ReasonChoice[] } | null;
    }
  | {
      ok: false;
      reason: "not_found" | "already_answered" | "not_a_number" | "not_a_fraction" | "bad_choice";
    };

export async function submitDx(
  db: Db,
  learnerId: string,
  input: {
    sessionId: string;
    index: number;
    answer: string;
    notSure?: boolean;
    hintShown?: boolean;
  },
  opts: {
    allowDraftContent: boolean;
    now?: Date;
    rng?: Rng;
    /** Decision 271: the screen can ask "How did you choose your answer?" (the web check-up). */
    offerReason?: boolean;
  },
): Promise<DxAnswerResult> {
  const now = opts.now ?? new Date();
  const rng = opts.rng ?? Math.random;
  const s = await ownSession(db, learnerId, input.sessionId);
  if (!s || s.completedAt) return { ok: false, reason: "not_found" };
  const plan = readPlan(s.plan);
  if (input.index !== s._count.attempts || input.index >= plan.items.length) {
    return { ok: false, reason: "already_answered" };
  }
  const item = plan.items[input.index];
  const q = item.q;
  const kind = s.kind as DxKind;

  let answerGiven = "?";
  let correct = false;
  let misconception: string | null = null;
  if (!input.notSure) {
    const marked = markDx(q, input.answer);
    if (!marked.ok) return { ok: false, reason: marked.reason };
    answerGiven = marked.answerGiven;
    correct = marked.correct;
    misconception = marked.misconception;
  }

  // Moving on to the next question closes any help still open (the screen always finishes it
  // first; only a script could skip it). Nothing more is recorded for the skipped help.
  plan.pending = undefined;

  // v4.5 (same-day teaching, only where TEACHING_V45 is on): after a wrong or "not sure"
  // answer on a target skill, the next question is another one on the SAME skill in a form not
  // asked yet in this check-up (the observed skill stays the thread), up to the phase's limit.
  // A right answer adds none: one slip is followed up once, and that is all.
  let sameSkill: PlanItem | null = null;
  // v4.5 builds on v4.4: RETEACH_V44=false switches both off (FD-0067 correction c).
  const v45 = kind === "checkup" && !correct && getConfig().reteachV44 && getConfig().teachingV45;
  /** v4.5: the skill a follow-up investigates (its own, or the one whose answer led to it). */
  const origin = item.forSkill ?? item.skillId;
  let budget = plan.followUps < MAX_FOLLOW_UPS;
  if (v45) {
    // An adaptive budget per skill (same-skill follow-ups, then one earlier-skill or mix-up
    // probe) within an overall cap, keeping one follow-up for each later target skill not yet
    // followed up, so a weak skill asked later is never left with none (review, 22 Dec 2026).
    const who = await db.learnerProfile.findUnique({
      where: { id: learnerId },
      select: { gradeNumber: true },
    });
    const C = SAME_DAY_V45.checkup;
    const band = bandOf(who?.gradeNumber ?? 4);
    const mine = plan.items.filter((i) => i.followUp && (i.forSkill ?? i.skillId) === origin);
    // Skills already answered right in this check-up (and never wrong) need no reserve.
    const answered = await db.attempt.findMany({
      where: { practiceSessionId: s.id },
      select: { skillId: true, isCorrect: true },
    });
    const allRight = (id: string) => {
      const mineA = answered.filter((x) => x.skillId === id);
      return mineA.length > 0 && mineA.every((x) => x.isCorrect);
    };
    const later = new Set(
      plan.items
        .slice(input.index + 1)
        .filter((i) => !i.followUp && i.skillId !== origin)
        .map((i) => i.skillId)
        .filter((id) => !plan.items.some((f) => f.followUp && f.forSkill === id))
        .filter((id) => !allRight(id)),
    );
    // ...and never past the daily question limit (this answer is not saved yet).
    const left = await questionsLeftToday(db, learnerId, now);
    const remaining = plan.items.length - input.index - 1;
    budget =
      mine.length < C.followUps[band] + 1 &&
      plan.followUps + 1 + later.size <= C.maxFollowUps[band] &&
      (left === null || left - 1 - remaining >= 1);
    const done = mine.filter((i) => i.sameSkill).length;
    const content =
      budget && (!item.followUp || item.sameSkill) && done < C.followUps[band]
        ? await contentFor(db, learnerId, s.topicId, opts.allowDraftContent)
        : null;
    const skill = content?.skills.find((k) => k.id === item.skillId && k.kind === "target");
    if (skill) {
      const asked = new Set(plan.items.filter((i) => i.skillId === skill.id).map((i) => i.itemId));
      const fresh = practiceItems(skill).filter((i) => !asked.has(i.id));
      // A mix-up was seen: first a same-skill question that can show it again.
      const reveals = misconception
        ? fresh.filter((i) => questionTraits(i.generatorKey).reveals.includes(misconception))
        : [];
      // Otherwise another kind of question first (another representation of the same skill).
      const other = fresh.filter((i) => i.category !== item.category);
      const from = reveals.length ? reveals : other.length ? other : fresh;
      const m = messagesFor(plan.language);
      let made: PlanItem | null = null;
      for (let tries = 0; tries < 30 && from.length; tries++) {
        made = makeItem(skill, pick(rng, from), rng, m, true);
        if (!reveals.length || Object.values(made.q.wrong).includes(misconception as never)) break;
        made = null;
      }
      if (!made && from.length && !reveals.length)
        made = makeItem(skill, pick(rng, from), rng, m, true);
      if (made) {
        if (reveals.length && misconception) plan.askedCodes.push(misconception);
        sameSkill = { ...made, sameSkill: true, forSkill: origin };
        plan.items.splice(input.index + 1, 0, sameSkill);
        plan.followUps++;
      }
    }
  }

  // Check-ups dig deeper after a wrong or "not sure" answer. v4.5: also after the last
  // same-skill follow-up (the mix-up or earlier-skill probe still comes).
  if (
    kind === "checkup" &&
    !correct &&
    !sameSkill &&
    (!item.followUp || (v45 && item.sameSkill)) &&
    budget
  ) {
    const content = await contentFor(db, learnerId, s.topicId, opts.allowDraftContent);
    const next =
      content && followUpFor(content, plan, item, misconception, rng, messagesFor(plan.language));
    if (next) {
      plan.items.push(v45 ? { ...next, forSkill: origin } : next);
      plan.followUps++;
    }
  }

  // Stage 49a: in practice, a wrong first answer (or "not sure") opens help, then another try.
  if (HELP_KINDS.includes(kind) && !correct) {
    const ruledOut = q.type === "multiple_choice" && !input.notSure ? [answerGiven] : [];
    const given = input.notSure
      ? null
      : q.type === "multiple_choice"
        ? (q.choices.find((c) => c.key === answerGiven)?.label ?? answerGiven)
        : answerGiven;
    // With one choice left, trying again would be a guess: straight to a twin.
    const guessOnly = q.type === "multiple_choice" && q.choices.length - ruledOut.length <= 1;
    if (!guessOnly) {
      plan.pending = { index: input.index, step: "again", ruledOut, given, misconception };
    } else {
      const content = await contentFor(db, learnerId, s.topicId, opts.allowDraftContent);
      const twin = content && findDxTwin(content, plan, item, rng, messagesFor(plan.language));
      if (twin) {
        plan.pending = {
          index: input.index,
          step: "twin",
          ruledOut: [],
          given: null,
          misconception,
          twin,
        };
      }
    }
  }
  // Decision 271: maybe ask why, AFTER the answer is marked. Right or wrong is not an input.
  const reasonCodes =
    opts.offerReason && reasonsShowable(opts.allowDraftContent) ? checkupReasonChoices(item) : null;
  const asks = planReasons(plan).reasonAsks;
  const reasonAsk =
    reasonCodes &&
    shouldAskCheckupReason({
      activity: kind,
      flagged: true,
      followUp: !!item.followUp,
      laterRecheck: !!item.laterRecheck,
      // The check-up's own questions only: a follow-up is added only after a wrong answer, so
      // counting it would make asking depend on right or wrong (and so give away the mark).
      laterSameSkill: plan.items
        .slice(input.index + 1)
        .some((i) => !i.followUp && i.skillId === item.skillId),
      notSure: !!input.notSure,
      askedThisSession: asks.length,
      askedLastQuestion: asks.includes(input.index - 1),
    }).ask
      ? { choices: reasonChoiceLabels(reasonCodes, plan.language) }
      : null;
  if (reasonAsk) plan.reasonAsks = [...asks, input.index];

  const finished = input.index === plan.items.length - 1;

  try {
    const xp = await db.$transaction(async (tx) => {
      await tx.attempt.create({
        data: {
          practiceSessionId: s.id,
          questionIndex: input.index,
          learnerProfileId: learnerId,
          objectiveId: item.objectiveId,
          diagnosticItemId: item.itemId,
          skillId: item.skillId,
          category: item.category,
          shown: {
            prompt: q.prompt,
            choices: q.type === "multiple_choice" ? q.choices : null,
            correctAnswer: q.answer,
            workedStep: q.workedStep,
            generatorKey: item.generatorKey,
            followUp: !!item.followUp,
          },
          answerGiven,
          isCorrect: correct,
          misconceptionCode: misconception,
          notSure: !!input.notSure,
          laterRecheck: !!item.laterRecheck,
          // Only "practise with hints" has a hint to open.
          hintShown: s.kind === "guided" && !!q.hint && !!input.hintShown,
          answeredAt: now,
        },
      });
      await tx.practiceSession.update({
        where: { id: s.id },
        data: {
          questionCount: { increment: 1 },
          correctCount: { increment: correct ? 1 : 0 },
          completedAt: finished ? now : undefined,
          plan: asJson(plan),
        },
      });
      if (!finished) return undefined;
      return awardXp(
        tx,
        learnerId,
        s.id,
        [{ reason: "session_completed", amount: XP_SESSION_COMPLETED }],
        now,
      );
    });
    const showFeedback = kind === "guided" || kind === "independent";
    if (plan.pending) {
      // Help is open: not quite, and the answer stays a secret for now.
      return {
        ok: true,
        finished,
        feedback: { correct: false, correctAnswer: "", workedStep: "", mixUp: null },
        xp,
        help: dxHelpView(plan, kind),
      };
    }
    return {
      ok: true,
      finished,
      help: null,
      reasonAsk,
      feedback: showFeedback
        ? {
            correct,
            correctAnswer:
              q.type === "multiple_choice"
                ? (q.choices.find((c) => c.key === q.answer)?.label ?? q.answer)
                : q.answer,
            workedStep: q.workedStep,
            mixUp:
              kind === "guided" && !correct && misconception
                ? (messagesFor(plan.language).dx.mixUp[misconception as Misconception] ?? null)
                : null,
          }
        : null,
      xp,
    };
  } catch (e) {
    // Two taps at once: the database allows only one answer per question.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { ok: false, reason: "already_answered" };
    }
    throw e;
  }
}

/**
 * A typed number without spaces between its digits or zeros in front of a whole part ("007" is
 * "7", "2 01/02" is "2 1/2"). Zeros after a point stay: 1.05 is not 1.5.
 */
export function tidyNumber(text: string): string {
  const x = text.trim().replace(/\s+/g, " ");
  return (/^[-\d .,]+$/.test(x) ? x.replace(/ /g, "") : x).replace(
    /(^-?|\/ ?| (?=\d+ ?\/))0+(?=\d)/g,
    "$1",
  );
}

/** Was exactly this the answer on record? ("?" is "I'm not sure yet".) */
export function sameDxAnswer(
  q: DxQuestion,
  sent: { answer: string; notSure?: boolean },
  onRecord: { answerGiven: string; notSure: boolean },
) {
  if (sent.notSure || onRecord.notSure) return !!sent.notSure === onRecord.notSure;
  const marked = markDx(q, sent.answer);
  return marked.ok && marked.answerGiven === onRecord.answerGiven;
}

/**
 * The result of an answer already given, for a child whose reply was lost on the way. Records and
 * marks nothing: right or wrong is what was stored, a check-up still says nothing about it, and
 * while help is open the answer stays secret. XP is not repeated: it was given once.
 */
export async function answeredDx(
  db: Db,
  learnerId: string,
  input: { sessionId: string; index: number; answer: string; notSure?: boolean },
  opts: { allowDraftContent: boolean },
): Promise<DxAnswerResult> {
  const s = await ownSession(db, learnerId, input.sessionId);
  if (!s) return { ok: false, reason: "not_found" };
  const plan = readPlan(s.plan);
  const kind = s.kind as DxKind;
  const item = plan.items[input.index];
  if (!item || input.index !== s._count.attempts - 1)
    return { ok: false, reason: "already_answered" };
  const a = await db.attempt.findUnique({
    where: {
      practiceSessionId_questionIndex: { practiceSessionId: s.id, questionIndex: input.index },
    },
    include: { _count: { select: { helpTries: true } } },
  });
  if (!a || a._count.helpTries > 0 || !sameDxAnswer(item.q, input, a))
    return { ok: false, reason: "already_answered" };
  const finished = input.index === plan.items.length - 1;
  if (plan.pending)
    return {
      ok: true,
      finished,
      feedback: { correct: false, correctAnswer: "", workedStep: "", mixUp: null },
      help: dxHelpView(plan, kind),
    };
  const { reasonAsks, reasons } = planReasons(plan);
  const codes =
    reasonAsks.includes(input.index) &&
    !reasons.some((r) => r.index === input.index) &&
    reasonsShowable(opts.allowDraftContent)
      ? checkupReasonChoices(item)
      : null;
  return {
    ok: true,
    finished,
    help: null,
    reasonAsk: codes && { choices: reasonChoiceLabels(codes, plan.language) },
    feedback:
      kind === "guided" || kind === "independent"
        ? {
            correct: a.isCorrect,
            correctAnswer: answerLabel(item.q),
            workedStep: item.q.workedStep,
            mixUp:
              kind === "guided" && !a.isCorrect
                ? mixUpText(plan.language, a.misconceptionCode)
                : null,
          }
        : null,
  };
}

/** The twin as a help try keeps it: enough to explain it again. */
type StoredDxTwin = {
  choices: { key: string; label: string }[] | null;
  correctAnswer: string;
  workedStep: string;
};

/**
 * The recorded result of a try after help (also in a teaching sitting), or null when nothing on
 * record fits: another step, or a different answer than the one kept.
 */
export async function recordedDxTry(
  db: Db,
  at: { sessionId: string; learnerId: string; q: DxQuestion; language: DxPlan["language"] },
  input: { index: number; step: HelpStep; answer?: string; gaveUp?: boolean },
  /** The help step still open on this question, if any. */
  help: DxHelpView | null,
): Promise<Omit<Extract<DxHelpResult, { ok: true }>, "finished"> | null> {
  const tries = await db.helpTry.findMany({
    where: {
      learnerProfileId: at.learnerId,
      attempt: { practiceSessionId: at.sessionId, questionIndex: input.index },
    },
  });
  const t = tries.find((x) => x.step === input.step);
  if (!t || (input.step === "again" && tries.length > 1)) return null;
  const twin = t.step === "twin" ? (t.shown as StoredDxTwin) : null;
  if (!t.gaveUp && !input.gaveUp) {
    const sent = (input.answer ?? "").trim();
    const marked = twin ? null : markDx(at.q, sent);
    // A twin is kept without its kind of answer: it must read the same, apart from spaces and
    // zeros in front ("07" was stored as "7").
    const same = twin
      ? tidyNumber(sent) === tidyNumber(t.answerGiven)
      : marked?.ok && marked.answerGiven === t.answerGiven;
    if (!same) return null;
  }
  return {
    ok: true,
    outcome: t.gaveUp
      ? "shown"
      : twin
        ? t.isCorrect
          ? "twin_right"
          : "twin_wrong"
        : t.isCorrect
          ? "got_it"
          : help
            ? "twin"
            : "explained",
    explained: {
      correctAnswer: twin
        ? (twin.choices?.find((c) => c.key === twin.correctAnswer)?.label ?? twin.correctAnswer)
        : answerLabel(at.q),
      workedStep: twin ? twin.workedStep : at.q.workedStep,
      mixUp: t.isCorrect ? null : mixUpText(at.language ?? "en", t.misconceptionCode),
    },
    help,
  };
}

/** The same as `answeredDx`, for a try after help or "Show me the answer". */
export async function helpedDx(
  db: Db,
  learnerId: string,
  input: { sessionId: string; index: number; step: HelpStep; answer?: string; gaveUp?: boolean },
): Promise<DxHelpResult> {
  const s = await ownSession(db, learnerId, input.sessionId);
  if (!s) return { ok: false, reason: "not_found" };
  const plan = readPlan(s.plan);
  const item = plan.items[input.index];
  if (!item || input.index !== s._count.attempts - 1)
    return { ok: false, reason: "already_answered" };
  const help = dxHelpView(plan, s.kind as DxKind);
  const at = { sessionId: s.id, learnerId, q: item.q, language: plan.language };
  const r = await recordedDxTry(db, at, input, help);
  if (!r) return { ok: false, reason: "already_answered" };
  return { ...r, finished: !help && input.index === plan.items.length - 1 };
}

export type ReasonResult =
  | { ok: true }
  | { ok: false; reason: "not_found" | "not_asked" | "already_given" | "bad_choice" | "busy" };

/**
 * Founder decision 271: the child chose a reason for a check-up answer (or Skip: `code` null,
 * nothing is stored). Only THIS child's check-up, only a question the check-up asked about,
 * once, and only one of the choices offered. Observation only: the answer, its mark and every
 * piece of evidence stay exactly as they were.
 */
export async function recordCheckupReason(
  db: Db,
  learnerId: string,
  input: { sessionId: string; index: number; code: string | null },
): Promise<ReasonResult> {
  const s = await ownSession(db, learnerId, input.sessionId);
  if (!s || s.kind !== "checkup") return { ok: false, reason: "not_found" };
  const plan = readPlan(s.plan);
  const { reasonAsks, reasons } = planReasons(plan);
  if (!reasonAsks.includes(input.index) || input.index >= s._count.attempts) {
    return { ok: false, reason: "not_asked" };
  }
  if (reasons.some((r) => r.index === input.index)) return { ok: false, reason: "already_given" };
  if (input.code === null) return { ok: true };
  const item = plan.items[input.index];
  const offered = item ? checkupReasonChoices(item) : null;
  const code = offered?.find((c) => c === input.code);
  if (!code) return { ok: false, reason: "bad_choice" };
  plan.reasons = [...reasons, { index: input.index, code }];
  // Only if no answer was saved meanwhile (an answer rewrites the plan too).
  const saved = await db.practiceSession.updateMany({
    where: { id: s.id, learnerProfileId: learnerId, questionCount: s.questionCount },
    data: { plan: asJson(plan) },
  });
  return saved.count === 1 ? { ok: true } : { ok: false, reason: "busy" };
}

/** The topic content this child may see (for follow-ups and twins). */
async function contentFor(db: Db, learnerId: string, topicId: string, allowDraft: boolean) {
  const learner = await db.learnerProfile.findUnique({
    where: { id: learnerId },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  return learner && topicContent(db, learner, topicId, allowDraft);
}

/**
 * Is a twin fair, not the same question in disguise? Always a different question; then, how
 * strict (see isFairTwin in src/practice/help.ts): 2 = a different answer that is not one of
 * the first question's choices, 1 = a different answer, 0 = only a different question.
 */
export function fairDxTwin(first: DxQuestion, twin: DxQuestion, strictness: 0 | 1 | 2) {
  const same = twin.prompt === first.prompt && stableText(twin.visual) === stableText(first.visual);
  if (same) return false;
  const answer = answerLabel(twin);
  if (strictness >= 1 && answer === answerLabel(first)) return false;
  if (strictness >= 2 && first.type === "multiple_choice") {
    if (first.choices.some((c) => c.label === answer)) return false;
  }
  return true;
}

/**
 * A twin for a question: the same form of question with new numbers, or else another practice
 * form of the same skill (never a re-check form, kept to show what stuck). It is not any
 * question already in this session. Null if no fair twin turns up.
 */
function findDxTwin(
  content: Content,
  plan: DxPlan,
  item: PlanItem,
  rng: Rng,
  m: Messages,
): PlanItem | null {
  const skill = content.skills.find((s) => s.id === item.skillId);
  if (!skill) return null;
  const forms = practiceItems(skill);
  const key = (q: DxQuestion) => `${q.prompt}|${stableText(q.visual)}`;
  const inSession = new Set(plan.items.map((i) => key(i.q)));
  const TRIES = 40;
  for (const rows of [forms.filter((i) => i.id === item.itemId), forms]) {
    if (rows.length === 0) continue;
    for (let n = 0; n < TRIES; n++) {
      const made = makeItem(skill, pick(rng, rows), rng, m);
      if (inSession.has(key(made.q))) continue;
      if (fairDxTwin(item.q, made.q, twinStrictness(n, TRIES))) return made;
    }
  }
  return null;
}

export type DxHelpResult =
  | {
      ok: true;
      outcome: "got_it" | "twin" | "explained" | "twin_right" | "twin_wrong" | "shown";
      /** The question just tried, explained (after "twin", the first one is inside `help`). */
      explained: DxExplained;
      help: DxHelpView | null;
      finished: boolean;
    }
  | {
      ok: false;
      reason: "not_found" | "already_answered" | "not_a_number" | "not_a_fraction" | "bad_choice";
    };

/** Stage 49a: a try after help in fractions practice, or "Show me the answer". */
export async function submitDxHelp(
  db: Db,
  learnerId: string,
  input: { sessionId: string; index: number; step: HelpStep; answer?: string; gaveUp?: boolean },
  opts: { allowDraftContent: boolean; now?: Date; rng?: Rng },
): Promise<DxHelpResult> {
  const now = opts.now ?? new Date();
  const rng = opts.rng ?? Math.random;
  const s = await ownSession(db, learnerId, input.sessionId);
  if (!s) return { ok: false, reason: "not_found" };
  const kind = s.kind as DxKind;
  const plan = readPlan(s.plan);
  const p = plan.pending;
  if (!HELP_KINDS.includes(kind) || !p || p.index !== input.index || p.step !== input.step) {
    return { ok: false, reason: "already_answered" };
  }
  const item = plan.items[p.index];
  const tried = p.step === "twin" ? p.twin! : item;
  const q = tried.q;
  const attempt = await db.attempt.findUnique({
    where: { practiceSessionId_questionIndex: { practiceSessionId: s.id, questionIndex: p.index } },
    select: { id: true },
  });
  if (!attempt) return { ok: false, reason: "not_found" };

  let answerGiven = "";
  let correct = false;
  let misconception: string | null = null;
  if (!input.gaveUp) {
    const answer = (input.answer ?? "").trim();
    // The choice already tried is greyed out on the screen: it cannot be tapped again.
    if (p.step === "again" && p.ruledOut.includes(answer))
      return { ok: false, reason: "bad_choice" };
    const marked = markDx(q, answer);
    if (!marked.ok) return { ok: false, reason: marked.reason };
    ({ answerGiven, correct, misconception } = marked);
  }

  let outcome: Extract<DxHelpResult, { ok: true }>["outcome"];
  let next: DxPending | undefined;
  if (input.gaveUp) outcome = "shown";
  else if (p.step === "twin") outcome = correct ? "twin_right" : "twin_wrong";
  else if (correct) outcome = "got_it";
  else {
    const content = await contentFor(db, learnerId, s.topicId, opts.allowDraftContent);
    const twin = content && findDxTwin(content, plan, item, rng, messagesFor(plan.language));
    outcome = twin ? "twin" : "explained";
    if (twin) {
      next = { index: p.index, step: "twin", ruledOut: [], given: null, misconception, twin };
    }
  }
  plan.pending = next;

  try {
    await db.$transaction(async (tx) => {
      await tx.helpTry.create({
        data: {
          attemptId: attempt.id,
          learnerProfileId: learnerId,
          step: p.step,
          // Step "again" always shows a hint (the mix-up or the question's own hint).
          help: p.step === "twin" ? "explanation" : "hint",
          ...(p.step === "twin" && {
            shown: {
              prompt: q.prompt,
              choices: q.type === "multiple_choice" ? q.choices : null,
              correctAnswer: q.answer,
              workedStep: q.workedStep,
              generatorKey: tried.generatorKey,
              diagnosticItemId: tried.itemId,
            },
          }),
          answerGiven,
          isCorrect: correct,
          gaveUp: !!input.gaveUp,
          misconceptionCode: misconception,
          answeredAt: now,
        },
      });
      await tx.practiceSession.update({ where: { id: s.id }, data: { plan: asJson(plan) } });
    });
  } catch (e) {
    // Two taps at once: one try per step.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { ok: false, reason: "already_answered" };
    }
    throw e;
  }
  return {
    ok: true,
    outcome,
    explained: {
      correctAnswer: answerLabel(q),
      workedStep: q.workedStep,
      mixUp: correct ? null : mixUpText(plan.language, misconception),
    },
    help: dxHelpView(plan, kind),
    finished: !next && p.index === plan.items.length - 1,
  };
}

/** The next question to dig deeper after a wrong answer, or null. */
function followUpFor(
  content: Content,
  plan: DxPlan,
  item: PlanItem,
  misconception: string | null,
  rng: Rng,
  m: Messages,
): PlanItem | null {
  const skill = content.skills.find((s) => s.id === item.skillId);
  if (!skill || skill.kind !== "target") return null;

  // 1. A possible misunderstanding: ask a DIFFERENT kind of question that could show it.
  if (misconception && !plan.askedCodes.includes(misconception)) {
    const candidates = content.skills.flatMap((s) =>
      practiceItems(s)
        .filter(
          (i) =>
            i.id !== item.itemId && questionTraits(i.generatorKey).reveals.includes(misconception),
        )
        .map((i) => ({ s, i })),
    );
    const score = (c: { s: SkillRow; i: ItemRow }) =>
      (c.s.id === skill.id ? 2 : 0) + (c.i.category === "misconception_check" ? 1 : 0);
    const best = Math.max(...candidates.map(score));
    const top = candidates.filter((c) => score(c) === best);
    if (top.length > 0) {
      plan.askedCodes.push(misconception);
      // Make sure THIS question can show it (e.g. a claim that happens to be true cannot).
      for (let tries = 0; tries < 30; tries++) {
        const c = pick(rng, top);
        const made = makeItem(c.s, c.i, rng, m, true);
        if (Object.values(made.q.wrong).includes(misconception as never)) return made;
      }
    }
  }

  // 2. Otherwise: is the gap in an earlier grade's skill?
  for (const { earlierSkillId } of skill.earlier) {
    if (plan.askedEarlier.includes(earlierSkillId)) continue;
    const earlier = content.skills.find((s) => s.id === earlierSkillId);
    if (!earlier) continue;
    plan.askedEarlier.push(earlierSkillId);
    return makeItem(earlier, pick(rng, practiceItems(earlier)), rng, m, true);
  }
  return null;
}

/**
 * The answer a child would give, right or wrong (and, if asked, the misunderstanding). Only
 * for the made-up demo history and for tests: it reads the answer key, so never send it to a
 * screen.
 */
export async function scriptedDxAnswer(
  db: Db,
  sessionId: string,
  index: number,
  how: "right" | "wrong" | { misconception: string },
): Promise<string> {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return scriptedFor(readPlan(s.plan).items[index].q, how);
}

/**
 * Stage 49a: the next help try a child would make, right or wrong (never a choice already
 * ruled out). Only for the demo history and tests; null when no help is open.
 */
export async function scriptedDxHelp(
  db: Db,
  sessionId: string,
  right: boolean,
): Promise<{ index: number; step: HelpStep; answer: string } | null> {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  const plan = readPlan(s.plan);
  const p = plan.pending;
  if (!p) return null;
  const q = p.step === "twin" ? p.twin!.q : plan.items[p.index].q;
  return {
    index: p.index,
    step: p.step,
    answer: scriptedFor(q, right ? "right" : "wrong", p.ruledOut),
  };
}

function scriptedFor(
  q: DxQuestion,
  how: "right" | "wrong" | { misconception: string },
  avoid: string[] = [],
): string {
  if (how === "right") return q.answer;
  if (typeof how === "object") {
    const hit = Object.entries(q.wrong).find(([, code]) => code === how.misconception);
    if (hit) return hit[0];
  }
  // A wrong answer that points to no particular misunderstanding, where there is one.
  if (q.type === "multiple_choice") {
    const open = q.choices.filter((c) => c.key !== q.answer && !avoid.includes(c.key));
    const plain = open.find((c) => !q.wrong[c.key]);
    return (plain ?? open[0] ?? q.choices.find((c) => c.key !== q.answer)!).key;
  }
  if (q.type === "numeric") {
    let n = Number(q.answer) + 1;
    while (q.wrong[String(n)]) n++;
    return String(n);
  }
  for (const t of ["1/7", "2/7", "3/7", "1/11", "2/11"]) {
    const r = markDx(q, t);
    if (r.ok && !r.correct && !r.misconception) return t;
  }
  return "1/13";
}

/** Topics of the child's grade that have check-ups (visible content only). */
export async function checkupTopicIds(db: Db, learner: Learner, allowDraftContent: boolean) {
  const statuses = visibleStatuses(allowDraftContent);
  const topics = await db.topic.findMany({
    where: {
      ...topicFilter({
        gradeNumber: learner.gradeNumber,
        allowDraftContent,
        homeLanguage: learner.homeLanguage ? toLanguage(learner.homeLanguage) : undefined,
        artForms: learner.artForms,
      }),
      diagnosticSkills: { some: { kind: "target", status: { in: statuses } } },
    },
    orderBy: { sortOrder: "asc" },
    select: { id: true },
  });
  return topics.map((t) => t.id);
}

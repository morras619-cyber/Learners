/**
 * TEACHING SITTINGS in the real app (I3; founder approval, 10 December 2026: "begin I3 child-
 * screen integration in the existing Learners app, using the approved architecture and the
 * existing parent/child account system"). Everything here refuses to run unless config's
 * TEACHING_ENGINE switch is on (src/lib/config.ts decides where); content runs only by its
 * approval status, and the prototype banner shows whenever the content is not approved.
 *
 * A SITTING is one practice session (kind "journey") in one journey (decision 2: one journey per
 * sitting). It runs from an accepted visit until the engine next waits for a visit, or the journey
 * finishes. Everything the child does is saved in the same transaction as the journey's events:
 * the answer record (attempt), the event that names it (one owner per answer), the next question
 * chosen, and the session's progress. A refused save leaves nothing behind.
 *
 * Rules kept here (I3 choices, stated in the I3 report):
 *   F2  One journey per mix-up at a time, on the first skill of the topic where the check-up saw
 *       the mix-up and the pack can teach it. Mix-ups the pack blocks keep the existing practice.
 *   F3  Right or wrong is shown only after practice questions. Questions that find out (after a
 *       lesson, checks alone, memory checks) say only "thanks"; they are never marked on screen.
 *   F5  One engine sitting a day in each journey (v4.5: up to sameDay.sittingsPerDay, within the
 *       daily question limit and not within the rest after a lesson): when the engine could not
 *       use a sitting for its next step, the child is told to come back later, tomorrow, or on
 *       the memory check's day (sitting-rules.ts). Founder decision after the I3 report: a keen child may then do EXTRA
 *       PRACTICE. An extra sitting is the app's own (right or wrong shown, help after a wrong
 *       try); the engine never sees its answers. It hears only that the child practised the
 *       skill that day ("elsewhere" events: practice history, never evidence), so extra practice
 *       never counts as evidence and never moves a journey on.
 *   Founder decision after the I3 report: when no fresh question is left, a question may be
 *   asked again only if the child last saw it at least REUSE_AFTER_DAYS ago, and only for
 *   teaching (practice, extra practice, worked examples, help questions), never for a question
 *   whose answer is evidence (after a lesson, checks, memory checks). Such answers are marked
 *   "repeat" in the answer record.
 *   F6  A finished journey shows its honest outcome, never "mastered".
 *   The visit day is always the server's (South African) date, never the device's.
 *   Questions come from the pack (never one already asked in this journey, never one the child
 *   met elsewhere in the topic) and are saved with the app's own question record, so marking,
 *   the data download and deleting a child work as for every other answer.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { Prisma } from "@/generated/prisma/client";
import { getConfig } from "@/lib/config";
import { addDays, dayToDate, todayInSA } from "@/lib/calendar";
import { toLanguage, type Language } from "@/i18n/languages";
import { markDx, type DxQuestion } from "@/diagnosis/generators";
import type { Visual } from "@/practice/visuals";
import { awardXp, XP_SESSION_COMPLETED } from "@/practice/xp";
import {
  answerLabel,
  fairDxTwin,
  lessonFor,
  mixUpText,
  recordedDxTry,
  sameDxAnswer,
  topicContent,
  type DxAnswerResult,
  type DxExplained,
  type DxHelpResult,
  type DxHelpView,
  type DxScreenQuestion,
  type Learner,
} from "@/diagnosis/checkup";
import { checkupMixUps } from "@/diagnosis/report";
import { packByKey } from "@/learning/packs";
import { NoFreshQuestionError, type PackQuestion, type SubjectPack } from "./pack";
import type { Position } from "./replay";
import type { EngineRequest, EngineOutcome, Purpose, Support } from "./types";
import { chooseWithReuse, seedOf, visitToday } from "./sitting-rules";
import { sameDayOf } from "./same-day-rules";
import { earlierOnVisit } from "./b51/earlier-first";
import { practiceStopped } from "./b51/practice-stop";
import { servesTeaching } from "./b51/purpose";
import { ownWork, teachingShownIn } from "./own-work";
import { exposureOf, newSince, type Exposure } from "./b51/exposure";
import { b51Of, wholeDayOf } from "./b51/rules";
import { metFormsOnVisit, withoutTransfer } from "./b51/transfer";
import { ENGINE_RULES } from "./rules";
import { questionsLeftToday, sittingFitsToday } from "./daily-limit";
import { replay } from "./replay";
import { BRAIN_RULES } from "@/learning/brain";
import { earlyHelp, type SittingResult } from "@/learning/early-help";
import { getChild } from "@/lib/learners";
import {
  anotherSceneFor,
  currentFrame,
  moveScene,
  sceneFor,
  startScene,
  type SceneState,
} from "@/teaching/scenes";
import {
  JourneyChangedError,
  changedMeanwhile,
  appendEventsIn,
  childJourney,
  dateOfDay,
  dayOf,
  engineEventsOf,
  engineOf,
  historyOf,
  isCurrentJourney,
  journeyStartCheck,
  SKILL_GAP,
  pickJourney,
  positionOf,
  notePracticeOnSkill,
  QUESTIONS_CHANGED,
  CLOSED_AT_REQUEST,
  SITTING_CLOSED_AT_REQUEST,
  closedReasonOf,
  rulesOf,
  startJourney,
  type StoredEvent,
} from "./store";

// ─── The session's plan (server only; the screen gets sittingView) ───

type JItem = {
  itemId: string;
  skillId: string;
  objectiveId: string;
  category: string;
  generatorKey: string;
  /** The pack's key for this exact question (never asked twice in a journey). */
  key: string;
  purpose: Purpose;
  /** Help before the first try (counted as supported, never independent). */
  hintBefore: boolean;
  /** The worked example is on screen for this question. */
  exampleShown: boolean;
  /** A wrong first try opens help and another try. */
  helpAfterWrong: boolean;
  /** Asked before, long ago (practice only, never evidence: see REUSE_AFTER_DAYS). */
  repeat?: boolean;
  q: DxQuestion;
};

type JPending = {
  index: number;
  step: "again" | "twin";
  ruledOut: string[];
  given: string | null;
  misconception: string | null;
  /** Step "twin": the twin (never sent to the phone). */
  twin?: { q: DxQuestion; key: string; generatorKey: string; itemId: string };
};

type JPlan = {
  journeyId: string;
  language: Language;
  showsDraft: boolean;
  /** The journey day of this sitting (the server's date). */
  day: number;
  items: JItem[];
  /** The guided-practice help level of this sitting, if any. */
  support?: Support;
  /** The lesson to read now, before any question (explanation 1 is A, 2 is B). A v4.4 step
   * back is a lesson on the EARLIER skill (`skillId`): explanation 1, then 2 the second time. */
  lesson?: { method: "A" | "B"; explanation: 1 | 2; skillId?: string; stepBack?: true };
  /** v4.5 and "v4.3-b51": this sitting gave a lesson (kept after it is read). */
  taught?: true;
  /**
   * The teaching scene of this sitting (server delivery of the Master Teaching Library). With
   * the lesson: explanation A taught as the scene for the journey's mix-up. Without: "another
   * way" (early help) before guided practice. Teaching only: never marked, never evidence.
   */
  scene?: SceneState;
  /** The worked example of an "example" sitting. */
  example?: { form: string; key: string; q: DxQuestion };
  /** Questions shown but not asked (examples, twins): never asked again in this journey. */
  shownKeys: { form: string; key: string }[];
  pending?: JPending;
  /** An extra-practice sitting (the app's own; the engine never sees its answers). */
  extra?: boolean;
  /** How the sitting ended. */
  end?: "visit" | "finished" | typeof SITTING_CLOSED_AT_REQUEST;
  /**
   * A-B51-3 (G7, "v4.3-b51" only): the child stopped this sitting (stopJourneySitting), at this
   * moment (ISO). For the rest of that South African day it takes no answers and is not offered
   * again; from the next day it is the journey's unfinished sitting, as any other. Never a
   * completion, never XP, never an engine event, and nothing is inferred from it.
   */
  stopped?: true;
  stoppedAt?: string;
};

/**
 * Saves a sitting's plan inside the answer's transaction (review N-F2b). The plan was read
 * before the transaction, so a stop (G7) may have landed meanwhile: the child's `stopped` and
 * `stoppedAt` on the row now are kept, and the write happens only if the row's plan is still
 * the one just read here (one fresh read and retry), so a stop is never lost. A teaching-scene
 * step taken meanwhile is kept too (question 342, `furtherScene`). Nothing else changes: the
 * plan written is exactly the one given whenever neither landed. A sitting deleted mid-answer
 * ends in JourneyChangedError (callers answer "already_answered") instead of a Prisma
 * not-found error.
 */
async function writePlan(
  tx: Pick<Db, "practiceSession">,
  sessionId: string,
  plan: JPlan,
  data: { completedAt?: Date } = {},
) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const cur = await tx.practiceSession.findUnique({
      where: { id: sessionId },
      select: { plan: true },
    });
    if (!cur) break;
    const was = readPlan(cur.plan);
    const keep = {
      ...(was.stopped && { stopped: was.stopped, stoppedAt: was.stoppedAt }),
      ...(furtherScene(was.scene, plan.scene) && { scene: was.scene }),
    };
    const { count } = await tx.practiceSession.updateMany({
      where: { id: sessionId, plan: { equals: cur.plan as Prisma.InputJsonValue } },
      data: { ...data, plan: asJson({ ...plan, ...keep }) },
    });
    if (count === 1) return;
  }
  throw new JourneyChangedError();
}

/** Question 342: is `was` the same scene as `next`, with more of it done? A scene only moves on. */
const furtherScene = (was: JPlan["scene"], next: JPlan["scene"]) =>
  !!was &&
  !!next &&
  was.lessonId === next.lessonId &&
  was.revision === next.revision &&
  was.why === next.why &&
  was.steps.length > next.steps.length;

/** G7: the sitting was stopped by the child on the South African day of `now`. */
const stoppedToday = (plan: JPlan, now: Date) =>
  !!plan.stopped && !!plan.stoppedAt && todayInSA(new Date(plan.stoppedAt)) === todayInSA(now);

const readPlan = (json: Prisma.JsonValue) => json as unknown as JPlan;
const asJson = (plan: JPlan) => plan as unknown as Prisma.InputJsonValue;

/** Only the subject packs whose questions are the app's fraction questions (today: the only one). */
const dxPack = (key: string): SubjectPack => {
  const pack = packByKey(key);
  if (!pack) throw new Error(`no subject pack "${key}"`);
  return pack;
};
const dxOf = (q: PackQuestion) => q.question as DxQuestion;

export class SittingError extends Error {}

// ─── What the topic screen offers ───

export type JourneyCard = {
  skillId: string;
  skillCode: string;
  childName: string;
  childNameAf: string;
  /**
   * start: a journey can start (a mix-up the check-up rates "likely"); resume: a sitting is under
   * way; ready: today's sitting can start; wait: come back on `on`; finished: see `finished`.
   */
  state: "start" | "resume" | "ready" | "wait" | "finished";
  /** For "wait": the date to come back. For "wait" and "ready": whether it is a memory check. */
  on: Date | null;
  memoryCheck: boolean;
  /** For "finished": the honest outcome (F6). */
  finished: FinishedWord | null;
  /** v4.5, for "wait" only, when set: the daily question limit was reached, or a rest after a
   * lesson before practice. Absent otherwise. */
  pause?: "daily-limit" | "rest" | "earlier-first";
  /** "v4.3-b51" (G7), for "wait" only: the child stopped here today. No more practice on this
   * skill is offered or recommended today. Absent otherwise. */
  stopped?: true;
  /** Skills guarded by B51_SLICE1, for "wait" only: the last practice had nothing right, so no
   * more practice until the child gets this skill right alone (b51/practice-stop.ts). */
  practiceStopped?: true;
};

/** What a finished journey may say to a child (F6). Never "mastered" or "struggling". */
export type FinishedWord = "alone" | "grown-up" | "not-yet";
export function finishedWord(o: EngineOutcome): FinishedWord {
  if (o.referred) return "grown-up";
  const last = o.laterChecks.at(-1);
  if (o.verifiedDay !== null && last?.shown && !last.late) return "alone";
  return "not-yet";
}

const engineOn = () => getConfig().teachingEngine;

/**
 * The teaching-journey cards for a topic: one per skill the engine teaches this child now. Skills
 * not listed keep the existing practice steps. Empty when the switch is off.
 */
export async function journeyCards(
  db: Db,
  learner: Learner,
  topicId: string,
  now = new Date(),
): Promise<JourneyCard[]> {
  if (!engineOn()) return [];
  const content = await topicContent(db, learner, topicId, getConfig().allowDraftContent);
  if (!content) return [];
  const skills = await db.diagnosticSkill.findMany({
    where: { id: { in: content.skills.map((s) => s.id) } },
    orderBy: { sortOrder: "asc" },
    select: { id: true, code: true, childName: true, childNameAf: true },
  });
  const [findings, rows] = await Promise.all([
    checkupMixUps(db, learner.id, topicId),
    db.skillJourney.findMany({
      where: { learnerProfileId: learner.id, skillId: { in: skills.map((s) => s.id) } },
      orderBy: { episode: "desc" },
    }),
  ]);
  const bucket = new Map<string, { open: typeof rows; offers: string[]; finished: typeof rows }>();
  const at = (skillId: string) => {
    if (!bucket.has(skillId)) bucket.set(skillId, { open: [], offers: [], finished: [] });
    return bucket.get(skillId)!;
  };
  const codes = new Set([
    ...findings.filter((f) => f.status === "likely").map((f) => f.code),
    ...rows.flatMap((r) => (r.mixUp ? [r.mixUp] : [])),
  ]);
  for (const code of codes) {
    const open = rows.find((r) => r.mixUp === code && r.open);
    if (open) {
      at(open.skillId).open.push(open);
      continue;
    }
    // F2: the first skill of the topic where the mix-up was seen and the pack can teach it.
    const finding = findings.find((f) => f.code === code);
    let placed = false;
    for (const s of skills) {
      if (!finding?.skills.includes(s.code)) continue;
      const c = await journeyStartCheck(db, learner.id, s.code, code);
      if (c.ok) {
        at(s.id).offers.push(code);
        placed = true;
        break;
      }
    }
    if (placed) continue;
    // A journey closed because the questions changed is not a finish to show the child.
    const done = rows.find(
      (r) => r.mixUp === code && r.finishedAt && r.closedReason !== QUESTIONS_CHANGED,
    );
    if (done) at(done.skillId).finished.push(done);
  }
  // Decision 268: a general skill-gap journey (no confirmed mix-up) for each skill where the
  // check-up demonstrated a gap and no mix-up on it is likely (journeyStartCheck). Only where
  // engine v4.4 or later is used (RETEACH_V44 or TEACHING_V45 on, the default); under v4.3
  // journeyStartCheck refuses at once.
  for (const s of skills) {
    const gap = rows.filter((r) => r.skillId === s.id && r.basis === "skill_gap");
    const open = gap.find((r) => r.open);
    if (open) {
      at(s.id).open.push(open);
      continue;
    }
    const c = await journeyStartCheck(db, learner.id, s.code, null);
    if (c.ok) at(s.id).offers.push(SKILL_GAP);
    else {
      const done = gap.find((r) => r.finishedAt && r.closedReason !== QUESTIONS_CHANGED);
      if (done) at(s.id).finished.push(done);
    }
  }

  // A finished journey on an earlier idea that another journey now waits for (FD-0067 3a): the
  // "go back a step" plan teaches it again, so its old finished card must not take that step's
  // place (review S2). Only "v4.3-b51" journeys wait like this.
  const finishedOnly = [...bucket].filter(
    ([, b]) => b.finished.length && !b.open.length && !b.offers.length,
  );
  const goBackTo = new Set<string>();
  if (finishedOnly.length) {
    const { waitingForEarlier } = await import("./b51/earlier-first");
    for (const teach of (await waitingForEarlier(db, learner.id, skills, now)).values())
      for (const t of teach) goBackTo.add(t.id);
  }

  const today = todayInSA(now);
  const cards: JourneyCard[] = [];
  for (const s of skills) {
    const b = bucket.get(s.id);
    if (!b) continue;
    if (goBackTo.has(s.id) && finishedOnly.some(([id]) => id === s.id)) continue;
    const base = {
      skillId: s.id,
      skillCode: s.code,
      childName: s.childName,
      childNameAf: s.childNameAf,
      on: null,
      memoryCheck: false,
      finished: null,
    };
    const states = await Promise.all(b.open.map((r) => sittingState(db, learner.id, r, now)));
    // A memory check that is due comes before a new journey on the same skill: its day never
    // moves, and starting something new first would count as practice before it.
    const memoryDue = states.some((x) => x.state === "ready" && x.memoryCheck);
    // G7: the child stopped on this skill today: another journey on the same skill, or a new one,
    // is not a way round that. Nothing on it is offered before tomorrow.
    const stopped = states.find((x) => x.stopped);
    if (stopped)
      cards.push({
        ...base,
        state: "wait",
        on: dayToDate(stopped.on ?? today),
        memoryCheck: stopped.memoryCheck,
        stopped: true as const,
      });
    else if (states.some((x) => x.state === "resume")) cards.push({ ...base, state: "resume" });
    else if (memoryDue) cards.push({ ...base, state: "ready", memoryCheck: true });
    else if (b.offers.length)
      // v4.5: a new journey's first sitting also keeps to the daily question limit.
      cards.push(
        (await sittingFitsToday(db, learner.id, now))
          ? { ...base, state: "start" }
          : {
              ...base,
              state: "wait",
              on: dayToDate(addDays(today, 1)),
              pause: "daily-limit",
            },
      );
    else if (states.some((x) => x.state === "ready")) cards.push({ ...base, state: "ready" });
    else if (states.length) {
      const soonest = states.reduce((a, x) => ((x.on ?? today) < (a.on ?? today) ? x : a));
      cards.push({
        ...base,
        state: "wait",
        on: dayToDate(soonest.on ?? today),
        memoryCheck: soonest.memoryCheck,
        ...(soonest.pause && { pause: soonest.pause }),
      });
    } else if (b.finished.length) {
      // historyOf: a finished journey from an older question pool is still history to show.
      const outcome = historyOf(b.finished[0])?.outcome;
      if (outcome) cards.push({ ...base, state: "finished", finished: finishedWord(outcome) });
    }
  }
  // The stop after a practice with nothing right (B2, B3), on every route that offers or starts
  // practice: the cards, the tutor (which reads the cards) and startExtraPractice below.
  const waiting = cards.filter((c) => c.state === "wait");
  if (waiting.length && getConfig().b51Slice1) {
    // Loaded here: guard.ts reads history.ts, which reads this file.
    const { guarded } = await import("./b51/guard");
    const held = await practiceStopped(
      db,
      learner.id,
      waiting.filter((c) => guarded(c.skillCode)).map((c) => c.skillId),
      now,
    );
    for (const c of waiting) if (held.has(c.skillId)) c.practiceStopped = true;
  }
  return cards;
}

/** Skills whose existing practice steps the journey cards replace (none when switched off). */
export async function journeySkillIds(db: Db, learner: Learner, topicId: string) {
  return new Set((await journeyCards(db, learner, topicId)).map((c) => c.skillId));
}

type JourneyRow = NonNullable<Awaited<ReturnType<typeof childJourney>>>;

/** An open journey's sitting today: under way, ready to start, or come back on a day. */
async function sittingState(db: Db, learnerId: string, row: JourneyRow, now: Date) {
  const open = await openSitting(db, learnerId, row);
  // G7: stopped today: nothing on this journey is offered again today (no pressure).
  if (open && stoppedToday(readPlan(open.plan), now))
    return {
      state: "wait" as const,
      on: dateOfDay(row.startedOn, dayOf(row.startedOn, now) + 1),
      memoryCheck: false,
      pause: undefined,
      stopped: true as const,
      row,
    };
  if (open)
    return { state: "resume" as const, on: null, memoryCheck: false, pause: undefined, row };
  const v = await today(db, learnerId, row, now);
  // Ready, and today's sitting begins with a memory check.
  if (v.ok)
    return { state: "ready" as const, on: null, memoryCheck: v.memoryCheck, pause: undefined, row };
  return {
    state: "wait" as const,
    on: dateOfDay(row.startedOn, v.on),
    memoryCheck: v.why === "memory-check",
    /** v4.5: why the child waits, when it is the daily limit or a rest after a lesson. */
    pause:
      v.why === "daily-limit" || v.why === "rest" || v.why === "earlier-first" ? v.why : undefined,
    row,
  };
}

/**
 * Whether a sitting can start now: one the engine can use for its next step (F5), and at most
 * `sameDay.sittingsPerDay` engine sittings a day in each journey (1 before v4.5). v4.5 also
 * waits when the child's daily question limit is reached ("daily-limit"), and keeps practice
 * and checks out of the hours just after a lesson ("rest": BRAIN_RULES.afterTeaching).
 */
async function today(
  db: Pick<
    Db,
    | "practiceSession"
    | "attempt"
    | "learnerProfile"
    | "diagnosticSkill"
    | "skillLesson"
    | "practiceTestAnswer"
    | "diagnosticItem"
    | "question"
  >,
  learnerId: string,
  row: JourneyRow,
  now: Date,
) {
  const day = dayOf(row.startedOn, now);
  const sat = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      kind: "journey",
      skillId: row.skillId,
      completedAt: { not: null },
    },
    select: { plan: true, completedAt: true },
  });
  // Extra-practice sittings do not count: they are not the engine's sitting for the day.
  // v4.5: up to sameDay.sittingsPerDay engine sittings a day (the engine itself says when
  // another one today would not help: visitToday then says "tomorrow").
  const pos = positionOf(row);
  const { rules, opts } = engineOf(row);
  const perDay = sameDayOf(rules)?.sittingsPerDay ?? 1;
  const done = sat.filter((x) => {
    const p = readPlan(x.plan);
    return p.journeyId === row.id && !p.extra && p.day >= day;
  }).length;
  if (done >= perDay) return { ok: false as const, on: day + 1, why: "tomorrow" as const };
  const events = engineEventsOf(pos.events);
  // FD-0067 3a ("v4.3-b51" only): the earlier gap's state goes into today's visit.
  const visit = b51Of(rules)
    ? {
        ...(await earlierOnVisit(db, learnerId, row.skillId, now)),
        ...(wholeDayOf(rules)
          ? await outsideWork(db, learnerId, row, opts.transferForms, now)
          : await metFormsOnVisit(db, learnerId, opts.transferForms ?? [])),
      }
    : {};
  const v = { ...visitToday(row.mixUp, rules, events, opts, day, visit), visit };
  if (!v.ok || !sameDayOf(rules)) return v;
  // v4.5: never past the child's daily limit (a new sitting may ask up to sittingMax).
  if (!(await sittingFitsToday(db, learnerId, now)))
    return { ok: false as const, on: day + 1, why: "daily-limit" as const };
  // v4.5: practice and checks never within BRAIN_RULES.afterTeaching.withinHours of a lesson
  // sitting (a lesson at 23:50 is still "after teaching" at 00:10). A lesson may come at once.
  const visits = Array.from({ length: v.visits }, () => ({ type: "visit" as const, day }));
  const next = replay(row.mixUp, rules, [...events, ...visits], opts).next;
  const lessonNext =
    next?.type === "session" && (next.kind === "lesson" || next.kind === "step-back");
  if (!lessonNext) {
    const lastLesson = sat
      .filter((x) => {
        const p = readPlan(x.plan);
        return p.journeyId === row.id && !!p.taught;
      })
      .reduce((a, x) => Math.max(a, x.completedAt!.getTime()), 0);
    const until = lastLesson + BRAIN_RULES.afterTeaching.withinHours * 3_600_000;
    if (until > now.getTime())
      return {
        ok: false as const,
        on: dayOf(row.startedOn, new Date(until)),
        why: "rest" as const,
      };
  }
  return v;
}

/** The joined line only (WP05 05D): what this child did with the skill outside the journey. */
const outsideWork = (
  db: Parameters<typeof exposureOf>[0],
  learnerId: string,
  row: JourneyRow,
  transferForms: readonly string[] | undefined,
  now: Date,
): Promise<Exposure> =>
  exposureOf(db, learnerId, row, transferForms ?? [], (at) => dayOf(row.startedOn, at), now);

/** The unfinished sitting of a journey, if any (the child's own). */
async function openSitting(db: Pick<Db, "practiceSession">, learnerId: string, row: JourneyRow) {
  const open = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      kind: "journey",
      skillId: row.skillId,
      completedAt: null,
    },
    select: { id: true, plan: true },
  });
  return open.find((s) => readPlan(s.plan).journeyId === row.id) ?? null;
}

export type SittingStart =
  { ok: true; sessionId: string } | { ok: false; reason: "not_available" | "wait"; on?: Date };

/**
 * The child taps the journey card of a skill: start any journeys the card offers, then carry on
 * the sitting under way, or start today's sitting in the journey that needs it most (decision 2).
 */
export async function startSkillSitting(
  db: Db,
  learner: Learner,
  skillId: string,
  now = new Date(),
): Promise<SittingStart> {
  if (!engineOn() || !z.uuid().safeParse(skillId).success)
    return { ok: false, reason: "not_available" };
  const skill = await db.diagnosticSkill.findUnique({
    where: { id: skillId },
    select: { topicId: true, code: true },
  });
  if (!skill) return { ok: false, reason: "not_available" };
  const card = (await journeyCards(db, learner, skill.topicId, now)).find(
    (c) => c.skillId === skillId,
  );
  if (!card || card.state === "finished") return { ok: false, reason: "not_available" };
  // G7: stopped on this skill today: no other journey on it starts today either.
  if (card.stopped) return { ok: false, reason: "wait", on: card.on ?? undefined };
  if (card.state === "start") {
    // Every offered mix-up on this skill gets its own journey (decision C); none is combined.
    const findings = await checkupMixUps(db, learner.id, skill.topicId);
    for (const f of findings.filter(
      (x) => x.status === "likely" && x.skills.includes(skill.code),
    )) {
      const c = await journeyStartCheck(db, learner.id, skill.code, f.code);
      if (c.ok) await startJourney(db, learner.id, skill.code, f.code, now);
    }
    // Decision 268: a skill gap with no likely mix-up gets a general journey (journeyStartCheck
    // refuses it when a mix-up on the skill is likely: that journey comes first).
    const gap = await journeyStartCheck(db, learner.id, skill.code, null);
    if (gap.ok) await startJourney(db, learner.id, skill.code, null, now);
  }
  const rows = await db.skillJourney.findMany({
    where: { learnerProfileId: learner.id, skillId, open: true },
  });
  const states = await Promise.all(rows.map((r) => sittingState(db, learner.id, r, now)));
  const resume = states.find((s) => s.state === "resume");
  const ready = states.filter((s) => s.state === "ready");
  const chosenId =
    resume?.row.id ??
    pickJourney(
      ready.map((s) => {
        const next = positionOf(s.row).next;
        return {
          id: s.row.id,
          nextDueOn: s.row.nextDueOn,
          updatedAt: s.row.updatedAt,
          // A memory check due today needs nothing extra here: it always carries its due date
          // (nextDueOn), and dated journeys go first, earliest due first (review, 20 December
          // 2026; the two-journey test in sitting.db.test.ts holds this).
          midCheck: next?.type === "ask" && next.purpose === "later-check",
        };
      }),
      dayToDate(todayInSA(now)),
    )?.id ??
    // pickJourney leaves out journeys waiting for a later date; a ready one may still be due today.
    ready[0]?.row.id;
  if (!chosenId) {
    const soonest = states.filter((s) => s.on).sort((a, b) => (a.on! < b.on! ? -1 : 1))[0];
    return { ok: false, reason: "wait", on: soonest?.on ? dayToDate(soonest.on) : undefined };
  }
  return startSitting(db, learner, chosenId, now);
}

/** Carry on, or start, today's sitting in one of the child's journeys. */
export async function startSitting(
  db: Db,
  learner: Learner,
  journeyId: string,
  now = new Date(),
): Promise<SittingStart> {
  if (!engineOn()) return { ok: false, reason: "not_available" };
  const row = await childJourney(db, learner.id, journeyId);
  if (!row || row.finishedAt) return { ok: false, reason: "not_available" };
  const already = await openSitting(db, learner.id, row);
  if (already && stoppedToday(readPlan(already.plan), now))
    return {
      ok: false,
      reason: "wait",
      on: dayToDate(dateOfDay(row.startedOn, dayOf(row.startedOn, now) + 1)),
    };
  if (already) return { ok: true, sessionId: already.id };
  const skill = await db.diagnosticSkill.findUniqueOrThrow({
    where: { id: row.skillId },
    select: { topicId: true },
  });
  const content = await topicContent(db, learner, skill.topicId, getConfig().allowDraftContent);
  if (!content?.skills.some((s) => s.id === row.skillId))
    return { ok: false, reason: "not_available" };
  const v = await today(db, learner.id, row, now);
  const day = dayOf(row.startedOn, now);
  if (!v.ok) return { ok: false, reason: "wait", on: dayToDate(dateOfDay(row.startedOn, v.on)) };
  try {
    const sessionId = await db.$transaction(async (tx) => {
      const plan: JPlan = {
        journeyId: row.id,
        language: toLanguage(learner.language),
        // Draft content shows the prototype banner; approved content (founder approval) does not.
        showsDraft: content.showsDraft,
        day,
        items: [],
        shownKeys: [],
      };
      const session = await tx.practiceSession.create({
        data: {
          learnerProfileId: learner.id,
          topicId: skill.topicId,
          skillId: row.skillId,
          kind: "journey",
          startedAt: now,
          plan: asJson(plan),
        },
      });
      const visits: StoredEvent[] = Array.from({ length: v.visits }, () => ({
        type: "visit" as const,
        day,
        ...v.visit,
      }));
      const after = await appendEventsIn(tx, learner.id, row.id, row.eventCount, visits, now, {
        requireAttemptIds: true,
      });
      const ctx = await contextFor(tx, learner, row, content, session.id, now);
      await advance(tx, ctx, session.id, plan, after, now);
      return session.id;
    });
    return { ok: true, sessionId };
  } catch (e) {
    // Two taps at once: the other tap started the sitting.
    if (changedMeanwhile(e)) {
      const open = await openSitting(db, learner.id, row);
      if (open) return { ok: true, sessionId: open.id };
      return { ok: false, reason: "not_available" };
    }
    throw e;
  }
}

// ─── Moving a sitting on ───

type Tx = Prisma.TransactionClient;
type Content = NonNullable<Awaited<ReturnType<typeof topicContent>>>;
type Ctx = {
  learnerId: string;
  row: JourneyRow;
  pack: SubjectPack;
  content: Content;
  /** Questions this journey already used (all its sittings, with the journey day), for "never
   * the same twice". */
  asked: { form: string; key: string; day: number }[];
  /** Questions the child met anywhere in the topic (the pack's seen key), with the last time. */
  avoid: Map<string, Date>;
  now: Date;
};

async function contextFor(
  tx: Tx,
  learner: Learner,
  row: JourneyRow,
  content: Content,
  sessionId: string,
  now: Date,
): Promise<Ctx> {
  const pack = dxPack(row.packKey);
  const sittings = await tx.practiceSession.findMany({
    where: {
      learnerProfileId: learner.id,
      kind: "journey",
      skillId: row.skillId,
      id: { not: sessionId },
    },
    select: { plan: true },
  });
  const asked = sittings
    .map((s) => readPlan(s.plan))
    .filter((p) => p.journeyId === row.id)
    .flatMap((p) => [
      ...p.items.map((i) => ({ form: i.generatorKey, key: i.key, day: p.day })),
      ...(p.shownKeys ?? []).map((k) => ({ ...k, day: p.day })),
    ]);
  const seen = await tx.attempt.findMany({
    where: { learnerProfileId: learner.id, practiceSession: { topicId: content.topicId } },
    select: { shown: true, answeredAt: true },
  });
  const avoid = new Map<string, Date>();
  for (const a of seen) {
    const s = a.shown as { prompt?: unknown; correctAnswer?: unknown } | null;
    if (typeof s?.prompt === "string" && typeof s.correctAnswer === "string") {
      const k = pack.seenKey(s.prompt, s.correctAnswer);
      const last = avoid.get(k);
      if (!last || a.answeredAt > last) avoid.set(k, a.answeredAt);
    }
  }
  return { learnerId: learner.id, row, pack, content, asked, avoid, now };
}

/** The app's own question record for a pack question (its item, objective and skill). */
function recordFor(ctx: Ctx, chosen: PackQuestion) {
  const skill = ctx.content.skills.find((s) => s.code === chosen.skill);
  const items = skill?.items.filter((i) => i.generatorKey === chosen.form) ?? [];
  const item =
    items.find((i) => i.category === chosen.category && i.use === "practice") ??
    items.find((i) => i.category === chosen.category) ??
    items[0];
  if (!skill || !item)
    throw new SittingError(`No question record for ${chosen.skill} ${chosen.form}.`);
  return { itemId: item.id, skillId: skill.id, objectiveId: item.objectiveId };
}

/** Has the child's content a record for this question (none: all of its kind are retired)? */
const hasRecord = (ctx: Ctx, q: PackQuestion) =>
  ctx.content.skills.some(
    (s) => s.code === q.skill && s.items.some((i) => i.generatorKey === q.form),
  );

function choose(
  ctx: Ctx,
  plan: JPlan,
  request: { kind: "new" | "application" | "same-as-example"; purpose: Purpose },
  salt: string,
  exampleForm?: string,
  without?: ReadonlySet<string>,
): PackQuestion & { repeat: boolean } {
  return chooseWithReuse(ctx.pack, {
    input: {
      code: ctx.row.mixUp,
      skill: skillCodeOf(ctx),
      stepBackSkill: ctx.row.stepBackSkill,
      request,
      exampleForm,
      ...(without?.size && { without }),
      seed: seedOf(`${ctx.row.id}:${salt}`),
      language: plan.language,
    },
    earlier: ctx.asked,
    now: [
      ...plan.items.map((i) => ({ form: i.generatorKey, key: i.key, purpose: i.purpose })),
      ...plan.shownKeys,
    ],
    seen: ctx.avoid,
    today: plan.day,
    at: ctx.now,
  });
}

/**
 * The question for the engine's request, or null when no new one is left for it. Null happens on
 * the joined line only (WP05 05B): the engine is then told so, and the child never sees an error.
 * There, a request that names one kind of question never gets another kind in its place, and a kind
 * whose records were all retired counts as having none left. Every other version keeps what it did.
 */
function chooseFor(
  ctx: Ctx,
  plan: JPlan,
  req: Pick<Extract<EngineRequest, { type: "ask" }>, "kind" | "purpose" | "form">,
  salt: string,
): (PackQuestion & { repeat: boolean }) | null {
  const whole = wholeDayOf(engineOf(ctx.row).rules);
  const form = req.form ?? (req.kind === "same-as-example" ? plan.example?.form : undefined);
  if (whole && !form && req.kind === "same-as-example") return null; // no example was left either
  // "v4.3-b51-kind" (question 452): the engine may name the kind of question.
  const request = {
    kind: req.form ? ("same-as-example" as const) : req.kind,
    purpose: req.purpose,
  };
  if (!whole) return choose(ctx, plan, request, salt, form);
  const retired = new Set<string>();
  try {
    for (;;) {
      const chosen = choose(ctx, plan, request, salt, form, retired);
      if (req.form && chosen.form !== req.form) return null;
      // A pack that does not leave a retired kind out: recordFor says so, never an endless loop.
      if (hasRecord(ctx, chosen) || retired.has(chosen.form)) return chosen;
      retired.add(chosen.form);
    }
  } catch (e) {
    if (e instanceof NoFreshQuestionError) return null;
    throw e;
  }
}

/**
 * After the journey's events changed: do what the engine asks next, within the sitting. A
 * guided-practice session starts at once; a lesson waits for the child to read it; a question is
 * chosen and waits for the answer; a wait for a visit (or the end of the journey) ends the
 * sitting, with its XP. Saves the plan.
 */
async function advance(
  tx: Tx,
  ctx: Ctx,
  sessionId: string,
  plan: JPlan,
  start: Position & { eventCount: number },
  now: Date,
): Promise<{ finished: boolean; xp?: { earned: number; reachedDailyCap: boolean } }> {
  let pos = start;
  for (let guard = 0; guard < 10; guard++) {
    const req = pos.next;
    if (!req || req.type === "visit") {
      plan.end = pos.outcome ? "finished" : "visit";
      return completeSitting(tx, ctx, sessionId, plan, now);
    }
    if (req.type === "session") {
      if (req.kind === "extra")
        // F5: such sittings are never offered (sitting-rules.ts).
        throw new SittingError("An extra-practice sitting is not offered in the app.");
      if (req.kind === "lesson") {
        plan.lesson = { method: req.method, explanation: req.method === "A" ? 1 : 2 };
        const R = engineOf(ctx.row).rules;
        if (sameDayOf(R) || b51Of(R)) plan.taught = true;
        // A skill-gap journey (no mix-up) gets a general scene: one that targets no single mix-up.
        const scene = req.method === "A" ? sceneFor(skillCodeOf(ctx), ctx.row.mixUp) : null;
        // The first lesson is followed by two questions alone; a lesson taught again (going over
        // it, or after a memory check) ends the sitting, and practice follows next time.
        // "v4.3-b51": practice follows in the same sitting, so the lesson is really used.
        if (scene)
          plan.scene = startScene(
            scene,
            "lesson",
            pos.trace.phase === "explaining"
              ? "alone"
              : b51Of(R)
                ? (pos.trace.rung ?? "hint-after-wrong")
                : "later",
          );
        break;
      }
      if (req.kind === "step-back") {
        // v4.4: the earlier skill's lesson (explanation 1; a second step back, explanation 2:
        // never the same lesson a third time). No scene: the scenes teach this skill.
        const earlier = ctx.content.skills.find((k) => k.code === ctx.row.stepBackSkill);
        if (!earlier) throw new SittingError(`No earlier skill ${ctx.row.stepBackSkill} here.`);
        plan.lesson = {
          method: "A",
          explanation: req.n >= 2 ? 2 : 1,
          skillId: earlier.id,
          stepBack: true,
        };
        if (sameDayOf(engineOf(ctx.row).rules)) plan.taught = true;
        break;
      }
      // "v4.3-b51": never a second explanation in the sitting that just gave a lesson.
      const justTaught = !!plan.taught && !!b51Of(engineOf(ctx.row).rules);
      if (req.kind === "guided" && !plan.scene && !justTaught && getConfig().earlyHelp)
        await anotherWay(tx, ctx, sessionId, plan, req.support);
      plan.support = req.support;
      plan.example = undefined;
      if (req.support === "example") {
        const ex = chooseFor(
          ctx,
          plan,
          { kind: "new", purpose: "practice", form: req.form },
          `example:${pos.eventCount}`,
        );
        // Null (the joined line only): no new example is left, so none is shown.
        if (ex) {
          recordFor(ctx, ex); // a form the app can show
          plan.example = { form: ex.form, key: ex.key, q: dxOf(ex) };
          plan.shownKeys.push({ form: ex.form, key: ex.key });
        }
      }
      pos = await appendEventsIn(
        tx,
        ctx.learnerId,
        ctx.row.id,
        pos.eventCount,
        [{ type: "session" }],
        now,
        {
          requireAttemptIds: true,
        },
      );
      continue;
    }
    if (req.type === "ask") {
      const chosen = chooseFor(ctx, plan, req, `ask:${pos.trace.answers.length}`);
      if (!chosen) {
        pos = await appendEventsIn(
          tx,
          ctx.learnerId,
          ctx.row.id,
          pos.eventCount,
          [{ type: "no-question" }],
          now,
          { requireAttemptIds: true },
        );
        continue;
      }
      plan.items.push({
        ...recordFor(ctx, chosen),
        category: chosen.category,
        generatorKey: chosen.form,
        key: chosen.key,
        purpose: req.purpose,
        hintBefore: req.hintBefore,
        exampleShown: req.exampleBefore && !req.exampleHidden && !!plan.example,
        helpAfterWrong: req.helpAfterWrong,
        ...(chosen.repeat && { repeat: true }),
        q: dxOf(chosen),
      });
      break;
    }
    // "help-again" is opened by the answer that led to it (submitJourneyAnswer).
    throw new SittingError("Help was asked for without a wrong answer.");
  }
  await writePlan(tx, sessionId, plan);
  return { finished: false };
}

const skillCodeOf = (ctx: Ctx) =>
  ctx.content.skills.find((k) => k.id === ctx.row.skillId)?.code ?? "";

/** A journey's sittings (not extra practice), oldest first, for early help. */
async function journeySittings(
  tx: Tx,
  learnerId: string,
  journey: { id: string; skillId: string },
  except?: string,
) {
  const rows = await tx.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      kind: "journey",
      skillId: journey.skillId,
      ...(except && { id: { not: except } }),
    },
    orderBy: { startedAt: "asc" },
    select: {
      plan: true,
      startedAt: true,
      completedAt: true,
      attempts: {
        select: {
          isCorrect: true,
          questionIndex: true,
          hintShown: true,
          shown: true,
          skillId: true,
          diagnosticItem: { select: { generatorKey: true, skill: { select: { code: true } } } },
        },
      },
    },
  });
  return rows
    .map((r) => ({
      plan: readPlan(r.plan),
      at: r.startedAt,
      done: r.completedAt !== null,
      attempts: r.attempts,
    }))
    .filter((r) => r.plan.journeyId === journey.id && !r.plan.extra);
}

/**
 * A-B51-3 G8 (FD-0078 OQ328, OQ329; the founder's participation decision, spec 0.9.11): whether
 * early help counts a sitting as one where the child was TAUGHT, under v4.3-b51 only. Exposure
 * (a lesson read, a scene moved through without a choice) never resets early help's count of
 * sittings since the child was last taught. Participation is, as b51/delivery.ts reads it: an
 * "another way" scene finished with a choice it asked for (sceneLevel), or a lesson read
 * ("after-explain" question) in a COMPLETED sitting with an answer to a question that serves
 * what is being taught (lessonLevel; b51/purpose.ts, OQ343). Not used for the evidence rule: see resultsOf.
 */
type TaughtJourney = { skillId: string; mixUp: string | null; stepBackSkill: string | null };
const taughtWithParticipation = (
  r: Awaited<ReturnType<typeof journeySittings>>[number],
  journey: TaughtJourney,
): boolean => {
  const scene = r.plan.scene;
  if (scene?.done && scene.steps.some((x) => x.choiceId !== null)) return true;
  return (
    r.done &&
    r.plan.end !== SITTING_CLOSED_AT_REQUEST &&
    r.plan.items.some((i) => i.purpose === "after-explain") &&
    r.attempts.some(
      (a) =>
        a.skillId === journey.skillId ||
        (!!a.diagnosticItem &&
          servesTeaching(
            // The own skill is decided by id, above.
            { skill: "", stepBackSkill: journey.stepBackSkill, mixUp: journey.mixUp },
            { skill: a.diagnosticItem.skill.code, form: a.diagnosticItem.generatorKey },
          ) !== null),
    )
  );
};

/** Whether a journey runs with the slice's participation-only rule (v4.3-b51; G8). */
const participationOnlyOf = (row: { packKey: string; rulesVersion: string }): boolean => {
  const pack = packByKey(row.packKey);
  const R = pack && rulesOf(pack, row.rulesVersion);
  return !!(R && b51Of(R)?.participationOnly);
};

const resultsOf = (
  all: Awaited<ReturnType<typeof journeySittings>>,
  journey?: TaughtJourney & { packKey: string; rulesVersion: string },
): SittingResult[] => {
  // The slice's transfer check changes no other decision, early help included (v4.4 unchanged).
  const rows = journey && participationOnlyOf(journey) ? withoutTransfer(all) : all;
  return rows.map((r) => {
    // Teaching SHOWN in the sitting (exposure included): v4.3's rule, and always the evidence
    // rule's "afterTeaching", so an answer after exposure-only teaching is never the child's
    // own (independence.ts, unchanged; never loosened under v4.3-b51).
    const teachingShown = teachingShownIn(r.plan);
    const taught =
      journey && participationOnlyOf(journey) ? taughtWithParticipation(r, journey) : teachingShown;
    // The child's own, unaided first tries (own-work.ts: the one independence rule).
    const own = r.attempts.filter((a) => ownWork(r.plan, a));
    return {
      day: todayInSA(r.at),
      answered: r.attempts.length,
      right: r.attempts.filter((a) => a.isCorrect).length,
      taught,
      independentAnswered: own.length,
      independentRight: own.filter((a) => a.isCorrect).length,
    };
  });
};

/**
 * Early help, step 1 (src/learning/early-help.ts): after three unsuccessful teaching sittings
 * since the child was last taught, this guided sitting starts with a scene the child has not had
 * in this journey. Nothing about the engine's next step, evidence or referral changes.
 */
async function anotherWay(tx: Tx, ctx: Ctx, sessionId: string, plan: JPlan, support: Support) {
  const earlier = await journeySittings(tx, ctx.learnerId, ctx.row, sessionId);
  if (!earlyHelp(resultsOf(earlier, ctx.row)).changeExplanation) return;
  // A-B51-3 (G6, every route): never "another way" again where it failed for this target.
  if (b51Of(engineOf(ctx.row).rules)) {
    const { anotherWayFailed } = await import("./b51/guard");
    if (await anotherWayFailed(tx as unknown as Db, ctx.learnerId, ctx.row)) return;
  }
  // Only scenes the child finished count as shown: one left unfinished (the website does not
  // draw scenes yet) is offered again, so the library is never used up with nothing taught.
  const shown = earlier.flatMap((r) => (r.plan.scene?.done ? [r.plan.scene.difficultyId] : []));
  const scene = anotherSceneFor(skillCodeOf(ctx), ctx.row.mixUp, shown);
  if (scene) plan.scene = startScene(scene, "another-way", support);
}

/**
 * A-B51-3 (G1a availability, b51/history.ts): whether scenes.ts would offer an "another way"
 * scene for this skill and mix-up (null: a skill gap) at all, by its own release rule (approved
 * everywhere, drafts only where drafts may be). Reads only; changes nothing. Here because only
 * the teaching sitting may use the scene module (scripts/review/mtl-boundary.test.ts).
 */
export const anotherWayReleased = (skillCode: string, mixUp: string | null): boolean =>
  anotherSceneFor(skillCode, mixUp, []) !== null;

/**
 * The early-help reading of a child's journey (completed sittings only). Computed for review
 * and evaluation; nothing is shown to a parent or child from it (src/learning/early-help.ts).
 */
export async function journeyEarlyHelp(db: Db, learnerId: string, journeyId: string) {
  const journey = await db.skillJourney.findFirst({
    where: { id: journeyId, learnerProfileId: learnerId },
    select: {
      id: true,
      skillId: true,
      packKey: true,
      rulesVersion: true,
      mixUp: true,
      stepBackSkill: true,
    },
  });
  if (!journey) return null;
  const rows = await journeySittings(db as unknown as Tx, learnerId, journey);
  return earlyHelp(
    resultsOf(
      rows.filter((r) => r.done),
      journey,
    ),
  );
}

export type ParentHeadsUp = {
  journeyId: string;
  /** The heads-up, or the progress note once things go better with help (not yet alone). */
  note: "heads-up" | "progress-with-help";
  /** A different explanation (an "another way" teaching scene) has been started. */
  anotherWay: boolean;
};

/**
 * Early help, step 3 (founder decision 1, 20 December 2026): the open journeys of a parent's
 * own child that get a gentle heads-up on the parent's learning page. Only where early help is
 * switched on (never in production). Completed sittings only; withdrawn as soon as later
 * evidence shows improvement (src/learning/early-help.ts), or once the engine finds the child
 * can do it alone (waiting for a later check, or finished). Never sent as a message.
 */
export async function parentHeadsUps(
  db: Db,
  parentId: string,
  childId: string,
): Promise<ParentHeadsUp[]> {
  if (!engineOn() || !getConfig().earlyHelp) return [];
  const child = await getChild(db, parentId, childId);
  const open = await db.skillJourney.findMany({
    where: {
      learnerProfileId: child.id,
      open: true,
      finishedAt: null,
      phase: { not: "waiting_for_later_check" },
    },
    select: {
      id: true,
      skillId: true,
      packKey: true,
      rulesVersion: true,
      mixUp: true,
      stepBackSkill: true,
    },
  });
  const out: ParentHeadsUp[] = [];
  for (const j of open) {
    const rows = (await journeySittings(db as unknown as Tx, child.id, j)).filter((r) => r.done);
    const note = earlyHelp(resultsOf(rows, j)).parentNote;
    if (!note) continue;
    out.push({
      journeyId: j.id,
      note,
      anotherWay: rows.some((r) => r.plan.scene?.why === "another-way" && r.plan.scene.done),
    });
  }
  return out;
}

/** The sitting is over: saved as completed, with its XP (capped daily, cosmetic only). */
async function completeSitting(tx: Tx, ctx: Ctx, sessionId: string, plan: JPlan, now: Date) {
  plan.support = undefined;
  plan.example = undefined;
  await writePlan(tx, sessionId, plan, { completedAt: now });
  // The joined line only: no question was left at all, so there was nothing to do or to reward.
  if (!plan.items.length && !plan.scene && wholeDayOf(engineOf(ctx.row).rules))
    return { finished: true };
  const xp = await awardXp(
    tx,
    ctx.learnerId,
    sessionId,
    [{ reason: "session_completed", amount: XP_SESSION_COMPLETED }],
    now,
  );
  return { finished: true, xp };
}

// ─── Extra practice (founder decision after the I3 report) ───

/**
 * The next question of an extra-practice sitting, or its end. As many questions as the engine's
 * own extra practice (rules.extraPractice), with right or wrong shown and help after a wrong try.
 */
async function nextExtra(
  tx: Tx,
  ctx: Ctx,
  sessionId: string,
  plan: JPlan,
  now: Date,
): Promise<{ finished: boolean; xp?: { earned: number; reachedDailyCap: boolean } }> {
  if (plan.items.length >= ctx.pack.rules.extraPractice.questions) {
    plan.end = "visit";
    return completeSitting(tx, ctx, sessionId, plan, now);
  }
  const chosen = chooseFor(
    ctx,
    plan,
    { kind: "new", purpose: "extra-practice" },
    `extra:${sessionId}:${plan.items.length}`,
  );
  if (!chosen) {
    // The joined line only. Nothing at all to ask: it never starts (startExtraPractice).
    if (!plan.items.length) throw new NoFreshQuestionError("no question left for extra practice");
    plan.end = "visit";
    return completeSitting(tx, ctx, sessionId, plan, now);
  }
  plan.items.push({
    ...recordFor(ctx, chosen),
    category: chosen.category,
    generatorKey: chosen.form,
    key: chosen.key,
    purpose: "extra-practice",
    hintBefore: false,
    exampleShown: false,
    helpAfterWrong: true,
    ...(chosen.repeat && { repeat: true }),
    q: dxOf(chosen),
  });
  await writePlan(tx, sessionId, plan);
  return { finished: false };
}

/**
 * "Practise more": an extra-practice sitting on a skill whose engine sitting for today is done
 * (or whose memory check is not due yet). Only offered when the journey card says "wait". The
 * engine never sees the answers: every open journey on the skill only records that the child
 * practised it today (store.notePracticeOnSkill).
 */
export async function startExtraPractice(
  db: Db,
  learner: Learner,
  skillId: string,
  now = new Date(),
): Promise<SittingStart> {
  if (!engineOn() || !z.uuid().safeParse(skillId).success)
    return { ok: false, reason: "not_available" };
  const skill = await db.diagnosticSkill.findUnique({
    where: { id: skillId },
    select: { topicId: true },
  });
  if (!skill) return { ok: false, reason: "not_available" };
  const card = (await journeyCards(db, learner, skill.topicId, now)).find(
    (c) => c.skillId === skillId,
  );
  if (!card || card.state !== "wait") return { ok: false, reason: "not_available" };
  // v4.5: no extra practice during the rest after a lesson, nor at the daily limit.
  if (card.pause) return { ok: false, reason: "not_available" };
  // G7: the child stopped on this skill today: no more practice on it today (no pressure).
  if (card.stopped) return { ok: false, reason: "not_available" };
  // The last practice here had nothing right: teaching first (b51/practice-stop.ts).
  if (card.practiceStopped) return { ok: false, reason: "not_available" };
  // v4.5: extra practice is more questions: never past the daily limit.
  const left = await questionsLeftToday(db, learner.id, now);
  if (left !== null && left < ENGINE_RULES.extraPractice.questions)
    return { ok: false, reason: "not_available" };
  const row = await db.skillJourney.findFirst({
    where: { learnerProfileId: learner.id, skillId, open: true },
    orderBy: { startedOn: "asc" },
  });
  if (!row) return { ok: false, reason: "not_available" };
  const content = await topicContent(db, learner, skill.topicId, getConfig().allowDraftContent);
  if (!content?.skills.some((s) => s.id === skillId)) return { ok: false, reason: "not_available" };
  try {
    const sessionId = await db.$transaction(async (tx) => {
      const plan: JPlan = {
        journeyId: row.id,
        language: toLanguage(learner.language),
        // Draft content shows the prototype banner; approved content (founder approval) does not.
        showsDraft: content.showsDraft,
        day: dayOf(row.startedOn, now),
        items: [],
        shownKeys: [],
        extra: true,
      };
      const session = await tx.practiceSession.create({
        data: {
          learnerProfileId: learner.id,
          topicId: skill.topicId,
          skillId,
          kind: "journey",
          startedAt: now,
          plan: asJson(plan),
        },
      });
      await notePracticeOnSkill(tx, learner.id, skillId, now);
      const ctx = await contextFor(tx, learner, row, content, session.id, now);
      await nextExtra(tx, ctx, session.id, plan, now);
      return session.id;
    });
    return { ok: true, sessionId };
  } catch (e) {
    if (changedMeanwhile(e)) return { ok: false, reason: "not_available" };
    if (wholeDayOf(engineOf(row).rules) && e instanceof NoFreshQuestionError)
      return { ok: false, reason: "not_available" };
    throw e;
  }
}

async function ownSitting(db: Pick<Db, "practiceSession">, learnerId: string, sessionId: string) {
  if (!z.uuid().safeParse(sessionId).success) return null;
  return db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId, kind: "journey" },
    include: {
      topic: { select: { id: true, title: true, subject: { select: { code: true } } } },
      skill: { select: { id: true, childName: true, childNameAf: true } },
      _count: { select: { attempts: true } },
      xpEntries: { select: { amount: true } },
    },
  });
}

/**
 * FD-0067 correction (e): the sitting's current question, re-checked against today's approval
 * status. If its question record was retired (or is no longer shown to this child) after it was
 * chosen, the question is replaced by another of the same kind the engine asked for, from the
 * content the child may see now; nothing was answered yet, so no evidence changes. Null when the
 * pack offers no visible question for that request (for example the only item of a required
 * form was retired): the sitting is then unavailable, as when its topic's content goes away,
 * and never shows or marks the retired question. Only the joined line (WP05) can go on there: its
 * engine is told that no question is left, and does what comes next.
 */
async function keepCurrentVisible(
  db: Db,
  learnerId: string,
  s: NonNullable<Awaited<ReturnType<typeof ownSitting>>>,
  plan: JPlan,
  row: JourneyRow,
  at: Date,
): Promise<{ changed: boolean } | null> {
  const index = s._count.attempts;
  const item = plan.items[index];
  const learner = await db.learnerProfile.findUnique({
    where: { id: learnerId },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  if (!learner) return null;
  const content = await topicContent(db, learner, s.topicId, getConfig().allowDraftContent);
  if (!content) return null;
  const visible = (itemId: string) =>
    content.skills.some((k) => k.items.some((i) => i.id === itemId));
  if (visible(item.itemId)) return { changed: false };
  if (plan.extra || index !== plan.items.length - 1) return null;
  const pos = positionOf(row);
  const next = pos.next;
  if (next?.type !== "ask") return null;
  // Only if nobody answered or changed the sitting in the meantime.
  const unchanged = async (tx: Tx) => {
    const now = await tx.practiceSession.findUnique({
      where: { id: s.id },
      select: { completedAt: true, plan: true, _count: { select: { attempts: true } } },
    });
    const was = now && readPlan(now.plan).items[index];
    if (!now || now.completedAt || now._count.attempts !== index || was?.key !== item.key)
      throw new JourneyChangedError();
  };
  try {
    await db.$transaction(async (tx) => {
      const ctx = await contextFor(tx, learner, row, content, s.id, at);
      const without = { ...plan, items: plan.items.slice(0, index) };
      for (let n = 0; n < 5; n++) {
        let chosen: (PackQuestion & { repeat: boolean }) | null;
        let record: ReturnType<typeof recordFor>;
        try {
          const salt = `ask:${positionOf(row).trace.answers.length}:retired:${n}`;
          // The joined line alone keeps to a kind the engine named; the others as before.
          const named = wholeDayOf(engineOf(row).rules) ? next.form : undefined;
          chosen = chooseFor(ctx, without, { ...next, form: named }, salt);
          if (!chosen) {
            await unchanged(tx);
            plan.items = without.items;
            const after = await appendEventsIn(
              tx,
              learnerId,
              row.id,
              row.eventCount,
              [{ type: "no-question" }],
              at,
              { requireAttemptIds: true },
            );
            await advance(tx, ctx, s.id, plan, after, at);
            return;
          }
          record = recordFor(ctx, chosen);
        } catch (e) {
          if (e instanceof SittingError) continue;
          throw e;
        }
        if (!visible(record.itemId)) continue;
        plan.items[index] = {
          ...item,
          ...record,
          category: chosen.category,
          generatorKey: chosen.form,
          key: chosen.key,
          ...(chosen.repeat ? { repeat: true } : { repeat: undefined }),
          q: dxOf(chosen),
        };
        await unchanged(tx);
        await writePlan(tx, s.id, plan);
        return;
      }
      throw new SittingError("No visible question is left for this sitting.");
    });
    return { changed: true };
  } catch (e) {
    if (e instanceof SittingError || changedMeanwhile(e)) return null;
    throw e;
  }
}

/** The session, its journey and the topic content, for an action on a sitting under way. */
async function loadSitting(db: Db, learner: Learner, sessionId: string, now = new Date()) {
  if (!engineOn()) return null;
  const s = await ownSitting(db, learner.id, sessionId);
  if (!s || s.completedAt) return null;
  const plan = readPlan(s.plan);
  // G7: a sitting the child stopped takes nothing more today.
  if (stoppedToday(plan, now)) return null;
  const row = await childJourney(db, learner.id, plan.journeyId);
  if (!row || row.finishedAt) return null;
  const content = await topicContent(db, learner, s.topicId, getConfig().allowDraftContent);
  if (!content) return null;
  return { s, plan, row, content };
}

const FEEDBACK: readonly Purpose[] = ["practice", "extra-practice"];

/** The child's first try at the sitting's current question. */
export async function submitJourneyAnswer(
  db: Db,
  learner: Learner,
  input: {
    sessionId: string;
    index: number;
    answer: string;
    notSure?: boolean;
    hintShown?: boolean;
  },
  now = new Date(),
  retried = false,
): Promise<DxAnswerResult> {
  const got = await loadSitting(db, learner, input.sessionId, now);
  if (!got) return { ok: false, reason: "not_found" };
  const { s, plan, row, content } = got;
  const index = s._count.attempts;
  if (input.index !== index || plan.pending || plan.lesson || index >= plan.items.length)
    return { ok: false, reason: "already_answered" };
  if (!plan.extra && positionOf(row).next?.type !== "ask")
    return { ok: false, reason: "already_answered" };
  const item = plan.items[index];
  // FD-0067 correction (e): a question retired since it was chosen is never marked; the screen
  // reloads the sitting, which replaces it (sittingView).
  if (!content.skills.some((k) => k.items.some((i) => i.id === item.itemId)))
    return { ok: false, reason: "already_answered" };
  const q = item.q;
  const pack = dxPack(row.packKey);

  let answerGiven = "?";
  if (!input.notSure) {
    const marked = markDx(q, input.answer);
    if (!marked.ok) return { ok: false, reason: marked.reason };
    answerGiven = marked.answerGiven;
  }
  const chosen: PackQuestion = {
    form: item.generatorKey,
    skill: content.skills.find((x) => x.id === item.skillId)?.code ?? "",
    category: item.category,
    key: item.key,
    showsMixUp: false,
    question: q,
  };
  const answer = pack.answer(chosen, input.notSure ? null : input.answer);
  if (!answer) return { ok: false, reason: "not_a_number" };

  // A wrong first try with help after it: the help ladder opens (as in "practise with hints").
  if (item.helpAfterWrong && !answer.correct) {
    const ruledOut = q.type === "multiple_choice" && !input.notSure ? [answerGiven] : [];
    const given = input.notSure
      ? null
      : q.type === "multiple_choice"
        ? (q.choices.find((c) => c.key === answerGiven)?.label ?? answerGiven)
        : answerGiven;
    plan.pending = {
      index,
      step: "again",
      ruledOut,
      given,
      misconception: answer.misconception,
    };
  }

  try {
    const result = await db.$transaction(async (tx) => {
      const { rules, opts } = engineOf(row);
      // The joined line only, read before this answer is saved: work done elsewhere since.
      const meanwhile =
        !plan.extra && wholeDayOf(rules)
          ? newSince(
              positionOf(row).events,
              await outsideWork(tx, learner.id, row, opts.transferForms, now),
            )
          : null;
      const attempt = await tx.attempt.create({
        data: {
          practiceSessionId: s.id,
          questionIndex: index,
          learnerProfileId: learner.id,
          objectiveId: item.objectiveId,
          diagnosticItemId: item.itemId,
          skillId: item.skillId,
          category: item.category as never,
          shown: {
            prompt: q.prompt,
            choices: q.type === "multiple_choice" ? q.choices : null,
            correctAnswer: q.answer,
            workedStep: q.workedStep,
            generatorKey: item.generatorKey,
            key: item.key,
            purpose: item.purpose,
            exampleShown: item.exampleShown,
            repeat: item.repeat ?? false,
          },
          answerGiven,
          isCorrect: answer.correct,
          misconceptionCode: answer.misconception,
          notSure: answer.notSure,
          laterRecheck: false,
          hintShown: item.hintBefore && !!q.hint && !!input.hintShown,
          answeredAt: now,
        },
      });
      await tx.practiceSession.update({
        where: { id: s.id },
        data: {
          questionCount: { increment: 1 },
          correctCount: { increment: answer.correct ? 1 : 0 },
        },
      });
      if (plan.extra) {
        // Extra practice: the engine never sees this answer.
        const ctx = await contextFor(tx, learner, row, content, s.id, now);
        if (plan.pending) {
          const guessOnly =
            q.type === "multiple_choice" && q.choices.length - plan.pending.ruledOut.length <= 1;
          if (!guessOnly) {
            await writePlan(tx, s.id, plan);
            return { finished: false, helpExplained: false };
          }
          const twin = twinFor(ctx, plan, item);
          if (twin) {
            plan.pending = { ...plan.pending, step: "twin", ruledOut: [], given: null, twin };
            await writePlan(tx, s.id, plan);
            return { finished: false, helpExplained: false };
          }
          plan.pending = undefined;
          return { ...(await nextExtra(tx, ctx, s.id, plan, now)), helpExplained: true };
        }
        return { ...(await nextExtra(tx, ctx, s.id, plan, now)), helpExplained: false };
      }
      const after = await appendEventsIn(
        tx,
        learner.id,
        row.id,
        row.eventCount,
        [{ type: "ask", answer, attemptId: attempt.id, ...(meanwhile && { meanwhile }) }],
        now,
        { requireAttemptIds: true },
      );
      if (plan.pending) {
        // The ladder starts with the same question again (or a twin when one choice is left).
        const guessOnly =
          q.type === "multiple_choice" && q.choices.length - plan.pending.ruledOut.length <= 1;
        if (after.next?.type !== "help-again")
          throw new SittingError("The engine did not ask for help after a wrong try.");
        const ctx = await contextFor(tx, learner, row, content, s.id, now);
        if (guessOnly) {
          const twin = twinFor(ctx, plan, item);
          if (twin)
            plan.pending = { ...plan.pending, step: "twin", ruledOut: [], given: null, twin };
          else {
            // No fair twin: explained, and the help is over.
            plan.pending = undefined;
            const done = await appendEventsIn(
              tx,
              learner.id,
              row.id,
              after.eventCount,
              [{ type: "help-again", correct: false }],
              now,
              { requireAttemptIds: true },
            );
            return { ...(await advance(tx, ctx, s.id, plan, done, now)), helpExplained: true };
          }
        }
        await writePlan(tx, s.id, plan);
        return { finished: false, helpExplained: false };
      }
      const ctx = await contextFor(tx, learner, row, content, s.id, now);
      return { ...(await advance(tx, ctx, s.id, plan, after, now)), helpExplained: false };
    });
    if (plan.pending) {
      return {
        ok: true,
        finished: false,
        feedback: { correct: false, correctAnswer: "", workedStep: "", mixUp: null },
        help: helpView(plan),
      };
    }
    const show = FEEDBACK.includes(item.purpose) || result.helpExplained;
    return {
      ok: true,
      finished: result.finished,
      help: null,
      xp: result.xp,
      feedback: show
        ? {
            correct: answer.correct,
            correctAnswer: answerLabel(q),
            workedStep: q.workedStep,
            mixUp: !answer.correct ? mixUpText(plan.language, answer.misconception) : null,
          }
        : null,
    };
  } catch (e) {
    // Another journey's practice note changed this record meanwhile: nothing was saved; once more.
    if (changedMeanwhile(e) && !retried) return submitJourneyAnswer(db, learner, input, now, true);
    // Two taps at once: the database allows one answer per question, and one change per journey.
    if (
      (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") ||
      changedMeanwhile(e)
    )
      return { ok: false, reason: "already_answered" };
    throw e;
  }
}

/** A twin for a question: the same kind with new numbers, never one already used (or null). */
function twinFor(ctx: Ctx, plan: JPlan, item: JItem): JPending["twin"] | null {
  for (let n = 0; n < 6; n++) {
    let t: PackQuestion;
    try {
      t = choose(
        ctx,
        plan,
        { kind: "same-as-example", purpose: "practice" },
        `twin:${plan.items.length}:${n}`,
        item.generatorKey,
      );
    } catch {
      return null;
    }
    if (!fairDxTwin(item.q, dxOf(t), 1)) {
      plan.shownKeys.push({ form: t.form, key: t.key }); // not fair: never again
      continue;
    }
    const rec = recordFor(ctx, t);
    plan.shownKeys.push({ form: t.form, key: t.key });
    return { q: dxOf(t), key: t.key, generatorKey: t.form, itemId: rec.itemId };
  }
  return null;
}

/** A try after help, or "Show me the answer" (the ladder of "practise with hints"). */
export async function submitJourneyHelp(
  db: Db,
  learner: Learner,
  input: {
    sessionId: string;
    index: number;
    step: "again" | "twin";
    answer?: string;
    gaveUp?: boolean;
  },
  now = new Date(),
  retried = false,
): Promise<DxHelpResult> {
  const got = await loadSitting(db, learner, input.sessionId, now);
  if (!got) return { ok: false, reason: "not_found" };
  const { s, plan, row, content } = got;
  const p = plan.pending;
  if (!p || p.index !== input.index || p.step !== input.step)
    return { ok: false, reason: "already_answered" };
  const item = plan.items[p.index];
  const q = p.step === "twin" ? p.twin!.q : item.q;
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
    if (p.step === "again" && p.ruledOut.includes(answer))
      return { ok: false, reason: "bad_choice" };
    const marked = markDx(q, answer);
    if (!marked.ok) return { ok: false, reason: marked.reason };
    ({ answerGiven, correct, misconception } = marked);
  }

  let outcome: Extract<DxHelpResult, { ok: true }>["outcome"];
  let finished = false;
  try {
    await db.$transaction(async (tx) => {
      const ctx = await contextFor(tx, learner, row, content, s.id, now);
      let next: JPending | undefined;
      if (input.gaveUp) outcome = "shown";
      else if (p.step === "twin") outcome = correct ? "twin_right" : "twin_wrong";
      else if (correct) outcome = "got_it";
      else {
        const twin = twinFor(ctx, plan, item);
        outcome = twin ? "twin" : "explained";
        if (twin)
          next = { index: p.index, step: "twin", ruledOut: [], given: null, misconception, twin };
      }
      plan.pending = next;
      await tx.helpTry.create({
        data: {
          attemptId: attempt.id,
          learnerProfileId: learner.id,
          step: p.step,
          help: p.step === "twin" ? "explanation" : "hint",
          ...(p.step === "twin" && {
            shown: {
              prompt: q.prompt,
              choices: q.type === "multiple_choice" ? q.choices : null,
              correctAnswer: q.answer,
              workedStep: q.workedStep,
              generatorKey: p.twin!.generatorKey,
              diagnosticItemId: p.twin!.itemId,
              key: p.twin!.key,
            },
          }),
          answerGiven,
          isCorrect: correct,
          gaveUp: !!input.gaveUp,
          misconceptionCode: misconception,
          answeredAt: now,
        },
      });
      if (next) {
        await writePlan(tx, s.id, plan);
        return;
      }
      // Extra practice: the engine never hears about it.
      if (plan.extra) {
        finished = (await nextExtra(tx, ctx, s.id, plan, now)).finished;
        return;
      }
      // The help is over: the engine hears whether the child got there with help.
      const done = await appendEventsIn(
        tx,
        learner.id,
        row.id,
        row.eventCount,
        [{ type: "help-again", correct: outcome === "got_it" || outcome === "twin_right" }],
        now,
        { requireAttemptIds: true },
      );
      finished = (await advance(tx, ctx, s.id, plan, done, now)).finished;
    });
  } catch (e) {
    if (changedMeanwhile(e) && !retried) return submitJourneyHelp(db, learner, input, now, true);
    if (
      (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") ||
      changedMeanwhile(e)
    )
      return { ok: false, reason: "already_answered" };
    throw e;
  }
  return {
    ok: true,
    outcome: outcome!,
    explained: {
      correctAnswer: answerLabel(q),
      workedStep: q.workedStep,
      mixUp: correct ? null : mixUpText(plan.language, misconception),
    },
    help: helpView(plan),
    finished,
  };
}

/** The child's own sitting, for giving back the last recorded result (it may be over by now). */
async function lastAnswered(db: Db, learnerId: string, sessionId: string, index: number) {
  if (!engineOn()) return null;
  const s = await ownSitting(db, learnerId, sessionId);
  if (!s || index !== s._count.attempts - 1) return null;
  const plan = readPlan(s.plan);
  const item = plan.items[index];
  return item ? { s, plan, item } : null;
}

/**
 * The result of an answer already given in a sitting, for a child whose reply was lost on the way
 * (as `answeredDx`). Records and marks nothing, and the engine hears nothing. A question that
 * finds out still says nothing about right or wrong.
 */
export async function answeredJourney(
  db: Db,
  learnerId: string,
  input: { sessionId: string; index: number; answer: string; notSure?: boolean },
): Promise<DxAnswerResult> {
  const got = await lastAnswered(db, learnerId, input.sessionId, input.index);
  if (!got) return { ok: false, reason: "already_answered" };
  const { s, plan, item } = got;
  const a = await db.attempt.findUnique({
    where: {
      practiceSessionId_questionIndex: { practiceSessionId: s.id, questionIndex: input.index },
    },
    include: { _count: { select: { helpTries: true } } },
  });
  if (!a || a._count.helpTries > 0 || !sameDxAnswer(item.q, input, a))
    return { ok: false, reason: "already_answered" };
  if (plan.pending)
    return {
      ok: true,
      finished: false,
      feedback: { correct: false, correctAnswer: "", workedStep: "", mixUp: null },
      help: helpView(plan),
    };
  // Wrong where help follows, and no help was left open: it was explained at once.
  const show = FEEDBACK.includes(item.purpose) || (item.helpAfterWrong && !a.isCorrect);
  return {
    ok: true,
    finished: s.completedAt !== null,
    help: null,
    feedback: show
      ? {
          correct: a.isCorrect,
          correctAnswer: answerLabel(item.q),
          workedStep: item.q.workedStep,
          mixUp: a.isCorrect ? null : mixUpText(plan.language, a.misconceptionCode),
        }
      : null,
  };
}

/** The same for a try after help in a sitting, or "Show me the answer". */
export async function helpedJourney(
  db: Db,
  learnerId: string,
  input: {
    sessionId: string;
    index: number;
    step: "again" | "twin";
    answer?: string;
    gaveUp?: boolean;
  },
): Promise<DxHelpResult> {
  const got = await lastAnswered(db, learnerId, input.sessionId, input.index);
  if (!got) return { ok: false, reason: "already_answered" };
  const { s, plan, item } = got;
  const at = { sessionId: s.id, learnerId, q: item.q, language: plan.language };
  const r = await recordedDxTry(db, at, input, helpView(plan));
  if (!r) return { ok: false, reason: "already_answered" };
  return { ...r, finished: s.completedAt !== null };
}

/**
 * The child read the sitting's lesson to the end. Only the explanation the engine asked for
 * counts (A is explanation 1, B is explanation 2); the app's quiet fallback to explanation 1 is
 * refused here, so "B helped" can never rest on a lesson the child did not see.
 */
export async function finishJourneyLesson(
  db: Db,
  learner: Learner,
  sessionId: string,
  explanation: number,
  now = new Date(),
  retried = false,
): Promise<boolean> {
  const got = await loadSitting(db, learner, sessionId, now);
  if (!got) return false;
  const { s, plan, row, content } = got;
  const pos = positionOf(row);
  if (
    !plan.lesson ||
    pos.next?.type !== "session" ||
    pos.next.kind !== (plan.lesson.stepBack ? "step-back" : "lesson")
  )
    return false;
  if (explanation !== plan.lesson.explanation) return false;
  const lesson = await lessonFor(
    db,
    learner,
    plan.lesson.skillId ?? row.skillId,
    getConfig().allowDraftContent,
    plan.lesson.explanation,
  );
  if (!lesson || lesson.explanation !== plan.lesson.explanation) return false;
  try {
    await db.$transaction(async (tx) => {
      plan.lesson = undefined;
      const after = await appendEventsIn(
        tx,
        learner.id,
        row.id,
        row.eventCount,
        [{ type: "session" }],
        now,
        {
          requireAttemptIds: true,
        },
      );
      const ctx = await contextFor(tx, learner, row, content, s.id, now);
      await advance(tx, ctx, s.id, plan, after, now);
    });
  } catch (e) {
    // Changed meanwhile (another tap, or another journey's practice note): look again once.
    if (changedMeanwhile(e) && !retried)
      return finishJourneyLesson(db, learner, sessionId, explanation, now, true);
    if (changedMeanwhile(e)) return false;
    throw e;
  }
  return true;
}

/** A scene the phone shows now: the current frame only, never a route or a later frame. */
function sceneView(plan: JPlan) {
  const sc = plan.scene;
  if (!sc || sc.done || (sc.why === "lesson" && !plan.lesson)) return null;
  const frame = currentFrame(sc, plan.language);
  return frame ? { why: sc.why, step: sc.steps.length + 1, frame } : null;
}

export type SceneActionResult =
  | { ok: true; replayed: boolean; done: boolean }
  | { ok: false; reason: "not_found" | "not_current" | "bad_choice" | "done" };

/**
 * The child acted on the scene's current frame (a choice, or its one action). The server moves
 * the scene on; at the end of a lesson scene the lesson counts as read (explanation A), exactly
 * as finishing the lesson page does. Never marked, never evidence. A repeated request for the
 * frame just done changes nothing.
 */
export async function submitSceneAction(
  db: Db,
  learner: Learner,
  input: { sessionId: string; frameId: string; choiceId: string | null },
  now = new Date(),
): Promise<SceneActionResult> {
  const got = await loadSitting(db, learner, input.sessionId, now);
  if (!got || !got.plan.scene) return { ok: false, reason: "not_found" };
  const { s, plan } = got;
  const before = plan.scene!;
  if (before.why === "lesson" && !plan.lesson && !before.done) return { ok: false, reason: "done" };
  const move = moveScene(before, input.frameId, input.choiceId);
  if (!move.ok) return move;
  if (move.replayed) return { ok: true, replayed: true, done: move.state.done };
  const saved = await db.practiceSession.updateMany({
    where: { id: s.id, completedAt: null, plan: { equals: s.plan as Prisma.InputJsonValue } },
    data: { plan: asJson({ ...plan, scene: move.state }) },
  });
  if (saved.count !== 1) return { ok: false, reason: "not_current" };
  if (move.state.done && move.state.why === "lesson" && plan.lesson)
    await finishJourneyLesson(db, learner, s.id, plan.lesson.explanation, now);
  return { ok: true, replayed: false, done: move.state.done };
}

// ─── What the screen shows ───

function screen(q: DxQuestion, hint: boolean): DxScreenQuestion {
  return {
    type: q.type,
    prompt: q.prompt,
    choices: q.type === "multiple_choice" ? q.choices : null,
    visual: q.visual ?? null,
    allowWhole: q.type === "fraction" ? q.allowWhole : false,
    hint: hint && q.hint ? q.hint : null,
  };
}

function helpView(plan: JPlan): DxHelpView | null {
  const p = plan.pending;
  if (!p) return null;
  const q = plan.items[p.index].q;
  if (p.step === "again")
    return {
      step: "again",
      ruledOut: p.ruledOut,
      hint: mixUpText(plan.language, p.misconception) ?? q.hint,
      given: p.given,
    };
  const first: DxExplained = {
    correctAnswer: answerLabel(q),
    workedStep: q.workedStep,
    mixUp: mixUpText(plan.language, p.misconception),
  };
  return { step: "twin", first, twin: screen(p.twin!.q, false) };
}

/** The worked example as the screen shows it (its answer and its step: it is an example). */
export type SittingExample = {
  prompt: string;
  visual: Visual | null;
  answer: string;
  workedStep: string;
};

/** How the current question is asked, for the short line above it. */
export type SittingMode =
  "lesson-check" | "example" | "hint" | "try-first" | "alone" | "memory" | "extra";

const modeOf = (item: JItem, support: Support | undefined): SittingMode =>
  item.purpose === "extra-practice"
    ? "extra"
    : item.purpose === "after-explain"
      ? "lesson-check"
      : // v4.4's earlier-skill and transfer checks are asked alone, like the checks.
        item.purpose === "check" || item.purpose === "earlier-check" || item.purpose === "transfer"
        ? "alone"
        : item.purpose === "later-check"
          ? "memory"
          : support === "example"
            ? "example"
            : item.hintBefore
              ? "hint"
              : "try-first";

/** G7: whether a journey runs with the slice's voluntary stop ("v4.3-b51"). */
const voluntaryStopOf = (row: { packKey: string; rulesVersion: string }): boolean => {
  const pack = packByKey(row.packKey);
  const R = pack && rulesOf(pack, row.rulesVersion);
  return !!(R && b51Of(R)?.voluntaryStop);
};

export type StopResult = { ok: true } | { ok: false; reason: "not_found" | "not_available" };

/**
 * A-B51-3 (G7; spec 0.9.3 P-d; FD-0078): the child stops the sitting under way. Only the
 * child's OWN sitting (scoped by the child's id; another child's reads as "not found"), only
 * an open sitting of a "v4.3-b51" journey (any other journey: "not available", exactly as
 * before the slice). It ends the sitting for the day and has NO side effects: no completion, no
 * XP, no engine event, no decision, nothing inferred about the child; other topics and skills
 * stay offered the same day. Stopping twice is the same as once.
 */
export async function stopJourneySitting(
  db: Db,
  learnerId: string,
  sessionId: string,
  now = new Date(),
): Promise<StopResult> {
  if (!engineOn()) return { ok: false, reason: "not_available" };
  // Review F2: compare-and-set on the plan (as submitSceneAction does), so a stop never writes
  // back a plan that an answer or a scene changed meanwhile. One fresh read and retry.
  for (let attempt = 0; attempt < 2; attempt++) {
    const s = await ownSitting(db, learnerId, sessionId);
    if (!s) return { ok: false, reason: "not_found" };
    const plan = readPlan(s.plan);
    const journey = await db.skillJourney.findFirst({
      where: { id: plan.journeyId, learnerProfileId: learnerId },
      select: { packKey: true, rulesVersion: true, finishedAt: true },
    });
    if (!journey || !voluntaryStopOf(journey) || s.completedAt || journey.finishedAt || plan.extra)
      return { ok: false, reason: "not_available" };
    if (stoppedToday(plan, now)) return { ok: true };
    const { count } = await db.practiceSession.updateMany({
      where: {
        id: s.id,
        learnerProfileId: learnerId,
        completedAt: null,
        plan: { equals: s.plan as Prisma.InputJsonValue },
      },
      data: { plan: asJson({ ...plan, stopped: true, stoppedAt: now.toISOString() }) },
    });
    if (count === 1) return { ok: true };
  }
  return { ok: false, reason: "not_available" };
}

/** What a sitting's screen shows. Never the answer to the current question. */
export async function sittingView(db: Db, learnerId: string, sessionId: string, now = new Date()) {
  if (!engineOn()) return null;
  let s = await ownSitting(db, learnerId, sessionId);
  if (!s) return null;
  let plan = readPlan(s.plan);
  let journey = await db.skillJourney.findFirst({
    where: { id: plan.journeyId, learnerProfileId: learnerId },
  });
  if (!journey) return null;
  // G7: stopped today: the screen sends the child back to the topic (nothing to answer).
  const stopped = !s.completedAt && stoppedToday(plan, now);
  // FD-0067 correction (e): the question waiting for an answer is checked against today's
  // approval status. One retired (or no longer visible) since it was chosen is never shown.
  if (
    !stopped &&
    !s.completedAt &&
    !plan.pending &&
    !plan.lesson &&
    plan.items[s._count.attempts]
  ) {
    const kept = await keepCurrentVisible(db, learnerId, s, plan, journey, now);
    if (!kept) return null;
    if (kept.changed) {
      s = (await ownSitting(db, learnerId, sessionId))!;
      plan = readPlan(s.plan);
      journey = (await childJourney(db, learnerId, plan.journeyId)) ?? journey;
    }
  }
  const p = plan.pending;
  const index = p ? p.index : s._count.attempts;
  const item = s.completedAt || stopped ? undefined : plan.items[index];
  const outcome =
    s.completedAt && plan.end === "finished" ? (historyOf(journey)?.outcome ?? null) : null;
  const went =
    s.completedAt && !outcome && !plan.extra ? await howItWent(db, learnerId, journey, s) : null;
  // v4.5: another sitting can start today (after a break): checked at the moment this one ended.
  const again =
    !!s.completedAt &&
    !outcome &&
    !plan.extra &&
    !journey.finishedAt &&
    isCurrentJourney(journey) &&
    (await today(db, learnerId, journey, s.completedAt)).ok;
  return {
    sessionId: s.id,
    skillId: s.skill?.id ?? null,
    topicId: s.topic.id,
    skillName: s.skill ? (plan.language === "af" ? s.skill.childNameAf : s.skill.childName) : null,
    showsDraft: plan.showsDraft,
    index,
    completed: !!s.completedAt,
    // G7 ("v4.3-b51" only; set only when true, so every other sitting reads exactly as before):
    // stopped today (nothing more today), or the child may stop it now.
    ...(stopped && { stopped: true as const }),
    ...(!s.completedAt &&
      !stopped &&
      !plan.extra &&
      !journey.finishedAt &&
      voluntaryStopOf(journey) && { canStop: true as const }),
    xpEarned: s.xpEntries.reduce((n, x) => n + x.amount, 0),
    /** The lesson to read first (the page sends the child there). */
    lesson: !s.completedAt && !stopped && plan.lesson ? plan.lesson.explanation : null,
    /** The skill whose lesson that is: the journey's own, or the earlier skill (a step back). */
    lessonSkillId: plan.lesson?.skillId ?? s.skill?.id ?? null,
    /** The teaching scene to do first, if any: its current frame only (server delivery). */
    scene: s.completedAt || stopped ? null : sceneView(plan),
    current: item ? screen(p?.step === "twin" ? p.twin!.q : item.q, item.hintBefore) : null,
    mode: item ? modeOf(item, plan.support) : null,
    /** Right or wrong after this question (practice only, F3). */
    feedback: item ? FEEDBACK.includes(item.purpose) || item.helpAfterWrong : false,
    example:
      item?.exampleShown && plan.example
        ? ({
            prompt: plan.example.q.prompt,
            visual: plan.example.q.visual ?? null,
            answer: answerLabel(plan.example.q),
            workedStep: plan.example.q.workedStep,
          } satisfies SittingExample)
        : null,
    help: s.completedAt || stopped ? null : helpView(plan),
    /** An extra-practice sitting (founder decision): never evidence. */
    extra: !!plan.extra,
    /** How many questions the child answered in this sitting (the end screen's progress line). */
    answered: s._count.attempts,
    /** After the sitting: when to come back, or how the journey ended. */
    end: s.completedAt
      ? {
          finished: outcome ? finishedWord(outcome) : null,
          // Review B4: a journey closed at another journey's request (D3) has no next day and
          // no memory check to come back for: a neutral end, with no date.
          nextOn:
            outcome || closedReasonOf(journey) === CLOSED_AT_REQUEST
              ? null
              : (journey.nextDueOn ?? nextDay(s.completedAt)),
          memoryCheck:
            !outcome && journey.nextDueOn !== null && closedReasonOf(journey) !== CLOSED_AT_REQUEST,
          howItWent: went,
          /** v4.5: the child may carry on today, after a break (never required). Only set
           * when true, so the end of older journeys' sittings reads exactly as before. */
          ...(again && { again: true as const }),
        }
      : null,
  };
}

/**
 * The finish screen's tone (review B6, 22 December 2026), read from what the engine recorded:
 *   "alone": the engine has recorded that the child did it without help and now waits for the
 *     next check (never "mastered": whether it stays is not known yet);
 *   "another-way": the engine decided this day that the first explanation is not working, so the
 *     next sitting explains it another way;
 *   "not-yet": fewer than half of today's answers were right ("I'm not sure yet" honestly
 *     counts as not right yet, never as wrong-and-bad), so no "Great work!" and no confetti;
 *   null: an ordinary day.
 */
async function howItWent(
  db: Db,
  learnerId: string,
  journey: { id: string; phase: string; nextDueOn: Date | null; startedOn: Date },
  s: { id: string; completedAt: Date | null; _count: { attempts: number } },
): Promise<"alone" | "another-way" | "not-yet" | null> {
  if (journey.phase === "waiting_for_later_check" && journey.nextDueOn) return "alone";
  const switched = await db.learningDecision.count({
    where: {
      journeyId: journey.id,
      learnerProfileId: learnerId,
      kind: "switched_method",
      day: dayOf(journey.startedOn, s.completedAt!),
    },
  });
  if (switched > 0) return "another-way";
  const answered = s._count.attempts;
  const right = await db.attempt.count({
    where: { practiceSessionId: s.id, learnerProfileId: learnerId, isCorrect: true },
  });
  return answered > 0 && right * 2 < answered ? "not-yet" : null;
}
export type SittingView = NonNullable<Awaited<ReturnType<typeof sittingView>>>;

/** Tomorrow's date (South Africa) after a moment. */
const nextDay = (at: Date) => dayToDate(addDays(todayInSA(at), 1));

/**
 * Saving and resuming a child's journey with the shared teaching engine (full-app integration,
 * I2). The record of a journey is its list of events; replaying them (replay.ts) rebuilds the
 * engine's exact position, so learning resumes reliably between sessions, devices and restarts.
 *
 * Rules kept here:
 *   - Only skills with a subject pack (today Grade 6 fractions) and only with the TEACHING_ENGINE
 *     switch on. Everything else keeps the app's existing practice.
 *   - Every query is scoped: by the signed-in child's own id (child screens) or through the
 *     signed-in parent's family (getChild; parent screens). Another family's journey reads as
 *     "not found".
 *   - New events are checked by replaying them before anything is saved; a record that does not
 *     fit is refused, so a saved journey can always be replayed.
 *   - Safe when two devices answer at once: an update only succeeds if nobody else added events
 *     first (eventCount is the version).
 *   - Conclusions are written once, in order, with their evidence; replay always rebuilds the
 *     same ones, so writing them again changes nothing.
 *   - A finished journey is never changed again. If its mix-up comes back, a new episode starts
 *     (episode 2, 3...) from fresh check-up evidence given after the last one finished; it may
 *     start with the explanation that worked before, which is checked afresh.
 *   - Nothing personal is stored: the events hold right or wrong, "not sure", which mix-up, the
 *     question form and day numbers, plus the id of the app's own answer record.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { Prisma } from "@/generated/prisma/client";
import { usable } from "@/evidence/corrections";
import { getConfig } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { addDays, daysBetween, dateToDay, dayToDate, saDayStart, todayInSA } from "@/lib/calendar";
import { packByKey, packFor } from "@/learning/packs";
import { checkupMixUps, checkupSkillGap, type CheckupSkillGap } from "@/diagnosis/report";
import { lessonFor, topicContent } from "@/diagnosis/checkup";
import { RULES } from "@/diagnosis/evidence";
import type { EngineRules } from "./rules";
import { cameBack } from "./b51/came-back";
import { b51Of, transferOf } from "./b51/rules";
import { EXPLANATION_A, EXPLANATION_B } from "./b51/strategies";
import { bandOf, sameDayOf } from "./same-day-rules";
import type { SubjectPack } from "./pack";
import { replay, type Position } from "./replay";
import type { DecisionKind, EngineReply } from "./types";
import type { JourneyOptions, Trace } from "./policy";
import { SITTING_CLOSED_AT_REQUEST } from "./own-work";

export { SITTING_CLOSED_AT_REQUEST };

// ─── The stored record ───

const Answer = z.object({
  correct: z.boolean(),
  notSure: z.boolean(),
  misconception: z.string().max(80).nullable(),
  form: z.string().max(80),
  category: z.string().max(40),
});
const metForms = z.array(z.string().max(80)).max(50);
const practisedOn = z.array(z.number().int().min(0).max(100_000)).max(2_000);
/** One stored event: an engine event, plus (for answers) the id of the app's answer record. */
export const StoredEvent = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("visit"),
    day: z.number().int().min(0).max(100_000),
    // "v4.3-b51" only (FD-0067 3a): the earlier gap's state that day (b51/earlier-first.ts).
    // Written by the server only.
    earlier: z.enum(["open", "reassess", "reassessed", "unavailable"]).optional(),
    // "v4.3-b51-transfer" only: the transfer kinds the child had met by then (types.ts).
    metForms: metForms.optional(),
    // The test-only joined line (WP05 05D): days with work on this skill elsewhere (types.ts).
    practisedOn: practisedOn.optional(),
    workedOn: practisedOn.optional(),
  }),
  z.object({ type: z.literal("session") }),
  z.object({
    type: z.literal("ask"),
    answer: Answer,
    attemptId: z.uuid().optional(),
    // The joined line only: what the child did elsewhere while this sitting was open.
    meanwhile: z
      .object({
        metForms: metForms.optional(),
        practisedOn: practisedOn.optional(),
        workedOn: practisedOn.optional(),
      })
      .optional(),
  }),
  // The joined line only: no new question was left for the engine's request. Every other version
  // refuses it when it is replayed, so nothing is saved.
  z.object({ type: z.literal("no-question") }),
  z.object({ type: z.literal("help-again"), correct: z.boolean() }),
  // Practice on this skill in another journey (v4.3, decision 2): practice history only, never
  // evidence. Added by the store, never by a child's device.
  z.object({ type: z.literal("elsewhere"), day: z.number().int().min(0).max(100_000) }),
]);
export type StoredEvent = z.infer<typeof StoredEvent>;
/**
 * A-B51-3: events the store alone writes that are not engine events (replay never sees them;
 * engineEventsOf leaves them out). Kept apart from StoredEvent so every existing reader of
 * StoredEvent is unchanged.
 */
export const StoreOnlyEvent = z.discriminatedUnion("type", [
  // A-B51-3 ("v4.3-b51" only): a checkpoint review (spec 0.9.2). Written by the store only,
  // never by a child's device, and never an engine event: replay leaves it out. The start
  // review holds the strategies excluded for this target (failed before: b51/delivery.ts), the
  // lead chosen (b51/choose.ts) and any honest limitation.
  z.object({
    type: z.literal("review"),
    point: z.enum(["start", "day-12", "window-end", "q107", "after-reteach"]),
    outcome: z.enum(["a", "b", "c"]),
    chosen: z.string().max(80).nullable(),
    excluded: z.array(z.string().max(80)).max(10),
    limitations: z.array(z.string().max(200)).max(10),
    reasons: z.array(z.string().max(300)).max(20),
    improving: z.boolean().optional(),
    // D6 (start review only): learning days the target's current unresolved chain used before
    // this journey; the teaching window counts on from there (policy.ts windowUsed).
    windowUsed: z.number().int().min(0).max(1_000).optional(),
  }),
  // A-B51-3 (D3, "v4.3-b51" only): another journey on this skill recorded a request for help
  // while this one waited for a memory check. The due check stays available (OQ323); then this
  // journey closes ("closed_at_request") instead of teaching again. Store only; not an engine
  // event.
  z.object({ type: z.literal("closing"), reason: z.literal("closed_at_request") }),
  // A-B51-3 (D3): the journey was closed unfinished at another journey's request. Kept in the
  // record, not in `closedReason`: the database allows only "questions_changed" there, and the
  // slice changes no schema (closedReasonOf reads both).
  z.object({ type: z.literal("closed"), reason: z.literal("closed_at_request") }),
]);
export type StoreOnlyEvent = z.infer<typeof StoreOnlyEvent>;
/** One entry of a journey's stored record. */
export const StoredRecord = z.union([StoredEvent, StoreOnlyEvent]);
export type StoredRecord = z.infer<typeof StoredRecord>;
const StoredEvents = z.array(StoredRecord).max(5_000);

export class JourneyNotFoundError extends Error {
  constructor() {
    super("Journey not found.");
  }
}
/** Someone else added to the journey first (another device): load it again and retry. */
export class JourneyChangedError extends Error {
  constructor() {
    super("The journey changed in the meantime.");
  }
}
/** A finished journey is history: nothing is added to it (a new episode starts instead). */
export class JourneyFinishedError extends Error {
  constructor() {
    super("This journey is finished.");
  }
}
/**
 * The journey changed or closed while something was being saved, or the database ended one of two
 * crossing saves (P2034). Nothing was saved: the caller looks again, and never shows an error.
 */
export const changedMeanwhile = (e: unknown) =>
  e instanceof JourneyChangedError ||
  e instanceof JourneyFinishedError ||
  (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2034");
/**
 * An answer record cannot belong to this journey (decision 2: one owner per answer). It is not
 * the child's, already belongs to a journey, is used twice, or does not match the event.
 */
export class AnswerOwnershipError extends Error {
  constructor(why: string) {
    super(why);
  }
}
export class EngineOffError extends Error {
  constructor(why: string) {
    super(why);
  }
}
/**
 * A-B51-3 (G6, AC6; "v4.3-b51" only): no appropriate approved strategy remains for this child
 * and target (every one available failed before). No journey, no card, no teaching session; the
 * app keeps its existing practice, as for EngineOffError.
 */
export class NotAvailableError extends EngineOffError {}

const PHASE = {
  starting: "starting",
  explaining: "explaining",
  practising: "practising",
  checking: "checking",
  "waiting-for-later-check": "waiting_for_later_check",
  revising: "revising",
  finished: "finished",
} as const satisfies Record<Trace["phase"], string>;

const KIND = (k: DecisionKind) => k.replaceAll("-", "_") as DbDecisionKind;
type DbDecisionKind =
  | "explanation_worked"
  | "b_helped"
  | "b_not_shown"
  | "independent_confirmed"
  | "remembered"
  | "forgotten"
  | "retaught"
  | "revision_needed"
  | "alone_while_practising"
  | "late_check_passed"
  | "late_check_failed"
  | "not_yet_confirmed"
  | "insufficient_recent_evidence"
  | "copying_noticed"
  | "parent_suggested"
  | "not_shown_while_practising"
  | "practise_again"
  | "switched_method"
  | "stepped_back"
  | "step_back_not_needed"
  | "transfer_shown"
  | "transfer_not_shown"
  | "transfer_not_enough_evidence"
  | "transfer_not_available"
  | "ready_to_resume";

type JourneyRow = {
  id: string;
  learnerProfileId: string;
  skillId: string;
  packKey: string;
  rulesVersion: string;
  poolVersion: string;
  mixUp: string | null;
  observed?: unknown;
  stepBackSkill?: string | null;
  startMethod: string | null;
  startedOn: Date;
  events: unknown;
  eventCount: number;
};

/** The rules a journey runs with: the version it started with, if the pack still knows it. */
export function rulesOf(pack: SubjectPack, version: string): EngineRules | null {
  return pack.ruleVersions.find((r) => r.version === version) ?? null;
}

/**
 * The rules a NEW journey starts with. v4.4, the one reteaching policy (founder decisions
 * 268-270) when config's `reteachV44` is on, and v4.5 (same-day teaching) when `teachingV45`
 * is on as well (off by default until issue #51 is resolved, FD-0067). Only those config fields
 * decide the version; whether content may run is decided by its approval status, checked when
 * a journey starts (journeyStartCheck). A-B51-3: "v4.3-b51" when `b51Slice1` is on and the pack
 * has it (off by default everywhere). Otherwise v4.3, as before.
 */
export function newJourneyRules(pack: SubjectPack): EngineRules {
  const c = getConfig();
  // A-B51-3: the first slice of issue #51 ("v4.3-b51"), only where the switch is on and the pack
  // has it. Config refuses B51_SLICE1 together with RETEACH_V44. Off: exactly as before.
  if (c.b51Slice1 && pack.b51Rules)
    return (
      (c.b51Joined && pack.b51JoinedRules) ||
      (c.b51RepeatedKind && pack.b51KindRules) ||
      (c.b51Transfer && pack.b51TransferRules) ||
      pack.b51Rules
    );
  // v4.5 builds on v4.4: RETEACH_V44=false switches both off (FD-0067 correction c).
  if (c.reteachV44 && c.teachingV45 && pack.sameDayRules) return pack.sameDayRules;
  return c.reteachV44 && pack.draftRules ? pack.draftRules : pack.rules;
}

/** The rules of a stored journey, with the same checks as packOf. */
function rulesFor(row: JourneyRow): EngineRules {
  const pack = packOf(row);
  return rulesOf(pack, row.rulesVersion)!;
}

function packOf(row: JourneyRow): SubjectPack {
  const pack = packByKey(row.packKey);
  if (!pack) throw new Error(`no subject pack "${row.packKey}"`);
  if (!rulesOf(pack, row.rulesVersion))
    // A journey always continues with the rules it started with. A new rules version needs
    // its own approval and a stated plan for journeys already under way.
    throw new Error(
      `journey rules ${row.rulesVersion} differ from pack rules ${pack.rules.version}`,
    );
  if (pack.poolVersion !== row.poolVersion)
    // The same for the question pool (decision A): a journey keeps the pool it started with.
    throw new Error(`journey pool ${row.poolVersion} differs from pack pool ${pack.poolVersion}`);
  return pack;
}

/** Whether a stored journey can still be replayed: its pack exists with its rules and pool. */
export function isCurrentJourney(
  row: Pick<JourneyRow, "packKey" | "rulesVersion" | "poolVersion">,
) {
  const pack = packByKey(row.packKey);
  return !!pack && !!rulesOf(pack, row.rulesVersion) && pack.poolVersion === row.poolVersion;
}

/** Why a journey was closed unfinished (founder decision, 11 December 2026). */
export const QUESTIONS_CHANGED = "questions_changed";
/**
 * A-B51-3 (D3, "v4.3-b51" only): closed unfinished because another journey on the same skill
 * recorded a request for help. Its history and decisions stay; it never resumes teaching.
 * Stored as a "closed" event (see StoreOnlyEvent), never in the `closedReason` column.
 */
export const CLOSED_AT_REQUEST = "closed_at_request";
const CLOSED_EVENT = { type: "closed", reason: CLOSED_AT_REQUEST } as const;
/** The decisions that conclude a memory check (D3 closes a marked journey only after one). */
const CHECK_DECISIONS: readonly DecisionKind[] = [
  "remembered",
  "forgotten",
  "late-check-passed",
  "late-check-failed",
  "alone-while-practising",
  "not-shown-while-practising",
];

/** Why a journey was closed unfinished: the column, or a D3 closure in its record. */
export function closedReasonOf(row: { closedReason: string | null; events: unknown }) {
  if (row.closedReason) return row.closedReason;
  const events = StoredEvents.safeParse(row.events);
  return events.success && events.data.some((e) => e.type === "closed") ? CLOSED_AT_REQUEST : null;
}

/**
 * Founder decision (11 December 2026), every environment: an unfinished journey whose pack's
 * question pool or rules have changed can never continue (see packOf). It is closed, never
 * removed: its record and conclusions stay in the parent's history with a note, and the child
 * starts a fresh journey with the new questions (no new check-up needed, see journeyStartCheck).
 * Finished journeys are history already and stay as they are. Returns how many were closed.
 */
export async function closeOutdatedJourneys(db: Db, now = new Date()) {
  const rows = await db.skillJourney.findMany({
    where: { open: true },
    select: { id: true, packKey: true, rulesVersion: true, poolVersion: true },
  });
  const outdated = rows.filter((r) => !isCurrentJourney(r));
  for (const r of outdated) {
    await db.skillJourney.update({
      where: { id: r.id },
      data: {
        open: null,
        finishedAt: now,
        phase: "finished",
        nextDueOn: null,
        closedReason: QUESTIONS_CHANGED,
      },
    });
  }
  return outdated.length;
}

/**
 * A journey's position for showing its history (parent page, a finished sitting): like
 * positionOf, but a journey from an older question pool can still be replayed, because the pool
 * only chooses questions and replay uses the rules alone. Null if its rules are no longer known.
 */
export function historyOf(row: JourneyRow): (Position & { events: StoredRecord[] }) | null {
  const pack = packByKey(row.packKey);
  const rules = pack && rulesOf(pack, row.rulesVersion);
  if (!rules) return null;
  const events = StoredEvents.parse(row.events);
  return {
    ...replay(row.mixUp, rules, engineEventsOf(events), optionsOf(row, rules)),
    events,
  };
}

/** The engine's position for a stored journey (replayed from its events). */
export function positionOf(row: JourneyRow): Position & { events: StoredRecord[] } {
  const events = StoredEvents.parse(row.events);
  const rules = rulesFor(row);
  return { ...replay(row.mixUp, rules, engineEventsOf(events), optionsOf(row, rules)), events };
}

/**
 * The engine options a journey was started with: a later episode's first explanation and, with
 * v4.4, whether there is an earlier skill to step back to and whether the check-up evidence
 * (written once, when the journey started) said to step back first. Only fixed data: replay
 * always rebuilds the same position.
 */
export const optionsOf = (row: JourneyRow, rules: EngineRules): JourneyOptions => ({
  start: row.startMethod === "A" || row.startMethod === "B" ? row.startMethod : null,
  // Transfer needs questions the pack tags for it (decision 270); the skill is the one the
  // journey started on (observed, written once), so replay always rebuilds the same.
  ...(transferOf(rules) && { transferForms: transferFormsOf(row) }),
  ...(rules.reteach && {
    stepBack: !!row.stepBackSkill,
    prerequisiteFirst:
      !!row.stepBackSkill && Observed.safeParse(row.observed).data?.earlier === "starts_earlier",
  }),
  // v4.5: question counts by CAPS phase, from the pack's grade (fixed: replay rebuilds the same).
  ...(sameDayOf(rules) && { band: bandOf(packByKey(row.packKey)?.grades[0] ?? 4) }),
  // A-B51-3: the explanations excluded for this target, from the start review (written once,
  // at creation: replay always rebuilds the same).
  ...(b51Of(rules) && {
    exclude: startExclusions(row.events),
    windowUsed: startWindowUsed(row.events),
  }),
});

/** D6: the learning days the start review of a "v4.3-b51" journey says the chain used before. */
function startWindowUsed(events: unknown): number {
  const first = Array.isArray(events) ? StoreOnlyEvent.safeParse(events[0]) : null;
  if (!first?.success || first.data.type !== "review" || first.data.point !== "start") return 0;
  return first.data.windowUsed ?? 0;
}

/** The explanations (A, B) the start review of a "v4.3-b51" journey excluded. */
function startExclusions(events: unknown): ("A" | "B")[] {
  const first = Array.isArray(events) ? StoreOnlyEvent.safeParse(events[0]) : null;
  if (!first?.success || first.data.type !== "review" || first.data.point !== "start") return [];
  return first.data.excluded.flatMap((s) =>
    s === EXPLANATION_A ? ["A" as const] : s === EXPLANATION_B ? ["B" as const] : [],
  );
}

function transferFormsOf(row: JourneyRow): string[] {
  const skill = Observed.safeParse(row.observed).data?.skill;
  const pack = packByKey(row.packKey);
  if (!skill || !pack) return [];
  return [...new Set(pack.transferKinds(skill, row.mixUp).kinds.map((k) => k.form))];
}

/** The rules and options of a stored journey (for screens that replay it themselves). */
export const engineOf = (row: JourneyRow) => {
  const rules = rulesFor(row);
  return { rules, opts: optionsOf(row, rules) };
};

/**
 * What was OBSERVED when a journey started (founder decision 268), kept apart from the inferred
 * cause (the journey's mix-up, null for a skill gap). Counts, states and dates only: never the
 * child's typed answers. Written once at the start; null for journeys from before 22 Dec 2026.
 */
export const Observed = z.object({
  skill: z.string().max(40),
  /** The skill's evidence state from the child's own check-up answers (evidence.ts). */
  state: z.enum(["not_enough_evidence", "needs_help", "still_learning", "strong"]),
  confidence: z.enum(["none", "low", "some", "strong"]),
  answers: z.number().int().min(0),
  right: z.number().int().min(0),
  notSure: z.number().int().min(0),
  days: z.number().int().min(0),
  kinds: z.number().int().min(0),
  /** "the gap may start earlier" (evidence.ts rule 6), only when the skill needs help. */
  earlier: z.enum(["starts_earlier", "earlier_fine", "unknown"]).nullable(),
  /** The earlier skill the gap may start in: the weakest linked one below the threshold. */
  earlierSkill: z.string().max(40).nullable().default(null),
  /** Each linked earlier skill's own verdict and counts (only when the skill needs help). */
  earlierSkills: z
    .array(
      z.object({
        skill: z.string().max(40),
        verdict: z.enum(["starts_earlier", "earlier_fine", "unknown"]),
        answers: z.number().int().min(0),
        right: z.number().int().min(0),
      }),
    )
    .max(10)
    .default([]),
  /** First and last counted answer on the skill (South African dates, YYYY-MM-DD). */
  from: z.string().max(10).nullable(),
  to: z.string().max(10).nullable(),
  /** Misconception journeys: the mix-up's sightings that made it "likely". */
  sightings: z
    .object({ times: z.number().int(), days: z.number().int(), kinds: z.number().int() })
    .nullable(),
});
export type Observed = z.infer<typeof Observed>;

/** A journey's kind (decision 268): for a "likely" mix-up, or a skill gap with no known cause. */
export type JourneyBasis = "misconception" | "skill_gap";
/** The focus key of a skill-gap journey: names the journey's kind, NOT a misconception ID. */
export const SKILL_GAP = "skill-gap";
const focusOf = (mixUp: string | null) => mixUp ?? SKILL_GAP;

function observedOf(
  gap: CheckupSkillGap,
  sightings: { times: number; days: number; kinds: number } | null,
): Observed {
  const e = gap.evidence;
  return Observed.parse({
    skill: gap.skill,
    state: e.state,
    confidence: e.confidence,
    answers: e.answers,
    right: e.right,
    notSure: e.notSure,
    days: e.days,
    kinds: e.categories,
    earlier: gap.earlier,
    earlierSkill: gap.earlierSkill,
    earlierSkills: gap.earlierSkills,
    from: gap.from,
    to: gap.to,
    sightings,
  });
}

/**
 * v4.5: a difficulty OBSERVED in the check-up, enough to teach the skill straight away (founder,
 * 22 December 2026), though too little for a label: the parent report still says "not enough
 * evidence yet" (evidence.ts, unchanged) and nothing names a cause. Under half right of 3+
 * answers in 2+ kinds of question (same-day-rules.ts). One slip never starts teaching.
 */
function observedToday(rules: EngineRules, e: CheckupSkillGap["evidence"]) {
  const S = sameDayOf(rules);
  if (!S) return false;
  const C = S.checkup;
  // At least one actual wrong answer: "not sure" alone never starts teaching (decision 275).
  const wrong = e.answers - e.right - e.notSure;
  return (
    e.answers >= C.answers && e.categories >= C.kinds && e.right < e.answers * C.below && wrong >= 1
  );
}

/** Skill states that show a gap (decision 268): the parent report's own labels, unchanged. */
const GAP_STATES: readonly Observed["state"][] = ["needs_help", "still_learning"];

/** The engine's events of a stored record: store-only events (review, closing) left out. */
export const engineEventsOf = (events: readonly StoredRecord[]): EngineReply[] =>
  events.flatMap((e): EngineReply[] =>
    e.type === "review" || e.type === "closing" || e.type === "closed"
      ? []
      : [
          e.type === "ask"
            ? { type: "ask", answer: e.answer, ...(e.meanwhile && { meanwhile: e.meanwhile }) }
            : e,
        ],
  );

/** The calendar date of a journey day. */
export const dateOfDay = (startedOn: Date, day: number) => addDays(dateToDay(startedOn), day);
/** Today's journey day number (South African date). */
export const dayOf = (startedOn: Date, now = new Date()) =>
  daysBetween(dateToDay(startedOn), todayInSA(now));

// ─── Child side (scoped by the signed-in child's own id) ───

/** Why a journey was not started (the app keeps its existing practice for the skill). */
export class NotLikelyError extends Error {
  constructor(why: string) {
    super(why);
  }
}

/**
 * Starts a journey for a child, skill and mix-up, or returns the one already there.
 *
 * Founder decisions (10 December 2026):
 *   B. Only a mix-up the live check-up rates "likely" on this skill's topic starts a journey,
 *      checked here on the server from the child's own answers. An error seen once, a
 *      "possible" mix-up, too little evidence, or one the child has grown out of never does:
 *      evidence is not a diagnosis.
 *   C. One journey per child, skill and mix-up. Two mix-ups on the same skill get two
 *      independent journeys, both open at once; neither waits for the other, and they are never
 *      combined.
 *   A. Mix-ups the pack blocks (today the two percentage mix-ups, which have no Grade 6 story
 *      question yet) never start.
 *
 * Founder decision 268 (22 December 2026): `mixUp` null starts a SKILL-GAP journey: general
 * teaching for a gap the check-up demonstrated (the skill "needs help" or is "still learning",
 * the parent report's own labels) when no mix-up on the skill is "likely". No mix-up code is
 * ever invented: the journey's mix-up stays null, and what was observed is stored apart
 * (`observed`). One skill-gap journey per child and skill at a time. When a likely mix-up is
 * seen on the skill, its own journey is preferred and no skill-gap journey starts (decision
 * 272: several journeys may be open at once, never a forced single diagnosis). Skill-gap
 * journeys use engine v4.4, so they start only where draft content is allowed.
 *
 * Episodes (founder approval of the retention and restart design): if the open journey for this
 * child, skill and mix-up exists it is returned. If the last one is finished, a new episode
 * starts only when the mix-up is "likely" again (or the gap shows again) from answers given
 * after that episode finished; the old evidence never counts twice. The new episode starts
 * with the explanation that worked last time (if one did) and checks it afresh. Finished
 * episodes are kept unchanged.
 */
export async function startJourney(
  db: Db,
  learnerId: string,
  skillCode: string,
  mixUp: string | null,
  now = new Date(),
) {
  const c = await journeyStartCheck(db, learnerId, skillCode, mixUp);
  if (c.open) return c.open;
  if (!c.ok) throw c.error;
  const { pack, skill, last, rules, observed, review } = c;
  const create = () =>
    db.skillJourney.create({
      data: {
        learnerProfileId: learnerId,
        skillId: skill.id,
        packKey: pack.key,
        rulesVersion: rules.version,
        poolVersion: pack.poolVersion,
        basis: mixUp === null ? "skill_gap" : "misconception",
        mixUp, // the focus key is derived from it by the database (never written here)
        observed,
        // The step back goes where the check-up evidence points (the weakest earlier skill below
        // the threshold); without such evidence, the first linked earlier skill.
        stepBackSkill: rules.reteach ? pack.earlierSkill(skillCode, observed.earlierSkill) : null,
        episode: last ? last.episode + 1 : 1,
        previousJourneyId: last?.id ?? null,
        startMethod:
          last?.closedReason === QUESTIONS_CHANGED
            ? last.startMethod // closed because the questions changed: start the way it started
            : last?.worked === "A" || last?.worked === "B"
              ? last.worked
              : null,
        startedOn: dayToDate(todayInSA(now)),
        // A-B51-3: the start review, written once by the store (never by a device).
        ...(review && { events: [review], eventCount: 1 }),
      },
    });
  if (!b51Of(rules)) return create();
  try {
    return await create();
  } catch (e) {
    // A-B51-3 (concurrency): two starts at once on the same target. The database allows one
    // open journey per child, skill and focus, one per episode and one per previous episode
    // (skill_journeys_previousJourneyId_key): the second start returns the journey the first
    // one made.
    if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
    const open = await db.skillJourney.findFirst({
      where: { learnerProfileId: learnerId, skillId: skill.id, focus: focusOf(mixUp), open: true },
    });
    if (!open) throw e;
    return open;
  }
}

/**
 * FD-0067 corrections (a) and (b), 22 December 2026: a journey is offered and started only when
 * everything it will teach may be shown to this child: lesson A, lesson B ("another way"), the
 * skill's question pool and, if the journey would step back, that earlier skill's lesson and
 * questions. With drafts off only approved content counts (the same filters the sittings use),
 * so a child never starts a journey that then stops at a missing lesson. Returns the reason, or
 * null when everything is there.
 */
async function contentMissing(
  db: Db,
  learnerId: string,
  skill: { id: string; topicId: string },
  stepBackCode: string | null,
): Promise<string | null> {
  const learner = await db.learnerProfile.findUnique({
    where: { id: learnerId },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  if (!learner) return "The child was not found.";
  const allow = getConfig().allowDraftContent;
  // The same content the sitting will use: the journey's topic, filtered for this child.
  const content = await topicContent(db, learner, skill.topicId, allow);
  if (!content?.skills.some((x) => x.id === skill.id))
    return "The skill's questions are not approved yet.";
  if ((await lessonFor(db, learner, skill.id, allow, 1))?.explanation !== 1)
    return "Lesson A is not approved yet.";
  if ((await lessonFor(db, learner, skill.id, allow, 2))?.explanation !== 2)
    return "Lesson B (another way) is not approved yet.";
  if (stepBackCode) {
    // The sitting looks the step-back skill up in the same topic content.
    const back = content.skills.find((x) => x.code === stepBackCode);
    if (!back) return `The step-back skill ${stepBackCode} has no approved questions.`;
    if ((await lessonFor(db, learner, back.id, allow, 1))?.explanation !== 1)
      return `The step-back skill ${stepBackCode} has no approved lesson.`;
  }
  return null;
}

/**
 * Whether a journey for this child, skill and mix-up (null: a skill gap) could start now (the
 * rules of startJourney, without starting it). `open` is the journey already under way, if any.
 * Never throws for a child's evidence: the reason is returned, so screens can keep the existing
 * practice.
 */
export async function journeyStartCheck(
  db: Db,
  learnerId: string,
  skillCode: string,
  mixUp: string | null,
) {
  type Last = Awaited<ReturnType<Db["skillJourney"]["findFirst"]>>;
  const no = (error: Error, last: Last = null) => ({ ok: false as const, error, open: null, last });
  if (!getConfig().teachingEngine)
    return no(new EngineOffError("The teaching engine is switched off."));
  const pack = packFor(skillCode);
  if (!pack) return no(new EngineOffError(`No subject pack teaches ${skillCode}.`));
  const rules = newJourneyRules(pack);
  if (mixUp === null && !rules.reteach)
    return no(
      new EngineOffError(
        "General skill-gap teaching needs engine v4.4 or later (RETEACH_V44 is switched off).",
      ),
    );
  const blocked = pack.blocked(skillCode, mixUp);
  if (blocked) return no(new EngineOffError(blocked));
  // A skill code is unique only within a curriculum version, so look in the active one (FD-0093):
  // a newer version that is not active yet must never be chosen.
  const skill = await db.diagnosticSkill.findFirst({
    where: { code: skillCode, curriculumVersion: { isActive: true } },
    orderBy: { createdAt: "desc" },
    select: { id: true, topicId: true },
  });
  if (!skill) return no(new EngineOffError(`Skill ${skillCode} is not in the database.`));
  const where = { learnerProfileId: learnerId, skillId: skill.id, focus: focusOf(mixUp) };
  /**
   * Everything is in place. A-B51-3 ("v4.3-b51" only, G6): the child's history on the skill
   * decides which strategies are left for this target (b51/start.ts). None left: not available
   * (no journey, no card, no teaching session). Otherwise the start review is stored with it.
   */
  const ready = async (observed: Observed) => {
    let review: StoreOnlyEvent | null = null;
    if (b51Of(rules)) {
      const { b51StartReview } = await import("./b51/start");
      const r = await b51StartReview(db, learnerId, skill.id, focusOf(mixUp), observed);
      if (!r.ok) return no(new NotAvailableError(r.why), last);
      review = r.event;
    }
    return {
      ok: true as const,
      error: null,
      open: null,
      pack,
      rules,
      skill,
      last,
      observed,
      review,
    };
  };
  const open = await db.skillJourney.findFirst({ where: { ...where, open: true } });
  if (open) return { ok: false as const, error: null, open, last: open };
  const last = await db.skillJourney.findFirst({ where, orderBy: { episode: "desc" } });
  // A journey closed because the questions changed never finished: the evidence that started it
  // still counts, so the child starts afresh without a new check-up. Only a real finish needs
  // fresh evidence.
  // F4: compared explicitly (a journey closed at a request, A-B51-3, is a real end).
  const done =
    last?.closedReason === QUESTIONS_CHANGED
      ? await db.skillJourney.findFirst({
          where: {
            ...where,
            OR: [{ closedReason: null }, { closedReason: { not: QUESTIONS_CHANGED } }],
            finishedAt: { not: null },
          },
          orderBy: { episode: "desc" },
        })
      : last;
  const since = done?.finishedAt ?? undefined;
  const fresh = done ? " since the last episode finished" : "";
  const gap = await checkupSkillGap(db, learnerId, skill.topicId, skillCode, since);
  // v4.5: when the last episode ended with the parent told, the skill rests for the existing
  // "rest a skill" time (RULES.rounds.pauseDays, counted to the latest check-up answer), so the
  // same two explanations are never started again a day later.
  if (sameDayOf(rules) && done?.finishedAt && gap.to) {
    const told = await db.learningDecision.count({
      where: { journeyId: done.id, learnerProfileId: learnerId, kind: "parent_suggested" },
    });
    if (told && daysBetween(todayInSA(done.finishedAt), gap.to) < RULES.rounds.pauseDays)
      return no(
        new NotLikelyError(`${skillCode} rests after the parent was told; not started again yet.`),
        last,
      );
  }
  if (mixUp === null) {
    // Decision 268: a demonstrated gap, and no likely mix-up on the skill (its own journey
    // comes first). Nothing here says what causes the gap.
    if (gap.likely.length)
      return no(
        new NotLikelyError(
          `A likely mix-up (${gap.likely.join(", ")}) was seen on ${skillCode}${fresh}: its own journey comes first.`,
        ),
        last,
      );
    // v4.5: the first episode may start from a difficulty observed today. After a finished
    // episode (it may have ended with the parent told), the full rule again: never A and B
    // again the next day.
    if (!GAP_STATES.includes(gap.evidence.state) && (done || !observedToday(rules, gap.evidence)))
      return no(
        new NotLikelyError(
          `${skillCode} is "${gap.evidence.state}"${fresh}: no demonstrated gap to teach.`,
        ),
        last,
      );
    const observed = observedOf(gap, null);
    const missing = await contentMissing(
      db,
      learnerId,
      skill,
      rules.reteach ? pack.earlierSkill(skillCode, observed.earlierSkill) : null,
    );
    if (missing) return no(new EngineOffError(missing), last);
    return ready(observed);
  }
  const finding = (await checkupMixUps(db, learnerId, skill.topicId, since)).find(
    (f) => f.code === mixUp,
  );
  if (!finding)
    return no(new NotLikelyError(`${mixUp} was not seen in the check-up${fresh}.`), last);
  if (finding.status !== "likely")
    return no(new NotLikelyError(`${mixUp} is "${finding.status}"${fresh}, not "likely".`), last);
  if (!finding.skills.includes(skillCode))
    return no(new NotLikelyError(`${mixUp} was not seen on ${skillCode}${fresh}.`), last);
  const observed = observedOf(gap, {
    times: finding.times,
    days: finding.days,
    kinds: finding.kinds,
  });
  const missing = await contentMissing(
    db,
    learnerId,
    skill,
    rules.reteach ? pack.earlierSkill(skillCode, observed.earlierSkill) : null,
  );
  if (missing) return no(new EngineOffError(missing), last);
  return ready(observed);
}

/** The child's own journey (null if it is not theirs). */
export async function childJourney(db: Db, learnerId: string, journeyId: string) {
  return db.skillJourney.findFirst({ where: { id: journeyId, learnerProfileId: learnerId } });
}

/**
 * Adds what happened to a child's journey. `expectedCount` is the number of events the caller
 * replayed from; if another device added events meanwhile, JourneyChangedError is thrown and
 * nothing is saved. The new events are replayed first: a record that does not fit the engine's
 * requests is refused (ReplayError) and nothing is saved.
 */
export async function appendEvents(
  db: Db,
  learnerId: string,
  journeyId: string,
  expectedCount: number,
  add: StoredEvent[],
  now = new Date(),
  opts: AppendOptions = {},
) {
  return db.$transaction((tx) =>
    appendEventsIn(tx, learnerId, journeyId, expectedCount, add, now, opts),
  );
}

export type AppendOptions = {
  /** The app's screens set this: every answer must name its answer record (I3-0 review). */
  requireAttemptIds?: boolean;
};

/**
 * appendEvents inside a transaction the caller already holds, so the child's answer record and
 * the journey's new events are saved together or not at all (I3).
 */
export async function appendEventsIn(
  tx: Prisma.TransactionClient,
  learnerId: string,
  journeyId: string,
  expectedCount: number,
  add: StoredEvent[],
  now = new Date(),
  opts: AppendOptions = {},
) {
  const fresh = StoredEvents.parse(add);
  if (opts.requireAttemptIds && fresh.some((e) => e.type === "ask" && !e.attemptId))
    throw new AnswerOwnershipError("Every answer must come with its answer record.");
  const row = await tx.skillJourney.findFirst({
    where: { id: journeyId, learnerProfileId: learnerId },
  });
  if (!row) throw new JourneyNotFoundError();
  if (row.finishedAt) throw new JourneyFinishedError();
  if (row.eventCount !== expectedCount) throw new JourneyChangedError();
  if (fresh.some((e) => e.type === "elsewhere"))
    throw new AnswerOwnershipError("Practice elsewhere is recorded by the store only.");
  if (fresh.some((e) => e.type === "review" || e.type === "closing" || e.type === "closed"))
    throw new AnswerOwnershipError("Reviews are recorded by the store only.");
  const before = StoredEvents.parse(row.events);
  const events = [...before, ...fresh];
  const { rules, opts: o } = engineOf(row);
  const pos = replay(row.mixUp, rules, engineEventsOf(events), o);
  const next = pos.next;
  // A-B51-3 (D3, OQ323): a journey marked at another journey's request keeps only its due
  // memory check: once that check's questions are answered, it closes instead of teaching again
  // (whatever the engine would ask next: another day, or a lesson).
  // Review B3 (OQ323): it closes only once the memory check has CONCLUDED, i.e. the engine
  // recorded a check decision after the marker. An inconclusive first try asks for follow-up
  // questions at a later sitting (a "later-check" visit): the journey stays open for them.
  const mark = before.findIndex((e) => e.type === "closing");
  const closing =
    !pos.outcome &&
    mark >= 0 &&
    fresh.some((e) => e.type === "ask") &&
    pos.trace.decisions
      .slice(
        replay(row.mixUp, rules, engineEventsOf(before.slice(0, mark)), o).trace.decisions.length,
      )
      .some((d) => CHECK_DECISIONS.includes(d.kind));
  const { count } = await tx.skillJourney.updateMany({
    where: { id: row.id, eventCount: expectedCount },
    data: closing
      ? {
          events: [...events, CLOSED_EVENT] as unknown as object[],
          eventCount: events.length + 1,
          ...closedAtRequest(now),
        }
      : {
          events: events as unknown as object[],
          eventCount: events.length,
          phase: PHASE[pos.trace.phase],
          nextDueOn:
            next?.type === "visit" && next.notBefore !== null
              ? dayToDate(dateOfDay(row.startedOn, next.notBefore))
              : null,
          finishedAt: pos.outcome ? now : null,
          // "open" is true while unfinished and null once finished (one open episode at a time).
          open: pos.outcome ? null : true,
          worked: pos.outcome?.worked ?? null,
        },
  });
  if (count !== 1) throw new JourneyChangedError();
  await claimAnswers(tx, row, fresh);
  await saveDecisions(tx, row, pos.trace);
  if (fresh.some((e) => e.type === "session")) await noteElsewhere(tx, row, now);
  // A-B51-3 (D3): a "v4.3-b51" journey's request for help: no other journey on the skill that
  // was open at it resumes teaching (no stale parallel resume).
  if (b51Of(rules) && pos.outcome?.referred) await closeOthersAtRequest(tx, row, now);
  const saved = closing ? [...events, CLOSED_EVENT] : events;
  // Review B4: a journey closed here asks for nothing more (the sitting ends; no lesson or
  // guided sitting is set up from the engine's old request).
  return { ...pos, ...(closing && { next: null }), events: saved, eventCount: saved.length };
}

/**
 * Decision 2, one owner per answer: each answer record named in the new events joins this
 * journey, and only if it is the child's own, not yet in any journey, named once, and says the
 * same as the event (right or wrong, "not sure", which mix-up). An answer can therefore never
 * count as evidence for two journeys, nor for a journey and the check-up.
 */
async function claimAnswers(
  tx: Pick<Db, "attempt" | "diagnosticSkill">,
  row: JourneyRow,
  fresh: StoredRecord[],
) {
  const asks = fresh.flatMap((e) =>
    e.type === "ask" && e.attemptId ? [{ id: e.attemptId, answer: e.answer }] : [],
  );
  if (!asks.length) return;
  const ids = asks.map((a) => a.id);
  if (new Set(ids).size !== ids.length)
    throw new AnswerOwnershipError("The same answer is used twice.");
  // Only answers given on or after the journey's first day, on the journey's own topic: the
  // check-up answers that started the journey (or any older answer) can never be taken over.
  const { topicId } = await tx.diagnosticSkill.findUniqueOrThrow({
    where: { id: row.skillId },
    select: { topicId: true },
  });
  const found = await tx.attempt.findMany({
    where: {
      id: { in: ids },
      learnerProfileId: row.learnerProfileId,
      skillJourneyId: null,
      // From midnight in South Africa: between 00:00 and 02:00 SAST the date is already the
      // journey's first day while UTC is still the day before (found 11 December 2026).
      answeredAt: { gte: saDayStart(dateToDay(row.startedOn)) },
      practiceSession: { topicId },
    },
    select: {
      id: true,
      isCorrect: true,
      notSure: true,
      misconceptionCode: true,
      category: true,
      shown: true,
    },
  });
  const byId = new Map(found.map((a) => [a.id, a]));
  for (const { id, answer } of asks) {
    const a = byId.get(id);
    if (!a)
      throw new AnswerOwnershipError(
        "Answer not found, given before the journey started, on another topic, or already in a journey.",
      );
    if (
      a.isCorrect !== answer.correct ||
      a.notSure !== answer.notSure ||
      (a.misconceptionCode ?? null) !== answer.misconception ||
      (a.category !== null && a.category !== answer.category) ||
      // The question form the server recorded with the answer (never the device's word).
      (formOf(a.shown) ?? answer.form) !== answer.form
    )
      throw new AnswerOwnershipError("The answer record does not match the event.");
  }
  const { count } = await tx.attempt.updateMany({
    where: { id: { in: ids }, skillJourneyId: null },
    data: { skillJourneyId: row.id },
  });
  if (count !== ids.length) throw new AnswerOwnershipError("An answer was claimed meanwhile.");
}

/** The question form stored with an answer record, if any. */
const formOf = (shown: unknown): string | undefined => {
  const g = (shown as { generatorKey?: unknown } | null)?.generatorKey;
  return typeof g === "string" ? g : undefined;
};

/**
 * Decision 2, practice history across open journeys: a sitting in one journey is practice on
 * the skill for the child's other open journeys on the same skill. Each gets an "elsewhere" event
 * for that day (at most one a day). It changes only practice history (whether a later memory
 * check counts as "while practising"); it is never an answer and never evidence.
 */
async function noteElsewhere(tx: Pick<Db, "skillJourney">, row: JourneyRow, now: Date) {
  await notePractice(tx, row.learnerProfileId, row.skillId, now, row.id);
}

/**
 * Founder decision (10 December 2026, after the I3 report): an extra-practice sitting on a skill
 * is practice for every open journey on that skill, the journey it came from included. Each gets
 * one "elsewhere" event for the day: practice history only (a later memory check counts it as
 * recent practice; "B helped" is not credited). Never an answer, never evidence, and it never
 * moves a journey on.
 */
export async function notePracticeOnSkill(
  tx: Pick<Db, "skillJourney">,
  learnerId: string,
  skillId: string,
  now: Date,
) {
  await notePractice(tx, learnerId, skillId, now, null);
}

async function notePractice(
  tx: Pick<Db, "skillJourney">,
  learnerId: string,
  skillId: string,
  now: Date,
  except: string | null,
) {
  const others = await tx.skillJourney.findMany({
    where: {
      learnerProfileId: learnerId,
      skillId,
      open: true,
      ...(except && { id: { not: except } }),
    },
  });
  for (const o of others) {
    const day = dayOf(o.startedOn, now);
    if (day < 0) continue;
    const events = StoredEvents.parse(o.events);
    if (events.some((e) => e.type === "elsewhere" && e.day === day)) continue;
    const next = [...events, { type: "elsewhere" as const, day }];
    const e = engineOf(o);
    replay(o.mixUp, e.rules, engineEventsOf(next), e.opts); // must still fit
    const { count } = await tx.skillJourney.updateMany({
      where: { id: o.id, eventCount: o.eventCount },
      data: { events: next as unknown as object[], eventCount: next.length },
    });
    if (count !== 1) throw new JourneyChangedError();
  }
}

/**
 * The fields of a journey closed unfinished at a request (its history and decisions stay; the
 * reason is the "closed" event added with them).
 */
const closedAtRequest = (now: Date) => ({
  open: null,
  finishedAt: now,
  phase: "finished" as const,
  nextDueOn: null,
});

/**
 * A-B51-3 (D3; spec 0.9.4; OQ323): another journey on the same skill recorded a request for
 * help. Every other journey on the skill still open closes "closed_at_request" (its
 * history kept), except one waiting for a memory check: that check stays voluntarily available
 * (no pressure), marked so the journey closes once the check has concluded.
 *
 * Review N3: a journey that changed at the same moment (another sitting's answer) is re-read and
 * tried again, never a reason to roll back the child's referring answer. Review N11: a journey
 * closed here has its open sittings ended too (no XP: the child did not finish them).
 * Exported for its tests only.
 */
export async function closeOthersAtRequest(
  tx: Pick<Db, "skillJourney" | "practiceSession">,
  row: JourneyRow,
  now: Date,
) {
  const others = await tx.skillJourney.findMany({
    where: {
      learnerProfileId: row.learnerProfileId,
      skillId: row.skillId,
      open: true,
      id: { not: row.id },
    },
    select: { id: true },
  });
  for (const { id } of others)
    for (let attempt = 0; ; attempt++) {
      const o = await tx.skillJourney.findFirst({
        where: { id, learnerProfileId: row.learnerProfileId, open: true },
      });
      if (!o) break; // finished or closed meanwhile: nothing to close
      const r = await closeOneAtRequest(tx, o, now);
      if (r !== "changed") break;
      if (attempt >= CLOSE_RETRIES) throw new JourneyChangedError();
    }
}
/** How often a journey that keeps changing is re-read before giving up (then the whole answer
 * is retried by the sitting, as for any concurrent change). */
const CLOSE_RETRIES = 3;

async function closeOneAtRequest(
  tx: Pick<Db, "skillJourney" | "practiceSession">,
  o: JourneyRow & { phase: string; eventCount: number },
  now: Date,
): Promise<"done" | "changed"> {
  const events = StoredEvents.parse(o.events);
  // Waiting for a memory check, or part-way through one.
  const next = historyOf(o)?.next;
  const waiting =
    o.phase === "waiting_for_later_check" ||
    (next?.type === "ask" && next.purpose === "later-check");
  if (waiting && events.some((e) => e.type === "closing")) return "done";
  const { count } = await tx.skillJourney.updateMany({
    where: { id: o.id, eventCount: o.eventCount },
    data: waiting
      ? {
          events: [...events, { type: "closing", reason: CLOSED_AT_REQUEST }] as object[],
          eventCount: events.length + 1,
        }
      : {
          events: [...events, CLOSED_EVENT] as object[],
          eventCount: events.length + 1,
          ...closedAtRequest(now),
        },
  });
  if (count !== 1) return "changed";
  if (!waiting) await endOpenSittings(tx, o, now);
  return "done";
}

/** A closed journey's sittings still open end now: completed, with no XP and no events. */
async function endOpenSittings(
  tx: Pick<Db, "practiceSession">,
  o: { id: string; learnerProfileId: string; skillId: string },
  now: Date,
) {
  const open = await tx.practiceSession.findMany({
    where: {
      learnerProfileId: o.learnerProfileId,
      kind: "journey",
      skillId: o.skillId,
      completedAt: null,
    },
    select: { id: true, plan: true },
  });
  const mine = open.filter((x) => (x.plan as { journeyId?: string } | null)?.journeyId === o.id);
  // Review F4: marked `end: "closed"`, so no reader takes the sitting for one the child
  // finished (history's delivery levels, early help): a closed sitting is never participation.
  for (const x of mine)
    await tx.practiceSession.updateMany({
      where: { id: x.id, completedAt: null },
      data: {
        completedAt: now,
        plan: { ...(x.plan as Record<string, unknown>), end: SITTING_CLOSED_AT_REQUEST },
      },
    });
}

/** Writes the conclusions not yet stored (the trace always rebuilds the same list, in order). */
async function saveDecisions(tx: Pick<Db, "learningDecision">, row: JourneyRow, trace: Trace) {
  const stored = await tx.learningDecision.count({ where: { journeyId: row.id } });
  const add = trace.decisions.slice(stored);
  if (!add.length) return;
  await tx.learningDecision.createMany({
    skipDuplicates: true,
    data: add.map((d, i) => ({
      journeyId: row.id,
      learnerProfileId: row.learnerProfileId,
      seq: stored + i,
      kind: KIND(d.kind),
      day: d.day,
      decidedOn: dayToDate(dateOfDay(row.startedOn, d.day)),
      evidence: d.evidence,
      independentOnly: d.evidence.length > 0 && d.evidence.every((k) => !trace.answers[k].helped),
      note: d.note,
      rulesVersion: row.rulesVersion,
      laterCheck: d.check?.number ?? null,
      lateCheck: d.check ? d.check.late : null,
      practiceSessions: d.check?.practiceSessions ?? null,
      daysSincePractice: d.check?.daysSincePractice ?? null,
      mixUpShown: d.check?.mixUpShown ?? null,
    })),
  });
}

/** What the sitting chooser needs to know about an open journey. */
export type OpenJourney = {
  id: string;
  nextDueOn: Date | null;
  updatedAt: Date;
  /** A memory check is under way (some of its questions answered): it is finished first. */
  midCheck: boolean;
};

/**
 * Decision 2, one journey per sitting: when a child has more than one open journey on a skill,
 * a sitting goes to one of them. A memory check already under way comes first, so its answers
 * are all given before any other practice; then a memory check that is due (the earliest due),
 * so check dates are kept; otherwise the journey that has waited longest. Pure, so it is easy to
 * test.
 */
export function pickJourney(open: OpenJourney[], today: Date): OpenJourney | null {
  const mid = open.find((j) => j.midCheck);
  if (mid) return mid;
  const due = open
    .filter((j) => j.nextDueOn !== null && j.nextDueOn <= today)
    .sort((a, b) => a.nextDueOn!.getTime() - b.nextDueOn!.getTime());
  if (due.length) return due[0];
  const waiting = open
    .filter((j) => j.nextDueOn === null)
    .sort((a, b) => a.updatedAt.getTime() - b.updatedAt.getTime());
  return waiting[0] ?? null;
}

/** The child's journey for today's sitting on a skill (null: nothing to do today). */
export async function nextSitting(db: Db, learnerId: string, skillCode: string, now = new Date()) {
  const rows = await db.skillJourney.findMany({
    where: { learnerProfileId: learnerId, open: true, skill: { code: skillCode } },
  });
  const open = rows.map((r) => {
    const next = positionOf(r).next;
    return {
      id: r.id,
      nextDueOn: r.nextDueOn,
      updatedAt: r.updatedAt,
      midCheck: next?.type === "ask" && next.purpose === "later-check",
    };
  });
  const chosen = pickJourney(open, dayToDate(todayInSA(now)));
  return chosen ? (rows.find((r) => r.id === chosen.id) ?? null) : null;
}

// ─── Parent side (scoped through the parent's family) ───

/** A parent's view of their child's journeys and the conclusions with their evidence. */
export async function parentJourneys(db: Db, parentId: string, childId: string) {
  const child = await getChild(db, parentId, childId);
  const rows = await db.skillJourney.findMany({
    where: { learnerProfileId: child.id },
    orderBy: [{ createdAt: "asc" }, { episode: "asc" }],
    include: {
      skill: { select: { code: true } },
      decisions: { orderBy: { seq: "asc" } },
    },
  });
  // Observations (decision 2): this mix-up seen in answers another journey owns. They are
  // history, shown apart; they are never this journey's evidence and change no conclusion.
  const seenElsewhere = await db.attempt.findMany({
    where: {
      learnerProfileId: child.id,
      skillJourneyId: { not: null },
      misconceptionCode: { in: rows.flatMap((r) => (r.mixUp ? [r.mixUp] : [])) },
    },
    select: {
      skillJourneyId: true,
      misconceptionCode: true,
      answeredAt: true,
      questionId: true,
      question: { select: { authoredKey: true } },
      shown: true,
      diagnosticItemId: true,
      diagnosticItem: { select: { generatorKey: true } },
      skill: { select: { code: true } },
    },
    orderBy: { answeredAt: "asc" },
  });
  // Never from a question that had a mistake, or a mix-up that was wrongly named (#117).
  const observed = seenElsewhere.filter((a) => usable(a, a.question, a.skill?.code).mixUp);
  return rows.map((r) => {
    const pos = historyOf(r);
    // A-B51-3 (G5): what the parent update reads, only on a "v4.3-b51" journey (every other
    // journey's row is exactly as before).
    const pack = packByKey(r.packKey);
    const R = pack && rulesOf(pack, r.rulesVersion);
    const b51 = R && b51Of(R)?.parentUpdate && pos;
    // Question 341, the joined line only (0 on every other): from this journey's own answers.
    const back = b51 ? cameBack(R, r.mixUp, pos.trace) : 0;
    return {
      ...(b51 && {
        b51: {
          skillId: r.skillId,
          reviews: pos.trace.reviews ?? [],
          next: pos.next,
          ...(back && { cameBack: back }),
        },
      }),
      id: r.id,
      skillCode: r.skill.code,
      /** Decision 268: why the journey started; the mix-up is null for a skill gap. */
      basis: r.basis,
      mixUp: r.mixUp,
      observed: Observed.safeParse(r.observed).data ?? null,
      episode: r.episode,
      previousJourneyId: r.previousJourneyId,
      startMethod: r.startMethod,
      startedOn: r.startedOn,
      phase: r.phase,
      nextDueOn: r.nextDueOn,
      finished: r.finishedAt !== null,
      outcome: r.closedReason === QUESTIONS_CHANGED ? null : (pos?.outcome ?? null),
      closedReason: closedReasonOf(r),
      decisions: r.decisions,
      answers: pos?.trace.answers ?? [],
      /** v4.5: the rules version and the lessons the engine recorded (day and explanation). */
      rulesVersion: r.rulesVersion,
      lessons: (pos?.trace.steps ?? []).flatMap((st) => {
        const m = /^taught explanation ([AB])$/.exec(st.what);
        return m ? [{ day: st.day, method: m[1] as "A" | "B" }] : [];
      }),
      observations: observed
        .filter(
          (a) => r.mixUp !== null && a.misconceptionCode === r.mixUp && a.skillJourneyId !== r.id,
        )
        .map((a) => ({ seenOn: a.answeredAt, kind: "history" as const })),
    };
  });
}

/**
 * A-B51-3, D2 and D6: the review at each checkpoint (spec 0.9.2; FD-0076 D2, D6; FD-0078). Pure:
 * no database, no config. Checkpoints are review points, never deadlines: nothing sends the
 * problem to a parent because a date arrived or a count was reached.
 *
 * Checkpoints: the journey start, day 12 (the engine's `progress.earliestDay`), the window end,
 * question 107 (forgotten twice, after revision), and "after-reteach" (a mix-up came back, was
 * taught again, and still shows after that lesson's fair try: only ever a change of teaching).
 *
 * Outcomes (precedence, D2):
 *   (a) continue: an appropriate approved strategy remains, or the child is improving now;
 *   (b) gather evidence: the evidence is too thin to decide ("we don't know yet"); at a final
 *       checkpoint it is also an honest statement of the limitation: information, NOT a request;
 *   (c) a qualified-support request: sufficient evidence, no appropriate strategy remains and
 *       the child is not improving;
 *   (d) urgent human help: typed only. It stays inactive until its separate safe scope (R2) is
 *       approved, so it is NEVER returned, and `humanNeed` can only be false.
 * The journey start never makes a request: a request needs the evidence of a teaching cycle (one
 * check-up is never "struggling": CLAUDE.md; the one-day witness).
 *
 * No new threshold. "Improving" is v4.3's own window measure (policy.ts, the window end:
 * `progress.recent`, `goodShare`, `gain`), evaluated on the current trajectory at each
 * checkpoint. The parent's "before and after" (item 4) is RULES.change via changeAfterPractice
 * (diagnosis/progression.ts), called only.
 */
import { changeAfterPractice, type Change, type Count } from "@/diagnosis/progression";
import type { EngineRules } from "../rules";
import type { Strategy } from "./strategies";

export type ReviewPoint =
  | "start"
  | "day-12"
  | "window-end"
  | "q107"
  | "after-reteach"
  /** "v4.3-b51-kind" only: one kind of question still wrong after it was taught. */
  | "repeated-kind";
export type ReviewOutcome = "a" | "b" | "c" | "d";

export type ReviewInput = {
  point: ReviewPoint;
  /** Qualified human help needed (R2's approved list): inactive, so always false. */
  humanNeed: false;
  /** An appropriate approved strategy remains (b51/choose.ts chose one). */
  remaining: boolean;
  /** The chosen strategy when one remains. */
  chosen?: Strategy | null;
  /** Improving now, by v4.3's measure (improvingOf). */
  improving: boolean;
  /** At the end: about half right alone, not rising (`progress.lowShare`). No request, and never
   * called improving. */
  steady?: boolean;
  /** The evidence is sufficient to decide (RULES.some; b51/choose.ts sufficient). */
  sufficient: boolean;
};

export type Review =
  | { outcome: "a"; point: ReviewPoint; chosen: Strategy | null; request: false; reasons: string[] }
  | {
      outcome: "b";
      point: ReviewPoint;
      /** A final checkpoint (or the start) with nothing appropriate left: say so honestly. */
      limitation: boolean;
      request: false;
      reasons: string[];
    }
  | { outcome: "c"; point: ReviewPoint; request: true; reasons: string[] };

/** The checkpoints after which the engine's teaching window has no later review. */
const FINAL: readonly ReviewPoint[] = ["window-end", "q107"];

export function reviewCheckpoint(input: ReviewInput): Review {
  const { point } = input;
  if (input.remaining || input.improving || input.steady)
    return {
      outcome: "a",
      point,
      chosen: input.remaining ? (input.chosen ?? null) : null,
      request: false,
      reasons: [
        ...(input.remaining ? ["an appropriate approved strategy remains"] : []),
        ...(input.improving ? ["the child is improving in the latest checks alone"] : []),
        ...(input.steady && !input.improving
          ? ["about half right in the latest checks alone: not yet steady, not a request"]
          : []),
      ],
    };
  // The start never returns (c) (founder-facing decision recorded by the coordinator, 25
  // December 2026, for review): with nothing appropriate left it reports (b) and the honest
  // limitation only. A (c) request an EARLIER episode recorded stays as recorded: this review
  // never reads, changes or withdraws it.
  if (!input.sufficient || point === "start")
    return {
      outcome: "b",
      point,
      limitation: FINAL.includes(point) || point === "start",
      request: false,
      reasons: [
        "no appropriate approved strategy remains and the child is not improving",
        input.sufficient
          ? "a request needs the evidence of a teaching cycle, not the start alone"
          : "the evidence is too thin to decide: we don't know yet",
      ],
    };
  return {
    outcome: "c",
    point,
    request: true,
    reasons: [
      "no appropriate approved strategy remains",
      "the child is not improving in the latest checks alone",
      "the evidence is sufficient",
    ],
  };
}

/**
 * "Improving", exactly v4.3's window-end measure (policy.ts): the latest `progress.recent`
 * checks alone, with at least `progress.goodShare` right, or at least `progress.gain` more right
 * than the checks before them. `checks` are the journey's answers alone, in order.
 */
export function improvingOf(R: EngineRules, checks: readonly { correct: boolean }[]): boolean {
  const recent = checks.slice(-R.progress.recent);
  const earlier = checks.slice(0, Math.max(0, checks.length - R.progress.recent));
  const share = (xs: readonly { correct: boolean }[]) =>
    xs.length ? xs.filter((c) => c.correct).length / xs.length : 0;
  return (
    recent.length > 0 &&
    (share(recent) >= R.progress.goodShare ||
      (earlier.length > 0 && share(recent) >= share(earlier) + R.progress.gain))
  );
}

/**
 * The parent update's item 4 (spec 0.5, 0.9.5): RULES.change before and after practice, through
 * changeAfterPractice (called only). Too few answers on either side: "too early to tell".
 */
export function changeForParent(
  before: Count,
  after: Count & { days: number },
): Change | "too-early-to-tell" {
  return changeAfterPractice(before, after) ?? "too-early-to-tell";
}

/** Issue #168: how the note starts when a lesson came because practice alone did not work. */
export const PRACTICE_ALONE = "practice alone did not work after the missed check";

/**
 * The notes of the "not yet confirmed" decisions that only the slice's checkpoint reviews write
 * (policy.ts; review F3). v4.3 never writes them. Their parent words: parent-update-words.ts.
 */
export const B51_NOT_YET_NOTES = {
  thin: "not enough evidence to decide yet; not yet confirmed",
  lessonLeft: "an approved explanation is still to be given; not yet confirmed",
  earlierFirst: "an earlier idea is taught and checked first; not yet confirmed",
  steady: "about half right alone, not yet steady; not yet confirmed",
  afterRevision: "not remembered after revision; not enough evidence to decide yet",
  /** "v4.3-b51-kind" only (question 452). */
  kindFirst: "a kind of question wrong on different days is practised first; not yet confirmed",
  oneKind: "one kind of question not steady alone at the end; not yet confirmed",
  moreKinds: "more than one kind of question not steady alone at the end; not yet confirmed",
  noneLeft: "no new question left of a kind wrong on different days; not yet confirmed",
  /** The test-only joined line: no new question of any kind is left. */
  poolEmpty: "no new question left on this skill; not yet confirmed",
  poolEmptyAfter:
    "no new question left on this skill for a later check; not known whether it lasts",
  /** The same, when a later check already went well: that result stays. */
  poolEmptyKept:
    "no new question left on this skill; still shown at a later check, not checked again",
  /** The same, when the latest later check did not go well. */
  poolEmptyLost:
    "no new question left on this skill; shown before, not at the latest later check, not known now",
  /** Everything needed for "can do it alone" but a story question, and no new one is left. */
  noStory: "right alone, but no new story question left to ask; not yet confirmed",
  /** The same, after it was shown before and then not at a later check. */
  noStoryAgain:
    "right alone again after a later check, but no new story question left to ask; not yet confirmed",
  /** The same two, when the right answers were all of one kind (question 578, FD-0109). */
  noStoryOneKind:
    "right alone in one kind of question only, and no new story question left to ask; not yet confirmed",
  noStoryAgainOneKind:
    "right alone again in one kind of question only, and no new story question left to ask; not yet confirmed",
} as const;

/** "v4.3-b51-kind" only: how the notes of its requests and of its change of teaching start. */
export const ONE_KIND_REQUEST = "one kind of question is not steady alone after teaching";
export const MORE_KINDS_REQUEST =
  "more than one kind of question is not steady alone after teaching";
/** The joined line: how the note of a transfer check cut short by its questions running out starts. */
export const TRANSFER_CUT_SHORT = "the questions ran out before the check was done";
export const ONE_KIND_SWITCH = "a kind of question was wrong again after teaching it";
/** Whether a request is about one kind of question, more than one, or neither (null). */
export const kindsInRequest = (note: string): "one" | "more" | null =>
  note.startsWith(ONE_KIND_REQUEST) ? "one" : note.startsWith(MORE_KINDS_REQUEST) ? "more" : null;

/**
 * The note of a memory check that was not passed with some sign of a mix-up, but not a clear one
 * (one answer, or another mix-up): neither "the mix-up is back" nor plain forgetting.
 */
export const B51_WHY_UNKNOWN = "not shown alone after a break; why is not known yet";

/**
 * Question 300 (founder, 23 December 2026): what a request says when the child's latest answers
 * (since the last explanation) no longer show the mix-up the journey started with. `now`: the mix-up they
 * clearly show instead, or null when none shows clearly (the reason is not known yet).
 */
export type MixUpAtRequest = { first: string; now: string | null };
const SINCE = "; the latest answers since the last explanation ";

export const requestNoteOf = (why: string, m: MixUpAtRequest | null): string =>
  !m
    ? why
    : m.now
      ? `${why}${SINCE}show ${m.now}, not ${m.first}`
      : `${why}${SINCE}do not show ${m.first}: the reason is not known yet`;

/** The wording before 25 December 2026, still stored with some made-up children's requests. */
const SINCE_BEFORE = "; since the last explanation the answers ";

/** The same, read back from a stored request's note; null: nothing was reconsidered. */
export function mixUpAtRequest(note: string): MixUpAtRequest | null {
  const since = [SINCE, SINCE_BEFORE].find((x) => note.includes(x));
  if (!since) return null;
  const rest = note.slice(note.indexOf(since) + since.length);
  const other = /^show (\S+), not (\S+)$/.exec(rest);
  if (other) return { first: other[2], now: other[1] };
  const none = /^do not show (\S+): /.exec(rest);
  return none ? { first: none[1], now: null } : null;
}

/** Decides it from the latest `enough` answers since the last explanation (never extra practice):
 * one early sighting must not keep an outdated mix-up in a request weeks later (review of
 * 78379d6, A2). `clear`: how many answers show a mix-up clearly. Both are the caller's existing
 * rules: `enough` is the same latest stretch the progress rule reads. */
export function reconsidered(
  code: string | null,
  since: readonly { misconception: string | null }[],
  clear: number,
  enough: number,
): MixUpAtRequest | null {
  if (code === null || since.length < enough) return null;
  const shows = (xs: typeof since, m: string) => xs.some((a) => a.misconception === m);
  const latest = since.slice(-enough);
  if (shows(latest, code)) return null;
  // Named only when clear since the last explanation AND still showing in the latest answers.
  const seen = new Map<string, number>();
  for (const { misconception: m } of since)
    if (m && m !== code) seen.set(m, (seen.get(m) ?? 0) + 1);
  const most = Math.max(0, ...seen.values());
  const top = [...seen].filter(([, n]) => n === most).map(([m]) => m);
  const now = most >= clear && top.length === 1 && shows(latest, top[0]) ? top[0] : null;
  return { first: code, now };
}

/** The joined line: the only recent practice was one the journey's own dates do not show, so the child is
 * taught again next, and the parent is not promised more practice first. */
export const PRACTISED_ELSEWHERE = "; practice the journey's own dates do not show";

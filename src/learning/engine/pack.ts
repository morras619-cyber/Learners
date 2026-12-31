/**
 * A SUBJECT PACK: what the shared teaching engine needs from one subject, grade and topic. The
 * engine (policy.ts) never knows the subject; a pack says which skills it covers, which
 * question kinds can check each mix-up, and which rules apply.
 *
 * Only packs listed in ../packs/index.ts exist: Grade 6 fractions, and the draft skill-gap packs
 * D2 (Grade 6 decimals), D3 (Grade 7 calculations) and D1 (Grade 2 tens and ones), engine v4.4
 * only. Nothing may claim the engine supports another
 * subject or grade until its pack is built and tested (founder, 10 December 2026).
 */
import type { EngineRules } from "./rules";
import type { EngineAnswer, QuestionKind, Purpose } from "./types";

/** A real question chosen for one engine request (its content is the pack's own business). */
export type PackQuestion = {
  form: string;
  skill: string;
  category: string;
  /** Identifies this exact question, so a journey never asks it twice. */
  key: string;
  /** Whether these numbers give the journey's mix-up its own predicted answer. */
  showsMixUp: boolean;
  question: unknown;
};

export type PackQuestionKind = {
  /** The question generator (e.g. "compare-unit") and the skill it belongs to. */
  form: string;
  skill: string;
  category: string;
  multipleChoice: boolean;
  choices: number;
  /** Share of number choices whose predicted answers rate "supporting" or "strong" for the
   * mix-up (1 when no mix-up is being checked). */
  good: number;
};

export type CheckKinds = {
  /** Kinds the engine checks with, taken in turn. */
  kinds: PackQuestionKind[];
  /** True when no kind is good enough for this mix-up, so weaker kinds are used (reported). */
  weakOnly: boolean;
  /** Unfamiliar-story ("application") kinds for the story check. */
  application: PackQuestionKind[];
};

/** The pack has no new question left for a request: not a fault, but something to say plainly. */
export class NoFreshQuestionError extends Error {}

export interface SubjectPack {
  /** Stable key stored with every journey (e.g. "grade6-fractions"). */
  key: string;
  /** Plain description, for reports and the founder: never shown as a claim to parents. */
  label: string;
  grades: number[];
  /** Version of the question pool (stored with every journey; a change needs a new version). */
  poolVersion: string;
  /** The rules new journeys of this pack run with (the shared rules, adjusted only where
   * approved). */
  rules: EngineRules;
  /**
   * v4.4 (founder decisions 268-270): the rules new journeys use when config's `reteachV44` is
   * on (config decides where). Journeys keep the rules they started with, so every version
   * listed in `ruleVersions` can still be replayed.
   */
  draftRules?: EngineRules;
  /** v4.5 (same-day teaching, same-day-rules.ts): new journeys when config's `teachingV45` is
   * on (config decides where). */
  sameDayRules?: EngineRules;
  /** A-B51-3 (issue #51 first slice, "v4.3-b51"): new journeys when config's `b51Slice1` is on
   * (off by default everywhere, refused in production). Absent: the pack never uses it. */
  b51Rules?: EngineRules;
  /** "v4.3-b51-transfer": the same with the transfer check, when config's `b51Transfer` is on too
   * (off by default everywhere, refused in production). */
  b51TransferRules?: EngineRules;
  /** "v4.3-b51-kind" (question 452, proposed): the slice with the repeated-kind rule, when config's
   * `b51RepeatedKind` is on too (off by default everywhere, refused in production). */
  b51KindRules?: EngineRules;
  /** The one consolidated line (WP05): off by default; config's b51Joined. */
  b51JoinedRules?: EngineRules;
  /** Every rules version a stored journey of this pack may have (includes `rules`). */
  ruleVersions: readonly EngineRules[];
  /** v4.4: the questions TAGGED for the transfer check (decision 270) that this journey's own
   * teaching and checks never use; no kinds: the transfer check is "not available yet". */
  transferKinds(skillKey: string, code: string | null): CheckKinds;
  /** v4.4: the earlier skill to step back to from a skill (null: none the pack can question).
   * `prefer`: the one the check-up evidence points to, used if it is linked and has questions. */
  earlierSkill(skillKey: string, prefer?: string | null): string | null;
  /** Whether the engine teaches this skill (a skill key from the pack's own data). */
  covers(skillKey: string): boolean;
  /** Question kinds that can check a mix-up (or the skill when no mix-up was seen). */
  checkKinds(skillKey: string, code: string | null): CheckKinds;
  /** Why a journey for this skill and mix-up cannot start yet, or null when it can. A null code
   * is a general skill-gap journey (decision 268: no confirmed mix-up). */
  blocked(skillKey: string, code: string | null): string | null;
  /** The question for one engine request (I3-0c): reproducible from `seed`; never a question
   * already asked in this journey; separated from other mix-ups (see the pack). */
  choose(input: {
    /** The journey's mix-up; null for a skill-gap journey (general questions on the skill). */
    code: string | null;
    /** The journey's skill (needed for skill-gap and transfer questions). */
    skill?: string;
    /** v4.4: the earlier skill, for "earlier-check" questions. */
    stepBackSkill?: string | null;
    request: { kind: QuestionKind; purpose: Purpose };
    /** In the order asked. `purpose` is set on the questions of THIS sitting (the skill-gap
     * packs use it to put a typed question in every check, review B3); older ones may omit it. */
    asked: readonly { form: string; key: string; purpose?: Purpose }[];
    exampleForm?: string;
    seed: number;
    language: string;
    /** Questions the child already met elsewhere in the app (the pack's own key). */
    avoid?: ReadonlySet<string>;
    /** Question kinds the child may not see now (retired records): never chosen. */
    without?: ReadonlySet<string>;
  }): PackQuestion;
  /** The key `avoid` uses for a question the child met anywhere in the app, from what an answer
   * record stores (the question's prompt and right answer). */
  seenKey(prompt: string, answer: string): string;
  /** The child's first try as the engine reads it (null raw: "not sure"); null if unmarkable. */
  answer(q: PackQuestion, raw: string | null): EngineAnswer | null;
}

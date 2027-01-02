/**
 * Which skill a hand-written question asks, for the shared skill step. Two questions are the same
 * skill only if the same lesson answers both, so the name holds the kind, the side of it that is asked
 * AND which lessons fit. A question of a kind with sides whose own side nobody settled has no skill:
 * it may not stand for the others, nor they for it.
 *
 * `wordKind` and `askedSide` (kinds.ts) choose lessons and are left as they are; this only reads them.
 * skill.test.ts holds the rule over every question in the bank, in both languages.
 */
import { ATTACHED } from "../subjects/attached";
import { askedSide, wordKind, type Ask } from "./kinds";
import { languageAsk } from "./kinds-language";
import { SUB_SIDES } from "./kinds-sub";
import { LESSONS_AF } from "./lessons-af";
import { LESSONS_EN } from "./lessons-en";

export type WordSkill = { kind: string; side: string | null };

/** Kinds where some questions have a side and others do not (language and grades first). */
export const PARTLY_SIDED = [
  "en 1-3 abc",
  "af 1-3 join-parts",
  "af 1-3 plural-af",
  "af 1-3 same-letters",
  "af 1-3 sentence-marks",
  "af 4-7 adj-form",
  "af 4-7 passive",
  "af 4-7 tense",
];

const bandOf = (q: Ask) => (q.grade <= 3 ? "1-3" : "4-7");

/**
 * Every lesson written for this kind, and the ones that fit this question, by their place among them
 * (1, 2, ...). Also the ones that may not be shown with it because they have its answer in them: they
 * teach it all the same.
 */
export function fittingLessons(q: Ask, kind: string): { all: number; fit: number[] } {
  const all = (q.language === "af" ? LESSONS_AF : LESSONS_EN).filter(
    (l) => l.kind === kind && l.band === bandOf(q),
  );
  return { all: all.length, fit: all.flatMap((l, i) => ((l.when?.(q) ?? true) ? [i + 1] : [])) };
}

/** The side asked: also in Grades 4 to 7, where the lessons are chosen by `languageAsk`. */
function sideOf(q: Ask, kind: string): string | null {
  const grammar = languageAsk(q);
  return askedSide(q) ?? (grammar?.kind === kind ? grammar.ask : null);
}

/** The skill of a question that a lesson in words is about; null: none that may be checked. */
export function wordSkill(q: Ask): WordSkill | null {
  const kind = wordKind(q);
  // A clue is made from the question itself: it teaches nothing about another one.
  if (!kind || kind === "clue") return null;
  const side = sideOf(q, kind);
  const partly =
    Object.hasOwn(SUB_SIDES, kind) || PARTLY_SIDED.includes(`${q.language} ${bandOf(q)} ${kind}`);
  const { all, fit } = fittingLessons(q, kind);
  if (fit.length === 0 || (partly && side === null)) return null;
  const which = fit.length < all ? `lesson ${fit.join("+")}` : "";
  return { kind, side: [side ?? "", which].filter(Boolean).join(", ") || null };
}

/** What makes two drawn lessons of one kind different lessons (subjects/index.ts). */
const DRAWN_SIDES = ["eight", "opposite", "road", "undated", "object", "stall"] as const;

/** The skill of a question with a drawn lesson of its subject; null: it has none. */
export function drawnSkill(key: string | null | undefined): WordSkill | null {
  const use = key && Object.hasOwn(ATTACHED, key) ? ATTACHED[key] : undefined;
  if (!use) return null;
  const has = use as unknown as Record<string, unknown>;
  const side = DRAWN_SIDES.filter((x) => has[x]).join("+") || null;
  return { kind: `drawn ${use.kind}`, side };
}

/**
 * "How did you choose your answer?" in check-ups (founder decision 271, 22 December 2026).
 *
 * Children may choose a reason for an answer on a few check-up questions that content flags
 * "askReason" (data/diagnostics/grade6_fractions_ideas.json, reasons.checkup). "I guessed" and
 * "I'm not sure" are always offered, and Skip.
 *
 * A reason is OBSERVATION ONLY: something the child said, never evidence. It is stored in the
 * session's plan (no new table), is in the parent's data download, and is deleted with the
 * session. It never changes the mark, the evidence (src/diagnosis/evidence.ts), the
 * independence rule (src/learning/independence.ts) or anything the teaching engine reads.
 * Where it is used at all, only "I guessed" counts, and only in why.ts case D, as before.
 */
import { z } from "zod";
import { REASON_IDEAS, type ReasonCode } from "./fractions-ideas";
import { readIdeaContent, releasable, type IdeaContent } from "./idea-content";

const REASON_CODES = Object.keys(REASON_IDEAS) as [ReasonCode, ...ReasonCode[]];

/** What the plan keeps: which questions were asked, and the reasons chosen (codes only). */
export const PlanReasons = z.object({
  reasonAsks: z.array(z.number().int().min(0).max(100)).max(10).default([]),
  reasons: z
    .array(z.object({ index: z.number().int().min(0).max(100), code: z.enum(REASON_CODES) }))
    .max(10)
    .default([]),
});
export type PlanReasons = z.infer<typeof PlanReasons>;

/** The reason parts of a stored plan; anything malformed reads as "none". */
export function planReasons(plan: unknown): PlanReasons {
  const r = PlanReasons.safeParse(plan ?? {});
  return r.success ? r.data : { reasonAsks: [], reasons: [] };
}

let cached: IdeaContent | null = null;
const content = () => (cached ??= readIdeaContent());

/**
 * The reason words are content: shown only where draft content may be shown (with the
 * prototype banner), or once a teacher has approved them.
 */
export const reasonsShowable = (allowDraftContent: boolean, c: IdeaContent = content()) =>
  allowDraftContent || releasable(c);

type ItemKey = { skillCode: string; category: string; generatorKey: string };

/** The choices for a check-up question, or null when its content does not flag askReason. */
export function checkupReasonChoices(item: ItemKey, c: IdeaContent = content()) {
  const flagged = c.reasons.checkup.items.find(
    (i) =>
      i.askReason &&
      i.skill === item.skillCode &&
      i.category === item.category &&
      i.generator === item.generatorKey,
  );
  return flagged ? flagged.choices : null;
}

export type ReasonChoice = { code: ReasonCode; label: string };

/** The choices as the child reads them, in the session's language. */
export function reasonChoiceLabels(
  codes: readonly ReasonCode[],
  language: "en" | "af",
  c: IdeaContent = content(),
): ReasonChoice[] {
  return codes.map((code) => ({ code, label: c.reasons.words[code]![language] }));
}

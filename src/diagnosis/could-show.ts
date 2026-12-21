/**
 * Which mix-ups ONE answered question could have shown (maintenance fix, founder approval
 * 21 December 2026).
 *
 * A question form (generator) lists every mix-up it can reveal (`reveals`), but a particular
 * question made from it may not: with some numbers the mix-up's answer equals the right answer,
 * clashes with another mix-up, or is not offered as a choice (for example "is 1/4 + 1/3 more
 * or less than one?", where "adds tops and bottoms" gives the right answer). A right answer to
 * such a question says nothing about that mix-up, so it must not count towards "grown out of".
 *
 * The check-up stores every question exactly as made in its session plan (plan.items, by
 * position), with its predicted wrong answers (`q.wrong`). This reads them. If the stored
 * question cannot be found, or does not match the answer's record, the question is treated as
 * able to show nothing: a right answer is never counted without proof that it could have shown
 * the mix-up.
 */
import { GENERATORS, isGeneratorKey } from "./generators";

type StoredItem = { generatorKey?: unknown; q?: { wrong?: unknown; answer?: unknown } };

export function questionCouldShow(
  plan: unknown,
  questionIndex: number,
  generatorKey: string,
  shownAnswer?: unknown,
): string[] {
  if (!isGeneratorKey(generatorKey)) return [];
  const items = (plan as { items?: unknown } | null)?.items;
  if (!Array.isArray(items)) return [];
  const item = items[questionIndex] as StoredItem | undefined;
  if (!item || item.generatorKey !== generatorKey) return [];
  const q = item.q;
  if (!q || typeof q.wrong !== "object" || q.wrong === null) return [];
  // The record of what was shown must name the same right answer as the stored question.
  if (shownAnswer !== undefined && shownAnswer !== q.answer) return [];
  const reveals = GENERATORS[generatorKey].reveals as readonly string[];
  const codes = Object.values(q.wrong as Record<string, unknown>).filter(
    (c): c is string => typeof c === "string" && reveals.includes(c),
  );
  return [...new Set(codes)];
}

/**
 * Every check-up question kind the app knows: the frozen fraction kinds (generators.ts, part of
 * the 2026-12-20 DX freeze, never changed) plus the Grade 6 decimals kinds (generators-d.ts, D2,
 * DRAFT). New subject packs add their kinds HERE, never to the frozen file.
 *
 * Marking needs no registry: markDx (generators.ts) marks any DxQuestion by its type.
 */
import type { Messages } from "@/i18n";
import type { Rng } from "@/practice/numbers";
import {
  checkGeneratorParams,
  GENERATORS,
  generateDx,
  isGeneratorKey,
  type DxQuestion,
  type Misconception,
} from "./generators";
import { D_GENERATORS } from "./generators-d";

export type DKey = keyof typeof D_GENERATORS;
export type AnyGeneratorKey = keyof typeof GENERATORS | DKey;

export function isDKey(key: string): key is DKey {
  return Object.hasOwn(D_GENERATORS, key) && !isGeneratorKey(key);
}

export function isAnyGeneratorKey(key: string): key is AnyGeneratorKey {
  return isGeneratorKey(key) || isDKey(key);
}

/** The mix-ups a question kind can show (none for the decimals kinds). */
export function revealsOf(key: string): readonly Misconception[] {
  if (isGeneratorKey(key)) return GENERATORS[key].reveals;
  if (isDKey(key)) return D_GENERATORS[key].reveals;
  return [];
}

export function checkAnyParams(key: string, params: unknown) {
  if (!isDKey(key)) return checkGeneratorParams(key, params);
  const r = D_GENERATORS[key].params.safeParse(params);
  return r.success ? { ok: true as const } : { ok: false as const, error: r.error.message };
}

export function generateAny(key: string, params: unknown, rng: Rng, m: Messages): DxQuestion {
  if (!isDKey(key)) return generateDx(key, params, rng, m);
  const g = D_GENERATORS[key];
  // Each generator checks its own settings; the cast is safe after parsing.
  const p = g.params.parse(params) as never;
  return (g.generate as (p: never, rng: Rng, m: Messages) => DxQuestion)(p, rng, m);
}

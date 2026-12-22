/**
 * Every check-up question kind the app knows: the frozen fraction kinds (generators.ts, part of
 * the 2026-12-20 DX freeze, never changed) plus the DRAFT kinds of the demonstration packs: Grade 6
 * decimals (generators-d.ts, D2), Grade 7 calculations (generators-d3.ts, D3) and Grade 2 tens and
 * ones (generators-d1.ts, D1). New subject packs add their kinds HERE, never to the frozen file.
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
import { D_GENERATORS as D2_GENERATORS } from "./generators-d";
import { D1_GENERATORS } from "./generators-d1";
import { D3_GENERATORS } from "./generators-d3";

/** Every draft demonstration kind (a key is never in two packs: checked by the tests). */
export const D_GENERATORS = { ...D2_GENERATORS, ...D3_GENERATORS, ...D1_GENERATORS };

export type DKey = keyof typeof D_GENERATORS;
export type AnyGeneratorKey = keyof typeof GENERATORS | DKey;

export function isDKey(key: string): key is DKey {
  return Object.hasOwn(D_GENERATORS, key) && !isGeneratorKey(key);
}

export function isAnyGeneratorKey(key: string): key is AnyGeneratorKey {
  return isGeneratorKey(key) || isDKey(key);
}

/** The mix-ups a question kind can show (none for the demonstration kinds). */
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

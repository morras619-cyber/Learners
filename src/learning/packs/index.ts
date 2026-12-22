/**
 * Every subject pack the shared teaching engine can use: Grade 6 fractions, and the skill-gap
 * packs of the demonstrations D2 (Grade 6 decimals), D3 (Grade 7 calculations) and D1 (Grade 2
 * tens and ones), all DRAFT: engine v4.4 only, so local and preview only. Other
 * subjects and grades keep the app's existing practice until a pack is built, tested and
 * approved.
 */
import type { SubjectPack } from "@/learning/engine/pack";
import { grade6Decimals } from "./grade6-decimals";
import { grade6Fractions } from "./grade6-fractions";
import { grade2PlaceValue } from "./grade2-place-value";
import { grade7Operations } from "./grade7-operations";

export const PACKS: readonly SubjectPack[] = [
  grade6Fractions,
  grade6Decimals,
  grade7Operations,
  grade2PlaceValue,
];

/** The pack that teaches a skill, or null (the skill keeps the existing practice). */
export function packFor(skillKey: string): SubjectPack | null {
  return PACKS.find((p) => p.covers(skillKey)) ?? null;
}

export function packByKey(key: string): SubjectPack | null {
  return PACKS.find((p) => p.key === key) ?? null;
}

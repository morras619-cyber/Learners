/**
 * Every subject pack the shared teaching engine can use: Grade 6 fractions, and the Grade 6
 * decimals skill-gap pack (D2, DRAFT: engine v4.4 only, so local and preview only). Other
 * subjects and grades keep the app's existing practice until a pack is built, tested and
 * approved.
 */
import type { SubjectPack } from "@/learning/engine/pack";
import { grade6Decimals } from "./grade6-decimals";
import { grade6Fractions } from "./grade6-fractions";

export const PACKS: readonly SubjectPack[] = [grade6Fractions, grade6Decimals];

/** The pack that teaches a skill, or null (the skill keeps the existing practice). */
export function packFor(skillKey: string): SubjectPack | null {
  return PACKS.find((p) => p.covers(skillKey)) ?? null;
}

export function packByKey(key: string): SubjectPack | null {
  return PACKS.find((p) => p.key === key) ?? null;
}

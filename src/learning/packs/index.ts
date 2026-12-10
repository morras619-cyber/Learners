/**
 * Every subject pack the shared teaching engine can use. ONLY Grade 6 fractions exists and is
 * tested; other subjects and grades keep the app's existing practice until a pack is built,
 * tested and approved.
 */
import type { SubjectPack } from "@/learning/engine/pack";
import { grade6Fractions } from "./grade6-fractions";

export const PACKS: readonly SubjectPack[] = [grade6Fractions];

/** The pack that teaches a skill, or null (the skill keeps the existing practice). */
export function packFor(skillKey: string): SubjectPack | null {
  return PACKS.find((p) => p.covers(skillKey)) ?? null;
}

export function packByKey(key: string): SubjectPack | null {
  return PACKS.find((p) => p.key === key) ?? null;
}

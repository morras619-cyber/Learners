/**
 * Every subject pack the shared teaching engine can use: Grade 6 fractions, and the skill-gap
 * packs built from the journey files (data/journeys/*.json, src/learning/journeys/load.ts): the
 * demonstrations D2 (Grade 6 decimals), D3 (Grade 7 calculations) and D1 (Grade 2 tens and
 * ones), then the Term 1 batch, all DRAFT: engine v4.4 only, so local and preview only. Other
 * subjects and grades keep the app's existing practice until a pack is built, tested and
 * approved.
 */
import type { SubjectPack } from "@/learning/engine/pack";
import { JOURNEYS } from "@/learning/journeys/load";
import { grade6Fractions } from "./grade6-fractions";

export const PACKS: readonly SubjectPack[] = [grade6Fractions, ...JOURNEYS.map((j) => j.pack)];

/** The pack that teaches a skill, or null (the skill keeps the existing practice). */
export function packFor(skillKey: string): SubjectPack | null {
  return PACKS.find((p) => p.covers(skillKey)) ?? null;
}

export function packByKey(key: string): SubjectPack | null {
  return PACKS.find((p) => p.key === key) ?? null;
}

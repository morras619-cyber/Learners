/**
 * What the Learning Brain may speak about, for one grade and topic (#6, UEI2): the one place that
 * answers it, for every subject. The areas themselves are data (brain-areas.ts). Anything not
 * registered, or registered behind the switch while that is off, is "unsupported", and then every
 * reader does exactly what it did before the register existed.
 */
import type { Db } from "@/db/client";
import { getConfig } from "@/lib/config";
import { BRAIN_AREAS, type BrainArea } from "./brain-areas";

export type SupportedScope = {
  state: "supported";
  topicCode: string;
  coverage: BrainArea["coverage"];
  /** The skills covered; null for a whole topic: every skill it has. */
  skills: readonly string[] | null;
  /** The objectives each skill covers, by skill code, from the stored links. */
  objectives: ReadonlyMap<string, readonly string[]>;
  mixUps: boolean;
  needsSwitch: boolean;
};
export type BrainScope =
  | SupportedScope
  | { state: "unsupported"; reason: "not_registered" | "other_version" | "no_skill" };

/** The registered areas of a grade that are open now. No query: most grades have none. */
export const openAreas = (gradeNumber: number): BrainArea[] =>
  BRAIN_AREAS.filter(
    (a) => a.grade === gradeNumber && (!a.needsSwitch || getConfig().ueiPilot === true),
  );

export async function brainScope(
  db: Db,
  gradeNumber: number,
  topicId: string,
): Promise<BrainScope> {
  const areas = openAreas(gradeNumber);
  if (areas.length === 0) return { state: "unsupported", reason: "not_registered" };
  const topic = await db.topic.findUnique({
    where: { id: topicId },
    select: {
      code: true,
      grade: { select: { number: true } },
      curriculumVersion: { select: { name: true } },
      diagnosticSkills: {
        where: { kind: "target" },
        select: { code: true, objectives: { select: { objectiveId: true } } },
      },
    },
  });
  const area = areas.find((a) => a.topicCode === topic?.code && a.grade === topic.grade.number);
  if (!topic || !area) return { state: "unsupported", reason: "not_registered" };
  if (area.versions && !area.versions.includes(topic.curriculumVersion.name))
    return { state: "unsupported", reason: "other_version" };
  const skills = area.coverage === "named_objectives" ? area.skills : null;
  const covered = topic.diagnosticSkills.filter((s) => !skills || skills.includes(s.code));
  if (covered.length === 0) return { state: "unsupported", reason: "no_skill" };
  return {
    state: "supported",
    topicCode: area.topicCode,
    coverage: area.coverage,
    skills,
    objectives: new Map(covered.map((s) => [s.code, s.objectives.map((o) => o.objectiveId)])),
    mixUps: area.mixUps,
    needsSwitch: area.needsSwitch,
  };
}

/**
 * THE GENERIC JOURNEY LOADER: one journey file (schema.ts) becomes
 *
 *   1. the check-up content the database imports (the DiagnosticFile shape of
 *      src/diagnosis/import.ts: skills, question kinds, lesson rows in English and Afrikaans);
 *   2. the subject pack (the shared skill-gap pack, skill-gap-pack.ts: decision 268 skill gaps
 *      only, engine v4.4, typed question in every check, step back only with two lessons,
 *      transfer only for tagged kinds);
 *   3. the question kinds (template forms, forms.ts, registered in src/diagnosis/registry.ts).
 *
 * Nothing here decides anything about a child: the engine's rules are unchanged. The D1-D3
 * packs were hand-written before this format; journeys.equivalence.test.ts shows the files give
 * the same content, questions, pack decisions and journeys for fixed seeds.
 */
import type { DiagnosticFile } from "@/diagnosis/import";
import { skillGapPack, type SkillGapPack } from "@/learning/packs/skill-gap-pack";
import { RAW_JOURNEYS } from "./files";
import { JourneyFileSchema, type JourneyFile } from "./schema";

/** The check-up content file for one journey, as the importer reads it. */
export function toDiagnosticFile(j: JourneyFile): DiagnosticFile {
  return {
    curriculumVersion: j.curriculumVersion,
    topicCode: j.topicCode,
    note: j.note,
    skills: j.skills.map((s) => {
      const skill: Partial<typeof s> = { ...s };
      delete skill.source;
      delete skill.range;
      delete skill.transfer;
      return skill as Omit<typeof s, "source" | "range" | "transfer">;
    }),
    misconceptions: [],
    items: j.forms.map((f) => ({
      skill: f.skill,
      category: f.category,
      objectiveCode: f.objectiveCode,
      generator: f.generator ?? f.id,
      // A template form's settings live in the file's form, not in the check-up row.
      params: f.generator ? f.params : {},
      use: f.use,
    })),
    lessons: j.lessons.flatMap((l) =>
      (["en", "af"] as const).map((language) => ({
        skill: l.skill,
        language,
        explanation: l.explanation,
        steps: l.screens.map((s) => {
          const visual = language === "af" && s.pictureAf ? s.pictureAf : s.picture;
          return visual ? { text: s[language], visual } : { text: s[language] };
        }),
      })),
    ),
  };
}

/** The transfer tags of a journey, per skill (decisions 270 and 273). */
export function transferTags(j: JourneyFile) {
  return Object.fromEntries(
    j.skills.filter((s) => s.transfer.length > 0).map((s) => [s.code, s.transfer]),
  );
}

export type Journey = {
  file: JourneyFile;
  /** The check-up content the database imports. */
  diagnostics: DiagnosticFile;
  pack: SkillGapPack;
  /** Where the file is, from the repository root. */
  path: string;
};

export function loadJourney(raw: unknown): Journey {
  const parsed = JourneyFileSchema.safeParse(raw);
  if (!parsed.success) throw new Error(`journey file: ${parsed.error.message}`);
  const file = parsed.data;
  const diagnostics = toDiagnosticFile(file);
  return {
    file,
    diagnostics,
    path: `data/journeys/${file.pack.key}.json`,
    pack: skillGapPack({
      key: file.pack.key,
      label: file.pack.label,
      grades: file.pack.grades,
      poolVersion: file.pack.poolVersion,
      file: diagnostics,
      transferTags: transferTags(file),
    }),
  };
}

/** Every journey the app knows, in load order. */
export const JOURNEYS: readonly Journey[] = RAW_JOURNEYS.map(loadJourney);

export function journeyByKey(key: string): Journey {
  const j = JOURNEYS.find((x) => x.file.pack.key === key);
  if (!j) throw new Error(`no journey ${key}`);
  return j;
}

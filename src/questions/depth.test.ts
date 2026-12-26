/**
 * Depth guard (CF-5, founder 11 December 2026): every objective that can be practised in the app
 * has at least DEPTH_PER_OBJECTIVE different tap questions, so the app can re-check a child with
 * fresh questions instead of repeating the same ones.
 *
 * Counted per subject and grade that has a tap question file, against the topic maps themselves
 * (the files the database is loaded from), so this runs without a database. An objective is
 * skipped when its question file lists it as "classroom only". Maths is not counted here: its
 * questions come from templates (data/curriculum/*_question_templates.json).
 *
 * Also guards the founder's Afrikaans rule: "Hoekom", never "Waarom", for "why".
 */
import { describe, expect, it } from "vitest";
import { readTopicMap } from "@/curriculum/topic-map";
import { questionFiles, TOPIC_MAPS } from "@/db/seed";
import { readQuestionFile } from "./import";
import { readWrittenFile, writtenFiles } from "./import-written";

export const DEPTH_PER_OBJECTIVE = 8;

/**
 * Objectives allowed below DEPTH_PER_OBJECTIVE for now, each waiting on a named decision.
 * Remove a line as soon as the decision is made.
 */
const WAITING: Record<string, string> = {
  "TECH-G7-T3-06-02":
    "Peer evaluation of a team's own project and presentation: teacher to decide whether it " +
    "becomes classroom only (open questions, row 174).",
};

async function objectivesBySubjectGrade(): Promise<Map<string, string[]>> {
  const out = new Map<string, string[]>();
  for (const path of TOPIC_MAPS) {
    if (path.includes("_maths_")) continue;
    const map = await readTopicMap(path);
    const key = `${map.source.subject_code}|${map.source.grade}`;
    out.set(key, [...(out.get(key) ?? []), ...map.objectives.map((o) => o.code)]);
  }
  return out;
}

describe(`every app-assessable objective has at least ${DEPTH_PER_OBJECTIVE} tap questions`, () => {
  const objectivesPromise = objectivesBySubjectGrade();

  it.each(questionFiles())(
    "%s",
    async (path) => {
      const objectives = await objectivesPromise;
      const file = readQuestionFile(path);
      const codes = objectives.get(`${file.subject}|${file.grade}`) ?? [];
      const classroomOnly = new Set(file.classroomOnly.map((c) => c.objective));
      const counts = new Map<string, number>();
      for (const q of file.questions) counts.set(q.objective, (counts.get(q.objective) ?? 0) + 1);
      const short = codes
        .filter((c) => !classroomOnly.has(c) && !(c in WAITING))
        .filter((c) => (counts.get(c) ?? 0) < DEPTH_PER_OBJECTIVE)
        .map((c) => `${c}: ${counts.get(c) ?? 0}`);
      expect(short).toEqual([]);
    },
    120_000,
  );

  it("only lists objectives that are still short, so the waiting list stays honest", () => {
    const stillShort: string[] = [];
    for (const path of questionFiles()) {
      const file = readQuestionFile(path);
      for (const code of Object.keys(WAITING)) {
        const n = file.questions.filter((q) => q.objective === code).length;
        if (n > 0 && n < DEPTH_PER_OBJECTIVE) stillShort.push(code);
      }
    }
    expect(stillShort.sort()).toEqual(Object.keys(WAITING).sort());
  });
});

describe("Afrikaans questions say Hoekom, never Waarom", () => {
  it.each(questionFiles())("%s", (path) => {
    const text = JSON.stringify(readQuestionFile(path));
    expect(text.match(/\bWaarom\b/g) ?? []).toEqual([]);
  });

  it.each(writtenFiles())("%s", (path) => {
    const text = JSON.stringify(readWrittenFile(path).file);
    expect(text.match(/\bWaarom\b/g) ?? []).toEqual([]);
  });
});

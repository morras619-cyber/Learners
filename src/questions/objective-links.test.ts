/**
 * Accuracy guard (curriculum audit, step 2): every hand-written question practises an objective
 * that really is in its own grade's and subject's curriculum plan. A Grade 3 file can never
 * point at a Grade 7 objective, or at a code that is in no plan at all (a typing slip).
 *
 * The code is checked against the topic maps themselves (data/curriculum/*_topic_map.xlsx), the
 * same files the database is loaded from, so this runs without a database.
 */
import { describe, expect, it } from "vitest";
import { readTopicMap } from "@/curriculum/topic-map";
import { questionFiles, TOPIC_MAPS } from "@/db/seed";
import { readQuestionFile } from "./import";
import { readWrittenFile, writtenFiles } from "./import-written";

type Home = { subject: string; grade: number; map: string };

async function objectiveHomes(): Promise<Map<string, Home[]>> {
  const homes = new Map<string, Home[]>();
  for (const path of TOPIC_MAPS) {
    const map = await readTopicMap(path);
    for (const o of map.objectives) {
      const list = homes.get(o.code) ?? [];
      list.push({ subject: map.source.subject_code, grade: map.source.grade, map: path });
      homes.set(o.code, list);
    }
  }
  return homes;
}

const where = (homes: Home[] | undefined) =>
  homes ? homes.map((h) => `${h.subject} Grade ${h.grade}`).join(", ") : "no plan";

describe("every question practises an objective of its own grade and subject", () => {
  const homesPromise = objectiveHomes();

  it("reads every topic map", async () => {
    const homes = await homesPromise;
    expect(homes.size).toBeGreaterThan(1000);
  }, 120_000);

  it.each(questionFiles())("%s", async (path) => {
    const homes = await homesPromise;
    const file = readQuestionFile(path);
    const wrong: string[] = [];
    const objectives = [
      ...file.questions.map((q) => [q.id, q.objective] as const),
      ...file.classroomOnly.map((c) => ["classroom only", c.objective] as const),
    ];
    for (const [id, code] of objectives) {
      const h = homes.get(code);
      if (!h?.some((x) => x.subject === file.subject && x.grade === file.grade)) {
        wrong.push(`${id}: ${code} is in ${where(h)}, not ${file.subject} Grade ${file.grade}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it.each(writtenFiles())("%s", async (path) => {
    const homes = await homesPromise;
    const { file } = readWrittenFile(path);
    const wrong: string[] = [];
    for (const q of file.questions) {
      const h = homes.get(q.objective);
      if (!h?.some((x) => x.subject === file.subject && x.grade === file.grade)) {
        wrong.push(
          `${q.id}: ${q.objective} is in ${where(h)}, not ${file.subject} Grade ${file.grade}`,
        );
      }
    }
    expect(wrong).toEqual([]);
  });
});

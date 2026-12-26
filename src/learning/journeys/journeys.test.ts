/**
 * Every journey file passes the validator (validate.ts) and the curriculum checks against the
 * ATP topic maps; every file in data/journeys is loaded; the template kinds are reproducible
 * and give real choice and typed questions the check-up can mark. Passing says the files follow
 * the rules; it says nothing about whether the teaching works (teacher review, real children).
 */
import { readdirSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { readTopicMap, type TopicMap } from "@/curriculum/topic-map";
import { markDx } from "@/diagnosis/generators";
import { checkDiagnosticFile } from "@/diagnosis/import";
import { generateAny, isAnyGeneratorKey, revealsOf } from "@/diagnosis/registry";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { JOURNEY_FILES } from "@/db/seed";
import { packByKey } from "@/learning/packs";
import { JOURNEYS } from "./load";
import { checkCurriculum, validateJourney } from "./validate";

const MAPS = [
  "grade1_maths_2023-24",
  "grade2_maths_2023-24",
  "grade3_maths_2023-24",
  "grade4_maths_2026",
  "grade5_maths_2026",
  "grade6_maths_2023-24",
  "grade7_maths_2023-24",
].map((f) => `data/curriculum/${f}_atp_topic_map.xlsx`);
let maps: TopicMap[] = [];
beforeAll(async () => {
  maps = await Promise.all(MAPS.map(readTopicMap));
});

describe("journey files", () => {
  it("every file in data/journeys is loaded, seeded and registered as a pack", () => {
    const files = readdirSync("data/journeys").filter((f) => f.endsWith(".json"));
    expect(JOURNEYS.map((j) => `${j.file.pack.key}.json`).sort()).toEqual(files.sort());
    expect(JOURNEY_FILES.length).toBe(files.length);
    for (const j of JOURNEYS) expect(packByKey(j.file.pack.key)).toBe(j.pack);
  });

  it.each(JOURNEYS.map((j) => [j.file.pack.key, j] as const))(
    "%s passes the validator",
    (_, j) => {
      expect(validateJourney(j, JOURNEYS)).toEqual([]);
    },
    120_000,
  );

  // The content import refuses a file that breaks these rules, and with it the whole import.
  it.each(JOURNEYS.map((j) => [j.file.pack.key, j] as const))(
    "%s can be imported: enough re-check kinds, every mix-up described",
    (_, j) => {
      expect(() => checkDiagnosticFile(j.diagnostics)).not.toThrow();
    },
  );

  it.each(JOURNEYS.map((j) => [j.file.pack.key, j] as const))(
    "%s: topic, objectives, pages and words are the ATP topic map's",
    (_, j) => {
      expect(checkCurriculum(j, maps)).toEqual([]);
    },
  );

  it("every template kind is reproducible, markable, and credits no mix-up", () => {
    for (const j of JOURNEYS)
      for (const f of j.file.forms.filter((x) => x.template)) {
        expect(isAnyGeneratorKey(f.id)).toBe(true);
        expect(revealsOf(f.id)).toEqual([]);
        for (let seed = 1; seed <= 30; seed++)
          for (const lang of ["en", "af"] as const) {
            const q = generateAny(f.id, {}, seededRng(seed), messagesFor(lang));
            expect(generateAny(f.id, {}, seededRng(seed), messagesFor(lang))).toEqual(q);
            expect(q.wrong).toEqual({});
            expect(q.hint).toBe(f.hint![lang]);
            expect(markDx(q, q.answer)).toMatchObject({ ok: true, correct: true });
          }
      }
  });
});

/**
 * Depth guard for Maths (#30), the partner of src/questions/depth.test.ts: every objective with
 * practice questions can ask at least 8 different ones, so a child is re-checked with a fresh
 * question. A question is different when its words, picture or answer are: the same
 * picture with other wrong choices is the same question.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { LEVELS, paramsForLevel } from "../levels";
import { seededRng } from "../numbers";
import { generateQuestion } from "../templates";

const DEPTH = 8;

/** The objective itself has no more to ask with these question kinds. Never padded. */
const FEW: Record<string, string> = {
  "G1-T1-08-01": "adding and subtracting up to 3 (the ATP's own limit)",
  "G1-T2-08-03": "repeated addition up to 10, in groups of 2, 3 and 5",
  "G2-T1-14-01": "naming four solids",
  "G3-T1-15-01": "naming six solids",
  "G4-T2-06-01": "naming four solids",
  "G4-T2-06-02": "the faces of three solids",
  "G4-T3-03-06": "the possible outcomes of a coin, a dice and spinners",
  "G5-T3-02-01": "naming six solids",
  "G5-T3-02-02": "faces, edges and vertices of two solids",
  "G5-T3-02-03": "the faces of five solids",
  "G5-T3-03-08": "the possible outcomes of a coin, a dice and spinners",
  "G6-T3-05-01": "naming four solids",
  "G6-T3-05-02": "faces, edges and vertices of two solids",
};

type Link = { objectiveCode: string; templateKey: string; params: unknown };
const links = readdirSync("data/curriculum")
  .filter((f) => f.endsWith("_maths_question_templates.json"))
  .flatMap(
    (f) =>
      (JSON.parse(readFileSync(`data/curriculum/${f}`, "utf8")) as { questions: Link[] }).questions,
  );

function different(own: Link[]): number {
  const seen = new Set<string>();
  for (const { templateKey, params } of own)
    for (const level of LEVELS)
      for (let seed = 1; seed <= 90 && seen.size < DEPTH; seed++) {
        const q = generateQuestion(
          templateKey,
          paramsForLevel(templateKey, params, level),
          seededRng(seed * 31 + level),
          messagesFor("en"),
        );
        seen.add(JSON.stringify([q.prompt, q.visual ?? null, q.answer]));
      }
  return seen.size;
}

describe(`every Maths objective can ask at least ${DEPTH} different questions`, () => {
  it("except the few listed with their reason, and no more than those", () => {
    const by = Map.groupBy(links, (l) => l.objectiveCode);
    const short = [...by].filter(([, own]) => different(own) < DEPTH).map(([code]) => code);
    expect(by.size).toBeGreaterThan(850);
    expect(short.sort()).toEqual(Object.keys(FEW).sort());
  }, 120_000);
});

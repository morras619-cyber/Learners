/**
 * MIF2: runs the held-out synthetic cases (data/simulation/difficulty/heldout-cases-1.json)
 * once against the reader and reports agreement. The cases were written by a separate AI agent
 * against an EARLIER contract; their old outcome names are mapped to the reader's stages below.
 * Reported honestly, including that the reader was redesigned after that agent's critiques
 * (contamination): this is a check, not an independent validation. Simulation only; it lives in
 * scripts/ so no app code refers to simulation data.
 *
 * Usage: npx tsx --tsconfig tsconfig.json scripts/review/difficulty-heldout-set1.ts
 */
import { readFileSync } from "node:fs";
import { readAcross } from "@/teaching/difficulty/across";
import type { Observation, Reading } from "@/teaching/difficulty/hypotheses";
import { readTaxonomy } from "@/teaching/difficulty/taxonomy";

type Case = {
  id: string;
  grade?: number;
  observations: {
    day: number;
    probeId: string;
    questionKey: string;
    response: string;
    facts: Observation["facts"];
  }[];
  expected: Record<string, { status: string }>;
  contractMayBeWrong?: boolean;
};

/** Old outcome name -> does this reading agree? */
function agrees(old: string, r: Reading): boolean {
  switch (old) {
    case "likely":
      return r.stage === "likely" || r.stage === "persistent";
    case "grown out of":
      return r.stage === "resolved";
    case "not supported":
      return r.stage === "not supported";
    case "possible":
      return r.stage === "possible";
    case "cannot tell apart yet":
      return r.stage === "possible" && r.notRuledOut.some((k) => k !== "isolated-error");
    case "mixed: no conclusion":
      return (r.stage === "possible" || r.stage === "no conclusion") && r.conflicting;
    case "not enough evidence":
      return r.stage === "no conclusion" || r.stage === "possible";
    default:
      return false;
  }
}

function runHeldOut(path = "data/simulation/difficulty/heldout-cases-1.json") {
  const t = readTaxonomy();
  const cases = (JSON.parse(readFileSync(path, "utf8")) as { cases: Case[] }).cases;
  return cases.flatMap((c) => {
    const obs: Observation[] = c.observations.map((o, i) => ({
      at: new Date(Date.UTC(2026, 10, o.day, 7, 0, i)),
      probeId: o.probeId,
      questionKey: o.questionKey,
      response: o.response,
      facts: o.facts,
    }));
    const { readings } = readAcross(t, obs, c.grade);
    return Object.entries(c.expected).map(([id, e]) => {
      const r = readings.find((x) => x.difficultyId === id)!;
      return {
        case: c.id,
        difficulty: id,
        expected: e.status,
        got: r.stage,
        conflicting: r.conflicting,
        notRuledOut: r.notRuledOut,
        agrees: agrees(e.status, r),
        contractMayBeWrong: Boolean(c.contractMayBeWrong),
      };
    });
  });
}

const r = runHeldOut();
for (const x of r)
  console.log(
    x.agrees ? "AGREE " : "DIFFER",
    x.case,
    x.difficulty,
    "expected:",
    x.expected,
    "got:",
    x.got,
    x.conflicting ? "(conflicting)" : "",
    x.notRuledOut.join(","),
    x.contractMayBeWrong ? "[case flags contract]" : "",
  );
console.log(r.filter((x) => x.agrees).length, "/", r.length);

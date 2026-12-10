/**
 * Version 4 is kept exactly as it was frozen for its one run on hidden set teach-4
 * (founder, 10 December 2026). A later version goes in its own file. Simulation only.
 */
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { fingerprint } from "@/simulation/frozen/manifest";

it("version 4 and the files it was frozen with are unchanged since the teach-4 run", () => {
  const run = JSON.parse(readFileSync("data/simulation/hidden/teach-4-run.json", "utf8"));
  for (const f of ["engine-v4.ts", "engine-v3.ts", "engine.ts", "learner.ts", "questions.ts"])
    expect(fingerprint(`src/simulation/teach/${f}`), f).toBe(run.engineFiles[f]);
});

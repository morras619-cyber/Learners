/**
 * Version 3 is preserved exactly as it was frozen for its one run on hidden set teach-3
 * (founder, 10 December 2026: "Preserve version 3 and all teach-3 results unchanged").
 * Later versions live in their own files; if this test fails, version 3 or something it relies
 * on has changed. Simulation only.
 */
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { fingerprint } from "@/simulation/frozen/manifest";
import { devPopulation, DEV_SEEDS } from "./population";
import { runOne } from "./evaluate";

it("version 3 and the files it was frozen with are unchanged since the teach-3 run", () => {
  const run = JSON.parse(readFileSync("data/simulation/hidden/teach-3-run.json", "utf8"));
  for (const f of ["engine-v3.ts", "learner.ts", "questions.ts"])
    expect(fingerprint(`src/simulation/teach/${f}`), f).toBe(run.engineFiles[f]);
});

it("version 3 makes the same decisions on the development learners", async () => {
  const lines = devPopulation().flatMap((p) =>
    DEV_SEEDS.map((s) => {
      const e = runOne(p, s, { version: 3 }).engine;
      return [
        p.id,
        s,
        e.worked ?? "-",
        e.verifiedDay ?? "-",
        e.referred ? `referred@${e.referred.day}` : "-",
        e.notYetConfirmed ? "not-yet" : "-",
        e.laterChecks.map((c) => `${c.day}:${c.shown ? "y" : "n"}`).join(",") || "-",
        e.retaught ? "retaught" : "-",
        e.questions,
      ].join(" ");
    }),
  );
  await expect(lines.join("\n") + "\n").toMatchFileSnapshot("./__lock__/engine-v3.txt");
}, 120_000);

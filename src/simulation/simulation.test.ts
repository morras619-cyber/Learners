/**
 * The synthetic learner simulation (S1) as a whole: its boundaries, the Stage 22 equivalent-values
 * regression, the baseline of known failures, the report, and the mutation tests.
 *
 * A failure here means Learners' behaviour (or the simulation) changed. Never change an
 * expectation or a Learners rule to make it pass: report it to the founder (9 December 2026).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { format, resolveConfig } from "prettier";
import { beforeAll, describe, expect, it } from "vitest";
import { MISCONCEPTIONS, generateDx, markDx } from "@/diagnosis/generators";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import baseline from "../../data/simulation/baseline.json";
import { CHECK_IDS, EXPECTATIONS, evaluate, fingerprints, type Checked } from "./evaluate/evaluate";
import { lower, otherForms, readValue, writeUsual } from "./learner/arith";
import { hardCombinations, population, typicalLearners } from "./learner/population";
import { BELIEFS } from "./learner/profile";
import { MUTANTS } from "./mutants";
import { buildReport } from "./report/report";
import { runAll, runOne, type LearnerRun } from "./run";
import { pilotItems, simQuestionKey } from "./sut/fractions";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}
const source = (dir: string) =>
  files(dir).filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f));
/** Value imports only ("import type" is erased and cannot run the code). */
const valueImports = (file: string) =>
  [...readFileSync(file, "utf8").matchAll(/^import (?!type )[^;]*?from "([^"]+)";/gm)].map(
    (m) => m[1],
  );

describe("boundaries (the four parts stay apart)", () => {
  it("the learner never imports the Learners code it is tested against, or the evaluator", () => {
    for (const f of source("src/simulation/learner")) {
      for (const imp of valueImports(f)) {
        expect(
          imp.startsWith("@/") || /\.\.\/(sut|evaluate|report|run)/.test(imp),
          `${f} imports ${imp}`,
        ).toBe(false);
      }
    }
  });

  it("the evaluator never imports Learners' diagnosis, learning or practice code", () => {
    for (const f of source("src/simulation/evaluate")) {
      for (const imp of valueImports(f)) {
        expect(/^@\/(learning|diagnosis|practice)|\.\.\/sut/.test(imp), `${f} imports ${imp}`).toBe(
          false,
        );
      }
    }
  });

  it("the simulation never touches the database, settings, the network or outside services", () => {
    for (const f of [...source("src/simulation"), "scripts/review/simulation-report.ts"]) {
      const text = readFileSync(f, "utf8");
      for (const bad of [
        "@/db",
        "prisma",
        "process.env",
        "fetch(",
        "http://",
        "https://",
        "@anthropic",
        "openai",
      ]) {
        expect(text.includes(bad), `${f} contains ${bad}`).toBe(false);
      }
    }
  });

  it("no app page, component or library outside the simulation imports it", () => {
    const outside = source("src").filter((f) => !f.startsWith(join("src", "simulation")));
    for (const f of outside) {
      expect(readFileSync(f, "utf8").includes("simulation/"), f).toBe(false);
    }
  });

  it("uses the same 'seen before' question key as Learners (src/learning/fractions-brain.ts)", () => {
    const real = readFileSync("src/learning/fractions-brain.ts", "utf8");
    expect(real).toContain(
      "s.generatorKey ?? null,\n    s.prompt ?? null,\n    s.choices ?? null,\n    s.correctAnswer ?? null,",
    );
    const item = pilotItems()[0];
    const q = generateDx(item.generator, item.params, seededRng(1), messagesFor("en"));
    expect(simQuestionKey(item.generator, q)).toBe(
      JSON.stringify([
        item.generator,
        q.prompt,
        q.type === "multiple_choice" ? q.choices : null,
        q.answer,
      ]),
    );
  });
});

describe("expectations file", () => {
  it("every expectation has a check and an evidence class; every check has an expectation", () => {
    const ids = EXPECTATIONS.expectations.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of EXPECTATIONS.expectations) {
      expect(Object.keys(EXPECTATIONS.evidenceClasses)).toContain(e.evidenceClass);
      expect(e.source.length).toBeGreaterThan(10);
      if (e.id !== "E10") expect(CHECK_IDS).toContain(e.id);
    }
    for (const id of CHECK_IDS) expect(ids).toContain(id);
  });

  it("every simulated belief maps to mix-up codes that exist in Learners", () => {
    const codes = EXPECTATIONS.beliefCodes as unknown as Record<string, string[]>;
    for (const b of BELIEFS) {
      expect(codes[b]?.length, b).toBeGreaterThan(0);
      for (const c of codes[b]) expect(MISCONCEPTIONS as readonly string[]).toContain(c);
    }
  });
});

describe("Stage 22 regression: the same amount written another way", () => {
  it("is marked right on every typed fraction question, except the two that ask for one form", () => {
    const en = messagesFor("en");
    let checked = 0;
    for (const item of pilotItems()) {
      for (let seed = 1; seed <= 40; seed++) {
        const q = generateDx(item.generator, item.params, seededRng(seed), en);
        if (q.type !== "fraction") continue;
        const right = readValue(q.answer)!;
        const forms = [...otherForms(right), `${right.n * 3}/${right.d * 3}`];
        for (const f of forms) {
          const m = markDx(q, f);
          expect(m.ok, `${f}`).toBe(true);
          const isImproper = !/ /.test(f);
          const expected =
            q.form === "exact" ? f === q.answer : q.form === "noWhole" ? isImproper : true;
          expect(m.ok && m.correct, `${item.id} "${q.prompt}" answer ${q.answer}: ${f}`).toBe(
            expected,
          );
          checked++;
        }
        // The usual way of writing the right amount is always right, except "no whole number".
        const usual = markDx(q, writeUsual(right));
        if (q.form !== "noWhole")
          expect(usual.ok && usual.correct, `${item.id} ${writeUsual(right)}`).toBe(true);
      }
    }
    expect(checked).toBeGreaterThan(300);
  });

  it("'simplest form' still asks for the simplest form (open curriculum question, CAPS p.227)", () => {
    const item = pilotItems().find((i) => i.generator === "simplify")!;
    const q = generateDx(item.generator, item.params, seededRng(3), messagesFor("en"));
    const a = readValue(q.answer)!;
    expect(writeUsual(lower(a))).toBe(q.answer);
    const m = markDx(q, `${a.n * 2}/${a.d * 2}`);
    expect(m.ok && m.correct).toBe(false);
  });
});

describe("the simulation", () => {
  let runs: LearnerRun[];
  let results: Checked[];
  beforeAll(() => {
    runs = runAll();
    results = evaluate(runs);
  }, 120_000);

  it("is deterministic: the same learner and seed give the same run", () => {
    const p = population()[0];
    expect(JSON.stringify(runOne(p, 7))).toBe(JSON.stringify(runOne(p, 7)));
  });

  it("every typed answer could be marked (no answer in a form Learners cannot read)", () => {
    const bad = runs.flatMap((r) =>
      r.system.skills.flatMap((s) => s.answers.filter((a) => a.unmarkable)),
    );
    expect(bad.map((a) => `${a.prompt} -> ${a.raw}`)).toEqual([]);
  });

  it("every expectation applied to some cases (none passes by saying nothing)", () => {
    for (const r of results) expect(r.checked, r.id).toBeGreaterThan(0);
  });

  it("the known failures are exactly the baseline (npm run sim:report updates it, after the founder has seen why)", () => {
    expect(fingerprints(results)).toEqual(baseline.fingerprints);
  });

  it("the report in docs/review/simulation is up to date (npm run sim:report)", async () => {
    const path = "docs/review/simulation/fractions-report.md";
    const made = await format(buildReport(runs, results), {
      ...((await resolveConfig(path)) ?? {}),
      parser: "markdown",
    });
    expect(made).toBe(readFileSync(path, "utf8"));
  });
});

describe("mutation tests: each deliberately broken Brain is caught", () => {
  const subset = [...hardCombinations(), ...typicalLearners()];
  let real: Checked[];
  beforeAll(() => {
    real = evaluate(runAll(undefined, subset));
  }, 120_000);

  for (const m of MUTANTS) {
    it(`"${m.name}" is caught by ${m.caughtBy}`, () => {
      const broken = evaluate(runAll(m.brain, subset));
      const before = real.find((r) => r.id === m.caughtBy)!.failures.length;
      const after = broken.find((r) => r.id === m.caughtBy)!.failures.length;
      expect(
        after,
        `${m.caughtBy}: ${before} failures with the real Brain, ${after} with the broken one`,
      ).toBeGreaterThan(before);
    }, 120_000);
  }
});

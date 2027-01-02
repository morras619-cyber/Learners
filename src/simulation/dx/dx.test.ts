/**
 * The diagnostic accuracy investigation (DX): boundaries, S1 left unchanged, the evidence model's
 * promises, the confirmation question designs, the comprehension rule, the mastery arithmetic and
 * the generated report. Simulation only: nothing here changes the app.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { format, resolveConfig } from "prettier";
import { beforeAll, describe, expect, it } from "vitest";
import { population } from "../learner/population";
import { DIMENSIONS } from "../learner/profile";
import { RUN_SEEDS, runOne } from "../run";
import { checkScenario, tally } from "./evaluate/accuracy";
import {
  chanceAtLeast,
  decide,
  fixedOperating,
  range90,
  sequentialOperating,
} from "./evaluate/mastery";
import { DxLearner, DEFAULT_TRAITS } from "./learner/dx-learner";
import { scenarioMembers, stressMembers } from "./population";
import { buildDxData, buildDxReport, type DxData } from "./report";
import { diagnose, runCalendar, runDx, type DxRun } from "./run";
import { concludeComprehension, type FollowupAnswer } from "./system/followups";
import { DX_MODEL } from "./system/model";
import { PROBED_CODES, probesFor, simpleGuesses } from "./system/probes";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}
const source = (dir: string) =>
  files(dir).filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f));
const valueImports = (file: string) =>
  [...readFileSync(file, "utf8").matchAll(/^import (?!type )[^;]*?from "([^"]+)";/gm)].map(
    (m) => m[1],
  );

describe("DX boundaries", () => {
  it("the DX learner never imports Learners code or the DX system side", () => {
    for (const f of source("src/simulation/dx/learner"))
      for (const imp of valueImports(f))
        expect(
          imp.startsWith("@/") || /system|sut|evaluate|report|run/.test(imp),
          `${f}: ${imp}`,
        ).toBe(false);
  });

  it("the DX system side never imports the learner (it sees only questions and answers)", () => {
    for (const f of source("src/simulation/dx/system"))
      for (const imp of [...readFileSync(f, "utf8").matchAll(/from "([^"]+)"/g)].map((m) => m[1]))
        expect(/learner|evaluate|population/.test(imp), `${f}: ${imp}`).toBe(false);
  });

  it("no outside service, database, setting or network use", () => {
    for (const f of [...source("src/simulation/dx"), "scripts/review/dx-report.ts"]) {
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
      ])
        expect(text.includes(bad), `${f} contains ${bad}`).toBe(false);
    }
  });
});

describe("S1 is left unchanged", () => {
  it("with S1's behaviour, the DX runner gives exactly S1's calendar answers and conclusions", () => {
    for (const p of population())
      for (const seed of RUN_SEEDS) {
        const a = runOne(p, seed);
        const b = runCalendar(p, seed, DEFAULT_TRAITS);
        const view = (s: typeof a.system) =>
          JSON.stringify([
            s.skills.map((k) => [k.answers.map((x) => x.raw), k.snapshots]),
            s.topicMixUps,
          ]);
        expect(view(b.system), `${p.id} ${seed}`).toBe(view(a.system));
      }
  }, 120_000);

  it("is deterministic: the same learner and seed give the same evidence record", () => {
    const m = scenarioMembers()[7];
    const a = runDx(m.profile, 101, m.traits);
    const b = runDx(m.profile, 101, m.traits);
    expect(JSON.stringify(a.codes)).toBe(JSON.stringify(b.codes));
  });
});

describe("confirmation questions", () => {
  it("each sensitive question's prediction differs from the right answer; each control's is the same", () => {
    for (const code of PROBED_CODES)
      for (let seed = 1; seed <= 200; seed++)
        for (const p of probesFor(code, seed)) {
          if (p.role === "sensitive")
            expect(p.predicted, `${code} ${p.view.prompt}`).not.toBe(p.right);
          else expect(p.isRight(p.right)).toBe(true);
        }
  });

  it("a prediction that a simple guess could give never counts as a strong confirmation", () => {
    for (const code of PROBED_CODES)
      for (let seed = 1; seed <= 200; seed++)
        for (const p of probesFor(code, seed)) {
          if (p.role !== "sensitive" || p.structure.startsWith("order")) continue;
          const collides = [...simpleGuesses(p.view.prompt).values()].some((v) =>
            p.isPredicted(v.d === 1 ? String(v.n) : `${v.n}/${v.d}`),
          );
          if (collides)
            expect(p.guessChance, `${p.view.prompt}`).toBeGreaterThan(DX_MODEL.strongGuess);
        }
  });

  it("every percentage confirmation coincides with a simple guess (so it can never establish the mix-up)", () => {
    for (let seed = 1; seed <= 100; seed++)
      for (const p of probesFor("PERCENT_AS_PLAIN_NUMBER", seed))
        expect(p.guessChance, p.view.prompt).toBeGreaterThan(DX_MODEL.strongGuess);
  });

  it("a learner with the mix-up gives the predicted answer; one without gives the right one", () => {
    const base = scenarioMembers().find((s) => s.profile.id.startsWith("X06"))!.profile;
    const ctx = { day: 0, activity: "independent" as const, hint: false, attempt: 0 };
    for (const code of PROBED_CODES) {
      const allHigh = Object.fromEntries(DIMENSIONS.map((d) => [d, "high"])) as typeof base.dims;
      const sure = { ...base, careless: false, dims: allHigh };
      const holder = new DxLearner({ ...sure, id: `h-${code}`, beliefs: [code as never] });
      const plain = new DxLearner({ ...sure, id: `p-${code}`, beliefs: [] });
      for (const p of probesFor(code, 3).filter((x) => x.role === "sensitive")) {
        const c = { ...ctx, skill: p.skill, category: p.category };
        expect(p.isPredicted(holder.answer(p.view, c).raw ?? ""), `${code} ${p.view.prompt}`).toBe(
          true,
        );
        expect(p.isRight(plain.answer(p.view, c).raw ?? ""), `${code} ${p.view.prompt}`).toBe(true);
      }
    }
  });
});

describe("the four-outcome evidence model (simulation results with the proposed rules)", () => {
  let data: DxData;
  let runs: DxRun[];
  beforeAll(() => {
    data = buildDxData();
    runs = [...data.s1, ...data.stress].map((c) => diagnose(c));
  }, 120_000);

  it("every 'likely' traces to two typed confirmations on different structures that a guess rarely gives", () => {
    for (const r of runs)
      for (const s of Object.values(r.codes)) {
        if (!s.trace.some((t) => t.includes("LIKELY"))) continue;
        const strong = s.probes.filter(
          (p) => p.result === "predicted" && p.guessChance <= DX_MODEL.strongGuess,
        );
        expect(
          new Set(strong.map((p) => p.structure)).size,
          `${r.profile.id} ${s.code}`,
        ).toBeGreaterThanOrEqual(2);
      }
  });

  it("a mix-up with no confirmation question never passes 'worth investigating'", () => {
    for (const r of runs)
      for (const s of Object.values(r.codes))
        if (!PROBED_CODES.includes(s.code))
          expect(["observed", "worth_investigating"]).toContain(s.outcome);
  });

  it("yes/no answers alone never start an investigation", () => {
    for (const r of runs)
      for (const s of Object.values(r.codes))
        if (s.observations.length && s.observations.every((o) => o.format === "yesno"))
          expect(s.rounds).toBe(0);
  });

  it("no wrong 'likely' on any day, in the S1, stress or scenario populations (known result; any change is reported)", () => {
    expect(tally(runs, "DX").fp).toBe(0);
    const scen = data.scenarios.map((x) => diagnose(x.cal));
    expect(tally(scen, "DX").fp).toBe(0);
  });

  it("scenario expectations: the known misses are exactly these (expectations were written before running)", () => {
    const misses = data.scenarios
      .map((x) => checkScenario(x.member, diagnose(x.cal), "DX"))
      .filter((c) => !c.ok)
      .map((c) => `${c.id}/${c.seed}`);
    expect(misses).toEqual(["M1-adds-tops-and-bottoms/202", "M6-mixed-subtracts-backwards/101"]);
  });

  it("the report in docs/review/simulation is up to date (npm run sim:dx)", async () => {
    const path = "docs/review/simulation/dx-report.md";
    const made = await format(buildDxReport(data), {
      ...((await resolveConfig(path)) ?? {}),
      parser: "markdown",
    });
    expect(made).toBe(readFileSync(path, "utf8"));
  }, 120_000);

  it("the stress population exists for every S1 guesser and every new guess style", () => {
    expect(data.stress.length).toBe(stressMembers().length * RUN_SEEDS.length);
  });
});

describe("comprehension follow-ups: what helped is an observation, never one answer", () => {
  const a = (kind: FollowupAnswer["kind"], correct: boolean): FollowupAnswer => ({
    kind,
    correct,
    notSure: false,
  });
  it("one right follow-up records nothing", () => {
    const c = concludeComprehension([
      a("original", false),
      a("simpler-wording", true),
      a("simpler-wording", false),
      a("new-story", false),
      a("new-story", false),
    ]);
    expect(c.helped).toEqual([]);
  });
  it("two right with the original kind wrong twice records the condition", () => {
    const c = concludeComprehension([
      a("original", false),
      a("simpler-wording", true),
      a("simpler-wording", true),
      a("new-story", false),
      a("new-story", false),
    ]);
    expect(c.helped).toEqual(["simpler-wording"]);
    expect(c.outcome).toBe("conditions_observed");
  });
  it("if the original kind is right when asked again, nothing is concluded", () => {
    const c = concludeComprehension([
      a("original", false),
      a("bare", true),
      a("bare", true),
      a("new-story", true),
      a("new-story", true),
    ]);
    expect(c.outcome).toBe("difficulty_not_repeated");
    expect(c.helped).toEqual([]);
  });
});

describe("mastery arithmetic", () => {
  it("chance the true share is at least 80% rises with more right answers and falls with more answers", () => {
    expect(chanceAtLeast(10, 12)).toBeGreaterThan(chanceAtLeast(9, 12));
    expect(chanceAtLeast(12, 12)).toBeGreaterThan(0.9);
    const [lo, hi] = range90(10, 12);
    expect(lo).toBeLessThan(0.8);
    expect(hi).toBeGreaterThan(0.8);
  });
  it("the proposed rule never decides before six answers, and its chances add up to one", () => {
    expect(decide(5, 5)).toBe("ask_more");
    for (const p of [0.5, 0.8, 0.95]) {
      const s = sequentialOperating(p);
      expect(s.meets + s.notYet + s.dontKnow).toBeCloseTo(1, 9);
    }
    expect(fixedOperating(0.8).meets).toBeCloseTo(0.558, 2);
  });
});

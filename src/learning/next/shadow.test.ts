/**
 * The next engine is integrated but INACTIVE (founder, 10 December 2026): it runs only in the
 * shadow comparison, only with the switch on, never changes the Learning Brain's result, and
 * nothing in the live app calls it.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { understandSkill, type HistoryAnswer, type SkillHistory } from "../brain";
import { CAPABILITIES, mayRun } from "./capabilities";
import { compareEngines, runShadow } from "./shadow";

const at = (day: number, h = 9) => new Date(Date.UTC(2027, 2, 1 + day, h));
let n = 0;
const ans = (day: number, over: Partial<HistoryAnswer> = {}): HistoryAnswer => ({
  at: at(day, 8 + (n++ % 8)),
  activity: "independent",
  questionKey: `q${n}`,
  form: n % 2 ? "add-sub" : "add-story",
  category: n % 3 ? "procedural" : "application",
  correct: true,
  notSure: false,
  misconception: null,
  couldShow: ["ADDS_TOPS_AND_BOTTOMS"],
  multipleChoice: false,
  hintBefore: false,
  exampleBefore: false,
  ...over,
});
const wrong = (day: number) => ans(day, { correct: false, misconception: "ADDS_TOPS_AND_BOTTOMS" });
const history: SkillHistory = {
  answers: [wrong(0), wrong(0), wrong(1), wrong(1), wrong(2), wrong(2), ans(4), ans(5), ans(5)],
  helpTries: [],
  sessions: [{ kind: "lesson", startedAt: at(3, 7), completedAt: at(3, 7) }],
};
const familiar = history.answers.map(() => false);
const now = at(6, 23);

describe("the shadow switch", () => {
  it("does nothing while the switch is off", () => {
    expect(runShadow(history, familiar, now, { nextEngineShadow: false })).toBeNull();
  });

  it("compares both engines when it is on", () => {
    const r = runShadow(history, familiar, now, { nextEngineShadow: true });
    expect(r).not.toBeNull();
    expect(r!.next.pattern.confirmed).toBe(false);
    // Three right answers after the lesson: the Brain's rule says "grown out of"; the next
    // engine wants 4 answers alone on 2+ days, and says so.
    expect(r!.next.improvement.map((c) => [c.code, c.improvement.status])).toEqual([
      ["ADDS_TOPS_AND_BOTTOMS", "not enough evidence yet"],
    ]);
    expect(r!.differences.join(" ")).toContain("not have enough answers since teaching");
  });
});

describe("the Learning Brain is unchanged", () => {
  it("gives the same result with or without the shadow comparison", () => {
    const before = understandSkill(history, familiar, now);
    const frozen = structuredClone(history);
    const r = compareEngines(history, familiar, now);
    expect(history).toEqual(frozen); // the answers are not changed
    expect(understandSkill(history, familiar, now)).toEqual(before);
    expect(r.live.level).toBe(before.understanding.level);
    expect(r.live.next).toBe(before.next.step);
  });
});

describe("capabilities that must stay off", () => {
  it("has nothing switched on", () => {
    for (const c of CAPABILITIES)
      expect(["shadow only", "simulation only", "off, no switch"]).toContain(c.state);
  });

  it("keeps the founder's four inactive capabilities off, even with the shadow switch on", () => {
    const off = CAPABILITIES.filter((c) => c.state === "off, no switch").map((c) => c.name);
    expect(off).toEqual([
      "new evidence weighting (tap weighting, weighed opening)",
      "automatic mix-up claims",
      "parent-facing diagnostic reports from the next engine",
      "automatic mastery or improvement claims",
    ]);
    for (const name of off) expect(mayRun(name, { nextEngineShadow: true })).toBe(false);
  });

  it("gives every capability acceptance criteria", () => {
    for (const c of CAPABILITIES) expect(c.acceptance.length).toBeGreaterThan(20);
  });
});

// Founder, 10 December 2026: the engine is switched on (outside production) for testing in the
// app. Exactly one app file may call it: the labelled Test view on the parent learning page.
const TEST_VIEW = "app/account/children/[childId]/learning/EngineTestView.tsx";

describe("only the Test view calls the next engine", () => {
  const ROOT = join(__dirname, "..", "..");
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) return files(p);
      return /\.(ts|tsx)$/.test(f) && !/\.test\.tsx?$/.test(f) ? [p] : [];
    });

  it("is imported only by itself, the simulation and the Test view", () => {
    const callers = files(ROOT).filter((p) => {
      const rel = p.slice(ROOT.length + 1).replaceAll("\\", "/");
      if (rel.startsWith("learning/next/") || rel.split("/")[0] === "simulation") return false;
      if (rel === "diagnosis/quality.ts") return false;
      if (rel === TEST_VIEW) return false;
      const text = readFileSync(p, "utf8");
      return /(?:from|import)\s*\(?\s*["'][^"']*(?:learning\/next|diagnosis\/quality|\.\/quality|\.\/next)/.test(
        text,
      );
    });
    expect(callers).toEqual([]);
  });

  it("the Test view uses only runShadow, which is off in production", () => {
    const text = readFileSync(join(ROOT, TEST_VIEW), "utf8");
    const imports = [
      ...text.matchAll(/import\s*\{([^}]*)\}\s*from\s*"@\/learning\/next\/([^"]+)"/g),
    ];
    expect(imports.map((m) => [m[2], m[1].trim()])).toEqual([["shadow", "runShadow"]]);
  });
});

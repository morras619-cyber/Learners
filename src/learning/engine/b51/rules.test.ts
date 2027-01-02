/**
 * A-B51-3 step 1: the "v4.3-b51" label and the B51_SLICE1 switch, with no behaviour yet.
 *   - Off (the default everywhere), a new journey gets EXACTLY the pack's own v4.3 rules: the
 *     same object, not a copy.
 *   - ENGINE_RULES (v4.3) is unchanged: a deep-equal snapshot of its values as they are today.
 *   - "v4.3-b51" is v4.3's values exactly, plus flags only (no number).
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ENGINE_RULES, ENGINE_RULES_V44 } from "../rules";
import { PACKS } from "@/learning/packs";
import { grade6Fractions } from "@/learning/packs/grade6-fractions";
import { newJourneyRules, rulesOf } from "../store";
import { B51_VERSIONS, ENGINE_RULES_V43_B51, b51Of, wholeDayOf } from "./rules";
import { ENGINE_RULES_V45 } from "../same-day-rules";

const flags = vi.hoisted(() => ({ b51Slice1: false, reteachV44: false, teachingV45: false }));
vi.mock("@/lib/config", async (importOriginal) => {
  const m = await importOriginal<typeof import("@/lib/config")>();
  return {
    ...m,
    getConfig: () => ({
      ...m.parseConfig({
        DATABASE_URL: "postgresql://u:p@localhost:5432/db",
        APP_URL: "http://localhost:3000",
        AUTH_SECRET: "a-real-random-secret-that-is-definitely-long-enough-123",
        APP_ENV: "test",
      }),
      ...flags,
    }),
  };
});

beforeEach(() => Object.assign(flags, { b51Slice1: false, reteachV44: false, teachingV45: false }));

/** ENGINE_RULES (v4.3) as it is on 25 December 2026 (ffd5104). Any change here is a v4.3 change. */
const V43_SNAPSHOT = {
  version: "v4.3",
  entryQuestions: 3,
  afterExplain: { perDay: 2, days: 2, right: 3 },
  bCredit: { aMaxRight: 1, repeatA: true },
  practice: { perSession: 3, perSessionLightest: 2, pass: 2, lowestRung: 2 },
  checks: { perDay: 2 },
  verify: { firstBlock: 5, growBy: 1, extendBy: 4, minDays: 2, minForms: 2 },
  window: 21,
  calendarCapDays: 42,
  progress: {
    recent: 6,
    gain: 0.15,
    goodShare: 0.6,
    lowShare: 0.5,
    earliestDay: 12,
    flatShare: 0.25,
  },
  laterCheck: {
    afterDays: 7,
    secondAfterDays: 14,
    questions: 4,
    passRight: 3,
    failAtMost: 1,
    clearMixUp: 2,
    moreQuestions: 4,
    morePassRight: 3,
  },
  extraPractice: { questions: 3 },
  retention: {
    schedule: "milestone",
    firstWindowDays: 7,
    secondAfterDays: 21,
    secondWindowDays: 14,
    minGapDays: 7,
    afterCatchUpDays: 14,
    followUpWithinDays: 3,
    withoutPracticeDays: 7,
    failedWhilePractising: "v4.3",
  },
  forgottenTwice: "revise",
};

it("every slice version a pack can start is in the list stored journeys are read by", () => {
  const started = PACKS.flatMap((p) => p.ruleVersions.filter((R) => b51Of(R)));
  expect([...new Set(started.map((R) => R.version))].sort()).toEqual([...B51_VERSIONS].sort());
});

describe("v4.3 is unchanged", () => {
  it("ENGINE_RULES deep-equals its snapshot", () => {
    expect(ENGINE_RULES).toStrictEqual(V43_SNAPSHOT);
    expect(b51Of(ENGINE_RULES)).toBeNull();
  });

  it("the Grade 6 fractions pack's v4.3 rules are still v4.3 with no entry questions", () => {
    expect(grade6Fractions.rules).toStrictEqual({ ...V43_SNAPSHOT, entryQuestions: 0 });
    expect(b51Of(grade6Fractions.rules)).toBeNull();
  });

  it("no other rules version carries the slice's flags", () => {
    for (const R of [ENGINE_RULES_V44, ENGINE_RULES_V45]) expect(b51Of(R)).toBeNull();
    for (const p of PACKS)
      for (const R of p.ruleVersions)
        if (R.version === "v4.3-b51-joined") expect(p.key).toBe("grade6-fractions");
        else {
          // The consolidated line's own corrections never reach another version.
          expect(wholeDayOf(R), `${p.key} ${R.version}`).toBe(false);
          if (!["v4.3-b51", "v4.3-b51-transfer", "v4.3-b51-kind"].includes(R.version))
            expect(b51Of(R), `${p.key} ${R.version}`).toBeNull();
        }
  });
});

describe('"v4.3-b51": v4.3 values plus flags only', () => {
  it("every v4.3 value is kept exactly; only the version and the flags differ", () => {
    const { version, b51, ...rest } = ENGINE_RULES_V43_B51;
    const { version: v43, ...v43rest } = ENGINE_RULES;
    expect(version).toBe("v4.3-b51");
    expect(v43).toBe("v4.3");
    expect(rest).toStrictEqual(v43rest);
    expect(b51Of(ENGINE_RULES_V43_B51)).toBe(b51);
    expect(ENGINE_RULES_V43_B51.reteach).toBeUndefined();
  });

  it("the flags hold no number (FD-0070 point 5)", () => {
    const b51 = b51Of(ENGINE_RULES_V43_B51)!;
    expect(Object.values(b51).every((v) => v === true)).toBe(true);
  });

  it("the Grade 6 fractions pack lists it, so its journeys can be replayed", () => {
    const R = grade6Fractions.b51Rules!;
    expect(R.version).toBe("v4.3-b51");
    expect(R.entryQuestions).toBe(0);
    expect(rulesOf(grade6Fractions, "v4.3-b51")).toBe(R);
    // The existing versions are still there, unchanged.
    expect(rulesOf(grade6Fractions, "v4.3")).toBe(grade6Fractions.rules);
    expect(rulesOf(grade6Fractions, "v4.4")).toBe(grade6Fractions.draftRules);
    expect(rulesOf(grade6Fractions, "v4.5")).toBe(grade6Fractions.sameDayRules);
  });

  it("only the Grade 6 fractions pack has it (the first slice)", () => {
    expect(PACKS.filter((p) => p.b51Rules).map((p) => p.key)).toEqual(["grade6-fractions"]);
  });
});

describe("newJourneyRules and B51_SLICE1", () => {
  it("off (the default): exactly pack.rules, the same object, for every pack", () => {
    for (const p of PACKS) expect(newJourneyRules(p)).toBe(p.rules);
  });

  it("off with v4.4 or v4.5 on: exactly as before (the slice changes nothing)", () => {
    Object.assign(flags, { reteachV44: true });
    for (const p of PACKS) expect(newJourneyRules(p)).toBe(p.draftRules ?? p.rules);
    Object.assign(flags, { reteachV44: true, teachingV45: true });
    for (const p of PACKS)
      expect(newJourneyRules(p)).toBe(p.sameDayRules ?? p.draftRules ?? p.rules);
  });

  it("on: v4.3-b51 for a pack that has it, exactly pack.rules for every other pack", () => {
    Object.assign(flags, { b51Slice1: true });
    expect(newJourneyRules(grade6Fractions)).toBe(grade6Fractions.b51Rules);
    for (const p of PACKS.filter((x) => !x.b51Rules)) expect(newJourneyRules(p)).toBe(p.rules);
  });
});

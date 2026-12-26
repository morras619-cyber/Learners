/**
 * Phase 3, priority 2 (Grade 6 fractions milestone): tests for the adaptive follow-up.
 * Simulation only.
 */
import { describe, expect, it } from "vitest";
import { RUN_SEEDS } from "../run";
import { s1Members, scenarioMembers, stressMembers } from "../dx/population";
import { runCalendar } from "../dx/run";
import { activeBeliefs, heldCodes, named } from "../dx/evaluate/accuracy";
import { DIMENSIONS, profileSchema, type Belief } from "../learner/profile";
import { outcomeOf } from "../hidden/evaluate";
import { DX_MODEL, markProbe } from "../dx/system/model";
import { diagnose3 } from "./run3";
import { ADAPTIVE, chooseNext, verdict, weights, type Answered } from "./system/adaptive";
import { BANK_P1, coreOnly, questionsFor, type Question } from "./system/questions";

const PERCENT = new Set(["PERCENT_AS_PLAIN_NUMBER", "PERCENT_FROM_DIGITS"]);
const E = {
  bank: BANK_P1,
  judgeFor: (c: string) => (PERCENT.has(c) ? "pattern" : "frozen"),
  adaptive: ADAPTIVE,
} as const;

const say = (q: Question, how: "predicted" | "right", day = 0): Answered => ({
  q,
  r: markProbe(q, how === "predicted" ? q.predicted : q.right, day),
});

/** Frozen "of" questions: one per structure, each a strong confirmation with almost no words. */
function ofQuestions(): Record<string, Question[]> {
  const by: Record<string, Question[]> = {};
  for (let seed = 1; seed < 400; seed++)
    for (const q of questionsFor(BANK_P1, "OF_MULTIPLIES_BY_BOTTOM", seed))
      if (q.guessChance <= DX_MODEL.strongGuess && !markProbe(q, q.predicted, 0).story)
        (by[q.structure] ??= []).push(q);
  return by;
}
const OF = ofQuestions();
const [S1, S2] = Object.keys(OF);

describe("adaptive follow-up: the decision rule on pooled evidence", () => {
  it("has at least two strong, bare 'of' question kinds to test with", () => {
    expect(Object.keys(OF).length).toBeGreaterThanOrEqual(2);
    expect(OF[S1].length).toBeGreaterThanOrEqual(3);
  });

  it("combines answers from different days", () => {
    const ev = [say(OF[S1][0], "predicted", 2), say(OF[S2][0], "predicted", 3)];
    expect(verdict(ev, "frozen", DX_MODEL, false).conclusion).toBe("likely");
  });

  it("never concludes from repeated versions of the same kind of question", () => {
    const ev = OF[S1].slice(0, 3).map((q) => say(q, "predicted"));
    const v = verdict(ev, "frozen", DX_MODEL, false);
    expect(v.hits).toEqual([S1]);
    expect(v.conclusion).toBe("insufficient");
  });

  it("outvotes a single slip, but a right answer on an unsettled kind blocks a conclusion", () => {
    const slip = [
      say(OF[S1][0], "predicted"),
      say(OF[S1][1], "right"),
      say(OF[S1][2], "predicted"),
      say(OF[S2][0], "predicted"),
    ];
    expect(verdict(slip, "frozen", DX_MODEL, false).conclusion).toBe("likely");
    const unsettled = [
      say(OF[S1][0], "predicted"),
      say(OF[S1][1], "right"),
      say(OF[S2][0], "predicted"),
    ];
    const v = verdict(unsettled, "frozen", DX_MODEL, false);
    expect(v.conclusion).toBe("insufficient");
    expect(v.blocking).toEqual([S1]);
  });

  it("needs the mix-up to show on the day of the decision", () => {
    const ev = [say(OF[S1][0], "predicted", 0), say(OF[S2][0], "predicted", 0)];
    const control = questionsFor(BANK_P1, "PERCENT_AS_PLAIN_NUMBER", 1).find(
      (q) => q.role === "control",
    )!;
    // A later answer that does not show the mix-up (here, any right control) leaves today empty.
    const v = verdict([...ev, say(control, "right", 3)], "frozen", DX_MODEL, false);
    expect(v.conclusion).toBe("insufficient");
    expect(v.reasons.join()).toMatch(/not shown on the day/);
  });

  it("clears the mix-up when confirmation questions are answered right and none as predicted", () => {
    const ev = [say(OF[S1][0], "right"), say(OF[S2][0], "right")];
    expect(verdict(ev, "frozen", DX_MODEL, false).conclusion).toBe("not_supported");
  });
});

describe("adaptive follow-up: percentages", () => {
  const sets = Array.from({ length: 50 }, (_, i) =>
    questionsFor(BANK_P1, "PERCENT_AS_PLAIN_NUMBER", i + 1),
  );
  const of = (k: number) => sets[k].find((q) => q.structure === "percent-of")!;
  const toPct = (k: number) => sets[k].find((q) => q.structure === "fraction-to-percent")!;
  const order = (k: number) => sets[k].find((q) => q.structure === "percent-order")!;
  const control = (k: number) => sets[k].find((q) => q.role === "control")!;

  it("core questions alone can never reach 'likely' (a copy habit plus a biggest-number habit explains them)", () => {
    const ev = Array.from({ length: 6 }, (_, k) => [
      say(of(k), "predicted"),
      say(toPct(k), "predicted"),
    ]).flat();
    ev.push(say(control(0), "right"));
    const v = verdict(ev, "pattern", DX_MODEL, true);
    expect(v.hits.sort()).toEqual(["fraction-to-percent", "percent-of"]);
    expect(v.conclusion).toBe("insufficient");
  });

  it("with the teacher-check ordering question and the control, three kinds can reach 'likely'", () => {
    const ev = [
      say(of(0), "predicted"),
      say(toPct(0), "predicted"),
      say(order(0), "predicted"),
      say(control(0), "right"),
    ];
    const group = ["PERCENT_AS_PLAIN_NUMBER", "PERCENT_FROM_DIGITS"];
    const v = verdict(ev, "pattern", DX_MODEL, true, true, group);
    expect(v.conclusion).toBe("likely");
    // The two percentage codes share every question: recorded as impossible to tell apart.
    expect(v.twins).toEqual(["PERCENT_FROM_DIGITS"]);
  });

  it("does not conclude when another mix-up outside the group would give the same answers", () => {
    const ev = [
      say(of(0), "predicted"),
      say(toPct(0), "predicted"),
      say(order(0), "predicted"),
      say(control(0), "right"),
    ];
    // Judged alone (no group), the second percentage code is a rival that explains everything.
    const v = verdict(ev, "pattern", DX_MODEL, true, true, ["PERCENT_AS_PLAIN_NUMBER"]);
    expect(v.rivals).toEqual(["PERCENT_FROM_DIGITS"]);
    expect(v.conclusion).toBe("insufficient");
    expect(v.reasons.join()).toMatch(/cannot tell it apart/);
  });

  it("asks the control when it is the only thing missing", () => {
    const ev = [say(of(0), "predicted"), say(toPct(0), "predicted"), say(order(0), "predicted")];
    const v = verdict(ev, "pattern", DX_MODEL, true);
    const next = chooseNext(ev, sets[1], v, "pattern", DX_MODEL, ADAPTIVE.minChance);
    expect(next?.q.role).toBe("control");
  });

  it("labels every question with its curriculum scope; the core bank drops the teacher-check ones", () => {
    for (const q of sets.flat()) expect(q.purpose.scope).toBeDefined();
    expect(sets.flat().some((q) => q.purpose.scope === "teacher-check")).toBe(true);
    const core = questionsFor(coreOnly(BANK_P1), "PERCENT_AS_PLAIN_NUMBER", 1);
    expect(core.every((q) => q.purpose.scope !== "teacher-check")).toBe(true);
    expect(core.length).toBe(3);
  });
});

describe("adaptive follow-up on the simulated populations", () => {
  it("keeps to the question budget and never calls a mix-up likely that the learner does not hold", () => {
    for (const m of [...s1Members(), ...stressMembers(), ...scenarioMembers()])
      for (const s of RUN_SEEDS) {
        const run = diagnose3(runCalendar(m.profile, s, m.traits), E);
        const id = `${m.profile.id}/${s}`;
        let total = 0;
        for (const d of run.days) {
          expect(d.probesAsked, `${id}/day ${d.day}`).toBeLessThanOrEqual(ADAPTIVE.perDay);
          total += d.probesAsked;
          const h = heldCodes(d);
          expect(
            named(d, "DX").filter((c) => !h.has(c)),
            `${id}/day ${d.day}`,
          ).toEqual([]);
        }
        expect(total, id).toBeLessThanOrEqual(ADAPTIVE.perRun);
        for (const st of Object.values(run.codes))
          for (const day of new Set(st.probes.map((p) => p.day)))
            expect(
              st.probes.filter((p) => p.day === day).length,
              `${id}/${st.code}/day ${day}`,
            ).toBeLessThanOrEqual(ADAPTIVE.perCodePerDay);
      }
  }, 180_000);
});

describe("several mix-ups in one learner (priority 3)", () => {
  // The founder's example: adds tops and bottoms, bigger bottom number means bigger fraction,
  // and a percentage read as a plain number.
  const beliefs: Belief[] = [
    "ADDS_TOPS_AND_BOTTOMS",
    "WHOLE_NUMBER_THINKING",
    "PERCENT_AS_PLAIN_NUMBER",
  ];
  const mid = Object.fromEntries(DIMENSIONS.map((d) => [d, "mid"]));
  const learner = (held: Belief[]) =>
    profileSchema.parse({ id: "P3-example-test", grade: 6, dims: mid, beliefs: held });
  const UNLIMITED = { ...E, adaptive: { ...ADAPTIVE, perDay: 100, perRun: 1000 } };

  it("treats the founder's example as separate mix-ups and finds each of them", () => {
    for (const s of RUN_SEEDS) {
      const run = diagnose3(runCalendar(learner(beliefs), s), E);
      const found = beliefs.filter((b) => run.days.some((d) => outcomeOf(d.dx, b) === "likely"));
      expect(found.length, `seed ${s}`).toBeGreaterThanOrEqual(2);
      for (const d of run.days)
        expect(named(d, "DX").filter((c) => !heldCodes(d).has(c))).toEqual([]);
    }
  }, 60_000);

  it("with no question limit, one mix-up never changes the outcome for another", () => {
    for (const s of RUN_SEEDS) {
      const all = diagnose3(runCalendar(learner(beliefs), s), UNLIMITED);
      for (const B of beliefs) {
        const rest = beliefs.filter((b) => b !== B);
        const without = diagnose3(runCalendar(learner(rest), s), UNLIMITED);
        for (const A of rest)
          for (let i = 0; i < all.days.length; i++) {
            if (!activeBeliefs(all, all.days[i]).includes(A)) continue;
            if (!activeBeliefs(without, without.days[i]).includes(A)) continue;
            expect(outcomeOf(without.days[i].dx, A), `seed ${s} ${A} without ${B} day ${i}`).toBe(
              outcomeOf(all.days[i].dx, A),
            );
          }
      }
    }
  }, 120_000);

  it("three unrelated wrong answers leave the mix-up too little weight to open it again", () => {
    const ev = [OF[S1][0], OF[S2][0], OF[S1][1]].map((q) => ({ q, r: markProbe(q, "999", 0) }));
    expect(ev.every((a) => a.r.result === "other_wrong")).toBe(true);
    expect(weights(ev)["the mix-up"]).toBeLessThan(ADAPTIVE.reopenBelow ?? 0);
    expect(weights([])["the mix-up"]).toBeGreaterThan(ADAPTIVE.reopenBelow ?? 1);
  });
});

describe("the record of conclusions (founder decision 4, 10 December 2026)", () => {
  it("records every conclusion and every change on the day it happens, and never rewrites it", () => {
    let concluded = 0;
    let changed = 0;
    for (const m of scenarioMembers())
      for (const s of RUN_SEEDS) {
        const run = diagnose3(runCalendar(m.profile, s, m.traits), E);
        const history = run.history ?? {};
        for (const code of Object.keys(run.codes)) {
          const rec = history[code] ?? [];
          for (let i = 0; i < run.days.length; i++) {
            const was = i ? run.days[i - 1].dx[code] : undefined;
            const now = run.days[i].dx[code];
            const today = rec.filter((r) => r.day === run.days[i].day).map((r) => r.event);
            if (now === "likely" && was !== "likely") {
              concluded++;
              expect(today, `${m.profile.id}/${s}/${code}`).toContain("concluded likely");
            }
            if (was === "likely" && now !== "likely") {
              changed++;
              expect(
                today.some(
                  (e) => e === "no longer seen on re-check" || e === "unclear on re-check",
                ),
                `${m.profile.id}/${s}/${code}`,
              ).toBe(true);
            }
          }
          // Append-only: in day order, and each conclusion keeps the alternatives of its own day.
          expect(rec.map((r) => r.day)).toEqual([...rec.map((r) => r.day)].sort((a, b) => a - b));
          for (const r of rec.filter((x) => x.event === "concluded likely"))
            expect(r.alternatives.find((a) => a.name === "guessing")?.status).toBe("ruled_out");
        }
      }
    expect(concluded).toBeGreaterThan(0);
    expect(changed).toBeGreaterThan(0);
  }, 120_000);
});

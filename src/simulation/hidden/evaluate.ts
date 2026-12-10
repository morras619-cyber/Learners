/**
 * Scoring a hidden test set against the FROZEN diagnostic system (DX v2).
 *
 * Founder, 10 December 2026, Grade 6 fractions milestone, phase 2. This file only READS the
 * frozen system's results: it imports the frozen runner and scoring helpers and changes none of
 * them. Every rate has a stated unit and denominator, so populations of different sizes can be
 * compared:
 *
 *   learner-day       one learner, one seed, one calendar day (6 days per run)
 *   held mix-up-day   one mix-up a learner truly holds AND shows that day (taught, not forgotten)
 *   end mix-up        one mix-up held and showing on the last day (day 12), per run
 *   expectation check one of the independent author's expectations, for one seed
 *
 * Internal development and testing only. Made-up learners.
 */
import type { Belief } from "../learner/profile";
import { activeBeliefs, codesOf, heldCodes, named, type Method } from "../dx/evaluate/accuracy";
import { diagnose, runCalendar, type DxRun } from "../dx/run";
import type { Outcome } from "../dx/system/model";
import { toMember, type HiddenLearner, type HiddenSet } from "./schema";

export type Run = { learner: HiddenLearner; run: DxRun };

/** Runs every learner of the set once per seed on the frozen system. */
export function runSet(set: HiddenSet): Run[] {
  return set.learners.flatMap((learner) => {
    const { profile, traits } = toMember(learner);
    return set.seeds.map((seed) => ({
      learner,
      run: diagnose(runCalendar(profile, seed, traits)),
    }));
  });
}

const RANK: Record<Outcome, number> = {
  none: 0,
  observed: 1,
  worth_investigating: 2,
  insufficient: 3,
  likely: 4,
};

/** A mix-up's outcome that day: the strongest outcome over the app codes it can produce. */
export function outcomeOf(dx: Record<string, Outcome>, b: Belief): Outcome {
  let best: Outcome = "none";
  for (const c of codesOf(b)) {
    const o = dx[c] ?? "none";
    if (RANK[o] > RANK[best]) best = o;
  }
  return best;
}

/** What a method concluded for a mix-up that day (R0 only has "likely" or nothing). */
function methodOutcome(run: DxRun, day: number, b: Belief, m: Method): Outcome {
  const d = run.days.find((x) => x.day === day)!;
  if (m === "DX") return outcomeOf(d.dx, b);
  return codesOf(b).some((c) => named(d, m).includes(c)) ? "likely" : "none";
}

export type Split = {
  total: number;
  correct: number;
  unresolved: number;
  noticedOnly: number;
  missed: number;
};
const split = (): Split => ({ total: 0, correct: 0, unresolved: 0, noticedOnly: 0, missed: 0 });
function add(s: Split, o: Outcome) {
  s.total++;
  if (o === "likely") s.correct++;
  else if (o === "worth_investigating" || o === "insufficient") s.unresolved++;
  else if (o === "observed") s.noticedOnly++;
  else s.missed++;
}

export type Measures = {
  runs: number;
  learnerDays: number;
  /** Learner-days with at least one wrong "likely". */
  falseDays: number;
  /** Wrong "likely" mix-ups, counted once per run, day and code. */
  falseLikely: number;
  heldDays: Split;
  end: Split;
};

export function measure(runs: readonly DxRun[], m: Method): Measures {
  const r: Measures = {
    runs: runs.length,
    learnerDays: 0,
    falseDays: 0,
    falseLikely: 0,
    heldDays: split(),
    end: split(),
  };
  for (const run of runs) {
    const last = run.days[run.days.length - 1];
    for (const d of run.days) {
      r.learnerDays++;
      const h = heldCodes(d);
      const wrong = named(d, m).filter((c) => !h.has(c));
      r.falseLikely += wrong.length;
      if (wrong.length) r.falseDays++;
      for (const b of activeBeliefs(run, d)) {
        const o = methodOutcome(run, d.day, b, m);
        add(r.heldDays, o);
        if (d === last) add(r.end, o);
      }
    }
  }
  return r;
}

// ---------------------------------------------------------------- the author's expectations

export type CheckKind = "false diagnosis" | "found in time" | "never likely" | "end outcome";
export type Check = {
  id: string;
  seed: number;
  kind: CheckKind;
  mixUp: string;
  ok: boolean;
  detail: string;
};

export function checkExpectations(r: Run, m: Method): Check[] {
  const { learner, run } = r;
  const out: Check[] = [];
  const base = { id: learner.id, seed: run.seed };
  const last = run.days[run.days.length - 1];

  // Automatic for every learner: nothing not held that day is ever "likely".
  const wrong = run.days.flatMap((d) => {
    const h = heldCodes(d);
    return named(d, m)
      .filter((c) => !h.has(c))
      .map((c) => `day ${d.day}: ${c}`);
  });
  out.push({
    ...base,
    kind: "false diagnosis",
    mixUp: "(any not held)",
    ok: wrong.length === 0,
    detail: wrong.length ? `likely while not held: ${wrong.join("; ")}` : "none",
  });

  for (const [mixUp, e] of Object.entries(learner.expect.perMixUp)) {
    if (!e) continue;
    const b = mixUp as Belief;
    if (e.likelyByDay !== undefined) {
      const late = run.days
        .filter((d) => d.day >= e.likelyByDay! && activeBeliefs(run, d).includes(b))
        .filter((d) => methodOutcome(run, d.day, b, m) !== "likely")
        .map((d) => `day ${d.day}: ${methodOutcome(run, d.day, b, m)}`);
      out.push({
        ...base,
        kind: "found in time",
        mixUp,
        ok: late.length === 0,
        detail: late.length
          ? `held but not likely by day ${e.likelyByDay}: ${late.join("; ")}`
          : `likely by day ${e.likelyByDay} on every day it was held`,
      });
    }
    if (e.neverLikely) {
      const days = run.days
        .filter((d) => methodOutcome(run, d.day, b, m) === "likely")
        .map((d) => d.day);
      out.push({
        ...base,
        kind: "never likely",
        mixUp,
        ok: days.length === 0,
        detail: days.length ? `likely on day ${days.join(", ")}` : "never likely",
      });
    }
    const got = methodOutcome(run, last.day, b, m);
    out.push({
      ...base,
      kind: "end outcome",
      mixUp,
      ok: e.acceptableFinal.includes(got),
      detail: `day 12: ${got}; acceptable: ${e.acceptableFinal.join(", ")}`,
    });
  }
  return out;
}

// ---------------------------------------------------------------- the founder's questions

/** Learners holding two or more mix-ups: how many of them were ever "likely" while held. */
export function multiple(runs: readonly Run[]) {
  return runs
    .filter((r) => r.learner.beliefs.length >= 2)
    .map(({ learner, run }) => {
      const per = learner.beliefs.map((b) => {
        const heldDays = run.days.filter((d) => activeBeliefs(run, d).includes(b));
        const found = heldDays.some((d) => outcomeOf(d.dx, b) === "likely");
        const best = heldDays.reduce<Outcome>(
          (o, d) => (RANK[outcomeOf(d.dx, b)] > RANK[o] ? outcomeOf(d.dx, b) : o),
          "none",
        );
        return { mixUp: b, showedOnDays: heldDays.length, found, best };
      });
      const showing = per.filter((p) => p.showedOnDays > 0);
      return {
        id: learner.id,
        seed: run.seed,
        held: learner.beliefs.length,
        showing: showing.length,
        found: showing.filter((p) => p.found).length,
        per,
      };
    });
}

/** Questions asked: confirmation questions per run, and per mix-up until a conclusion. */
export function burden(runs: readonly Run[]) {
  const perRun = runs.map(({ run }) => run.days.reduce((n, d) => n + d.probesAsked, 0));
  const calendar = runs.map(({ run }) =>
    run.system.skills.reduce((n, s) => n + s.answers.length, 0),
  );
  const toLikely: number[] = [];
  const toUnresolved: number[] = [];
  for (const { run } of runs)
    for (const s of Object.values(run.codes)) {
      if (!s.probes.length) continue;
      const first = run.days.find((d) => d.dx[s.code] === "likely")?.day;
      if (first !== undefined) toLikely.push(s.probes.filter((p) => p.day <= first).length);
      else if (s.outcome === "insufficient" || s.outcome === "worth_investigating")
        toUnresolved.push(s.probes.length);
    }
  return { perRun, calendar, toLikely, toUnresolved };
}

/** Same end outcome for each held mix-up, and the same false diagnoses, on every seed? */
export function consistency(runs: readonly Run[], seeds: readonly number[]) {
  const byLearner = new Map<string, Run[]>();
  for (const r of runs) byLearner.set(r.learner.id, [...(byLearner.get(r.learner.id) ?? []), r]);
  const rows: { id: string; mixUp: string; ends: string[]; same: boolean }[] = [];
  for (const [id, rs] of byLearner) {
    const sorted = seeds.map((s) => rs.find((r) => r.run.seed === s)!);
    const mixUps = new Set<Belief>(rs[0].learner.beliefs);
    for (const r of sorted)
      for (const c of Object.keys(r.run.codes))
        for (const b of rs[0].learner.beliefs) if (codesOf(b).includes(c)) mixUps.add(b);
    for (const b of mixUps) {
      const ends = sorted.map((r) => outcomeOf(r.run.days[r.run.days.length - 1].dx, b));
      rows.push({ id, mixUp: b, ends, same: ends.every((e) => e === ends[0]) });
    }
    const fds = sorted.map((r) => checkExpectations(r, "DX")[0].ok);
    rows.push({
      id,
      mixUp: "(no false diagnosis)",
      ends: fds.map((ok) => (ok ? "yes" : "no")),
      same: fds.every((x) => x === fds[0]),
    });
  }
  return rows;
}

export const stats = (xs: number[]) => {
  if (!xs.length) return { n: 0, mean: 0, median: 0, max: 0 };
  const s = [...xs].sort((a, b) => a - b);
  return {
    n: s.length,
    mean: s.reduce((a, b) => a + b, 0) / s.length,
    median: s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2,
    max: s[s.length - 1],
  };
};

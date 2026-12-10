/**
 * DX evaluation: DAY BY DAY. Each day's conclusion is compared with what the made-up learner
 * truly held THAT day (founder's refinement D), not at the end of the run. S1's own evaluation is
 * unchanged; this is a separately identified evaluation revision.
 *
 * Methods compared on the same runs:
 *   R0            current Learners: "likely" from the Learning Brain (per skill) or the topic-wide rule
 *   R0 Brain only the Learning Brain's "likely" alone
 *   R0 no-familiar the topic-wide rule without answers to questions seen before (as the Brain does)
 *   DX            the four-outcome model with confirmation questions ("likely" only)
 */
import expectations from "../../../../data/simulation/expectations.json";
import { BELIEF_SKILL, type Belief } from "../../learner/profile";
import { dayTruth } from "../learner/dx-learner";
import type { Scenario } from "../population";
import type { DayView, DxRun } from "../run";

const BELIEF_CODES = expectations.beliefCodes as unknown as Record<Belief, string[]>;
export const codesOf = (b: Belief): string[] => BELIEF_CODES[b] ?? [];

export const METHODS = ["R0", "R0 Brain only", "R0 no-familiar", "DX"] as const;
export type Method = (typeof METHODS)[number];

export function named(d: DayView, m: Method): string[] {
  const dx = Object.entries(d.dx)
    .filter(([, o]) => o === "likely")
    .map(([c]) => c);
  if (m === "DX") return dx;
  if (m === "R0 Brain only") return d.r0Brain;
  if (m === "R0 no-familiar") return [...new Set([...d.r0Brain, ...d.r0TopicNoFamiliar])];
  return [...new Set([...d.r0Brain, ...d.r0Topic])];
}

/** Codes the learner's beliefs that day could produce (held, even if not showing). */
export const heldCodes = (d: DayView) => new Set(d.held.flatMap(codesOf));

/** Beliefs that SHOW that day: held, on a taught skill, not forgotten. */
export function activeBeliefs(run: DxRun, d: DayView): Belief[] {
  return d.held.filter(
    (b) =>
      dayTruth(run.profile, run.traits, BELIEF_SKILL[b], d.held, d.forgotten).state === "belief",
  );
}

export type Tally = {
  /** Wrong "likely" mix-ups (one per run, day and code). */
  fp: number;
  /** Learner-days with at least one wrong "likely". */
  fpDays: number;
  days: number;
  /** Held, showing mix-ups (per run and day): named, missed, and (DX) "we don't know yet". */
  held: number;
  tp: number;
  fn: number;
  unsure: number;
};
const empty = (): Tally => ({ fp: 0, fpDays: 0, days: 0, held: 0, tp: 0, fn: 0, unsure: 0 });

export function tally(runs: readonly DxRun[], m: Method, day?: number): Tally {
  const t = empty();
  for (const run of runs)
    for (const d of run.days) {
      if (day !== undefined && d.day !== day) continue;
      t.days++;
      const n = named(d, m);
      const h = heldCodes(d);
      const wrong = n.filter((c) => !h.has(c));
      t.fp += wrong.length;
      if (wrong.length) t.fpDays++;
      for (const b of activeBeliefs(run, d)) {
        t.held++;
        if (codesOf(b).some((c) => n.includes(c))) t.tp++;
        else {
          t.fn++;
          const o = codesOf(b).map((c) => d.dx[c]);
          if (m === "DX" && o.some((x) => x === "insufficient" || x === "worth_investigating"))
            t.unsure++;
        }
      }
    }
  return t;
}

/** Wrong "likely" mix-ups by the true reason for the answers behind them (from the learner's own
 * record of why it answered; the system never sees this). */
export function fpReasons(runs: readonly DxRun[], m: Method): Map<string, number> {
  const out = new Map<string, number>();
  for (const run of runs) {
    const last = run.days[run.days.length - 1];
    const h = heldCodes(last);
    for (const c of named(last, m)) {
      if (h.has(c)) continue;
      const answers = run.system.skills
        .flatMap((s) => s.answers)
        .filter((a) => a.misconception === c && a.activity !== "guided");
      const whys = new Set(
        answers.flatMap((a) =>
          ((a.tag as { why?: string[] })?.why ?? []).filter((w) => w !== "knew"),
        ),
      );
      const key = [...whys].sort().join("+") || "unknown";
      out.set(key, (out.get(key) ?? 0) + 1);
    }
  }
  return out;
}

export type ScenarioCheck = {
  id: string;
  seed: number;
  group: string;
  method: Method;
  ok: boolean;
  problems: string[];
  /** The DX record at the end (for the report). */
  end: Record<string, string>;
};

export function checkScenario(s: Scenario, run: DxRun, m: Method): ScenarioCheck {
  const problems: string[] = [];
  for (const d of run.days) {
    const h = heldCodes(d);
    for (const c of named(d, m))
      if (!h.has(c)) problems.push(`day ${d.day}: ${c} likely, not held that day`);
    for (const [code, by] of Object.entries(s.expect.likelyBy ?? {})) {
      if (d.day < by) continue;
      const showing = activeBeliefs(run, d).some((b) => codesOf(b).includes(code));
      if (showing && !named(d, m).includes(code))
        problems.push(`day ${d.day}: ${code} held, not likely`);
    }
  }
  const last = run.days[run.days.length - 1];
  for (const [code, ok] of Object.entries(s.expect.acceptable ?? {})) {
    const got =
      m === "DX" ? (last.dx[code] ?? "none") : named(last, m).includes(code) ? "likely" : "none";
    if (!(ok as string[]).includes(got))
      problems.push(`end: ${code} ${got}, expected ${ok.join(" or ")}`);
  }
  return {
    id: s.profile.id,
    seed: run.seed,
    group: s.group,
    method: m,
    ok: problems.length === 0,
    problems,
    end: Object.fromEntries(Object.entries(run.codes).map(([c, st]) => [c, st.outcome])),
  };
}

/** E5 revisited (careless learners who understand, flagged by Learners): was the flagged code
 * produced by a belief the learner held THAT day? S1 compared with the end of the run. */
export function e5Revisited(runs: readonly DxRun[]) {
  const rows: {
    id: string;
    seed: number;
    skill: string;
    day: number;
    what: string;
    heldThatDay: boolean;
  }[] = [];
  for (const run of runs) {
    const p = run.profile;
    if (!p.careless) continue;
    const d = p.dims;
    if (
      d.reading === "low" ||
      d.vocabulary === "low" ||
      d.transfer === "low" ||
      d.independence === "low"
    )
      continue;
    const end = run.days[run.days.length - 1];
    for (const s of run.system.skills) {
      const t = dayTruth(p, run.traits, s.skill, end.held, []);
      if (t.state !== "understands" || t.memoriser || t.forgets) continue;
      const hit = s.snapshots.find(
        (x) => x.pattern === "pattern" || x.mixUps.some((mm) => mm.status === "likely"),
      );
      if (!hit) continue;
      const day = run.days.find((x) => x.day === hit.day)!;
      const codes = hit.mixUps.filter((mm) => mm.status === "likely").map((mm) => mm.code);
      const h = heldCodes(day);
      rows.push({
        id: p.id,
        seed: run.seed,
        skill: s.skill,
        day: hit.day,
        what:
          hit.pattern === "pattern"
            ? `low-share pattern${codes.length ? ` + ${codes.join(", ")}` : ""}`
            : codes.join(", "),
        heldThatDay: codes.length > 0 && codes.every((c) => h.has(c)),
      });
    }
  }
  return rows;
}

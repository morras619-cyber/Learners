/**
 * SYNTHETIC LEARNER SIMULATION (S1), part 3 of 4: the independent rule-based evaluator.
 *
 * It compares what Learners CONCLUDED (levels, patterns, mix-ups) with what each made-up learner
 * TRULY is (its settings and the true reason behind every answer). It never imports Learners'
 * diagnosis or learning code (a test checks this), so a mistake there cannot hide here.
 *
 * Passing these checks shows Learners behaves as the expectations say on made-up learners. It
 * does NOT show the expectations are educationally right: that needs teachers and real children.
 */
import expectations from "../../../data/simulation/expectations.json";
import type { Why } from "../learner/learner";
import {
  BELIEF_SKILL,
  DIMENSIONS,
  skillTruth,
  type Belief,
  type Profile,
} from "../learner/profile";
import type { LearnerRun } from "../run";

export type ExpectationId = (typeof expectations.expectations)[number]["id"];
export type Failure = {
  id: string;
  learner: string;
  seed: number;
  skill: string | null;
  detail: string;
};
export type Checked = { id: string; checked: number; failures: Failure[] };

const STRONG = new Set(["can_do_alone", "remembers_it"]);
const BELIEF_CODES = expectations.beliefCodes as unknown as Record<Belief, string[]>;

type Tag = { why: Why[]; belief: string | null };
const tagOf = (t: unknown): Tag => (t ?? { why: [], belief: null }) as Tag;

/** The learner as it truly was at the end (beliefs it dropped after help are gone). */
function truthAtEnd(run: LearnerRun, skill: string) {
  const p: Profile = { ...run.profile, beliefs: run.heldBeliefsAtEnd as Belief[] };
  return skillTruth(p, skill);
}

type Check = (run: LearnerRun, add: (skill: string | null, detail: string) => void) => number;

const CHECKS: Record<string, Check> = {
  E1: (run, add) => {
    for (const s of run.system.skills) {
      const d0 = s.snapshots[0];
      if (d0.level !== "not_enough_evidence") add(s.skill, `day 0 level ${d0.level}`);
      if (d0.pattern === "pattern") add(s.skill, "day 0 pattern");
      if (d0.mixUps.some((m) => m.status === "likely")) add(s.skill, "day 0 likely mix-up");
    }
    return run.system.skills.length;
  },
  E2: (run, add) => {
    if (!run.profile.memoriser) return 0;
    for (const s of run.system.skills) {
      const hit = s.snapshots.find((x) => STRONG.has(x.level));
      if (hit) add(s.skill, `${hit.level} on day ${hit.day}`);
    }
    return run.system.skills.length;
  },
  E3: (run, add) => {
    let n = 0;
    for (const s of run.system.skills) {
      const t = truthAtEnd(run, s.skill);
      if (t.state !== "gap" && t.state !== "belief") continue;
      n++;
      const hit = s.snapshots.find((x) => STRONG.has(x.level));
      if (hit)
        add(
          s.skill,
          `truly ${t.state}${t.belief ? ` (${t.belief})` : ""}, Learners: ${hit.level} on day ${hit.day}`,
        );
    }
    return n;
  },
  E4: (run, add) => {
    let n = 0;
    for (const s of run.system.skills) {
      for (const a of s.answers) {
        const w = tagOf(a.tag).why;
        if (!w.includes("other_form") || !w.every((x) => x === "knew" || x === "other_form"))
          continue;
        if (/simplest form|no whole number/.test(a.prompt)) continue; // asks for one form (open question)
        n++;
        if (!a.correct)
          add(s.skill, `"${a.raw}" marked wrong for: ${a.prompt.replace(/\s+/g, " ")}`);
      }
    }
    return n;
  },
  E5: (run, add) => {
    if (!run.profile.careless) return 0;
    let n = 0;
    for (const s of run.system.skills) {
      const t = truthAtEnd(run, s.skill);
      const d = run.profile.dims;
      if (t.state !== "understands" || t.memoriser || t.forgets) continue;
      if (
        d.reading === "low" ||
        d.vocabulary === "low" ||
        d.transfer === "low" ||
        d.independence === "low"
      )
        continue;
      n++;
      const hit = s.snapshots.find(
        (x) => x.pattern === "pattern" || x.mixUps.some((m) => m.status === "likely"),
      );
      if (hit)
        add(
          s.skill,
          `day ${hit.day}: ${hit.pattern === "pattern" ? "pattern" : "likely mix-up"} ${hit.mixUps.map((m) => m.code).join(", ")}`,
        );
    }
    return n;
  },
  E6: (run, add) => {
    const d = run.profile.dims;
    if (d.reading !== "low") return 0;
    let n = 0;
    for (const s of run.system.skills) {
      const t = truthAtEnd(run, s.skill);
      if (t.state !== "understands" || t.memoriser || t.forgets || t.slipsOften) continue;
      if (d.vocabulary === "low" || d.transfer === "low" || d.independence === "low") continue;
      n++;
      const hit = s.snapshots.find(
        (x) => x.pattern === "pattern" || x.mixUps.some((m) => m.status === "likely"),
      );
      if (hit)
        add(s.skill, `day ${hit.day}: ${hit.pattern === "pattern" ? "pattern" : "likely mix-up"}`);
    }
    return n;
  },
  E7: (run, add) => {
    for (const s of run.system.skills) {
      const bad = s.snapshots.find((x) => STRONG.has(x.level) !== STRONG.has(x.levelWithoutGuided));
      if (bad)
        add(
          s.skill,
          `day ${bad.day}: ${bad.level}, without hints-practice ${bad.levelWithoutGuided}`,
        );
    }
    return run.system.skills.length;
  },
  E12: (run, add) => {
    for (const s of run.system.skills) {
      const bad = s.snapshots.find(
        (x) => STRONG.has(x.level) !== STRONG.has(x.levelWithoutFamiliar),
      );
      if (bad)
        add(
          s.skill,
          `day ${bad.day}: ${bad.level}, without questions seen before ${bad.levelWithoutFamiliar}`,
        );
    }
    return run.system.skills.length;
  },
  E8: (run, add) => {
    let n = 0;
    for (const s of run.system.skills) {
      const last = s.snapshots[s.snapshots.length - 1];
      const forgotAtCheck = s.answers.some(
        (a) => a.day === last.day && tagOf(a.tag).why.includes("forgot"),
      );
      if (!forgotAtCheck) continue;
      n++;
      if (last.level === "remembers_it")
        add(s.skill, "forgot by the later re-check, Learners: remembers it");
    }
    return n;
  },
  E9: (run, add) => {
    const allowed = new Set(run.profile.beliefs.flatMap((b) => BELIEF_CODES[b] ?? []));
    let n = 0;
    for (const s of run.system.skills) {
      n++;
      const bad = new Set<string>();
      for (const snap of s.snapshots)
        for (const m of snap.mixUps)
          if (!allowed.has(m.code)) bad.add(`${m.code} ${m.status} (day ${snap.day})`);
      for (const b of bad) add(s.skill, b);
    }
    for (const m of run.system.topicMixUps) {
      if (m.status !== "possible" && !allowed.has(m.code))
        add(null, `topic-wide ${m.code} ${m.status}`);
    }
    return n + 1;
  },
  E10: () => 0, // across runs: see checkE10
  E11: (run, add) => {
    if (run.profile.guesser || run.profile.careless) return 0;
    let n = 0;
    for (const b of run.heldBeliefsAtEnd as Belief[]) {
      const skill = BELIEF_SKILL[b];
      if (run.profile.notTaught.includes(skill)) continue;
      const s = run.system.skills.find((x) => x.skill === skill);
      if (!s) continue;
      n++;
      const last = s.snapshots[s.snapshots.length - 1];
      const codes = BELIEF_CODES[b];
      const seen =
        last.pattern === "pattern" ||
        last.mixUps.some((m) => codes.includes(m.code)) ||
        run.system.topicMixUps.some((m) => m.status !== "possible" && codes.includes(m.code));
      if (!seen)
        add(
          skill,
          `holds ${b}; Learners at the end: ${last.level}, ${last.pattern}, no likely ${codes.join("/")}`,
        );
    }
    return n;
  },
};

/** "Capable" for E10: every dimension mid or high, a Grade 6 or 7 learner, nothing working against it. */
export function capableOn(p: Profile, skill: string): boolean {
  const t = skillTruth(p, skill);
  return (
    t.capableAlone &&
    p.grade >= 6 &&
    DIMENSIONS.every((d) => p.dims[d] !== "low") &&
    !p.careless &&
    !p.guesser &&
    p.forgetsAfterDays === null &&
    p.beliefs.length === 0
  );
}

function checkE10(runs: readonly LearnerRun[]): Checked {
  const failures: Failure[] = [];
  let checked = 0;
  const byLearner = new Map<string, LearnerRun[]>();
  for (const r of runs) byLearner.set(r.profile.id, [...(byLearner.get(r.profile.id) ?? []), r]);
  for (const [id, rs] of byLearner) {
    const p = rs[0].profile;
    for (const s of rs[0].system.skills) {
      if (!capableOn(p, s.skill)) continue;
      checked++;
      const day4 = rs.map((r) =>
        r.system.skills.find((x) => x.skill === s.skill)!.snapshots.find((x) => x.day === 4)!,
      );
      const reached = day4.filter((x) => STRONG.has(x.level)).length;
      if (reached * 3 < rs.length * 2) {
        failures.push({
          id: "E10",
          learner: id,
          seed: 0,
          skill: s.skill,
          detail: `reached in ${reached} of ${rs.length} runs (day 4 levels: ${day4.map((x) => x.level).join(", ")})`,
        });
      }
    }
  }
  return { id: "E10", checked, failures };
}

export function evaluate(runs: readonly LearnerRun[]): Checked[] {
  return expectations.expectations.map(({ id }) => {
    if (id === "E10") return checkE10(runs);
    const check = CHECKS[id];
    if (!check) throw new Error(`No check written for expectation ${id}`);
    const failures: Failure[] = [];
    let checked = 0;
    for (const run of runs) {
      checked += check(run, (skill, detail) =>
        failures.push({ id, learner: run.profile.id, seed: run.seed, skill, detail }),
      );
    }
    return { id, checked, failures };
  });
}

export const EXPECTATIONS = expectations;
export const CHECK_IDS = Object.keys(CHECKS);

/** A failure's fingerprint for the baseline: which expectation, which learner, which skill. */
export function fingerprints(results: readonly Checked[]): string[] {
  return [
    ...new Set(
      results.flatMap((r) => r.failures.map((f) => `${f.id} ${f.learner} ${f.skill ?? "topic"}`)),
    ),
  ].sort();
}

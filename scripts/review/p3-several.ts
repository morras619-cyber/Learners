/**
 * Phase 3, priority 3 (Grade 6 fractions milestone): several mix-ups in one learner.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/p3-several.ts
 *
 * Answers the founder's five questions (10 December 2026) on the development populations, with
 * the adaptive follow-up (priority 2, with the chooser fix):
 *   1. several mix-ups identified in the same learner?
 *   2. similar-looking mix-ups told apart?
 *   3. evidence for one mix-up influencing another?
 *   4. fixing one changing the evidence for another?
 *   5. two explanations that remain indistinguishable recognised?
 * Questions 3 and 4 use COUNTERFACTUAL runs: the same made-up learner, same seed, without one of
 * its mix-ups (as if it had been fixed before the calendar started).
 *
 * Writes docs/review/simulation/phase3/p3-several-results.md. Simulation only; made-up learners.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { RUN_SEEDS } from "@/simulation/run";
import { s1Members, scenarioMembers, stressMembers } from "@/simulation/dx/population";
import { runCalendar, type Calendar, type DxRun } from "@/simulation/dx/run";
import { DEFAULT_TRAITS, dxTraitsSchema, type DxTraits } from "@/simulation/dx/learner/dx-learner";
import { activeBeliefs } from "@/simulation/dx/evaluate/accuracy";
import { SimLearner } from "@/simulation/learner/learner";
import {
  BELIEF_SKILL,
  DIMENSIONS,
  profileSchema,
  type Belief,
  type Profile,
} from "@/simulation/learner/profile";
import { hiddenSetSchema, toMember } from "@/simulation/hidden/schema";
import { outcomeOf, stats } from "@/simulation/hidden/evaluate";
import { diagnose3, type Options3 } from "@/simulation/dx3/run3";
import { ADAPTIVE } from "@/simulation/dx3/system/adaptive";
import type { Judge } from "@/simulation/dx3/system/model3";
import { BANK_P1, questionsFor } from "@/simulation/dx3/system/questions";
import { rivalPredictions, rivalsMatching } from "@/simulation/dx3/system/rivals";

const PERCENT = new Set(["PERCENT_AS_PLAIN_NUMBER", "PERCENT_FROM_DIGITS"]);
const judgeFor = (c: string): Judge => (PERCENT.has(c) ? "pattern" : "frozen");
const F: Options3 = { bank: BANK_P1, judgeFor, adaptive: ADAPTIVE };
const UNLIMITED: Options3 = {
  ...F,
  adaptive: { ...ADAPTIVE, perDay: 100, perRun: 1000 },
};

type Member = { profile: Profile; traits: DxTraits; seeds: readonly number[]; pop: string };
const seal = JSON.parse(readFileSync("data/simulation/hidden/set-1.seal.json", "utf8"));
const hidden = hiddenSetSchema.parse(JSON.parse(readFileSync(seal.file, "utf8")));
const MEMBERS: Member[] = [
  ...s1Members().map((m) => ({ ...m, seeds: RUN_SEEDS, pop: "S1" })),
  ...stressMembers().map((m) => ({ ...m, seeds: RUN_SEEDS, pop: "S1 guessers" })),
  ...scenarioMembers().map((m) => ({ ...m, seeds: RUN_SEEDS, pop: "DX scenarios" })),
  ...hidden.learners.map((l) => ({ ...toMember(l), seeds: hidden.seeds, pop: "hidden set 1" })),
];

/** The founder's example: adds tops and bottoms, thinks a bigger bottom number means a bigger
 * fraction (whole-number thinking), and has difficulty turning fractions into percentages. */
const EXAMPLE_BELIEFS: Belief[] = [
  "ADDS_TOPS_AND_BOTTOMS",
  "WHOLE_NUMBER_THINKING",
  "PERCENT_AS_PLAIN_NUMBER",
];
const mid = Object.fromEntries(DIMENSIONS.map((d) => [d, "mid"]));
const EXAMPLES: { name: string; profile: Partial<Profile>; traits?: Partial<DxTraits> }[] = [
  { name: "careful", profile: {} },
  { name: "guesses when unsure", profile: { guesser: true } },
  { name: "weak reader", profile: { dims: { ...mid, reading: "low" } as Profile["dims"] } },
  { name: "slips often", profile: { careless: true } },
  { name: "drops a mix-up after help", profile: { learnsFromHelp: true } },
  {
    name: "guesses, copies numbers",
    profile: { guesser: true },
    traits: { typedGuess: "copy", tapGuess: "plausible" },
  },
];
const exampleMember = (e: (typeof EXAMPLES)[number], beliefs = EXAMPLE_BELIEFS): Member => ({
  profile: profileSchema.parse({
    id: `P3-example-${e.name.replace(/\W+/g, "-")}`,
    grade: 6,
    dims: mid,
    beliefs,
    ...e.profile,
  }),
  traits: dxTraitsSchema.parse(e.traits ?? {}),
  seeds: RUN_SEEDS,
  pop: "founder's example",
});

const run = (m: Member, seed: number, o: Options3 = F, beliefs?: Belief[]): DxRun =>
  diagnose3(
    runCalendar(beliefs ? { ...m.profile, beliefs } : m.profile, seed, m.traits) as Calendar,
    o,
  );

const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : "n/a");
const row = (cells: (string | number)[]) => `| ${cells.join(" | ")} |`;
const BELIEF_CODES: Record<Belief, string[]> = {
  ADDS_TOPS_AND_BOTTOMS: ["ADDS_TOPS_AND_BOTTOMS"],
  WHOLE_NUMBER_THINKING: ["WHOLE_NUMBER_THINKING"],
  OF_MULTIPLIES_BY_BOTTOM: ["OF_MULTIPLIES_BY_BOTTOM"],
  EQUIV_ADDS_SAME_NUMBER: ["EQUIV_ADDS_SAME_NUMBER", "EQUIV_CHANGES_ONE_PART"],
  PERCENT_AS_PLAIN_NUMBER: ["PERCENT_AS_PLAIN_NUMBER", "PERCENT_FROM_DIGITS"],
  MIXED_SUBTRACTS_BACKWARDS: ["MIXED_SUBTRACTS_BACKWARDS"],
};
const beliefOf = (code: string) =>
  (Object.keys(BELIEF_CODES) as Belief[]).find((b) => BELIEF_CODES[b].includes(code)) ?? null;
const OPEN = new Set(["worth_investigating", "insufficient", "likely"]);
const SHORT: Record<string, string> = {
  likely: "L",
  insufficient: "?",
  worth_investigating: "w",
  observed: "o",
  none: "-",
};

const t0 = Date.now();
const L: string[] = [];
L.push(
  "# Phase 3, priority 3: several mix-ups in one learner (results)",
  "",
  "Simulation only: made-up learners. Generated by `scripts/review/p3-several.ts`, using the adaptive follow-up (priority 2 with the question-chooser fix). Units: a **held mix-up-day** is a mix-up truly held and showing on that day; **identified** means 'likely' that day. Hidden set 1 is a development set now (seen).",
  "",
  "Day-by-day codes in the example tables: L likely, ? we don't know yet (insufficient), w worth investigating, o observed only, - nothing; a lower-case letter in brackets means the learner did NOT hold the mix-up that day.",
  "",
);

// ---------------------------------------------------------------- 1. founder's example
L.push(
  "## 1. The founder's example learner",
  "",
  "Adds tops and bottoms; thinks the fraction with the bigger numbers (bottom first) is bigger; treats a percentage as a plain number. Six versions of the learner, three seeds each. Days 0, 1, 2, 3, 4, 12.",
  "",
  row([
    "Version",
    "Seed",
    "Adds tops and bottoms",
    "Whole-number thinking",
    "Percentages",
    "Confirmation questions",
  ]),
  row(Array(6).fill("---")),
);
const exampleFound = { showing: 0, found: 0, runs: 0, allFound: 0 };
for (const e of EXAMPLES) {
  const m = exampleMember(e);
  for (const seed of m.seeds) {
    const r = run(m, seed);
    let showing = 0;
    let found = 0;
    const cells = EXAMPLE_BELIEFS.map((b) => {
      const days = r.days.map((d) => {
        const held = activeBeliefs(r, d).includes(b);
        const c = SHORT[outcomeOf(d.dx, b)];
        return held ? c : `(${c.toLowerCase()})`;
      });
      const heldDays = r.days.filter((d) => activeBeliefs(r, d).includes(b));
      if (heldDays.length) {
        showing++;
        if (heldDays.some((d) => outcomeOf(d.dx, b) === "likely")) found++;
      }
      return days.join(" ");
    });
    exampleFound.runs++;
    exampleFound.showing += showing;
    exampleFound.found += found;
    if (showing && found === showing) exampleFound.allFound++;
    L.push(row([e.name, seed, ...cells, r.days.reduce((n, d) => n + d.probesAsked, 0)]));
  }
}
L.push(
  "",
  `Mix-ups identified at least once while held: **${exampleFound.found} of ${exampleFound.showing}**; all three identified in ${exampleFound.allFound} of ${exampleFound.runs} runs.`,
  "",
);

// ---------------------------------------------------------------- 2. several in one learner
type Rec = { m: Member; seed: number; r: DxRun };
const all: Rec[] = MEMBERS.flatMap((m) => m.seeds.map((seed) => ({ m, seed, r: run(m, seed) })));
const multi = all.filter((x) => x.m.profile.beliefs.length >= 2);
function heldIdentified(recs: Rec[], filter: (b: Belief, x: Rec) => boolean) {
  let held = 0;
  let id = 0;
  for (const x of recs)
    for (const d of x.r.days)
      for (const b of activeBeliefs(x.r, d))
        if (filter(b, x)) {
          held++;
          if (outcomeOf(d.dx, b) === "likely") id++;
        }
  return { held, id };
}
L.push(
  "## 2. Several mix-ups in the same learner (all development populations)",
  "",
  row([
    "Learner holds",
    "Runs",
    "Held mix-up-days",
    "identified",
    "Runs: all showing mix-ups found",
    "some",
    "none",
  ]),
  row(Array(7).fill("---")),
);
for (const [label, k] of [
  ["one mix-up", (n: number) => n === 1],
  ["two mix-ups", (n: number) => n === 2],
  ["three or more", (n: number) => n >= 3],
] as [string, (n: number) => boolean][]) {
  const recs = all.filter((x) => k(x.m.profile.beliefs.length));
  const h = heldIdentified(recs, () => true);
  let allF = 0;
  let some = 0;
  let none = 0;
  for (const x of recs) {
    const showing = x.m.profile.beliefs.filter((b) =>
      x.r.days.some((d) => activeBeliefs(x.r, d).includes(b)),
    );
    if (!showing.length) continue;
    const found = showing.filter((b) =>
      x.r.days.some((d) => activeBeliefs(x.r, d).includes(b) && outcomeOf(d.dx, b) === "likely"),
    ).length;
    if (found === showing.length) allF++;
    else if (found) some++;
    else none++;
  }
  L.push(row([label, recs.length, h.held, pct(h.id, h.held), allF, some, none]));
}
L.push("");

// ---------------------------------------------------------------- 3. similar-looking
L.push(
  "## 3. Telling similar-looking mix-ups apart",
  "",
  "**a. Do the confirmation questions overlap?** For every confirmation question (300 sets per mix-up), the answer each OTHER mix-up would give (the system's own model of each mix-up, `rivals.ts`), compared with the question's own prediction.",
  "",
);
const overlap = new Map<string, number>();
let checked = 0;
let ownOk = 0;
for (const code of Object.keys(BANK_P1))
  for (let s = 1; s <= 300; s++)
    for (const q of questionsFor(BANK_P1, code, s)) {
      if (q.role !== "sensitive") continue;
      checked++;
      const own = rivalPredictions(q.view.prompt)[code];
      if (own !== undefined && q.isPredicted(own)) ownOk++;
      for (const r of rivalsMatching(q.view.prompt, q.predicted, [code]))
        overlap.set(`${code} / ${r}`, (overlap.get(`${code} / ${r}`) ?? 0) + 1);
    }
L.push(
  `- The system's model of each mix-up reproduces the question's own prediction on ${ownOk} of ${checked} questions.`,
  ...(overlap.size
    ? [...overlap].map(([k, n]) => `- Same predicted answer: ${k} on ${n} questions.`)
    : ["- No two mix-ups predict the same answer on any question."]),
  "",
  "**b. Which mix-ups does the system open for a learner who holds only one?** Learners holding exactly one mix-up; share of runs in which another mix-up reached 'worth investigating' or beyond, and 'likely'. Learners holding none are shown for comparison (a general weakness should not be read as several specific mix-ups).",
  "",
  row([
    "Learner holds",
    "Runs",
    "another mix-up opened",
    "another mix-up likely",
    "questions per run on mix-ups not held (of all)",
    "most often opened",
  ]),
  row(Array(6).fill("---")),
);
for (const b of [...(Object.keys(BELIEF_CODES) as Belief[]), "none" as const]) {
  const recs = all.filter((x) =>
    b === "none"
      ? x.m.profile.beliefs.length === 0
      : x.m.profile.beliefs.length === 1 && x.m.profile.beliefs[0] === b,
  );
  if (!recs.length) continue;
  let opened = 0;
  let likely = 0;
  let spentOther = 0;
  let spentAll = 0;
  const which = new Map<string, number>();
  for (const x of recs) {
    const others = Object.values(x.r.codes).filter((s) => beliefOf(s.code) !== b);
    const o = others.filter((s) => x.r.days.some((d) => OPEN.has(d.dx[s.code] ?? "none")));
    if (o.length) opened++;
    if (others.some((s) => x.r.days.some((d) => d.dx[s.code] === "likely"))) likely++;
    for (const s of o) which.set(s.code, (which.get(s.code) ?? 0) + 1);
    const seen = new Set<unknown>();
    for (const c of Object.values(x.r.codes))
      for (const p of c.probes) {
        if (seen.has(p)) continue; // shared evidence is stored under both codes
        seen.add(p);
        spentAll++;
        if (beliefOf(c.code) !== b) spentOther++;
      }
  }
  const top = [...which].sort((a, c) => c[1] - a[1]).slice(0, 2);
  L.push(
    row([
      b,
      recs.length,
      pct(opened, recs.length),
      pct(likely, recs.length),
      `${(spentOther / recs.length).toFixed(1)} of ${(spentAll / recs.length).toFixed(1)}`,
      top.map(([c, n]) => `${c} (${n})`).join(", ") || "-",
    ]),
  );
}
L.push("");

// ---------------------------------------------------------------- 4/5. influence (counterfactual)
L.push(
  "## 4. Does one mix-up change the diagnosis of another? (with and without)",
  "",
  "For every run of a learner holding two or more mix-ups, and every pair (A, B) it holds: the same learner and seed is run again WITHOUT B (as if B had been fixed before the calendar). Compared: A's outcome on the days A is held in both runs. 'Budget only' repeats the comparison with no daily or run question limit, which separates sharing the question budget from changes in the learner's answers.",
  "",
);
type Diff = { days: number; sameOutcome: number; betterWithout: number; worseWithout: number };
const newDiff = (): Diff => ({ days: 0, sameOutcome: 0, betterWithout: 0, worseWithout: 0 });
function compare(o: Options3) {
  const total = newDiff();
  const byPair = new Map<string, Diff>();
  for (const x of multi)
    for (const B of x.m.profile.beliefs) {
      const without = run(
        x.m,
        x.seed,
        o,
        x.m.profile.beliefs.filter((b) => b !== B),
      );
      const withB = o === F ? x.r : run(x.m, x.seed, o);
      for (const A of x.m.profile.beliefs) {
        if (A === B) continue;
        const key = `${A} (without ${B})`;
        const d = byPair.get(key) ?? newDiff();
        for (let i = 0; i < withB.days.length; i++) {
          if (!activeBeliefs(withB, withB.days[i]).includes(A)) continue;
          if (!activeBeliefs(without, without.days[i]).includes(A)) continue;
          const a = outcomeOf(withB.days[i].dx, A);
          const b = outcomeOf(without.days[i].dx, A);
          for (const t of [d, total]) {
            t.days++;
            if ((a === "likely") === (b === "likely")) t.sameOutcome++;
            else if (b === "likely") t.betterWithout++;
            else t.worseWithout++;
          }
        }
        byPair.set(key, d);
      }
    }
  return { total, byPair };
}
const asIs = compare(F);
const unlimited = compare(UNLIMITED);
L.push(
  row([
    "Comparison",
    "Held days of A compared",
    "same (identified or not)",
    "identified only WITHOUT B",
    "identified only WITH B",
  ]),
  row(Array(5).fill("---")),
  row([
    "as proposed",
    asIs.total.days,
    pct(asIs.total.sameOutcome, asIs.total.days),
    `${asIs.total.betterWithout} (${pct(asIs.total.betterWithout, asIs.total.days)})`,
    `${asIs.total.worseWithout} (${pct(asIs.total.worseWithout, asIs.total.days)})`,
  ]),
  row([
    "no question limit (budget only)",
    unlimited.total.days,
    pct(unlimited.total.sameOutcome, unlimited.total.days),
    `${unlimited.total.betterWithout} (${pct(unlimited.total.betterWithout, unlimited.total.days)})`,
    `${unlimited.total.worseWithout} (${pct(unlimited.total.worseWithout, unlimited.total.days)})`,
  ]),
  "",
  "Pairs with the most differences (as proposed):",
  "",
  row(["Mix-up A (without B)", "days", "identified only without B", "identified only with B"]),
  row(Array(4).fill("---")),
  ...[...asIs.byPair]
    .filter(([, d]) => d.betterWithout + d.worseWithout > 0)
    .sort(
      (a, b) => b[1].betterWithout + b[1].worseWithout - (a[1].betterWithout + a[1].worseWithout),
    )
    .slice(0, 8)
    .map(([k, d]) => row([k, d.days, d.betterWithout, d.worseWithout])),
  "",
);

// ---------------------------------------------------------------- 5. fixing one during the calendar
/* The made-up learner drops ONLY mix-up B after help on B's skill (a learner-side scenario for
 * this script; the frozen learner drops every mix-up of a helped skill, so in the founder's
 * example all three disappear together on day 1). The system never sees which one was dropped. */
let onlyDrop: Belief | null = null;
const origAfterHelp = SimLearner.prototype.afterHelp;
SimLearner.prototype.afterHelp = function (this: SimLearner, skill: string) {
  if (onlyDrop === null) return origAfterHelp.call(this, skill);
  const beliefs = (this as unknown as { beliefs: Set<Belief> }).beliefs;
  if (BELIEF_SKILL[onlyDrop] === skill) beliefs.delete(onlyDrop);
  (this as unknown as { forgotten: Set<string> }).forgotten.delete(skill);
};
L.push(
  "## 5. When one mix-up is fixed during the calendar",
  "",
  "Every learner holding two or more mix-ups (development populations and the six versions of the founder's example), run again so that ONLY mix-up B is dropped after help on B's skill, while A stays. Compared with the run in which nothing is dropped: A's outcome on every day after B was dropped (A is held in both runs). Also shown: whether the system stopped naming B once B was gone.",
  "",
);
const multiAll: Member[] = [
  ...new Set(multi.map((x) => x.m)),
  ...EXAMPLES.map((e) => exampleMember(e)),
].map((m) => ({ ...m, profile: { ...m.profile, learnsFromHelp: false } }));
const fx = {
  runs: 0,
  dropped: 0,
  days: 0,
  same: 0,
  onlyKept: 0,
  onlyDropped: 0,
  bLikelyAfter: 0,
  bDaysAfter: 0,
};
for (const m of multiAll)
  for (const seed of m.seeds) {
    const base = run(m, seed);
    for (const B of m.profile.beliefs) {
      onlyDrop = B;
      const r = run({ ...m, profile: { ...m.profile, learnsFromHelp: true } }, seed);
      onlyDrop = null;
      fx.runs++;
      const dropDay = r.days.findIndex((d) => !d.held.includes(B));
      if (dropDay < 0) continue;
      fx.dropped++;
      for (let i = dropDay; i < r.days.length; i++) {
        fx.bDaysAfter++;
        if (outcomeOf(r.days[i].dx, B) === "likely") fx.bLikelyAfter++;
        for (const A of m.profile.beliefs) {
          if (A === B) continue;
          if (!activeBeliefs(r, r.days[i]).includes(A)) continue;
          if (!activeBeliefs(base, base.days[i]).includes(A)) continue;
          fx.days++;
          const k = outcomeOf(base.days[i].dx, A) === "likely";
          const d = outcomeOf(r.days[i].dx, A) === "likely";
          if (k === d) fx.same++;
          else if (k) fx.onlyKept++;
          else fx.onlyDropped++;
        }
      }
    }
  }
L.push(
  `Runs: ${fx.runs} (learner x seed x mix-up B); B was actually dropped (help reached B's skill) in ${fx.dropped}.`,
  "",
  row(["After B was dropped", "Days", "Result"]),
  row(Array(3).fill("---")),
  row(["A still held: same outcome as when B is kept", fx.days, pct(fx.same, fx.days)]),
  row(["A identified only when B is kept", fx.onlyKept, pct(fx.onlyKept, fx.days)]),
  row(["A identified only when B is dropped", fx.onlyDropped, pct(fx.onlyDropped, fx.days)]),
  row([
    "B (no longer held) still named 'likely'",
    fx.bLikelyAfter,
    `${pct(fx.bLikelyAfter, fx.bDaysAfter)} of ${fx.bDaysAfter} days`,
  ]),
  "",
);

// ---------------------------------------------------------------- 6. indistinguishable
L.push("## 6. Explanations that remain indistinguishable", "");
const alt = new Map<string, number>();
let likelyConclusions = 0;
for (const x of all)
  for (const s of Object.values(x.r.codes)) {
    if (!s.trace.some((t) => t.includes("LIKELY"))) continue;
    likelyConclusions++;
    const a = s.alternatives.find((y) => y.name === "another mix-up");
    const k = a ? `${a.status}: ${a.why}` : "not recorded";
    alt.set(k, (alt.get(k) ?? 0) + 1);
  }
L.push(
  `Conclusions ('likely' at some point, run x code): ${likelyConclusions}. What the last record says about "another mix-up":`,
  "",
  ...[...alt].sort((a, b) => b[1] - a[1]).map(([k, n]) => `- ${n}: ${k}`),
  "",
);

// ---------------------------------------------------------------- burden
const per = all.map((x) => x.r.days.reduce((n, d) => n + d.probesAsked, 0));
const perMulti = multi.map((x) => x.r.days.reduce((n, d) => n + d.probesAsked, 0));
const s = stats(per);
const sm = stats(perMulti);
L.push(
  "## 7. Question burden",
  "",
  row(["Learners", "Runs", "confirmation questions per run: mean", "median", "most"]),
  row(Array(5).fill("---")),
  row(["all", per.length, s.mean.toFixed(1), s.median, s.max]),
  row(["holding two or more mix-ups", perMulti.length, sm.mean.toFixed(1), sm.median, sm.max]),
  "",
);

mkdirSync("docs/review/simulation/phase3", { recursive: true });
const path = "docs/review/simulation/phase3/p3-several-results.md";
writeFileSync(path, L.join("\n"));
execFileSync("npx", ["prettier", "--write", path], { stdio: "ignore" });
console.log(`Wrote ${path} in ${Math.round((Date.now() - t0) / 1000)} s.`);
void DEFAULT_TRAITS;

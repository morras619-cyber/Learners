/**
 * Phase 3, priority 4 (Grade 6 fractions milestone): INVESTIGATION of answer patterns beyond
 * single mix-ups ("varied wrong answers", "mostly not sure", "mostly right").
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/p4-patterns.ts
 *
 * The system's pattern reader (src/simulation/dx3/system/patterns.ts) sees only answers. This
 * script compares it with the made-up learner's own record of WHY each answer was wrong (the
 * system never sees that), and measures what pausing mix-up questions on such patterns would save
 * and cost. Writes docs/review/simulation/phase3/p4-results.md. Simulation only.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { RUN_SEEDS } from "@/simulation/run";
import { s1Members, scenarioMembers, stressMembers } from "@/simulation/dx/population";
import { runCalendar, type Calendar } from "@/simulation/dx/run";
import { dxTraitsSchema, type DxTraits } from "@/simulation/dx/learner/dx-learner";
import { activeBeliefs } from "@/simulation/dx/evaluate/accuracy";
import {
  BELIEF_SKILL,
  DIMENSIONS,
  profileSchema,
  type Profile,
} from "@/simulation/learner/profile";
import { hiddenSetSchema, toMember } from "@/simulation/hidden/schema";
import { measure, stats } from "@/simulation/hidden/evaluate";
import { diagnose3, type DxRun3, type Options3 } from "@/simulation/dx3/run3";
import { ADAPTIVE } from "@/simulation/dx3/system/adaptive";
import type { Judge } from "@/simulation/dx3/system/model3";
import { BANK_P1, questionsFor } from "@/simulation/dx3/system/questions";
import { PATTERN_RULES, type NextStep, type PatternName } from "@/simulation/dx3/system/patterns";

const PERCENT = new Set(["PERCENT_AS_PLAIN_NUMBER", "PERCENT_FROM_DIGITS"]);
const judgeFor = (c: string): Judge => (PERCENT.has(c) ? "pattern" : "frozen");
const F: Options3 = { bank: BANK_P1, judgeFor, adaptive: ADAPTIVE };
const PAUSE: Options3 = { ...F, adaptive: { ...ADAPTIVE, pauseOnPattern: true } };
const V2 = { ...PATTERN_RULES, tapsWeak: true };
const F2: Options3 = { ...F, patternRules: V2 };
const PAUSE2: Options3 = { ...PAUSE, patternRules: V2 };

type Member = { profile: Profile; traits: DxTraits; seeds: readonly number[] };
const seal = JSON.parse(readFileSync("data/simulation/hidden/set-1.seal.json", "utf8"));
const hidden = hiddenSetSchema.parse(JSON.parse(readFileSync(seal.file, "utf8")));
const MEMBERS: Member[] = [
  ...[...s1Members(), ...stressMembers(), ...scenarioMembers()].map((m) => ({
    ...m,
    seeds: RUN_SEEDS,
  })),
  ...hidden.learners.map((l) => ({ ...toMember(l), seeds: hidden.seeds })),
];
const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : "n/a");
const row = (cells: (string | number)[]) => `| ${cells.join(" | ")} |`;

/* ------------------------------------------------------------ the learner's true reasons */
type Reason = "a mix-up" | "reading" | "not knowing" | "slip" | "other";
const READING = new Set(["misread", "unknown_word", "wording", "symbols"]);
const NOT_KNOWING = new Set([
  "did_not_know",
  "guessed",
  "no_transfer",
  "unsure_alone",
  "needs_help",
  "forgot",
  "guess_plausible",
  "guess_repeat",
  "guess_copy",
  "guess_seen",
]);
const SLIP = new Set(["slip", "swapped_when_writing", "stopped_early", "claim_flipped"]);
/** The reason behind one wrong or "not sure" answer (a mix-up first, then reading, then not
 * knowing, then slips: e.g. a guess forced by the wording is a reading reason). */
function reasonOf(why: readonly string[]): Reason {
  if (why.includes("belief")) return "a mix-up";
  if (why.some((w) => READING.has(w))) return "reading";
  if (why.some((w) => NOT_KNOWING.has(w))) return "not knowing";
  if (why.some((w) => SLIP.has(w))) return "slip";
  return "other";
}
const ACTION_FOR: Record<Reason, NextStep | null> = {
  "a mix-up": "follow up the mix-up",
  reading: "support reading",
  "not knowing": "teach the skill again",
  slip: "keep practising",
  other: null,
};

/** What really lay behind the trouble on one skill, in the same window the reader used. */
function truthOn(run: DxRun3, skill: string, day: number) {
  const from = day - ADAPTIVE.evidenceDays + 1;
  const helped = run.system.skills.find((s) => s.skill === skill)?.helpTries.length;
  const start = helped && day >= 1 ? Math.max(from, 1) : from;
  const wrongs = run.system.skills
    .find((s) => s.skill === skill)!
    .answers.filter(
      (a) => a.day >= start && a.day <= day && a.activity !== "guided" && !a.familiar && !a.correct,
    );
  const n = new Map<Reason, number>();
  for (const a of wrongs) {
    const r = reasonOf(((a.tag as { why?: string[] })?.why ?? []) as string[]);
    n.set(r, (n.get(r) ?? 0) + 1);
  }
  const sorted = [...n].sort((a, b) => b[1] - a[1]);
  const top = sorted[0];
  const dominant: Reason | "mixed" | "none" = !top
    ? "none"
    : sorted[1] && sorted[1][1] === top[1]
      ? "mixed"
      : top[0];
  const d = run.days.find((x) => x.day === day)!;
  const holds = activeBeliefs(run, d).some((b) => BELIEF_SKILL[b] === skill);
  return { dominant, holds, wrongs: wrongs.length, n };
}

/* ------------------------------------------------------------ runs */
const t0 = Date.now();
const cals = MEMBERS.flatMap((m) =>
  m.seeds.map((s) => runCalendar(m.profile, s, m.traits) as Calendar),
);
const asIs = cals.map((c) => diagnose3(c, F));
const asIs2 = cals.map((c) => diagnose3(c, F2));
const paused = cals.map((c) => diagnose3(c, PAUSE));
const paused2 = cals.map((c) => diagnose3(c, PAUSE2));

const L: string[] = [];
L.push(
  "# Phase 3, priority 4: answer patterns beyond single mix-ups (results)",
  "",
  "INVESTIGATION, simulation only, made-up learners. Generated by `scripts/review/p4-patterns.ts`. All development populations (S1, S1 guessers, DX scenarios, hidden set 1, now seen): " +
    `${cals.length} runs. A **skill-day** is one skill on one day of one run; the pattern is read from the answers of the last 7 days (not guided, not seen before), before that day's confirmation questions. The **true reason** comes from the made-up learner's own record of why each wrong or 'not sure' answer happened; the system never sees it.`,
  "",
);

/* ------------------------------------------------------------ 1-2. the two reader versions */
const PATTERNS: PatternName[] = [
  "not enough yet",
  "one mix-up",
  "mostly right",
  "mostly not sure",
  "varied wrong answers",
  "unclear",
];
const REASONS: (Reason | "mixed" | "none")[] = [
  "a mix-up",
  "not knowing",
  "reading",
  "slip",
  "other",
  "mixed",
  "none",
];
function patternSections(runs: DxRun3[], n: number, label: string) {
  const grid = new Map<string, number>();
  const action = new Map<PatternName, { n: number; agree: number; mixUpMissed: number }>();
  const heldInVaried = { n: 0, holds: 0 };
  for (const run of runs)
    for (const d of run.days)
      for (const [skill, p] of Object.entries(run.patterns?.[d.day] ?? {})) {
        const t = truthOn(run, skill, d.day);
        if (t.wrongs === 0 && p.pattern === "not enough yet") continue;
        const k = `${p.pattern}|${t.dominant}`;
        grid.set(k, (grid.get(k) ?? 0) + 1);
        if (p.next !== "keep watching") {
          const a = action.get(p.pattern) ?? { n: 0, agree: 0, mixUpMissed: 0 };
          a.n++;
          if (t.dominant !== "mixed" && t.dominant !== "none" && ACTION_FOR[t.dominant] === p.next)
            a.agree++;
          if (t.holds && p.next !== "follow up the mix-up") a.mixUpMissed++;
          action.set(p.pattern, a);
        }
        if (p.pattern === "varied wrong answers") {
          heldInVaried.n++;
          if (t.holds) heldInVaried.holds++;
        }
      }
  L.push(
    `## ${n}.1 What lies behind each pattern (${label})`,
    "",
    "Skill-days with at least one wrong answer in the window, by the pattern the system read and the TRUE main reason for the wrong answers ('mixed': two reasons tie).",
    "",
    row(["Pattern read", ...REASONS, "skill-days"]),
    row(Array(REASONS.length + 2).fill("---")),
  );
  for (const p of PATTERNS) {
    const cells = REASONS.map((r) => grid.get(`${p}|${r}`) ?? 0);
    const n = cells.reduce((a, b) => a + b, 0);
    if (!n) continue;
    L.push(row([p, ...cells.map((c) => `${c} (${pct(c, n)})`), n]));
  }
  L.push(
    "",
    `Of the skill-days read as **varied wrong answers**, the learner truly held a mix-up on that skill on ${heldInVaried.holds} of ${heldInVaried.n} (${pct(heldInVaried.holds, heldInVaried.n)}).`,
    "",
  );

  /* ------------------------------------------------------------ 2. usefulness */
  L.push(
    `## ${n}.2 Does the suggested next step fit the true reason? (${label})`,
    "",
    "For every skill-day on which the reader suggests a step (not 'keep watching'): the step that fits the true main reason is: a mix-up -> follow up the mix-up; not knowing -> teach the skill again; reading -> support reading; slips -> keep practising. 'Mix-up held, other step' counts skill-days on which the learner truly held a mix-up on that skill but the step was something else (targeted teaching would be missed if the mix-up follow-up did not also run).",
    "",
    row([
      "Pattern read",
      "skill-days with a step",
      "step fits the true reason",
      "mix-up held, other step",
    ]),
    row(Array(4).fill("---")),
  );
  let tn = 0;
  let ta = 0;
  for (const [p, a] of action) {
    tn += a.n;
    ta += a.agree;
    L.push(row([p, a.n, pct(a.agree, a.n), `${a.mixUpMissed} (${pct(a.mixUpMissed, a.n)})`]));
  }
  L.push(row(["all", tn, pct(ta, tn), ""]), "");

  /* ------------------------------------------------------------ 3. competing explanations */
  const expl = new Map<string, Map<string, number>>();
  for (const run of runs)
    for (const d of run.days)
      for (const [skill, p] of Object.entries(run.patterns?.[d.day] ?? {})) {
        if (p.pattern !== "varied wrong answers" && p.pattern !== "mostly right") continue;
        const t = truthOn(run, skill, d.day);
        for (const e of p.explanations) {
          if (e.name !== "reading the question" && e.name !== "guessing") continue;
          const truthHas =
            e.name === "reading the question" ? (t.n.get("reading") ?? 0) > 0 : run.profile.guesser;
          const k = `${p.pattern}: ${e.name}`;
          const m = expl.get(k) ?? new Map<string, number>();
          const kk = `${e.status}|${truthHas ? "yes" : "no"}`;
          m.set(kk, (m.get(kk) ?? 0) + 1);
          expl.set(k, m);
        }
      }
  L.push(
    `## ${n}.3 Competing explanations kept open (${label})`,
    "",
    "How the reader rated reading and guessing, against the truth (reading: at least one wrong answer truly came from reading or wording; guessing: the made-up learner guesses when unsure). A good reader says 'points to' rarely and mostly when true, and 'less likely' mostly when false.",
    "",
    row(["Pattern: explanation", "status", "true", "not true"]),
    row(Array(4).fill("---")),
  );
  for (const [k, m] of expl)
    for (const st of ["points to", "not ruled out", "less likely", "not checked"]) {
      const y = m.get(`${st}|yes`) ?? 0;
      const n = m.get(`${st}|no`) ?? 0;
      if (y + n) L.push(row([k, st, y, n]));
    }
  L.push("");
}
L.push(
  "Two versions of the pattern reader are compared. **Version 1** counts every wrong answer that matches a mix-up as a match. **Version 2** counts a match only when the answer was typed, or shown by a confirmation question: a tap on a multiple-choice option that a mix-up would choose counts with the other wrong answers (in the practice data, a tapped match came from a truly held mix-up 361 times in 4,501; a typed match 321 times in 993).",
  "",
);
patternSections(asIs, 1, "version 1: every match counts");
patternSections(asIs2, 2, "version 2: taps alone are weak");

/* The two together: a mix-up the follow-up calls 'likely' on that skill comes first; otherwise
 * the pattern reader's step. */
{
  const tally = new Map<string, { n: number; agree: number; held: number; heldOther: number }>();
  for (const [label, runs] of [
    ["pattern reader alone (version 2)", asIs2],
    ["mix-up 'likely' first, then the pattern reader (version 2)", asIs2],
  ] as const)
    for (const run of runs)
      for (const d of run.days)
        for (const [skill, p] of Object.entries(run.patterns?.[d.day] ?? {})) {
          const likely = Object.entries(d.dx).some(
            ([c, o]) => o === "likely" && questionsFor(BANK_P1, c, 0)[0]?.skill === skill,
          );
          const step: NextStep =
            label.startsWith("mix-up") && likely ? "follow up the mix-up" : p.next;
          if (step === "keep watching") continue;
          const t = truthOn(run, skill, d.day);
          const x = tally.get(label) ?? { n: 0, agree: 0, held: 0, heldOther: 0 };
          x.n++;
          if (t.dominant !== "mixed" && t.dominant !== "none" && ACTION_FOR[t.dominant] === step)
            x.agree++;
          if (t.holds) {
            x.held++;
            if (step !== "follow up the mix-up") x.heldOther++;
          }
          tally.set(label, x);
        }
  L.push(
    "## 2.4 The pattern reader together with the mix-up follow-up",
    "",
    "The step on each skill-day when a mix-up the follow-up calls 'likely' on that skill comes first. 'Held mix-up, other step': of the skill-days with a step on which the learner truly held a mix-up, how many got a different step.",
    "",
    row([
      "Version",
      "skill-days with a step",
      "step fits the true reason",
      "held mix-up, other step",
    ]),
    row(Array(4).fill("---")),
    ...[...tally].map(([k, x]) =>
      row([k, x.n, pct(x.agree, x.n), `${x.heldOther} of ${x.held} (${pct(x.heldOther, x.held)})`]),
    ),
    "",
  );
}

/* ------------------------------------------------------------ 4. pausing mix-up questions */
function summary(runs: DxRun3[]) {
  const m = measure(runs, "DX");
  const per = runs.map((r) => r.days.reduce((n, d) => n + d.probesAsked, 0));
  let notHeld = 0;
  for (const r of runs) {
    const heldCodes = new Set(
      r.days
        .flatMap((d) => activeBeliefs(r, d))
        .flatMap((b) => [
          b,
          ...(b === "PERCENT_AS_PLAIN_NUMBER" ? ["PERCENT_FROM_DIGITS"] : []),
          ...(b === "EQUIV_ADDS_SAME_NUMBER" ? ["EQUIV_CHANGES_ONE_PART"] : []),
        ]),
    );
    const seen = new Set<unknown>();
    for (const c of Object.values(r.codes))
      for (const p of c.probes) {
        if (seen.has(p)) continue;
        seen.add(p);
        if (!heldCodes.has(c.code)) notHeld++;
      }
  }
  return { m, s: stats(per), notHeld: notHeld / runs.length };
}
const a = summary(asIs);
const b = summary(paused);
const c = summary(paused2);
L.push(
  "## 3. If mix-up questions paused on 'varied wrong answers' or 'mostly not sure' (measurement only, not proposed)",
  "",
  "The pause applies only while no confirmation answer has shown the mix-up. Held mix-up-days: " +
    `${a.m.heldDays.total}; learner-days: ${a.m.learnerDays}.`,
  "",
  row([
    "Version",
    "False diagnoses",
    "identified",
    "unresolved",
    "missed",
    "questions per run: mean / median / most",
    "questions per run on mix-ups not held",
  ]),
  row(Array(7).fill("---")),
  ...[
    ["proposed (priority 3)", a],
    ["with the pause, reader version 1", b],
    ["with the pause, reader version 2", c],
  ].map(([n, x]) => {
    const v = x as typeof a;
    return row([
      n as string,
      v.m.falseDays,
      pct(v.m.heldDays.correct, v.m.heldDays.total),
      pct(v.m.heldDays.unresolved, v.m.heldDays.total),
      pct(v.m.heldDays.missed + v.m.heldDays.noticedOnly, v.m.heldDays.total),
      `${v.s.mean.toFixed(1)} / ${v.s.median} / ${v.s.max}`,
      v.notHeld.toFixed(1),
    ]);
  }),
  "",
);

/* ------------------------------------------------------------ 5. the founder's two children */
const mid = Object.fromEntries(DIMENSIONS.map((d) => [d, "mid"]));
const child = (id: string, p: Partial<Profile>, t: Partial<DxTraits> = {}): Member => ({
  profile: profileSchema.parse({ id, grade: 6, dims: mid, ...p }),
  traits: dxTraitsSchema.parse(t),
  seeds: RUN_SEEDS,
});
const CHILDREN: [string, Member][] = [
  ["A: adds tops and bottoms", child("P4-A", { beliefs: ["ADDS_TOPS_AND_BOTTOMS"] })],
  ["B: not taught adding, guesses", child("P4-B", { notTaught: ["FR6-ADDSUB"], guesser: true })],
  ["C: not taught adding, says 'not sure'", child("P4-C", { notTaught: ["FR6-ADDSUB"] })],
  ["D: knows it, trouble with wording", child("P4-D", {}, { wordingTrouble: true })],
  ["E: knows it, careless", child("P4-E", { careless: true })],
];
L.push(
  "## 4. The founder's two children (and three more)",
  "",
  "Adding and subtracting fractions (FR6-ADDSUB), days 0, 1, 2, 3, 4, 12, three seeds each. Each cell: the pattern read (reader version 2), then the suggested step.",
  "",
  row([
    "Child",
    "Seed",
    "Patterns, day by day",
    "Confirmation questions on adding",
    "Mix-up 'likely' by day",
  ]),
  row(Array(5).fill("---")),
);
const SHORT: Record<string, string> = {
  "not enough yet": "not enough",
  "one mix-up": "ONE MIX-UP",
  "mostly right": "mostly right",
  "mostly not sure": "NOT SURE",
  "varied wrong answers": "VARIED",
  unclear: "unclear",
};
const ADD_CODES = new Set(
  Object.keys(BANK_P1).filter((c) => questionsFor(BANK_P1, c, 0)[0]?.skill === "FR6-ADDSUB"),
);
for (const [name, m] of CHILDREN)
  for (const seed of m.seeds) {
    const r = diagnose3(runCalendar(m.profile, seed, m.traits) as Calendar, F2);
    const cells = r.days.map((d) => {
      const p = r.patterns?.[d.day]?.["FR6-ADDSUB"];
      return p ? `${SHORT[p.pattern]} (${p.next})` : "-";
    });
    const q = Object.values(r.codes)
      .filter((c) => ADD_CODES.has(c.code))
      .reduce((n, c) => n + c.probes.length, 0);
    const found = r.days
      .map((d) =>
        Object.entries(d.dx).some(([c, o]) => ADD_CODES.has(c) && o === "likely") ? "L" : "-",
      )
      .join(" ");
    L.push(row([name, seed, cells.join("; "), q, found]));
  }
L.push("");

/* ------------------------------------------------------------ 5. how soon */
L.push(
  "## 5. How soon is there a step to act on? (reader version 2)",
  "",
  "For every run and skill on which the learner gave at least one wrong or 'not sure' answer by the end: the first day on which the reader suggests a step (anything but 'keep watching'), and, for comparison, the first day the mix-up follow-up reaches 'likely' when the learner truly holds a mix-up on that skill.",
  "",
);
const firstStep = new Map<string, number>();
const firstLikely = new Map<string, number>();
let cases = 0;
let mixCases = 0;
for (const run of asIs2)
  for (const sk of run.system.skills) {
    if (!sk.answers.some((a) => !a.correct && a.activity !== "guided")) continue;
    cases++;
    const d = run.days.find((x) => {
      const p = run.patterns?.[x.day]?.[sk.skill];
      return p && p.next !== "keep watching";
    });
    const k = d ? `day ${d.day}` : "never";
    firstStep.set(k, (firstStep.get(k) ?? 0) + 1);
    const held = run.days.some((x) =>
      activeBeliefs(run, x).some((b) => BELIEF_SKILL[b] === sk.skill),
    );
    if (held) {
      mixCases++;
      const codes = Object.keys(BANK_P1).filter(
        (c) => questionsFor(BANK_P1, c, 0)[0]?.skill === sk.skill,
      );
      const l = run.days.find((x) => codes.some((c) => x.dx[c] === "likely"));
      const kk = l ? `day ${l.day}` : "never";
      firstLikely.set(kk, (firstLikely.get(kk) ?? 0) + 1);
    }
  }
const DAYKEYS = ["day 0", "day 1", "day 2", "day 3", "day 4", "day 12", "never"];
L.push(
  row(["First day", ...DAYKEYS]),
  row(Array(DAYKEYS.length + 1).fill("---")),
  row([
    `a step from the pattern reader (${cases} run-skills)`,
    ...DAYKEYS.map((k) => pct(firstStep.get(k) ?? 0, cases)),
  ]),
  row([
    `'likely' from the mix-up follow-up (${mixCases} run-skills with a held mix-up)`,
    ...DAYKEYS.map((k) => pct(firstLikely.get(k) ?? 0, mixCases)),
  ]),
  "",
);

mkdirSync("docs/review/simulation/phase3", { recursive: true });
const path = "docs/review/simulation/phase3/p4-results.md";
writeFileSync(path, L.join("\n"));
execFileSync("npx", ["prettier", "--write", path], { stdio: "ignore" });
console.log(`Wrote ${path} in ${Math.round((Date.now() - t0) / 1000)} s.`);

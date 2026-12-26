/**
 * S1 INVESTIGATION (founder, 9 December 2026): a READ-ONLY analysis of the S1 simulation.
 *
 * It changes nothing in Learners or in S1. It reruns the same S1 learners and seeds, then:
 *   1. traces every E5 and E9 failure back to the exact answers behind it (question kind,
 *      format, the made-up learner's true reason, how independent the evidence was);
 *   2. tries CANDIDATE evidence rules for mix-ups on the very same answers, to show what each
 *      would have concluded. The candidates are PROTOTYPES for the founder to decide on, not
 *      Learners rules: they live only in this script, and they read only what Learners can see
 *      (format, right or wrong, "not sure", the predicted mix-up code, day, kind of question),
 *      never a learner's true reason;
 *   3. breaks down the five E10 cases (evidence available by day 4, what went wrong).
 *
 * Run: npx tsx scripts/review/s1-investigation.ts  (writes docs/review/simulation/s1-investigation-data.md)
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import expectations from "../../data/simulation/expectations.json";
import {
  RULES,
  misconceptionFindings,
  saDay,
  skillEvidence,
  type EvidenceAttempt,
} from "../../src/diagnosis/evidence";
import { BRAIN_RULES } from "../../src/learning/brain";
import { GENERATORS, generateDx, isGeneratorKey } from "../../src/diagnosis/generators";
import { messagesFor } from "../../src/i18n";
import { seededRng } from "../../src/practice/numbers";
import { evaluate, capableOn } from "../../src/simulation/evaluate/evaluate";
import type { Why } from "../../src/simulation/learner/learner";
import { BELIEF_SKILL, skillTruth, type Belief } from "../../src/simulation/learner/profile";
import { runAll, type LearnerRun } from "../../src/simulation/run";
import { pilotItems, type LoggedAnswer } from "../../src/simulation/sut/fractions";

const OUT = "docs/review/simulation/s1-investigation-data.md";
const BELIEF_CODES = expectations.beliefCodes as unknown as Record<Belief, string[]>;
type Tag = { why: Why[]; belief: Belief | null };
const tagOf = (a: LoggedAnswer): Tag => (a.tag ?? { why: [], belief: null }) as Tag;

// ---------------------------------------------------------------------------------------
// The format of each kind of question (what a guess can land on)

type Format = "yes/no statement" | "tap, 2 choices" | "tap, 3 choices" | "tap, 4 choices" | "typed";
const FORMAT = new Map<string, Format>();
{
  const m = messagesFor("en");
  for (const i of pilotItems()) {
    if (!isGeneratorKey(i.generator)) continue;
    const q = generateDx(i.generator, i.params, seededRng(1), m);
    let f: Format = "typed";
    if (q.type === "multiple_choice") {
      if (i.generator === "claim") f = "yes/no statement";
      else f = `tap, ${Math.min(4, q.choices.length)} choices` as Format;
    }
    FORMAT.set(i.id, f);
  }
}
const formatOf = (itemId: string): Format => FORMAT.get(itemId) ?? "typed";
const generatorOf = (itemId: string) => itemId.split(":")[2];
const kindOf = (itemId: string) => `${itemId.split(":")[0]} ${generatorOf(itemId)}`;

// ---------------------------------------------------------------------------------------
// Which answers Learners counts

/** Independent answers, as the Learning Brain counts them (no hints practice, not familiar). */
const independent = (a: LoggedAnswer) => a.activity !== "guided" && !a.familiar;
/** Counted answers, as the topic-wide Stage 22 rules count them (familiar ones included). */
const counted = (a: LoggedAnswer) => a.activity !== "guided";
const endOfDay = (run: LearnerRun, day: number) =>
  Math.max(
    ...run.system.skills.flatMap((s) => s.answers.filter((a) => a.day <= day).map((a) => +a.at)),
  );

function toAttempt(a: LoggedAnswer): EvidenceAttempt {
  return {
    skillCode: a.skill,
    itemId: a.itemId,
    category: a.category,
    correct: a.correct,
    notSure: a.notSure,
    misconception: a.misconception,
    couldShow: a.couldShow,
    multipleChoice: a.multipleChoice,
    at: a.at,
  };
}

/** The true reason behind one sighting of a code (the made-up learner's own record). */
function truthOf(a: LoggedAnswer, code: string): string {
  const t = tagOf(a);
  if (t.belief && (BELIEF_CODES[t.belief] ?? []).includes(code)) return "held belief (this code)";
  if (t.why.includes("guessed")) return "guess";
  if (t.why.includes("claim_flipped")) return "reasoned wrongly about a statement";
  if (t.why.includes("misread")) return "misread the question";
  if (t.why.includes("stopped_early")) return "stopped after the first step";
  if (t.why.includes("slip") || t.why.includes("symbols")) return "slip";
  if (t.belief) return "held belief (other code)";
  if (t.why.includes("swapped_when_writing")) return "wrote it down wrongly";
  return t.why.join("+") || "unknown";
}

// ---------------------------------------------------------------------------------------
// Part 1: every E9 and E5 case, traced to its answers

type Case = {
  expectation: "E9" | "E5";
  learner: string;
  seed: number;
  scope: string; // a skill, or "topic-wide"
  code: string;
  status: string;
  day: number | null;
  sightings: LoggedAnswer[];
  traits: string;
};

function traitsOf(run: LearnerRun): string {
  const p = run.profile;
  const t: string[] = [];
  if (p.guesser) t.push("guesser");
  if (p.careless) t.push("careless");
  if (p.memoriser) t.push("memoriser");
  if (p.forgetsAfterDays !== null) t.push("forgets");
  if (p.beliefs.length) t.push(`holds ${p.beliefs.join(", ")}`);
  if (p.notTaught.length) t.push(`not taught ${p.notTaught.join(", ")}`);
  const low = Object.entries(p.dims)
    .filter(([, v]) => v === "low")
    .map(([k]) => k);
  if (low.length) t.push(`low ${low.join(", ")}`);
  return t.join("; ") || "-";
}

function casesOf(runs: readonly LearnerRun[]): Case[] {
  const out: Case[] = [];
  for (const run of runs) {
    const allowed = new Set(run.profile.beliefs.flatMap((b) => BELIEF_CODES[b] ?? []));
    for (const s of run.system.skills) {
      const firstBad = new Map<string, { day: number; status: string }>();
      for (const snap of s.snapshots)
        for (const m of snap.mixUps)
          if (!allowed.has(m.code) && !firstBad.has(m.code))
            firstBad.set(m.code, { day: snap.day, status: m.status });
      for (const [code, { day, status }] of firstBad) {
        const upTo = endOfDay(run, day);
        out.push({
          expectation: "E9",
          learner: run.profile.id,
          seed: run.seed,
          scope: s.skill,
          code,
          status,
          day,
          sightings: s.answers.filter(
            (a) => independent(a) && +a.at <= upTo && a.misconception === code,
          ),
          traits: traitsOf(run),
        });
      }
    }
    const all = run.system.skills.flatMap((s) => s.answers);
    for (const m of run.system.topicMixUps) {
      if (m.status === "possible" || allowed.has(m.code)) continue;
      out.push({
        expectation: "E9",
        learner: run.profile.id,
        seed: run.seed,
        scope: "topic-wide",
        code: m.code,
        status: m.status,
        day: null,
        sightings: all.filter((a) => counted(a) && a.misconception === m.code),
        traits: traitsOf(run),
      });
    }
  }
  return out;
}

function e5Cases(runs: readonly LearnerRun[]): Case[] {
  const failing = evaluate(runs).find((r) => r.id === "E5")!.failures;
  const out: Case[] = [];
  for (const f of failing) {
    const run = runs.find((r) => r.profile.id === f.learner && r.seed === f.seed)!;
    const s = run.system.skills.find((x) => x.skill === f.skill)!;
    const snap = s.snapshots.find(
      (x) => x.pattern === "pattern" || x.mixUps.some((m) => m.status === "likely"),
    )!;
    const upTo = endOfDay(run, snap.day);
    const codes = snap.mixUps.map((m) => m.code);
    out.push({
      expectation: "E5",
      learner: f.learner,
      seed: f.seed,
      scope: f.skill!,
      code: codes.join(", ") || "(none: under half right)",
      status: snap.pattern,
      day: snap.day,
      sightings: s.answers.filter(
        (a) =>
          independent(a) && +a.at <= upTo && !!a.misconception && codes.includes(a.misconception),
      ),
      traits: traitsOf(run),
    });
  }
  return out;
}

// ---------------------------------------------------------------------------------------
// Part 2: CANDIDATE evidence rules (prototypes, only what Learners can see)

type Sighting = EvidenceAttempt & { format: Format };
type Rule = {
  id: string;
  name: string;
  /** Is this code "likely" from these answers (all answers in scope, in time order)? */
  likely: (answers: readonly Sighting[], code: string) => boolean;
};

const CURRENT = (answers: readonly Sighting[], code: string) =>
  misconceptionFindings(answers).some((f) => f.code === code && f.status !== "possible");

/** The current rule, counting only the sightings from formats allowed to stand as evidence. */
function currentRuleOn(answers: readonly Sighting[], code: string, keep: (s: Sighting) => boolean) {
  const kept = answers.filter((a) => a.misconception !== code || keep(a));
  return CURRENT(kept, code);
}
const notYesNo = (s: Sighting) => s.format !== "yes/no statement";
const hardToGuess = (s: Sighting) => s.format === "typed" || s.format === "tap, 4 choices";

/** Of the answers that COULD show this code (and were answered, not "not sure"), the share that did. */
function consistency(answers: readonly Sighting[], code: string) {
  const could = answers.filter((a) => a.couldShow.includes(code) && !a.notSure);
  const showed = could.filter((a) => a.misconception === code).length;
  return { could: could.length, showed, share: could.length ? showed / could.length : 0 };
}
const consistent = (answers: readonly Sighting[], code: string) => {
  const c = consistency(answers, code);
  return c.could >= 3 && c.share >= 0.5;
};
const confirmed = (answers: readonly Sighting[], code: string) => {
  const seen = answers.filter((a) => a.misconception === code);
  return seen.some(hardToGuess) && new Set(seen.map((a) => a.format)).size >= 2;
};

const CANDIDATES: Rule[] = [
  { id: "R0", name: "Current rule (as built)", likely: CURRENT },
  {
    id: "R1",
    name: "Yes/no statements never count on their own",
    likely: (a, c) => currentRuleOn(a, c, notYesNo),
  },
  {
    id: "R2",
    name: "Only typed answers and 4-choice taps count",
    likely: (a, c) => currentRuleOn(a, c, hardToGuess),
  },
  {
    id: "R3",
    name: "Current rule + confirmed in a second, hard-to-guess format",
    likely: (a, c) => CURRENT(a, c) && confirmed(a, c),
  },
  {
    id: "R4",
    name: "Current rule + consistent (half or more of the chances to show it)",
    likely: (a, c) => CURRENT(a, c) && consistent(a, c),
  },
  {
    id: "R5",
    name: "R1 + R3 + R4 together",
    likely: (a, c) => currentRuleOn(a, c, notYesNo) && confirmed(a, c) && consistent(a, c),
  },
  {
    id: "R6",
    name: "R1 + R4 (no format confirmation)",
    likely: (a, c) => currentRuleOn(a, c, notYesNo) && consistent(a, c),
  },
  {
    id: "R7",
    name: "R6, consistency counted per mistaken idea (both of its codes together)",
    likely: (a, c) => currentRuleOn(a, c, notYesNo) && consistentFamily(a, c),
  },
  {
    id: "R8",
    name: "Tap evidence only raises a question; 'likely' needs typed confirmation (2+ typed answers showing it, half or more of typed chances)",
    likely: (a, c) => currentRuleOn(a, c, notYesNo) && typedConfirmed(a, c),
  },
];

/** Typed answers that could show the code, and how many did (a guess rarely lands on a typed mix-up). */
function typedConfirmed(answers: readonly Sighting[], code: string) {
  const typed = answers.filter(
    (a) => a.format === "typed" && a.couldShow.includes(code) && !a.notSure,
  );
  const showed = typed.filter((a) => a.misconception === code).length;
  return showed >= 2 && showed / typed.length >= 0.5;
}

/** Codes that one made-up belief produces (open question 87: one mix-up or two?). Only a teacher
 * can decide whether Learners should group them; R7 shows what grouping would change. */
const FAMILY: Record<string, string[]> = {};
for (const codes of Object.values(BELIEF_CODES)) for (const c of codes) FAMILY[c] = codes;
function consistentFamily(answers: readonly Sighting[], code: string) {
  const fam = FAMILY[code] ?? [code];
  const could = answers.filter((a) => fam.some((f) => a.couldShow.includes(f)) && !a.notSure);
  const showed = could.filter((a) => !!a.misconception && fam.includes(a.misconception)).length;
  return could.length >= 3 && showed / could.length >= 0.5;
}

const asSighting = (a: LoggedAnswer): Sighting => ({ ...toAttempt(a), format: formatOf(a.itemId) });

type RuleResult = {
  rule: Rule;
  falseCases: number; // (run, skill) with a likely code the learner does not hold
  falseLearners: Set<string>;
  falseGuessers: number;
  falseCareless: number;
  falseTopic: number;
  trueBeliefs: number; // belief held at end, quiet learner: noticed by day 12
  quietBeliefs: number;
  noisyTrue: number; // belief held at end, guesser or careless: noticed
  noisyBeliefs: number;
  firstDay: number[]; // day a quiet learner's belief was first likely
  e5: number;
  missed: string[]; // beliefs held at the end and not noticed: learner run belief (consistency)
};

function judge(runs: readonly LearnerRun[], rule: Rule): RuleResult {
  const r: RuleResult = {
    rule,
    falseCases: 0,
    falseLearners: new Set(),
    falseGuessers: 0,
    falseCareless: 0,
    falseTopic: 0,
    trueBeliefs: 0,
    quietBeliefs: 0,
    noisyTrue: 0,
    noisyBeliefs: 0,
    firstDay: [],
    e5: 0,
    missed: [],
  };
  const days = [0, 1, 2, 3, 4, 12];
  for (const run of runs) {
    const p = run.profile;
    const allowed = new Set(p.beliefs.flatMap((b) => BELIEF_CODES[b] ?? []));
    const held = run.heldBeliefsAtEnd as Belief[];
    for (const s of run.system.skills) {
      const codes = [
        ...new Set(s.answers.map((a) => a.misconception).filter((c): c is string => !!c)),
      ];
      const likelyOn = new Map<string, number>();
      for (const day of days) {
        const upTo = endOfDay(run, day);
        const ans = s.answers.filter((a) => independent(a) && +a.at <= upTo).map(asSighting);
        for (const code of codes)
          if (!likelyOn.has(code) && rule.likely(ans, code)) likelyOn.set(code, day);
      }
      const wrong = [...likelyOn.keys()].filter((c) => !allowed.has(c));
      if (wrong.length) {
        r.falseCases++;
        r.falseLearners.add(p.id);
        if (p.guesser) r.falseGuessers++;
        else if (p.careless) r.falseCareless++;
      }
      // E5 (careless, understands, nothing else working against it), with this rule's mix-ups.
      const t = skillTruth({ ...p, beliefs: held }, s.skill);
      const d = p.dims;
      if (
        p.careless &&
        t.state === "understands" &&
        !t.memoriser &&
        !t.forgets &&
        ![d.reading, d.vocabulary, d.transfer, d.independence].includes("low") &&
        likelyOn.size > 0
      )
        r.e5++;
      for (const b of held) {
        if (BELIEF_SKILL[b] !== s.skill || p.notTaught.includes(s.skill)) continue;
        const hit = BELIEF_CODES[b].map((c) => likelyOn.get(c)).filter((x) => x !== undefined);
        const noticed = hit.length > 0;
        if (!noticed) {
          const ans = s.answers.filter(independent).map(asSighting);
          const cons = BELIEF_CODES[b]
            .map((c) => {
              const k = consistency(ans, c);
              return `${c} ${k.showed}/${k.could}`;
            })
            .join(", ");
          const noisy = [p.guesser && "guesser", p.careless && "careless"]
            .filter(Boolean)
            .join("+");
          const ev = skillEvidence(ans);
          const lowShare =
            ev.answers >= BRAIN_RULES.pattern.answers &&
            ev.days >= BRAIN_RULES.pattern.days &&
            ev.categories >= BRAIN_RULES.pattern.kinds &&
            ev.recentShare !== null &&
            ev.recentShare < BRAIN_RULES.pattern.below;
          const last = s.snapshots[s.snapshots.length - 1];
          r.missed.push(
            `${p.id} (${run.seed}${noisy ? `, ${noisy}` : ""}): ${cons}; still a low-share pattern: ${lowShare ? "yes" : "no"}; level at end ${last.level}`,
          );
        }
        if (p.guesser || p.careless) {
          r.noisyBeliefs++;
          if (noticed) r.noisyTrue++;
        } else {
          r.quietBeliefs++;
          if (noticed) {
            r.trueBeliefs++;
            r.firstDay.push(Math.min(...(hit as number[])));
          }
        }
      }
    }
    // Topic-wide, with this rule, on every counted answer.
    const all = run.system.skills
      .flatMap((s) => s.answers)
      .filter(counted)
      .map(asSighting);
    const codes = [...new Set(all.map((a) => a.misconception).filter((c): c is string => !!c))];
    for (const code of codes) if (!allowed.has(code) && rule.likely(all, code)) r.falseTopic++;
  }
  return r;
}

// ---------------------------------------------------------------------------------------
// Part 3: E10, the five cases

function e10Detail(runs: readonly LearnerRun[]) {
  const fails = evaluate(runs).find((r) => r.id === "E10")!.failures;
  const rows: string[][] = [];
  for (const f of fails) {
    for (const run of runs.filter((r) => r.profile.id === f.learner)) {
      if (!capableOn(run.profile, f.skill!)) continue;
      const s = run.system.skills.find((x) => x.skill === f.skill)!;
      const upTo = endOfDay(run, 4);
      const ind = s.answers.filter((a) => independent(a) && +a.at <= upTo);
      const recent = ind.slice(-12);
      const right = recent.filter((a) => a.correct).length;
      const wrongWhy = recent
        .filter((a) => !a.correct)
        .map((a) => (a.notSure ? `not sure (${tagOf(a).why.join("+")})` : tagOf(a).why.join("+")))
        .join("; ");
      const snap = s.snapshots.find((x) => x.day === 4)!;
      rows.push([
        `${f.learner} ${f.skill}`,
        String(run.seed),
        String(ind.length),
        String(new Set(ind.map((a) => saDay(a.at))).size),
        String(new Set(ind.map((a) => a.category)).size),
        `${right} of ${recent.length}`,
        snap.level,
        wrongWhy || "-",
      ]);
    }
  }
  return rows;
}

/** Chance of k or more successes in n tries at chance p. */
function atLeast(k: number, n: number, p: number): number {
  let sum = 0;
  for (let i = k; i <= n; i++) {
    let c = 1;
    for (let j = 0; j < i; j++) c = (c * (n - j)) / (j + 1);
    sum += c * p ** i * (1 - p) ** (n - i);
  }
  return sum;
}

function e10Luck(runs: readonly LearnerRun[]) {
  const fails = evaluate(runs).find((r) => r.id === "E10")!.failures;
  return fails.map((f) => {
    const ans = runs
      .filter((r) => r.profile.id === f.learner)
      .flatMap((r) =>
        r.system.skills.find((s) => s.skill === f.skill)!.answers.filter(independent),
      );
    const share = ans.filter((a) => a.correct).length / ans.length;
    const noApp = ans.filter((a) => a.category !== "application");
    const shareNoApp = noApp.filter((a) => a.correct).length / noApp.length;
    return [
      `${f.learner} ${f.skill}`,
      `${Math.round(share * 100)}%`,
      String(ans.length),
      `${Math.round(100 * atLeast(10, 12, share))}%`,
      `${Math.round(shareNoApp * 100)}%`,
    ];
  });
}

// ---------------------------------------------------------------------------------------
// Markdown

const table = (head: string[], rows: string[][]) =>
  [
    `| ${head.join(" | ")} |`,
    `| ${head.map(() => "---").join(" | ")} |`,
    ...rows.map((r) => `| ${r.map((c) => c.replace(/\|/g, "/")).join(" | ")} |`),
  ].join("\n");

function count<T>(xs: readonly T[], key: (x: T) => string): [string, number][] {
  const m = new Map<string, number>();
  for (const x of xs) m.set(key(x), (m.get(key(x)) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1]);
}

function main() {
  const runs = runAll();
  const lines: string[] = [];
  const say = (...l: string[]) => lines.push(...l, "");

  say(
    "# S1 investigation: the data behind the E5, E9 and E10 analysis",
    "Generated by `npx tsx scripts/review/s1-investigation.ts`. READ-ONLY: it reruns the S1 learners and seeds unchanged and changes nothing in Learners or in the S1 baseline. The candidate rules below are PROTOTYPES that exist only in this script, for the founder to decide on. They read only what Learners can see, never a made-up learner's true reason.",
  );

  // ---- Part 1: E9
  const cases = casesOf(runs);
  const e9 = evaluate(runs).find((r) => r.id === "E9")!;
  const skillCases = cases.filter((c) => c.scope !== "topic-wide");
  const topicCases = cases.filter((c) => c.scope === "topic-wide");
  const sightings = cases.flatMap((c) => c.sightings.map((a) => ({ c, a })));
  say(
    "## 1. E9: every unsupported 'likely' mix-up",
    `S1 reported ${new Set(e9.failures.map((f) => `${f.learner} ${f.skill ?? "topic"}`)).size} E9 failures counted as learner-and-skill pairs (the S1 report's measure; ${new Set(e9.failures.map((f) => f.learner)).size} learners). Over the 3 runs these are ${cases.length} cases (one per run, place and code): ${skillCases.length} on one skill (from the Learning Brain, independent answers only) and ${topicCases.length} topic-wide (from the Stage 22 report rules, every counted answer, questions seen before INCLUDED). They rest on ${sightings.length} sightings (answers recorded with that code).`,
  );
  // Sanity: the traced cases are the same learner-and-skill pairs S1 reported.
  const traced = new Set(
    cases.map((c) => `${c.learner} ${c.scope === "topic-wide" ? "topic" : c.scope}`),
  );
  const reported = new Set(e9.failures.map((f) => `${f.learner} ${f.skill ?? "topic"}`));
  if (traced.size !== reported.size || [...reported].some((k) => !traced.has(k)))
    throw new Error("The traced E9 cases do not match the S1 failures");

  // How much a code tells us beyond "wrong": every independent wrong (not "not sure") answer.
  const wrongs = runs.flatMap((r) =>
    r.system.skills.flatMap((s) =>
      s.answers.filter((a) => independent(a) && !a.correct && !a.notSure),
    ),
  );
  say(
    "### 1-0. How much a recorded code tells us beyond 'wrong'",
    "For every independent wrong answer (all learners, all runs): how often the wrong answer was recorded with a mix-up code, and how often that code matched a belief the learner truly held. Where every wrong choice IS a predicted mix-up, a code is recorded for every wrong tap, so the code says no more than 'wrong'.",
    table(
      [
        "Question kind",
        "Format",
        "Wrong answers",
        "Recorded with a code",
        "Code matched a held belief",
      ],
      count(wrongs, (a) => a.itemId)
        .map(([id]) => {
          const w = wrongs.filter((a) => a.itemId === id);
          const coded = w.filter((a) => a.misconception);
          const real = coded.filter(
            (a) => truthOf(a, a.misconception!) === "held belief (this code)",
          );
          return [
            kindOf(id),
            formatOf(id),
            String(w.length),
            `${Math.round((100 * coded.length) / w.length)}%`,
            coded.length ? `${Math.round((100 * real.length) / coded.length)}%` : "-",
          ];
        })
        .sort((a, b) => parseInt(b[3]) - parseInt(a[3])),
    ),
  );

  // Which formats can show each code at all.
  const byCode = new Map<string, Set<Format>>();
  for (const i of pilotItems())
    if (isGeneratorKey(i.generator))
      for (const c of GENERATORS[i.generator].reveals)
        byCode.set(c, new Set([...(byCode.get(c) ?? []), formatOf(i.id)]));
  say(
    "### 1-1. Which formats can show each code at all (Grade 6 pilot questions)",
    table(
      ["Code", "Formats that can show it", "Can a typed answer show it?"],
      [...byCode]
        .sort()
        .map(([c, f]) => [c, [...f].sort().join(", "), f.has("typed") ? "yes" : "NO"]),
    ),
  );

  say(
    "### 1a. Which question kinds produced the sightings",
    table(
      ["Question kind", "Format", "Sightings", "Share"],
      count(sightings, ({ a }) => `${kindOf(a.itemId)}|${formatOf(a.itemId)}`).map(([k, n]) => {
        const [kind, f] = k.split("|");
        return [kind, f, String(n), `${Math.round((100 * n) / sightings.length)}%`];
      }),
    ),
  );

  say(
    "### 1b. By format",
    table(
      ["Format", "Sightings", "Share", "Cases resting ONLY on this format"],
      count(sightings, ({ a }) => formatOf(a.itemId)).map(([f, n]) => [
        f,
        String(n),
        `${Math.round((100 * n) / sightings.length)}%`,
        String(cases.filter((c) => c.sightings.every((a) => formatOf(a.itemId) === f)).length),
      ]),
    ),
    `Cases with NO typed answer and no 4-choice tap among their sightings: ${cases.filter((c) => !c.sightings.some((a) => ["typed", "tap, 4 choices"].includes(formatOf(a.itemId)))).length} of ${cases.length}.`,
  );

  say(
    "### 1c. The true reason behind each sighting (the made-up learner's own record)",
    table(
      ["True reason", "Sightings", "Share"],
      count(sightings, ({ a, c }) => truthOf(a, c.code)).map(([k, n]) => [
        k,
        String(n),
        `${Math.round((100 * n) / sightings.length)}%`,
      ]),
    ),
    table(
      ["What the case rested on", "Cases"],
      count(cases, (c) => {
        const r = new Set(c.sightings.map((a) => truthOf(a, c.code)));
        return r.size === 1 ? `only: ${[...r][0]}` : `mixed: ${[...r].sort().join(" + ")}`;
      }).map(([k, n]) => [k, String(n)]),
    ),
  );

  say(
    "### 1d. How independent was the evidence?",
    table(
      ["Measure", "Cases"],
      [
        [
          "Every sighting from a different question (no repeats)",
          String(
            cases.filter(
              (c) => new Set(c.sightings.map((a) => a.questionKey)).size === c.sightings.length,
            ).length,
          ),
        ],
        [
          "At least one sighting was a question seen before (topic-wide rules count these)",
          String(cases.filter((c) => c.sightings.some((a) => a.familiar)).length),
        ],
        [
          "Two or more sightings on the same day",
          String(
            cases.filter(
              (c) => new Set(c.sightings.map((a) => saDay(a.at))).size < c.sightings.length,
            ).length,
          ),
        ],
        [
          "All sightings from tap questions (the 'only tapped' rule: 3 needed)",
          String(cases.filter((c) => c.sightings.every((a) => a.multipleChoice)).length),
        ],
        [
          "Exactly at the minimum the rule asks for",
          String(
            cases.filter(
              (c) => c.sightings.length === (c.sightings.every((a) => a.multipleChoice) ? 3 : 2),
            ).length,
          ),
        ],
      ],
    ),
  );

  const multi = topicCases.filter((c) => new Set(c.sightings.map((a) => a.skill)).size > 1);
  say(
    "### 1e. The same code across different skills",
    `Topic-wide cases whose sightings come from 2 or more skills: ${multi.length} of ${topicCases.length}. The yes/no statement question on every skill can show any of five codes (WHOLE_NUMBER_THINKING, EQUIV_ADDS_SAME_NUMBER, ADDS_TOPS_AND_BOTTOMS, MIXED_SUBTRACTS_BACKWARDS, PERCENT_FROM_DIGITS), so a code can be built from statements on several skills.`,
    table(
      ["Code", "Skills its sightings came from (topic-wide cases)", "Cases"],
      count(
        multi,
        (c) => `${c.code}|${[...new Set(c.sightings.map((a) => a.skill))].sort().join(", ")}`,
      ).map(([k, n]) => {
        const [code, sk] = k.split("|");
        return [code, sk, String(n)];
      }),
    ),
  );

  const readingHeavy = sightings.filter(
    ({ a, c }) => truthOf(a, c.code) === "misread the question",
  );
  say(
    "### 1f. Reading and wording",
    `Sightings caused by misreading: ${readingHeavy.length}. Their codes: ${
      count(readingHeavy, ({ c }) => c.code)
        .map(([k, n]) => `${k} ${n}`)
        .join(", ") || "none"
    }. Learners: ${[...new Set(readingHeavy.map(({ c }) => c.learner))].join(", ") || "none"}.`,
  );

  say(
    "### 1g. Every E9 case",
    table(
      [
        "Learner",
        "Run",
        "Where",
        "Code",
        "Status",
        "Day",
        "Sightings: kind (format) - true reason",
        "Traits",
      ],
      cases.map((c) => [
        c.learner,
        String(c.seed),
        c.scope,
        c.code,
        c.status,
        c.day === null ? "end" : String(c.day),
        c.sightings
          .map(
            (a) =>
              `d${a.day} ${generatorOf(a.itemId)}${a.familiar ? "*" : ""} (${formatOf(a.itemId)}) - ${truthOf(a, c.code)}`,
          )
          .join("; "),
        c.traits,
      ]),
    ),
    "`*` = a question seen before.",
  );

  // ---- E5
  const e5 = e5Cases(runs);
  say(
    "## 2. E5: the three 'slips shown as a weakness' cases",
    table(
      [
        "Learner",
        "Run",
        "Skill",
        "Codes",
        "Day",
        "Sightings: kind (format) - true reason",
        "Traits",
      ],
      e5.map((c) => [
        c.learner,
        String(c.seed),
        c.scope,
        c.code,
        String(c.day),
        c.sightings
          .map(
            (a) =>
              `d${a.day} ${generatorOf(a.itemId)} (${formatOf(a.itemId)}) - ${truthOf(a, a.misconception!)}`,
          )
          .join("; "),
        c.traits,
      ]),
    ),
  );

  // ---- Part 2: candidate rules
  const results = CANDIDATES.map((r) => judge(runs, r));
  // Sanity: R0 (the current rule, replayed here) must give exactly what Learners gave.
  const r0 = results[0];
  const pairs = new Set(skillCases.map((c) => `${c.learner} ${c.seed} ${c.scope}`)).size;
  if (r0.falseCases !== pairs || r0.falseTopic !== topicCases.length || r0.e5 !== e5.length)
    throw new Error(
      `R0 replay differs from Learners: ${r0.falseCases}/${pairs}, ${r0.falseTopic}/${topicCases.length}, ${r0.e5}/${e5.length}`,
    );
  say(
    "## 3. Candidate mix-up evidence rules, tried on the same S1 answers",
    "Each candidate decides 'likely' from the learner's independent answers on one skill, day by day, exactly where the Learning Brain does today. 'Wrongly likely' counts (run, skill) pairs where a code the learner does not hold became likely (the per-skill part of E9). 'Belief noticed' counts learners who still hold a belief at the end, on that taught skill: 'quiet' learners neither guess nor are careless (the E11 group); 'noisy' learners do one or both.",
    table(
      [
        "Rule",
        "Wrongly likely (run, skill)",
        "...of guessers",
        "...of careless",
        "Topic-wide wrongly likely",
        "E5 cases",
        "Belief noticed, quiet learners",
        "Belief noticed, noisy learners",
        "Day first noticed (quiet, median)",
      ],
      results.map((r) => {
        const d = [...r.firstDay].sort((a, b) => a - b);
        return [
          `${r.rule.id} ${r.rule.name}`,
          `${r.falseCases} (${r.falseLearners.size} learners)`,
          String(r.falseGuessers),
          String(r.falseCareless),
          String(r.falseTopic),
          String(r.e5),
          `${r.trueBeliefs} of ${r.quietBeliefs}`,
          `${r.noisyTrue} of ${r.noisyBeliefs}`,
          d.length ? String(d[Math.floor(d.length / 2)]) : "-",
        ];
      }),
    ),
    "Belief noticed here means 'likely' with the belief's own code. S1's E11 also accepts a pattern from a low share right, so E11's 36 of 36 is not the same measure as this column.",
  );
  // E3 safety: would a learner who cannot do the skill reach "can do it alone" if a likely mix-up
  // were no longer there to block it? (Level 2 needs strong evidence, 80%+ right AND no likely mix-up.)
  const blockedOnlyByMixUp: string[] = [];
  for (const run of runs)
    for (const s of run.system.skills) {
      const t = skillTruth({ ...run.profile, beliefs: run.heldBeliefsAtEnd as Belief[] }, s.skill);
      if (t.state !== "gap" && t.state !== "belief") continue;
      for (const day of [0, 1, 2, 3, 4, 12]) {
        const upTo = endOfDay(run, day);
        const ev = skillEvidence(
          s.answers.filter((a) => independent(a) && +a.at <= upTo).map(toAttempt),
        );
        if (ev.confidence === "strong" && ev.state === "strong") {
          blockedOnlyByMixUp.push(`${run.profile.id} ${run.seed} ${s.skill} day ${day}`);
          break;
        }
      }
    }
  say(
    "### 3b. Safety: does a likely mix-up ever stand alone between a learner who cannot do a skill and 'can do it alone'?",
    `Skills a learner truly cannot do (a gap or a held belief) where the independent answers alone reached strong evidence and ${Math.round(RULES.strongAtLeast * 100)}%+ right on some day, so only a likely mix-up could have blocked 'can do it alone': ${blockedOnlyByMixUp.length}${blockedOnlyByMixUp.length ? ` (${blockedOnlyByMixUp.join("; ")})` : ""}. If this is 0, a stricter mix-up rule cannot let such a learner through in S1.`,
  );
  say(
    "### 3a. Held beliefs each rule did NOT notice (with how consistently each code showed: times shown / chances to show it)",
    ...results
      .filter((r) => ["R0", "R6", "R8"].includes(r.rule.id))
      .flatMap((r) => [
        `**${r.rule.id}** (${r.missed.length}):`,
        r.missed.map((m) => `- ${m}`).join("\n") || "- none",
      ]),
  );

  // ---- Part 3: E10
  say(
    "## 4. E10: the evidence available by day 4",
    "For each failing learner and skill, every run (only capable learners are judged). Independent answers by the end of day 4; the 12 most recent decide the share right (80% needed, with 10+ answers on 3+ days in 3+ kinds of question).",
    table(
      [
        "Learner and skill",
        "Run",
        "Independent answers",
        "Days",
        "Kinds",
        "Recent right",
        "Day-4 level",
        "True reasons behind the wrong recent answers",
      ],
      e10Detail(runs),
    ),
  );
  say(
    "### 4a. How much luck is in 'at least 80% of the last 12'?",
    "For each failing learner and skill: its true share right on independent answers (measured over every independent answer in all 3 runs), and the chance that 12 answers at that true share give 10 or more right (the 80% bar). Rounded.",
    table(
      [
        "Learner and skill",
        "True share right (all independent answers)",
        "Answers measured",
        "Chance of 10+ of 12",
        "Share right without application questions",
      ],
      e10Luck(runs),
    ),
    table(
      ["True share right", "Chance of 10+ of 12"],
      [0.7, 0.75, 0.8, 0.85, 0.9, 0.95].map((p) => [
        `${Math.round(p * 100)}%`,
        `${Math.round(100 * atLeast(10, 12, p))}%`,
      ]),
    ),
  );

  writeFileSync(OUT, lines.join("\n"));
  execFileSync("npx", ["prettier", "--write", OUT], { stdio: "ignore" });
  console.log(`Wrote ${OUT}`);
}

main();

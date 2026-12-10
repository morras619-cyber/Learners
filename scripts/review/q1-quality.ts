/**
 * Question-quality assessment (founder, 10 December 2026): every Grade 6 fractions question kind,
 * judged separately for PRACTICE quality and DIAGNOSTIC quality, on the founder's eight criteria
 * (src/diagnosis/quality.ts). Then a check of the check: do the ratings agree with how strong the
 * evidence actually turned out to be in the simulation?
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/q1-quality.ts
 *
 * Writes docs/review/simulation/phase3/q1-results.md. Simulation only; made-up learners. It reads
 * the app's question generators and changes nothing in the app.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import diagnostics from "../../data/diagnostics/grade6_fractions.json";
import { GENERATORS, generateDx, isGeneratorKey, type DxQuestion } from "@/diagnosis/generators";
import {
  assessQuestion,
  fromDxQuestion,
  type DiagnosticRating,
  type QualityReport,
  type ReviewQuestion,
} from "@/diagnosis/quality";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { RUN_SEEDS } from "@/simulation/run";
import { s1Members, scenarioMembers, stressMembers } from "@/simulation/dx/population";
import { runCalendar, type Calendar } from "@/simulation/dx/run";
import type { DxTraits } from "@/simulation/dx/learner/dx-learner";
import type { Profile } from "@/simulation/learner/profile";
import { hiddenSetSchema, toMember } from "@/simulation/hidden/schema";
import { simQuestionKey } from "@/simulation/sut/fractions";
import { BANK_P1, questionsFor } from "@/simulation/dx3/system/questions";
import { rivalPredictions } from "@/simulation/dx3/system/rivals";

const m = messagesFor("en");
const SEEDS = 4000;
const RATINGS: DiagnosticRating[] = ["strong", "supporting", "weak", "cannot show"];
const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : "n/a");
const row = (cells: (string | number)[]) => `| ${cells.join(" | ")} |`;
const t0 = Date.now();

type Item = { generator: string; skill: string; category: string; params: unknown; use?: string };
const items = (diagnostics.items as Item[]).filter((i) => isGeneratorKey(i.generator));
const itemId = (i: Item) => `${i.skill}:${i.category}:${i.generator}:${i.use ?? "practice"}`;

/* -------------------------------------------- 1. every app question kind, many number choices */
type Tally = {
  n: number;
  practiceFit: number;
  problems: Map<string, number>;
  rating: Map<DiagnosticRating, number>;
  /** Per mix-up: instances with an answer of its own, and the ratings of that answer. */
  codes: Map<
    string,
    {
      shown: number;
      rating: Map<DiagnosticRating, number>;
      guess: number;
      copy: number;
      slip: number;
    }
  >;
  better: Map<string, number>;
};
const inc = <K>(mp: Map<K, number>, k: K, by = 1) => mp.set(k, (mp.get(k) ?? 0) + by);
const best = (ps: QualityReport["diagnostic"]["predictions"]) =>
  ps.reduce<DiagnosticRating>(
    (b, p) => (RATINGS.indexOf(p.rating) < RATINGS.indexOf(b) ? p.rating : b),
    "cannot show",
  );

/** Every question instance, by its simulation key (to look the ratings up for each answer). */
const byKey = new Map<string, { item: string; report: QualityReport }>();
const tallies = new Map<string, Tally>();
for (const it of items) {
  const gen = it.generator as keyof typeof GENERATORS;
  const t: Tally = {
    n: 0,
    practiceFit: 0,
    problems: new Map(),
    rating: new Map(),
    codes: new Map(),
    better: new Map(),
  };
  for (let s = 0; s < SEEDS; s++) {
    const q: DxQuestion = generateDx(gen, it.params, seededRng(1000 + s), m);
    const report = assessQuestion(fromDxQuestion(itemId(it), it.skill, q, GENERATORS[gen].reveals));
    byKey.set(simQuestionKey(gen, q), { item: itemId(it), report });
    t.n++;
    if (report.practice.rating === "fit for practice") t.practiceFit++;
    for (const p of report.practice.problems) inc(t.problems, p);
    inc(t.rating, report.diagnostic.rating);
    for (const code of GENERATORS[gen].reveals) {
      const ps = report.diagnostic.predictions.filter((p) => p.misconception === code);
      const c = t.codes.get(code) ?? {
        shown: 0,
        rating: new Map(),
        guess: 0,
        copy: 0,
        slip: 0,
      };
      if (ps.length) {
        c.shown++;
        inc(c.rating, best(ps));
        if (ps.some((p) => p.guess.reach === "yes")) c.guess++;
        if (ps.some((p) => p.copy.reach === "yes")) c.copy++;
        if (ps.some((p) => p.slip.reach === "yes")) c.slip++;
      }
      t.codes.set(code, c);
    }
    for (const b of new Set(report.diagnostic.predictions.flatMap((p) => p.better)))
      inc(t.better, b);
  }
  // A "claim" item checks one claim: keep only the mix-ups it ever shows.
  for (const [code, c] of t.codes) if (!c.shown && gen === "claim") t.codes.delete(code);
  tallies.set(itemId(it), t);
}

const L: string[] = [
  "# Question-quality assessment: results",
  "",
  `Generated by \`scripts/review/q1-quality.ts\`. Simulation only. Each of the app's ${items.length} Grade 6 fraction question kinds (data/diagnostics/grade6_fractions.json) was made with ${SEEDS} different number choices and judged by \`assessQuestion\` (src/diagnosis/quality.ts). Ratings are the check's DESIGN ASSUMPTIONS; section 3 tests them against the simulation.`,
  "",
  "**Practice** and **diagnostic** quality are judged separately. A question rated diagnostically weak stays a practice question; it just should not count (much) as evidence of a mix-up.",
  "",
  "Diagnostic rating of one predicted answer: **strong** (typed; no guess, copy or slip gives it; no other known mix-up gives it), **supporting** (counts only alongside other answers), **weak** (a guess, a copied number or another mix-up easily explains it), **cannot show** (the question has no answer of its own for the mix-up).",
  "",
  "## 1. The app's question kinds",
  "",
  row([
    "Question kind",
    "Format",
    "Practice: fit",
    "Mix-up",
    "Has its own answer",
    "strong / supporting / weak",
    "Guess gives it",
    "Copy gives it",
    "Slip gives it",
  ]),
  row(Array(9).fill("---")),
];
let practiceProblems = 0;
const kindSummary = new Map<string, Map<DiagnosticRating, number>>();
for (const it of items) {
  const t = tallies.get(itemId(it))!;
  const q = generateDx(it.generator, it.params, seededRng(1), m);
  const fmt = q.type === "multiple_choice" ? `tap (${q.choices.length})` : "typed";
  if (t.practiceFit < t.n) practiceProblems++;
  const codes = [...t.codes];
  if (!codes.length)
    L.push(
      row([
        `${it.skill} ${it.generator}${it.use === "recheck" ? " (re-check)" : ""}`,
        fmt,
        pct(t.practiceFit, t.n),
        "none predicted",
        "-",
        "-",
        "-",
        "-",
        "-",
      ]),
    );
  for (const [code, c] of codes) {
    const k = kindSummary.get(fmt.startsWith("tap") ? "tap" : "typed") ?? new Map();
    for (const r of RATINGS) inc(k, r, c.rating.get(r) ?? 0);
    inc(k, "cannot show", t.n - c.shown);
    kindSummary.set(fmt.startsWith("tap") ? "tap" : "typed", k);
    L.push(
      row([
        `${it.skill} ${it.generator}${it.use === "recheck" ? " (re-check)" : ""}`,
        fmt,
        pct(t.practiceFit, t.n),
        code,
        pct(c.shown, t.n),
        ["strong", "supporting", "weak"]
          .map((r) => pct(c.rating.get(r as DiagnosticRating) ?? 0, c.shown))
          .join(" / "),
        pct(c.guess, c.shown),
        fmt.startsWith("tap") ? "n/a" : pct(c.copy, c.shown),
        pct(c.slip, c.shown),
      ]),
    );
  }
}
const allProblems = new Map<string, number>();
for (const t of tallies.values()) for (const [p, n] of t.problems) inc(allProblems, p, n);
L.push(
  "",
  `Practice check: ${items.length - practiceProblems} of ${items.length} question kinds were fit for practice in every one of the ${SEEDS} number choices.` +
    (allProblems.size
      ? ` Problems found: ${[...allProblems].map(([p, n]) => `${p} (${n} times)`).join("; ")}.`
      : " No practice problems found."),
  "",
  "Across all (question kind, mix-up) pairs, share of instances by rating:",
  "",
  row(["Format", "strong", "supporting", "weak", "cannot show (no answer of its own)"]),
  row(Array(5).fill("---")),
  ...[...kindSummary].map(([f, k]) => {
    const tot = RATINGS.reduce((s, r) => s + (k.get(r) ?? 0), 0);
    return row([f, ...RATINGS.map((r) => pct(k.get(r) ?? 0, tot))]);
  }),
  "",
  "Most common suggestions for a better question (share of question kinds where it came up):",
  "",
);
const betterKinds = new Map<string, number>();
for (const t of tallies.values()) for (const b of t.better.keys()) inc(betterKinds, b);
for (const [b, n] of [...betterKinds].sort((a, b2) => b2[1] - a[1]))
  L.push(`- ${b}: ${n} of ${items.length}`);

/* ------------------------------------- 2. the phase 3 confirmation bank, with rival predictions */
L.push(
  "",
  "## 2. The phase 3 confirmation questions (simulation bank), with other mix-ups' answers",
  "",
  "Here a model of what every other mix-up would answer exists (src/simulation/dx3/system/rivals.ts), so criterion 6 is checked rather than 'not checked'.",
  "",
  row([
    "Mix-up",
    "Question form",
    "Format",
    "strong / supporting / weak / cannot show",
    "Another mix-up gives the same answer",
  ]),
  row(Array(5).fill("---")),
);
const bankRows = new Map<
  string,
  { fmt: string; n: number; rating: Map<DiagnosticRating, number>; rival: number }
>();
for (const code of Object.keys(BANK_P1)) {
  if (code === "PERCENT_FROM_DIGITS") continue; // the same questions as PERCENT_AS_PLAIN_NUMBER
  for (let s = 0; s < SEEDS; s++) {
    for (const q of questionsFor(BANK_P1, code, 5000 + s)) {
      const rq: ReviewQuestion = {
        id: q.structure,
        skill: q.skill,
        prompt: q.view.prompt,
        format: q.format,
        choices: q.view.choices,
        right: q.right,
        predicted: q.role === "control" ? {} : { [q.predicted]: code },
        rivalAnswers: Object.fromEntries(
          Object.entries(rivalPredictions(q.view.prompt)).filter(
            ([c]) => !(code === "PERCENT_AS_PLAIN_NUMBER" && c === "PERCENT_FROM_DIGITS"),
          ),
        ),
      };
      const r = assessQuestion(rq);
      const k = `${code}|${q.structure}${q.role === "control" ? " (control)" : ""}`;
      const b = bankRows.get(k) ?? { fmt: q.format, n: 0, rating: new Map(), rival: 0 };
      b.n++;
      inc(b.rating, r.diagnostic.rating);
      if (r.diagnostic.predictions.some((p) => p.otherMixUps.reach === "yes")) b.rival++;
      bankRows.set(k, b);
    }
  }
}
for (const [k, b] of bankRows) {
  const [code, form] = k.split("|");
  L.push(
    row([
      code,
      form,
      b.fmt,
      RATINGS.map((r) => pct(b.rating.get(r) ?? 0, b.n)).join(" / "),
      pct(b.rival, b.n),
    ]),
  );
}

/* ---------------------------------------------- 3. does the rating agree with the simulation? */
type Member = { profile: Profile; traits: DxTraits; seeds: readonly number[] };
const seal = JSON.parse(readFileSync("data/simulation/hidden/set-1.seal.json", "utf8"));
const hidden = hiddenSetSchema.parse(JSON.parse(readFileSync(seal.file, "utf8")));
const FIT: Member[] = [...s1Members(), ...stressMembers(), ...scenarioMembers()].map((x) => ({
  ...x,
  seeds: RUN_SEEDS,
}));
const CHECK: Member[] = hidden.learners.map((l) => ({ ...toMember(l), seeds: hidden.seeds }));
const calsOf = (ms: Member[]) =>
  ms.flatMap((x) => x.seeds.map((s) => runCalendar(x.profile, s, x.traits) as Calendar));
const heldCode = (beliefs: readonly string[], code: string) =>
  beliefs.includes(code) ||
  (code === "PERCENT_FROM_DIGITS" && beliefs.includes("PERCENT_AS_PLAIN_NUMBER")) ||
  (code === "EQUIV_CHANGES_ONE_PART" && beliefs.includes("EQUIV_ADDS_SAME_NUMBER"));

type Cell = { hAsked: number; hMatch: number; nAsked: number; nMatch: number };
function validate(cals: Calendar[]) {
  const cells = new Map<string, Cell>();
  let found = 0;
  let missing = 0;
  for (const c of cals) {
    const answers = c.system.skills
      .flatMap((s) => s.answers)
      .filter((a) => a.activity !== "guided");
    for (const a of answers) {
      if (a.familiar || !a.couldShow.length) continue;
      const hit = byKey.get(a.questionKey);
      if (!hit) {
        missing++;
        continue;
      }
      found++;
      const fmt = a.multipleChoice ? "tap" : "typed";
      for (const code of a.couldShow) {
        const ps = hit.report.diagnostic.predictions.filter((p) => p.misconception === code);
        if (!ps.length) continue; // the question had no answer of its own for this mix-up
        const g = c.profile.guesser ? "guessers" : "non-guessers";
        for (const k of [`${fmt}|${best(ps)}`, `${fmt}|${best(ps)}|${g}`]) {
          const x = cells.get(k) ?? { hAsked: 0, hMatch: 0, nAsked: 0, nMatch: 0 };
          const match = a.misconception === code;
          if (heldCode(c.profile.beliefs, code)) {
            x.hAsked++;
            if (match) x.hMatch++;
          } else {
            x.nAsked++;
            if (match) x.nMatch++;
          }
          cells.set(k, x);
        }
      }
    }
  }
  return { cells, found, missing };
}
const lr = (c?: Cell) =>
  c && c.hAsked && c.nAsked
    ? c.nMatch
      ? (c.hMatch / c.hAsked / (c.nMatch / c.nAsked)).toFixed(1)
      : `over ${(c.hMatch / c.hAsked / (1 / c.nAsked)).toFixed(0)} (no match from non-holders)`
    : "n/a";
const fit = validate(calsOf(FIT));
const check = validate(calsOf(CHECK));
L.push(
  "",
  "## 3. Check of the check: do the ratings agree with the simulation?",
  "",
  "For every practice answer (not guided, not a question seen before) the rating of the mix-up's predicted answer was looked up. The **likelihood ratio** (LR) is how many times more often a child who truly holds the mix-up gives that answer than a child who does not: 1 tells us nothing, 10 is strong. If the check works, strong > supporting > weak. **Fitting set**: S1, S1 guessers and DX scenarios (the rules were written with priority 5's findings on this set in mind). **Check set**: hidden set 1, not used to write the rules.",
  "",
  row(["Format and rating", "LR, fitting set", "LR, check set", "Answers (fitting / check)"]),
  row(Array(4).fill("---")),
);
for (const f of ["typed", "tap"])
  for (const r of RATINGS.slice(0, 3)) {
    const a = fit.cells.get(`${f}|${r}`);
    const b = check.cells.get(`${f}|${r}`);
    if (!a && !b) continue;
    L.push(
      row([
        `${f}, ${r}`,
        lr(a),
        lr(b),
        `${(a?.hAsked ?? 0) + (a?.nAsked ?? 0)} / ${(b?.hAsked ?? 0) + (b?.nAsked ?? 0)}`,
      ]),
    );
  }
L.push(
  "",
  "Split by the learner's hidden trait (does the made-up learner guess when unsure? The system never sees this; shown to explain the result):",
  "",
  row([
    "Format and rating",
    "Learners",
    "LR, fitting set",
    "LR, check set",
    "Answers (fitting / check)",
  ]),
  row(Array(5).fill("---")),
);
for (const f of ["typed", "tap"])
  for (const r of RATINGS.slice(1, 3))
    for (const g of ["guessers", "non-guessers"]) {
      const a = fit.cells.get(`${f}|${r}|${g}`);
      const b = check.cells.get(`${f}|${r}|${g}`);
      L.push(
        row([
          `${f}, ${r}`,
          g,
          lr(a),
          lr(b),
          `${(a?.hAsked ?? 0) + (a?.nAsked ?? 0)} / ${(b?.hAsked ?? 0) + (b?.nAsked ?? 0)}`,
        ]),
      );
    }
L.push(
  "",
  `Answers whose question was found among the ${SEEDS} number choices per kind: fitting set ${fit.found} of ${fit.found + fit.missing}, check set ${check.found} of ${check.found + check.missing} (the rest used number choices not generated here and are left out).`,
  "",
  `Run time ${((Date.now() - t0) / 1000).toFixed(0)} s.`,
  "",
);

mkdirSync("docs/review/simulation/phase3", { recursive: true });
writeFileSync("docs/review/simulation/phase3/q1-results.md", L.join("\n"));
execFileSync("npx", ["prettier", "--write", "docs/review/simulation/phase3/q1-results.md"], {
  stdio: "ignore",
});
console.log(L.join("\n"));

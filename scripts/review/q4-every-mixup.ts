/**
 * Question quality against EVERY modelled misconception (founder, 10 December 2026: "we need to
 * test it against every relevant misconception, not just the ones already represented in the
 * current predictions").
 *
 * The app's questions record only what their OWN mix-ups predict. Here, for every app question
 * kind, the simulation's separately written belief rules (src/simulation/learner/beliefs.ts) work
 * out what each of the 6 mix-ups they model would answer. That answer is given to the quality
 * check (unchanged, locked) as the "other mix-ups' answers". The other 12 of the app's 18 mix-up
 * codes have no model yet: for them, criterion 6 stays "not checked", and the report says so.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/q4-every-mixup.ts
 *
 * Writes docs/review/simulation/phase3/q4-results.md. Simulation only.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import diagnostics from "../../data/diagnostics/grade6_fractions.json";
import {
  GENERATORS,
  MISCONCEPTIONS,
  generateDx,
  isGeneratorKey,
  type DxQuestion,
} from "@/diagnosis/generators";
import { parseFraction, sameValue } from "@/diagnosis/fractions";
import { assessQuestion, fromDxQuestion, type DiagnosticRating } from "@/diagnosis/quality";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { BELIEFS, type Belief } from "@/simulation/learner/profile";
import { readTask, type QuestionView } from "@/simulation/learner/reader";
import { solve } from "@/simulation/learner/beliefs";
import { writeUsual } from "@/simulation/learner/arith";

const SEEDS = 400;
const m = messagesFor("en");
const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : "n/a");
const row = (cells: (string | number)[]) => `| ${cells.join(" | ")} |`;
/** One belief in the simulation is two app codes (open teacher question 87): not rivals. */
const SAME_IDEA: Record<string, string> = {
  PERCENT_FROM_DIGITS: "PERCENT_AS_PLAIN_NUMBER",
  EQUIV_CHANGES_ONE_PART: "EQUIV_ADDS_SAME_NUMBER",
};
const UNMODELLED = MISCONCEPTIONS.filter((c) => !(BELIEFS as readonly string[]).includes(c));

const viewOf = (q: DxQuestion): QuestionView => ({
  prompt: q.prompt,
  kind: q.type === "multiple_choice" ? "choice" : q.type === "numeric" ? "number" : "fraction",
  choices: q.type === "multiple_choice" ? q.choices : undefined,
});

/** What a learner holding only this belief would answer (null: the belief does not change the
 * answer here, or the question is not one the belief rules can read). */
function beliefAnswer(q: DxQuestion, b: Belief): string | null {
  const view = viewOf(q);
  const task = readTask(view);
  if (!task) return null;
  const s = solve(task, [b], view);
  if (s.usedBelief !== b || !s.intent) return null;
  return "choice" in s.intent ? s.intent.choice : writeUsual(s.intent.value);
}

type Tally = {
  n: number;
  readable: number;
  before: Map<DiagnosticRating, number>;
  after: Map<DiagnosticRating, number>;
  overlap: Map<string, number>;
  ownAnswers: number;
};
const inc = <K>(mp: Map<K, number>, k: K) => mp.set(k, (mp.get(k) ?? 0) + 1);
const RATINGS: DiagnosticRating[] = ["strong", "supporting", "weak", "cannot show"];
const tallies = new Map<string, Tally>();
const missedByApp = new Map<string, number>();

for (const it of diagnostics.items) {
  if (!isGeneratorKey(it.generator)) continue;
  const key = `${it.skill} ${it.generator}${(it as { use?: string }).use === "recheck" ? " (re-check)" : ""}`;
  const t: Tally = {
    n: 0,
    readable: 0,
    before: new Map(),
    after: new Map(),
    overlap: new Map(),
    ownAnswers: 0,
  };
  for (let s = 0; s < SEEDS; s++) {
    const q = generateDx(it.generator, it.params, seededRng(9000 + s), m);
    const base = fromDxQuestion(it.generator, it.skill, q, GENERATORS[it.generator].reveals);
    const rivals: Record<string, string> = {};
    for (const b of BELIEFS) {
      const a = beliefAnswer(q, b);
      if (a !== null) rivals[b] = a;
    }
    t.n++;
    if (readTask(viewOf(q))) t.readable++;
    const before = assessQuestion(base);
    // Only the predictions' own codes and modelled beliefs that are a DIFFERENT idea are rivals.
    const withRivals = assessQuestion({ ...base, rivalAnswers: rivals });
    for (const p of withRivals.diagnostic.predictions) {
      t.ownAnswers++;
      inc(t.before, before.diagnostic.predictions.find((x) => x.answer === p.answer)!.rating);
      const real = p.otherMixUps.codes.filter(
        (c) => c !== p.misconception && SAME_IDEA[p.misconception] !== c,
      );
      for (const c of real) inc(t.overlap, `${p.misconception} = ${c}`);
      // A rating counts as "strong" here only against the 6 modelled mix-ups.
      const rating: DiagnosticRating =
        p.otherMixUps.reach === "yes" && !real.length
          ? p.guess.reach === "yes" || p.copy.reach === "yes"
            ? "weak"
            : p.slip.reach === "yes"
              ? "supporting"
              : "strong"
          : p.rating;
      inc(t.after, rating);
    }
    // Modelled beliefs that give a wrong answer the app does not link to any mix-up.
    // Compared as the app marks: a choice by its key, a number or fraction by its amount.
    const same = (x: string, y: string) => {
      if (q.type === "multiple_choice") return x === y;
      const fx = parseFraction(x);
      const fy = parseFraction(y);
      return fx && fy ? sameValue(fx, fy) : x.trim() === y.trim();
    };
    for (const [b, a] of Object.entries(rivals)) {
      const keyed = Object.keys(base.predicted);
      if (!same(a, q.answer) && !keyed.some((k) => same(k, a))) inc(missedByApp, `${key}: ${b}`);
    }
  }
  tallies.set(key, t);
}

const L: string[] = [
  "# Question quality against every modelled mix-up: results",
  "",
  `Generated by \`scripts/review/q4-every-mixup.ts\`. Each of the app's ${tallies.size} Grade 6 fraction question kinds, with ${SEEDS} number choices. For each, the simulation's own belief rules (written separately from the app's predictions) work out what each of the **6 modelled mix-ups** would answer: ${BELIEFS.join(", ")}. The quality check (unchanged) then checks criterion 6 against those answers.`,
  "",
  `**Not modelled (criterion 6 stays 'not checked' for them): ${UNMODELLED.length} of the app's ${MISCONCEPTIONS.length} mix-up codes**: ${UNMODELLED.join(", ")}. A 'strong' rating below means strong *against the 6 modelled mix-ups only*.`,
  "",
  "## 1. Ratings of the app's own predicted answers, before and after checking the modelled mix-ups",
  "",
  row([
    "Question kind",
    "Readable by the belief rules",
    "Predicted answers",
    "Before: strong / supporting / weak / cannot show",
    "After",
    "Another modelled mix-up gives the same answer",
  ]),
  row(Array(6).fill("---")),
];
for (const [k, t] of tallies) {
  const fmt = (mp: Map<DiagnosticRating, number>) =>
    RATINGS.map((r) => pct(mp.get(r) ?? 0, t.ownAnswers)).join(" / ");
  L.push(
    row([
      k,
      pct(t.readable, t.n),
      t.ownAnswers,
      t.ownAnswers ? fmt(t.before) : "-",
      t.ownAnswers ? fmt(t.after) : "-",
      [...t.overlap].map(([o, n]) => `${o} (${pct(n, t.n)})`).join("; ") || "none",
    ]),
  );
}
const allAfter = new Map<DiagnosticRating, number>();
let own = 0;
for (const t of tallies.values()) {
  own += t.ownAnswers;
  for (const [r, n] of t.after) allAfter.set(r, (allAfter.get(r) ?? 0) + n);
}
L.push(
  "",
  `All predicted answers together, after the check: ${RATINGS.map((r) => `${r} ${pct(allAfter.get(r) ?? 0, own)}`).join(", ")}.`,
  "",
  "## 2. Modelled mix-ups whose answer the app does not link to any mix-up",
  "",
  "A learner holding the mix-up would give this wrong answer, but the app's question records it as 'just wrong'. Share of number choices.",
  "",
  row(["Question kind: mix-up", "share"]),
  row(["---", "---"]),
  ...[...missedByApp].sort((a, b) => b[1] - a[1]).map(([k, n]) => row([k, pct(n, SEEDS)])),
  "",
);
mkdirSync("docs/review/simulation/phase3", { recursive: true });
const out = "docs/review/simulation/phase3/q4-results.md";
writeFileSync(out, L.join("\n"));
execFileSync("npx", ["prettier", "--write", out], { stdio: "ignore" });
console.log(L.join("\n"));

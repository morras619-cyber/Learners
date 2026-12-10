/**
 * SYNTHETIC LEARNER SIMULATION (S1), part 4 of 4: reporting.
 *
 * Builds docs/review/simulation/fractions-report.md from the runs and the evaluator's results.
 * Deterministic: no dates or timings, so a test can check the committed report is up to date.
 */
import gradeContexts from "../../../data/simulation/grade-contexts.json";
import hard from "../../../data/simulation/hard-combinations.json";
import { EXPECTATIONS, fingerprints, type Checked } from "../evaluate/evaluate";
import { RULES, gradeContext, readingCapacity, unknownWords, type Why } from "../learner/learner";
import { coverage, pairwiseRows } from "../learner/pairwise";
import { FACTORS, typicalLearners } from "../learner/population";
import { profileSchema, DIMENSIONS } from "../learner/profile";
import { readingLoad } from "../learner/reader";
import { RUN_SEEDS, runOne, type LearnerRun } from "../run";
import { MUTANTS } from "../mutants";
import { CALENDAR, PILOT_SKILLS } from "../sut/fractions";

type Tag = { why: Why[]; belief: string | null };
const tagOf = (t: unknown) => (t ?? { why: [], belief: null }) as Tag;
const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : "-");
const row = (cells: (string | number)[]) => `| ${cells.join(" | ")} |`;
const table = (head: string[], rows: (string | number)[][]) =>
  [row(head), row(head.map(() => "---")), ...rows.map(row)].join("\n");

/** The main reason behind a wrong answer, from the learner's true trace (first that applies). */
const CAUSE_ORDER: Why[] = [
  "forgot",
  "misread",
  "unknown_word",
  "no_transfer",
  "did_not_know",
  "not_modelled",
  "unsure_alone",
  "belief",
  "stopped_early",
  "claim_flipped",
  "symbols",
  "slip",
  "swapped_when_writing",
];
const CAUSE_WORDS: Partial<Record<Why, string>> = {
  forgot: "forgot (no practice for too long)",
  misread: "misread the question (reading load)",
  unknown_word: "did not know a subject word",
  no_transfer: "could not use it in a new context",
  did_not_know: "did not know the maths (gap)",
  not_modelled: "question form not modelled",
  unsure_alone: "knew it but was unsure alone",
  belief: "a mistaken belief",
  stopped_early: "stopped after the first step",
  claim_flipped: "reasoned wrongly about a statement",
  symbols: "bare symbols (abstract reasoning)",
  slip: "a slip",
  swapped_when_writing: "wrote it down wrongly",
};

function mainCause(why: Why[]): Why | "other" {
  return CAUSE_ORDER.find((c) => why.includes(c)) ?? "other";
}

/** More runs for the grade table: a typical learner sits near Learners' 80% bar, so 3 runs are noisy. */
const GRADE_TABLE_SEEDS = [11, 22, 33, 44, 55, 66, 77, 88, 99, 110];

/** Sample questions to show how grade changes the developmental context. */
const SAMPLES = [
  'Ayanda says: "1/6 is bigger than 1/5." Is that right?',
  "A shirt costs R40. The shop takes 10% off the price. How many rand is taken off?",
  "Mpho cut a cake into 4 equal pieces and ate 1 of them. Annelie cut a cake of the same size into 8 equal pieces. How many pieces must Annelie eat to eat the same amount?",
  "Write 1 1/2 as a fraction with no whole number.",
];

function gradeSection(): string {
  const out: string[] = [];
  const grades = [3, 5, 6, 7];
  const typical = (grade: number) =>
    profileSchema.parse({
      id: `g${grade}`,
      grade,
      dims: Object.fromEntries(DIMENSIONS.map((d) => [d, "mid"])),
    });
  out.push(
    "Each grade has an ASSUMED developmental context (data/simulation/grade-contexts.json, awaiting teacher validation): how many words a typical learner reads comfortably, which subject words it knows, and how much extra trouble bare symbols cause. A learner's own levels then move it away from its grade (a Grade 5 learner can read like a Grade 7 one).",
    "",
    "The same questions for a typical (all levels 'mid') learner in different grades:",
    "",
  );
  const rows: (string | number)[][] = [];
  for (const prompt of SAMPLES) {
    const words = readingLoad({ prompt, kind: "number" }).words;
    for (const g of grades) {
      const p = typical(g);
      const cap = readingCapacity(p);
      const mis =
        words > cap ? Math.min(RULES.misread.max, RULES.misread.base + (words - cap) / cap) : 0;
      const unknown = unknownWords(p, prompt);
      const sym = words <= RULES.symbolWordsUpTo ? gradeContext(g).symbolExtraError : 0;
      rows.push([
        `"${prompt.length > 48 ? `${prompt.slice(0, 45)}...` : prompt}"`,
        g,
        `${words} / ${Math.round(cap)}`,
        pct(mis * 100, 100),
        unknown.length ? unknown.join(", ") : "none",
        pct(sym * 100, 100),
      ]);
    }
  }
  out.push(
    table(
      [
        "Question",
        "Grade",
        "Words / reads comfortably",
        "Chance of misreading",
        "Unknown subject words",
        "Extra error on bare symbols",
      ],
      rows,
    ),
  );
  out.push(
    "",
    `The typical learner of each grade (every level mid, nothing else different) through the same questions and calendar, ${GRADE_TABLE_SEEDS.length} runs each:`,
    "",
  );
  const typicalRuns = typicalLearners().flatMap((p) =>
    GRADE_TABLE_SEEDS.map((seed) => runOne(p, seed)),
  );
  const grades2 = [...new Set(typicalRuns.map((r) => r.profile.grade))].sort((a, b) => a - b);
  out.push(
    table(
      [
        "Grade",
        "Independent answers right",
        "Skills at 'can do it alone' or better at the end (all runs)",
        "Skills with a pattern at the end",
      ],
      grades2.map((g) => {
        const rs = typicalRuns.filter((r) => r.profile.grade === g);
        let right = 0;
        let all = 0;
        let strong = 0;
        let pattern = 0;
        let skills = 0;
        for (const r of rs) {
          for (const s of r.system.skills) {
            skills++;
            const last = s.snapshots[s.snapshots.length - 1];
            if (last.level === "can_do_alone" || last.level === "remembers_it") strong++;
            if (last.pattern === "pattern") pattern++;
            for (const a of s.answers) {
              if (a.activity === "guided" || a.familiar) continue;
              all++;
              if (a.correct) right++;
            }
          }
        }
        return [g, pct(right, all), `${strong} of ${skills}`, `${pattern} of ${skills}`];
      }),
    ),
    "",
    "A typical Grade 4 or 5 learner here does worse mainly through reading load and subject words (for example 'percentage' is assumed known from Grade 6), not because of a different maths rule. A typical learner of any grade sits close to Learners' 80% bar, so small differences between grades 6 and 7 are within chance. These are simulation assumptions about grade, awaiting teacher validation.",
  );
  return out.join("\n");
}

function limitationsSection(runs: readonly LearnerRun[]): string {
  type Rec = { n: number; notSure: number; coded: number; codes: Map<string, number> };
  const byCause = new Map<string, Rec>();
  for (const r of runs) {
    for (const s of r.system.skills) {
      for (const a of s.answers) {
        if (a.correct || a.activity === "guided") continue;
        const c = mainCause(tagOf(a.tag).why);
        const rec = byCause.get(c) ?? { n: 0, notSure: 0, coded: 0, codes: new Map() };
        rec.n++;
        if (a.notSure) rec.notSure++;
        if (a.misconception) {
          rec.coded++;
          rec.codes.set(a.misconception, (rec.codes.get(a.misconception) ?? 0) + 1);
        }
        byCause.set(c, rec);
      }
    }
  }
  const rows = [...byCause.entries()]
    .sort((a, b) => b[1].n - a[1].n)
    .map(([c, v]) => [
      CAUSE_WORDS[c as Why] ?? c,
      v.n,
      pct(v.notSure, v.n),
      pct(v.coded, v.n),
      pct(v.n - v.notSure - v.coded, v.n),
      [...v.codes.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([k, n]) => `${k} (${n})`)
        .join(", ") || "-",
    ]);
  const out = [
    "Learners sees only the answer: right, wrong, 'not sure', and a mix-up code when the wrong answer is one it predicted. The made-up learners also carry the TRUE reason for every wrong answer. Where different true reasons leave the same record, Learners cannot tell them apart from answers alone. That is a limitation to report, not a diagnosis to invent (founder, 9 December 2026).",
    "",
    "Wrong counted answers (not 'practise with hints'), by true reason, and what Learners recorded:",
    "",
    table(
      [
        "True reason",
        "Wrong answers",
        "Recorded 'not sure'",
        "Recorded with a mix-up code",
        "Recorded as plain wrong",
        "Most common codes",
      ],
      rows,
    ),
    "",
    "What this means:",
    "",
    "- A child who taps 'not sure' looks the same to Learners whether they misread the question, did not know a word, could not use the idea in a story, had forgotten, or never learnt it. Learners rightly does not guess which; it can only say it does not know yet.",
    "- A plain wrong answer (no predicted mix-up) looks the same whether it was a slip, a misreading or a guess.",
    "- A wrong TAP that lands on a predicted wrong choice is recorded with that mix-up's code even when the true reason was a guess or a slip. On yes/no statement questions the only wrong choice IS the mix-up, so a guess has a one-in-two chance of being recorded as the mix-up. Learners' rule asks for more evidence when answers were only tapped (3 times, over 2 days, in 2 kinds of question), but with frequent guessing that is reached (see E9).",
    "- One belief can show as two codes: the made-up 'percent is a plain number' belief is recorded as PERCENT_AS_PLAIN_NUMBER or PERCENT_FROM_DIGITS depending on the question, and 'equivalent fractions add the same number' as EQUIV_ADDS_SAME_NUMBER or EQUIV_CHANGES_ONE_PART. Whether a teacher sees these as one mix-up or two is a teacher question; split evidence can make a mix-up slower to reach 'likely'.",
    "- WRONG_OPERATION is recorded when a weak reader misreads a story. Learners' own description of this mix-up already says 'the difficulty is in reading the story', so the label may be fair; see E9.",
    "",
  ];
  // The twins: the founder's example of two different reasons.
  const twinA = runs.filter((r) => r.profile.id.startsWith("H12a"));
  const twinB = runs.filter((r) => r.profile.id.startsWith("H12b"));
  if (twinA.length && twinB.length) {
    out.push(
      "**The twins** (H12a: knows the maths, weak reader. H12b: knows the maths, strong reader, cannot use it in new contexts). Learners' final conclusions, per run:",
      "",
    );
    const desc = (r: LearnerRun) =>
      PILOT_SKILLS.map((sk) => {
        const last = r.system.skills.find((s) => s.skill === sk)!.snapshots.at(-1)!;
        return `${sk.slice(4)} ${last.level.replace(/_/g, " ")}${last.pattern === "pattern" ? " (pattern)" : ""}`;
      }).join("; ") + (r.system.wordProblems.flagged ? "; WORD PROBLEMS flagged" : "");
    const rows2 = twinA.map((a, i) => [a.seed, desc(a), desc(twinB[i])]);
    out.push(table(["Run", "H12a weak reader", "H12b low transfer"], rows2), "");
    const same = twinA.filter((a, i) => desc(a) === desc(twinB[i])).length;
    out.push(
      same
        ? `LIMITATION: in ${same} of ${twinA.length} runs Learners reached the same conclusions for both twins, although their reasons differ.`
        : `In every run Learners' conclusions differed between the twins. This shows the two reasons LEAD to different records here; it does not show Learners NAMES the reason. Learners has no reading measure, so it never says "reading".`,
    );
  }
  return out.join("\n");
}

export function buildReport(runs: readonly LearnerRun[], results: readonly Checked[]): string {
  const profiles = [...new Map(runs.map((r) => [r.profile.id, r.profile])).values()];
  const pairwise = profiles.filter((p) => p.note === "pairwise");
  const cov = coverage(pairwiseRows(FACTORS), FACTORS);
  const answers = runs.reduce(
    (n, r) => n + r.system.skills.reduce((m, s) => m + s.answers.length + s.helpTries.length, 0),
    0,
  );
  const prints = fingerprints(results);
  const out: string[] = [];
  out.push(
    "# Synthetic learner simulation: Grade 6 fractions (S1)",
    "",
    "Generated by `npm run sim:report` from `src/simulation`. Do not edit by hand: a test checks this file is up to date.",
    "",
    "INTERNAL DEVELOPMENT AND TESTING ONLY. Every learner here is made up. No real child, account or record is used. No AI, API or outside service is used: the learners follow written rules with seeded random numbers, so every run gives the same result.",
    "",
    "## What this evidence is, and is not",
    "",
    table(
      ["Kind of evidence", "What we have"],
      [
        [
          "Deterministic simulation (this report)",
          `${profiles.length} made-up learners x ${RUN_SEEDS.length} runs = ${runs.length} runs, ${answers} answers, judged by the REAL Learners code (question generators, marking, evidence rules, Learning Brain)`,
        ],
        ["Exploratory (AI) simulation", "None. Not part of Learners (founder, 9 December 2026)"],
        ["Teacher review of these expectations", "None yet"],
        ["Real-child evidence", "None yet"],
      ],
    ),
    "",
    "Passing here means Learners behaves as the expectations say, for made-up learners who behave as the declared rules say. It does not show that those rules or expectations are educationally right. The mutation tests show the checks can catch deliberately broken rules; mutation testing is useful, but it does not independently establish educational correctness.",
    "",
    "## Expectations: results",
    "",
    "Each expectation names its authority: technically verified, a founder-defined product requirement, curriculum-supported, or awaiting teacher validation.",
    "",
    table(
      ["Id", "Expectation", "Evidence class", "Checked", "Failed (learner and skill)", "Result"],
      EXPECTATIONS.expectations.map((e) => {
        const r = results.find((x) => x.id === e.id)!;
        const fails = new Set(r.failures.map((f) => `${f.learner} ${f.skill ?? "topic"}`)).size;
        return [
          e.id,
          e.title,
          e.evidenceClass.replace("_", " "),
          r.checked,
          fails,
          fails ? "KNOWN FAILURE" : "pass",
        ];
      }),
    ),
    "",
    "'Checked' counts the cases the expectation applied to (learner-runs, skills or answers). An expectation that applied to no case would say nothing: none of these did.",
    "",
  );
  for (const e of EXPECTATIONS.expectations) {
    const r = results.find((x) => x.id === e.id)!;
    out.push(
      `### ${e.id}. ${e.title}`,
      "",
      `Rule: ${e.rule}`,
      "",
      `Evidence class: ${e.evidenceClass.replace("_", " ")}. Source: ${e.source}`,
      "",
    );
    if (!r.failures.length) {
      out.push(`Result: pass (${r.checked} checked).`, "");
      continue;
    }
    const byKey = new Map<string, typeof r.failures>();
    for (const f of r.failures) {
      const k = `${f.learner} ${f.skill ?? "topic-wide"}`;
      byKey.set(k, [...(byKey.get(k) ?? []), f]);
    }
    out.push(
      `Result: KNOWN FAILURE in ${byKey.size} learner-skill cases (${r.checked} checked). The expectation has not been changed.`,
      "",
    );
    const rows = [...byKey.entries()].slice(0, 12).map(([k, fs]) => {
      const learner = profiles.find((p) => p.id === fs[0].learner)!;
      const traits = [
        learner.guesser && "guesser",
        learner.careless && "careless",
        learner.memoriser && "memoriser",
        learner.beliefs.length && learner.beliefs.join("+"),
        learner.dims.reading === "low" && "weak reader",
      ]
        .filter(Boolean)
        .join(", ");
      return [
        k,
        traits || "-",
        fs[0].detail.replace(/\|/g, "/"),
        new Set(fs.map((f) => f.seed)).size,
      ];
    });
    out.push(
      table(["Learner and skill", "Learner traits", "What happened (first case)", "Runs"], rows),
    );
    if (byKey.size > 12)
      out.push("", `... and ${byKey.size - 12} more (all in data/simulation/baseline.json).`);
    out.push("");
  }

  out.push(
    "## Mutation tests: do the checks have teeth?",
    "",
    "Each row is a deliberately BROKEN copy of the Learning Brain (src/simulation/mutants.ts). A test runs the difficult and typical learners through each one and checks the named expectation fails where it passes with the real Brain.",
    "",
    table(
      ["Broken copy", "Rule it breaks", "Caught by"],
      MUTANTS.map((m) => [m.name, m.breaks, m.caughtBy]),
    ),
    "",
    "The first mutation run (9 December 2026) found two blind spots: 'hints practice counts as working alone' and 'questions seen before count as new' were not caught by the rules they break, because E7 then looked only at the final day and no expectation looked at familiar questions. E7 was made stricter (every day, not only the last) and E12 was added. Both make the checks stricter, not looser; no expectation was weakened.",
    "",
    "Mutation testing is useful, but it does not independently establish educational correctness: it shows the checks notice when the rules change, not that the rules are right.",
    "",
  );

  out.push("## Known failures: what they mean and what needs deciding", "");
  out.push(knownFailureNotes(results, runs), "");

  out.push(
    "## What Learners cannot tell apart (honest limitations)",
    "",
    limitationsSection(runs),
    "",
  );

  out.push("## Developmental differences: grade and the individual", "", gradeSection(), "");

  out.push(
    "## Equivalent values and simplest form (Stage 22 clarification)",
    "",
    `${results.find((r) => r.id === "E4")!.checked} answers were meant correctly but written in another valid form (6/8 for 3/4, 5/4 for 1 1/4, 1 2/4 for 1 1/2); E4 checks each was marked right. A separate regression test checks every Grade 6 question kind accepts other forms of the right amount.`,
    "",
    "The two question kinds that ask for one form keep that rule: 'Write ... in its simplest form' (only the simplest form) and 'Write ... as a fraction with no whole number'. Whether Grade 6 learners must give answers in simplest form stays an OPEN curriculum question for review (CAPS Intermediate Phase Mathematics p.227 says rules for simplifying are not expected).",
    "",
  );

  out.push(
    "## Population and pairwise coverage",
    "",
    `Learners are combinations of independent settings, never fixed types. ${FACTORS.length} factors, each with discrete levels:`,
    "",
    table(
      ["Factor", "Levels"],
      FACTORS.map((f) => [f.name, f.values.join(", ")]),
    ),
    "",
    `Pairwise coverage: for every two factors, every combination of their levels (for example reading = low with conceptual = high) must appear in at least one learner. ${pairwise.length} learners cover ${cov.covered} of ${cov.total} pairs (${pct(cov.covered, cov.total)}); a test checks this stays 100%. Testing every full combination would need millions of learners.`,
    "",
    `Plus ${hard.learners.length} deliberately difficult combinations (data/simulation/hard-combinations.json):`,
    "",
    table(
      ["Learner", "Why it is here"],
      hard.learners.map((h) => [h.id, h.note]),
    ),
    "",
  );

  out.push(
    "## How the simulation runs",
    "",
    "Each learner goes through the same calendar for each Grade 6 skill (a simulation choice following the order Learners offers activities; not a claim about how children use the app):",
    "",
    table(
      ["Day", "Activity", "What happens"],
      CALENDAR.map((c) => [c.day, c.activity, c.label]),
    ),
    "",
    "After each day the real Learning Brain is asked what it concludes. In 'practise with hints', a wrong answer gets help and one try again. After practice answers the right answer is shown (a memorising learner remembers it); never in a check-up.",
    "",
    "## The rules the made-up learners follow (declared assumptions)",
    "",
    "These are assumptions awaiting teacher validation, not facts about children. Changing one changes the results.",
    "",
    table(
      ["Rule", "Value"],
      Object.entries(RULES).map(([k, v]) => [
        k,
        typeof v === "object" ? JSON.stringify(v).replace(/"/g, "") : String(v),
      ]),
    ),
    "",
    `Grade contexts: ${gradeContexts.grades
      .filter((g) => g.grade <= 7)
      .map((g) => `G${g.grade} ${g.comfortableWords} words`)
      .join(
        ", ",
      )}. Individual levels: reading x${Object.values(gradeContexts.levels.readingCapacity).join("/x")}, vocabulary ${Object.values(gradeContexts.levels.vocabularyGradeShift).join("/")} grades, bare-symbol trouble x${Object.values(gradeContexts.levels.abstractFactor).join("/x")} (low/mid/high). Grades 8-12 exist in the data for the architecture only; Learners has no content for them.`,
    "",
    "## Not modelled",
    "",
    "- Picture questions (the learner cannot see pictures). None are among the Grade 6 pilot items; the Grade 5 'what fraction is coloured in' question is outside the pilot.",
    "- Afrikaans: only English questions are simulated.",
    "- Lessons, 'Show me how' examples and the 'needs first' check (49c); 'Can use it' (49f) does not exist yet.",
    "- Emotions, motivation, time pressure and screen use: not simulated.",
    "",
    "## Baseline",
    "",
    `${prints.length} known failure fingerprints (expectation, learner, skill) are recorded in data/simulation/baseline.json. The regression test fails if a new one appears or an old one disappears, so any change in Learners' behaviour is seen and decided on.`,
    "",
  );
  return out.join("\n");
}

function knownFailureNotes(results: readonly Checked[], runs: readonly LearnerRun[]): string {
  const notes: string[] = [];
  const get = (id: string) => results.find((r) => r.id === id)!;
  const profileOf = (id: string) => runs.find((r) => r.profile.id === id)!.profile;
  const e9 = get("E9");
  if (e9.failures.length) {
    const learners = new Set(e9.failures.map((f) => f.learner));
    const guessers = [...learners].filter((l) => profileOf(l).guesser).length;
    notes.push(
      `- **E9 (no invented diagnosis)**: ${learners.size} learners were given a 'likely' or 'grown out of' mix-up they do not truly hold; ${guessers} of them guess when unsure. The rest got there through slips on tap questions (often yes/no statements, where the only wrong choice is the mix-up) and, for two weak readers, misread stories recorded as WRONG_OPERATION. Learners' evidence rule asks for 3 tapped answers over 2 days in 2 kinds of question; frequent guessing meets that. Decision for the founder (with a teacher): should guessing be told apart (for example, taps far faster than usual, or more 'not sure' prompting), should yes/no statement questions count less towards a mix-up, or is this acceptable with the 'possible, not certain' wording? No threshold was changed.`,
    );
  }
  const e5 = get("E5");
  if (e5.failures.length) {
    notes.push(
      `- **E5 (slips are not a weakness)**: ${new Set(e5.failures.map((f) => f.learner)).size} careless learner(s) who understand were shown a pattern or likely mix-up. All also guess when unsure, so slips and guesses add up. Same decision as E9.`,
    );
  }
  const e10 = get("E10");
  if (e10.failures.length) {
    notes.push(
      `- **E10 (a capable learner is recognised)**: ${e10.failures.map((f) => `${f.learner} on ${f.skill} (${f.detail})`).join("; ")}. These learners are 'mid' on every dimension; their small chances of slips, stopping early and being unsure add up near Learners' 80% bar. Whether 'all mid' should count as capable here is a definition in this simulation (awaiting teacher), and the bar is a first guess to calibrate in the pilot. Nothing was changed.`,
    );
  }
  for (const r of results) {
    if (!r.failures.length || ["E9", "E5", "E10"].includes(r.id)) continue;
    notes.push(
      `- **${r.id}**: ${r.failures.length} failure(s); see the table above. Needs the founder's decision.`,
    );
  }
  return notes.length ? notes.join("\n") : "None.";
}

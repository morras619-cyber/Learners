/**
 * MIF2 teacher review packs (founder, 21 December 2026): builds the three documents of each
 * pack from data/review/teacher-packs/mif2-teacher-review-1.json and the frozen r2 taxonomy.
 *
 *   Part 1  learner answers: teachers interpret anonymised answers BEFORE seeing anything of ours.
 *   Part 2  the questions and the difficulties, with our assumptions, for teachers to challenge.
 *   Part 3  what our draft rules conclude, given only after Part 1 has been returned.
 *
 * It only reads the frozen r2 reader (simulation mode); it changes no rule. Teachers never see
 * technical names: questions and difficulties are numbered for them.
 */
import { readFileSync } from "node:fs";
import { z } from "zod";
import { readAcrossR2 } from "@/teaching/difficulty/r2/across";
import { readTaxonomyR2, type TaxonomyR2 } from "@/teaching/difficulty/r2/taxonomy";
import type { Observation, Stage } from "@/teaching/difficulty/r2/reader";

export const PACK_FILE = "data/review/teacher-packs/mif2-teacher-review-1.json";

const Answer = z.object({
  day: z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]),
  probe: z.string(),
  shown: z.string().min(1),
  answer: z.string().min(1),
  code: z.string().min(1),
  support: z.enum(["hint", "example"]).optional(),
  help: z.string().optional(),
});
const Scenario = z.object({
  id: z.string(),
  learner: z.string().min(1),
  answers: z.array(Answer).min(2),
  askTeacher: z.string().optional(),
});
const Pack = z.object({
  id: z.enum(["foundation", "grade6"]),
  title: z.string(),
  audience: z.string(),
  grades: z.array(z.number().int().min(1).max(7)),
  difficulties: z.array(z.string()),
  scenarios: z.array(Scenario).min(4),
});
const Probe = z.object({
  af: z.string().min(1),
  purpose: z.string().min(10),
  wrongAnswers: z.array(
    z.object({ answer: z.string(), ourReading: z.string(), otherReasons: z.array(z.string()) }),
  ),
  curriculum: z.object({ objective: z.string(), ref: z.string(), quote: z.string() }),
  placementNote: z.string().nullable(),
  outOfUse: z.boolean().optional(),
});
export const PackFileSchema = z.object({
  version: z.string(),
  status: z.literal("draft"),
  verification: z.literal("ai-drafted-not-teacher-reviewed"),
  note: z.string(),
  packs: z.array(Pack).length(2),
  probes: z.record(z.string(), Probe),
  difficulties: z.record(z.string(), z.object({ plain: z.string(), example: z.string() })),
  thresholds: z.array(z.string()).min(3),
  openQuestions: z.array(
    z.object({ pack: z.enum(["both", "foundation", "grade6"]), text: z.string() }),
  ),
});
export type PackFile = z.infer<typeof PackFileSchema>;
export type PackDef = PackFile["packs"][number];

export function readPacks(path = PACK_FILE): PackFile {
  return PackFileSchema.parse(JSON.parse(readFileSync(path, "utf8")));
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
/** A fixed Monday in term (made-up dates; teachers see only weekday names). */
const at = (day: string) => new Date(Date.UTC(2026, 6, 20 + DAYS.indexOf(day), 9, 0));

/**
 * The probes of a pack in a stable order (quarantined ones included, marked): those of its
 * grades, plus any earlier-grade question its learner answers use, so teachers can judge every
 * question a learner in Part 1 answered.
 */
export function packProbes(t: TaxonomyR2, pack: PackDef) {
  const used = new Set(pack.scenarios.flatMap((s) => s.answers.map((a) => a.probe)));
  return t.probes.filter((p) => pack.grades.includes(p.grade) || used.has(p.id));
}

const gradeOf = (learner: string) => Number(/Grade (\d)/.exec(learner)?.[1]);

/** The frozen r2 reading of one scenario, in simulation mode. Read-only. */
export function readScenario(t: TaxonomyR2, s: PackDef["scenarios"][number]) {
  const observations: Observation[] = s.answers.map((a, i) => ({
    at: at(a.day),
    probeId: a.probe,
    questionKey: `${s.id}-${i}`,
    response: a.code,
    facts: {
      attempt: "first",
      hintBefore: a.support === "hint" || undefined,
      exampleBefore: a.support === "example" || undefined,
    },
  }));
  return readAcrossR2(t, observations, { grade: gradeOf(s.learner), mode: "simulation" });
}

const STAGE_WORDS: Record<Stage, string> = {
  "no conclusion": "no conclusion yet",
  possible: "possible (not enough to act on)",
  likely: "likely (provisional)",
  persistent: "persistent (provisional)",
  resolved: "resolved",
  "not supported": "set aside (the other answers no longer fit it)",
};

const line = (s = "") => `${s}\n`;
const RULE = "\\_".repeat(40);
/** A question with room for about three lines of handwriting. */
const answerLine = (label: string) => line(`**${label}**\n\n${RULE}\n\n${RULE}\n\n${RULE}\n`);
/** One judgement per row, so it can be marked in Word. */
const ratingTable = (rows: [string, string][]) =>
  line("| Your judgement | Circle or highlight one |") +
  line("|---|---|") +
  rows.map(([q, a]) => line(`| ${q} | ${a} |`)).join("") +
  line();

const HEADER = (pack: PackDef, part: string) =>
  line(`# Teacher review of a maths learning app: ${pack.title}`) +
  line() +
  line(`## ${part}`) +
  line() +
  line(
    "*Draft for review. Prepared with AI assistance and not yet checked by a teacher. Nothing in this pack has been used with children.*",
  ) +
  line();

/** Our reading of a wrong answer, said of the learner, not of "this". */
const reading = (r: string) =>
  r.startsWith("may ")
    ? `we think the learner ${r}`
    : r.startsWith("says ")
      ? `this answer ${r}`
      : `we think this is ${r}`;

export function part1(f: PackFile, pack: PackDef): string {
  let s = HEADER(pack, "Part 1 of 3: learners' answers (please complete this part first)");
  s += line("Thank you for helping. Please complete this part **before** you open Parts 2 and 3.");
  s += line();
  s += line(
    "Below are the answers of a few learners to short maths questions in an app. The learners and their answers are made up for this review; they are not taken from real learners. Each learner answered on their own, unless we say otherwise.",
  );
  s += line();
  s += line(
    "We would like **your own professional judgement**. There are no right answers here, and we have deliberately not told you what we think. If you would want more information before judging, saying so is a useful answer.",
  );
  s += line();
  pack.scenarios.forEach((sc, i) => {
    s += line(`### Learner ${i + 1}: ${sc.learner.replace(/^Learner [A-Z]+, /, "")}`);
    s += line();
    s += line("| Day | Question | Learner's answer |");
    s += line("|---|---|---|");
    for (const a of sc.answers)
      s += line(`| ${a.day} | ${a.shown} | ${a.answer}${a.help ? ` (${a.help})` : ""} |`);
    s += line();
    s += answerLine("1. What do you think this learner understands, and what not yet?");
    s += answerLine(
      "2. If one explanation seems most likely, which? How sure are you: not at all / a little / fairly / very?",
    );
    s += answerLine("3. What else could explain these answers?");
    s += answerLine("4. What would you ask or do next?");
    s += answerLine("5. Is there enough here to tell a parent anything? If so, what?");
  });
  s += line("### Your own rule of thumb");
  s += line();
  s += answerLine(
    "A. Before you would say a learner has a particular misunderstanding (not a slip), how many of their own answers would you want to see? On how many different days? On how many different kinds of question?",
  );
  s += answerLine(
    "B. Should an answer chosen from options count as much as one the learner wrote? Why?",
  );
  s += answerLine(
    "C. Should an answer given straight after a hint or a worked example count? Why?",
  );
  s += answerLine("D. What would convince you that a misunderstanding has gone?");
  return s;
}

export function part2(f: PackFile, pack: PackDef, t: TaxonomyR2): string {
  let s = HEADER(pack, "Part 2 of 3: the questions and the difficulties");
  s += line(
    "Here are the questions the app would use, what we think a wrong answer **might** mean, and the difficulties we think they reveal. These are our assumptions, not facts. Please challenge them: tell us where we are wrong, what else a wrong answer could mean, and which questions could mislead.",
  );
  s += line();
  s += line(
    "The Afrikaans versions are draft translations that no one has checked yet. Curriculum references come from our own check of CAPS and the ATP.",
  );
  s += line();
  s += line("### The questions");
  s += line();
  packProbes(t, pack).forEach((p, i) => {
    const d = f.probes[p.id];
    s += line(
      `#### Question ${i + 1} (Grade ${p.grade})${d.outOfUse ? " — taken out of use" : ""}`,
    );
    s += line();
    s += line(`- **English:** ${p.question}`);
    s += line(`- **Afrikaans (draft):** ${d.af}`);
    s += line(
      `- **Answer form:** ${p.form === "tap" ? "the learner chooses from options" : "the learner writes or builds the answer"}`,
    );
    if (p.options?.length)
      s += line(`- **Choices shown:** ${p.options.map((o) => o.value).join(" / ")}`);
    s += line(`- **Correct answer:** ${p.answer}`);
    s += line(`- **Why we ask it:** ${d.purpose}`);
    for (const w of d.wrongAnswers)
      s += line(
        `- **If the learner answers ${w.answer}:** ${reading(w.ourReading)}.${w.otherReasons.length ? ` It could also be: ${w.otherReasons.join("; ")}.` : ""}`,
      );
    s += line(`- **Curriculum:** ${d.curriculum.ref}: "${d.curriculum.quote}"`);
    if (d.placementNote) s += line(`- **Note:** ${d.placementNote}`);
    s += line();
    s += ratingTable([
      ["Correct maths and answer?", "yes / no"],
      ["Right grade and term?", "yes / no"],
      ["Clear in English?", "yes / no"],
      ["Afrikaans correct and clear?", "yes / no / cannot judge"],
      ["Could it mislead?", "yes / no"],
      ["Keep, change or remove?", "keep / change / remove"],
    ]);
    s += answerLine("What else could a wrong answer mean? Anything to change?");
  });
  s += line("### The difficulties");
  s += line();
  pack.difficulties.forEach((id, i) => {
    const d = f.difficulties[id];
    s += line(`#### Difficulty ${i + 1}`);
    s += line();
    s += line(`${d.plain} *Example:* ${d.example}`);
    s += line();
    s += ratingTable([
      ["Do you see this in your classroom?", "often / sometimes / rarely / never"],
      ["Described correctly?", "yes / partly / no"],
    ]);
    s += answerLine(
      "Is it really one difficulty, several, or part of another? How do you teach it?",
    );
  });
  s += line("### Questions we cannot answer ourselves");
  s += line();
  f.openQuestions
    .filter((q) => q.pack === "both" || q.pack === pack.id)
    .forEach((q, i) => {
      s += line(`${i + 1}. ${q.text}`);
      s += line();
      s += answerLine("Your view");
    });
  s += line("### Anything else");
  s += line();
  s += answerLine("Anything we should know, change or stop doing?");
  return s;
}

export function part3(f: PackFile, pack: PackDef, t: TaxonomyR2): string {
  let s = HEADER(
    pack,
    "Part 3 of 3: what our draft rules conclude (open only after Part 1 is returned)",
  );
  s += line(
    "These are the conclusions our **draft** rules would reach for the learners in Part 1. The rules are a starting point and have not been tested with real children. Where you disagree, your view is recorded as evidence. We do not change your answer to match ours, and we do not assume our rules are right.",
  );
  s += line();
  const number = (id: string) => {
    const i = pack.difficulties.indexOf(id);
    return i >= 0 ? `Difficulty ${i + 1} in Part 2` : (f.difficulties[id]?.plain ?? id);
  };
  const rival = (n: string) =>
    n === "LANG-001"
      ? "the language of the question"
      : n === "guessing-on-choices"
        ? "a guess"
        : n === "isolated-error"
          ? "a one-off slip"
          : number(n);
  pack.scenarios.forEach((sc, i) => {
    const r = readScenario(t, sc);
    const open = r.readings.filter((x) => x.stage !== "no conclusion");
    s += line(`### Learner ${i + 1}`);
    s += line();
    if (!open.length) s += line("- Our draft rules reach **no conclusion** for this learner.");
    for (const x of open) {
      s += line(
        `- **${STAGE_WORDS[x.stage]}:** ${f.difficulties[x.manifestationId]?.plain ?? x.manifestationId} (${number(x.manifestationId)})`,
      );
      if (x.notRuledOut.length && ["possible", "likely", "persistent"].includes(x.stage))
        s += line(
          `  - Other explanations not yet ruled out: ${x.notRuledOut.map(rival).join("; ")}.`,
        );
    }
    for (const x of r.readings)
      if (x.stage === "no conclusion" && x.counted.shared.times > 0)
        s += line(
          `- Some answers fit ${number(x.manifestationId)} ("${f.difficulties[x.manifestationId]?.plain ?? x.manifestationId}"), but our rules wait until ${x.counted.shared.with.map(number).join("; ")} has been checked first.`,
        );
    const helped = sc.answers.filter((a) => a.support).length;
    if (helped)
      s += line(
        helped === 1
          ? "- One answer, given after a hint or a worked example, was not counted."
          : `- ${helped} answers, given after a hint or a worked example, were not counted.`,
      );
    const notes = [
      ...new Set(
        sc.answers.map((a) => f.probes[a.probe]?.placementNote).filter((n): n is string => !!n),
      ),
    ];
    if (notes.length) {
      s += line("- Things our rules do not take into account for these questions:");
      for (const n of notes) s += line(`  - ${n}`);
    }
    if (sc.askTeacher) {
      s += line();
      s += line(`**A question for you:** ${sc.askTeacher}`);
    }
    s += line();
    s += ratingTable([
      ["Our conclusion", "agree / partly / disagree / not enough evidence to say"],
    ]);
    s += answerLine("Why? What would you conclude instead?");
  });
  s += line("### Our draft rules");
  s += line();
  f.thresholds.forEach((x) => (s += line(`- ${x}`)));
  s += line();
  s += ratingTable([
    [
      "Compared with your own rule of thumb in Part 1, ours are",
      "too strict / about right / too loose",
    ],
  ]);
  s += answerLine("What would you change, and why?");
  return s;
}

export function coordinatorNote(f: PackFile): string {
  return [
    "# Teacher review packs (MIF2): how to run the review",
    "",
    "*For the coordinator only: do not send this page to teachers.*",
    "",
    `Version ${f.version}. Draft: prepared with AI assistance, not yet reviewed by a teacher.`,
    "",
    "Two packs: Foundation Phase (Grades 1 to 3) and Grade 6 (with some Grade 4 and Grade 7 questions). Ideally each pack goes to one teacher who teaches in English and one who teaches in Afrikaans.",
    "",
    "1. Send **Part 1** only. The teacher interprets the learners' answers without seeing our conclusions (about 30 minutes).",
    "2. When Part 1 comes back, send **Part 2** (the questions and difficulties, about 90 minutes) and **Part 3** (our draft conclusions, about 20 minutes).",
    "3. Record every answer as given. A teacher's disagreement is evidence: it is never resolved automatically in favour of our rules.",
    "",
    "Nothing here sets a fee or hours: any payment needs the founder's approval. Do not add any learner's or school's real details.",
    "",
    "What has and has not been checked: the questions are from the frozen r2 set (unchanged); the curriculum references and the draft Afrikaans are AI work; no teacher has reviewed any of it. The learners in Part 1 are made up.",
    "",
  ].join("\n");
}

export function buildPacks(f = readPacks(), t = readTaxonomyR2()) {
  const files: { name: string; text: string }[] = [{ name: "README", text: coordinatorNote(f) }];
  for (const p of f.packs) {
    files.push({ name: `${p.id}-part-1-learner-answers`, text: part1(f, p) });
    files.push({ name: `${p.id}-part-2-questions-and-difficulties`, text: part2(f, p, t) });
    files.push({ name: `${p.id}-part-3-draft-conclusions`, text: part3(f, p, t) });
  }
  return files;
}

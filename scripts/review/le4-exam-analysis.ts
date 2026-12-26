/**
 * Builds docs/review/le4-exam-analysis.md (LE4.05): what the old papers and assessment documents
 * that we hold say about school tests, for each grade. Facts with their source; nothing is
 * averaged, judged or approved.
 *   npx tsx --tsconfig tsconfig.json scripts/review/le4-exam-analysis.ts
 * It reads two stored files:
 *   - docs/review/le4-paper-facts.json: facts copied by hand from the papers and reports. Those
 *     stay on one computer (copyright: the DBE), so this script and its test do not need them.
 *   - data/exams/blueprints.json: the draft test patterns, each with its own source.
 * `le4-exam-analysis.test.ts` fails when the page is out of date.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { format, resolveConfig } from "prettier";
import { z } from "zod";
import { readBlueprints, type Blueprint } from "@/exams/blueprints";

export const PAGE = "docs/review/le4-exam-analysis.md";
export const FACTS = "docs/review/le4-paper-facts.json";

const count = z.number().int().positive();
const Tested = z.object({
  grade: z.number().int().min(4).max(7),
  subject: z.enum(["MATH", "HL", "FAL"]),
  source: z.string().min(1),
  pages: z.string().regex(/^\d+(-\d+)?(, \d+(-\d+)?)*$/),
  what: z.string().min(1),
});
const Facts = z.strictObject({
  about: z.string(),
  tests: z.array(
    z.strictObject({
      year: z.number().int().min(2012).max(2015),
      grade: z.number().int().min(4).max(7),
      subject: z.enum(["MATH", "ENGHL", "ENGFAL", "AFRHL", "AFRFAL"]),
      held: z.enum(["paper and memo", "paper only", "memo only"]),
      marks: count.nullable(),
      minutes: count.nullable(),
      reading: count.optional(),
      language: count.optional(),
      writing: count.optional(),
      multipleChoice: count.optional(),
      otherQuestions: count.optional(),
      /** PDF pages where the marks or the number of questions stand. */
      pages: z.string().optional(),
    }),
  ),
  topicsTested: z.array(Tested),
  commonMistakes: z.array(Tested),
  itemBanks: z.array(z.strictObject({ year: count, grade: z.string(), what: z.string() })),
  sampleCheck: z.array(z.strictObject({ fact: z.string(), source: z.string(), page: z.string() })),
  mismatches: z.array(z.strictObject({ where: z.string(), ours: z.string(), source: z.string() })),
});
export type Facts = z.infer<typeof Facts>;
export const readFacts = () => Facts.parse(JSON.parse(readFileSync(FACTS, "utf8")));

const NAMES: Record<string, string> = {
  MATH: "Mathematics",
  ENGHL: "English HL",
  ENGFAL: "English FAL",
  AFRHL: "Afrikaans HL",
  AFRFAL: "Afrikaans FAL",
  HL: "Languages, HL",
  FAL: "Languages, FAL",
  NST: "Natural Sciences and Technology",
  NS: "Natural Sciences",
  SSG: "Geography",
  SSH: "History",
  LS: "Life Skills",
  EMS: "EMS",
  TECH: "Technology",
  LO: "Life Orientation",
};
const BASIS = {
  official: "official",
  past_paper: "from the old papers",
  app_suggestion: "our own suggestion",
};

const cell = (s: string | number) => String(s).replaceAll("|", "\\|");
/** Rows ready for a compact table: Prettier would pad every row to the widest cell. */
const table = (head: string[], body: (string | number)[][]) =>
  `<!-- prettier-ignore-start -->
${[head, head.map(() => "---"), ...body].map((r) => `| ${r.map(cell).join(" | ")} |`).join("\n")}
<!-- prettier-ignore-end -->`;

/** "25 (50%)", rounded; a dash when the source gives no such number. */
const share = (part: number | undefined, of: number | null) =>
  part && of ? `${part} (${Math.round((part / of) * 100)}%)` : "-";

type Test = Facts["tests"][number];
const papersTable = (tests: Test[]) =>
  table(
    [
      "Subject",
      "Year",
      "What we hold",
      "Marks",
      "Minutes",
      "Reading",
      "Language",
      "Writing",
      "Questions",
      "PDF page",
    ],
    tests.map((t) => [
      NAMES[t.subject],
      t.year === 2012 ? "2012, examples" : t.year,
      t.held,
      t.marks ?? "not given",
      t.minutes ?? "not given",
      share(t.reading, t.marks),
      share(t.language, t.marks),
      share(t.writing, t.marks),
      t.multipleChoice ? `${t.multipleChoice} choose-the-answer, ${t.otherQuestions} other` : "-",
      t.pages ?? "-",
    ]),
  );

/** "50 marks (3 tests: 2013, 2014, 2015)", so nobody reads a pattern without its size. */
export function marksSeen(tests: Test[]): string {
  const by = new Map<number, number[]>();
  for (const t of tests) if (t.marks) by.set(t.marks, [...(by.get(t.marks) ?? []), t.year]);
  return [...by]
    .map(([m, years]) => {
      const seen = [...new Set(years)].sort().join(", ");
      return `${m} marks (${years.length} ${years.length === 1 ? "test" : "tests"}: ${seen})`;
    })
    .join("; ");
}

const sourceOf = (b: Blueprint) =>
  b.sources
    .filter((s) => s.kind !== "past_paper")
    .map((s) => s.document + (s.pages ? `, ${s.pages}` : ""))
    .join("; ") || "-";

const patternsTable = (all: Blueprint[]) =>
  table(
    ["Subject", "Test", "Term", "Marks", "Minutes", "Parts and marks", "Thinking levels", "Source"],
    all.map((b) => [
      b.subjects.map((s) => NAMES[s]).join(", "),
      b.title.en,
      b.writtenInTerms.join(", "),
      b.totalMarks,
      b.minutes ? `${b.minutes.value} (${BASIS[b.minutes.basis]})` : "not given",
      b.sections.map((s) => `${s.title.en} ${s.marks}`).join("; "),
      b.cognitiveLevels?.map((l) => `${l.label.en} ${l.percent}%`).join("; ") ?? "not given",
      sourceOf(b),
    ]),
  );

const testedTable = (rows: Facts["topicsTested"], what: string) =>
  table(
    ["Subject", what, "Source", "PDF page"],
    rows.map((r) => [NAMES[r.subject], r.what, r.source, r.pages]),
  );

export async function page() {
  const f = readFacts();
  const patterns = readBlueprints().blueprints;
  const grade = (g: number) => {
    const tests = f.tests.filter((t) => t.grade === g);
    const topics = f.topicsTested.filter((t) => t.grade === g);
    const mistakes = f.commonMistakes.filter((t) => t.grade === g);
    const mine = patterns.filter((b) => b.grade === g);
    const none = [...new Set(mine.flatMap((b) => b.subjects))].filter(
      (s) => !tests.some((t) => t.subject === s),
    );
    const maths = tests.filter((t) => t.subject === "MATH");
    const languages = tests.filter((t) => t.subject !== "MATH");
    return `### Grade ${g}: papers we hold

- Mathematics: ${marksSeen(maths)}.
- Languages: ${marksSeen(languages)}.
- **No paper at all** for: ${none.map((s) => NAMES[s]).join(", ")}${g === 7 ? ", Creative Arts" : ""}.

${papersTable(tests)}

### Grade ${g}: topics tested

${
  topics.length
    ? `From one report, on the 2013 tests. The 2012, 2014 and 2015 papers were not listed topic by topic.

${testedTable(topics, "What the 2013 test asked about")}`
    : "Not listed. No DBE report that we hold covers Grade 7, and the 2015 papers were not listed topic by topic."
}

### Grade ${g}: common mistakes the DBE found

${
  mistakes.length
    ? testedTable(mistakes, "Mistake")
    : "None recorded. No DBE report that we hold covers Grade 7."
}

### Grade ${g}: what the draft patterns say about school tests

${patternsTable(mine)}`;
  };
  const official = patterns.filter((b) => b.minutes?.basis === "official").length;
  const own = patterns.filter((b) => b.minutes?.basis === "app_suggestion").length;
  const levels = patterns.filter((b) => b.cognitiveLevels).length;
  const real = f.tests.filter((t) => t.year > 2012);

  const body = `# What the old exam papers we hold tell us (LE4.05)

Made by \`scripts/review/le4-exam-analysis.ts\` from \`${FACTS}\` and \`data/exams/blueprints.json\`; do not edit by hand.

**What this page is for.** LE4.05 asks us to look at real South African exam material before we decide what a good practice exam is. This page puts the facts together, with the source and page. **Nothing here is approved, and nothing here is a rule.** A teacher still has to say if the conclusions are right (question 412).

## 1. The short version

- **All old papers we hold are from one series:** the Annual National Assessments (ANA) of the Department of Basic Education (DBE), written in September (Term 3) of 2013, 2014 and 2015, with its example questions of 2012. **We hold no provincial, district or school paper.**
- That is ${real.length} tests with marks, for Mathematics and the languages only, and ${f.tests.length - real.length} sets of example questions from 2012. The English and Afrikaans Mathematics papers are the same test, so they count once.
- **The newest is from 2015.** We hold nothing that shows what a school test looked like after that.
- Grade 7 rests on **one year** (2015): one Mathematics test and the languages.
- Marks in Grade 6 languages changed: 75 in 2013, 70 in 2014 and 2015. So even inside this one series a number is not fixed.
- The ANA papers print **no thinking level** next to a question. Thinking levels come only from CAPS, for ${levels} of the ${patterns.length} draft patterns.
- In the draft patterns, the time is official for ${official}, and **our own suggestion for ${own}**.

## 2. How to read the tables

- **HL** is Home Language. **FAL** is First Additional Language.
- **PDF page** is the page of the file, not the number printed on the paper. For languages it is the page of the English paper.
- **Reading, Language, Writing:** the marks of Sections A, B and C, and the share of that one test. The 2015 papers have no such sections, so only the writing marks are known.
- **Questions:** only counted for Mathematics. For languages we did not count which questions are choose-the-answer, so we say nothing about it.
- "Not given" means the source does not say it, or we did not find it.
- **Mistakes** are what the DBE saw in samples of scripts from the whole country. They never describe one child. The language reports give examples from English scripts and say the gaps in Afrikaans were similar.
- **Draft patterns** are the app's own drafts, made from CAPS and the teaching plans (ATP). They are not old papers.

## 3. Grade by grade

${[4, 5, 6, 7].map(grade).join("\n\n")}

## 4. DBE test items for teachers (held, not yet analysed)

These are banks of questions, not exam papers. The DBE gives a thinking level, a difficulty and a term with the items. **We have not copied those into a table yet,** so nothing on this page rests on them.

${table(
  ["Year", "Grade", "What we hold"],
  f.itemBanks.map((b) => [b.year, b.grade, b.what]),
)}

Grade 9 items were downloaded too. They are outside this app.

## 5. What we do NOT hold

- Any paper for Natural Sciences and Technology, Natural Sciences, Social Sciences, Life Skills, EMS, Technology, Life Orientation or Creative Arts.
- Any paper written after 2015, or in Terms 1, 2 or 4.
- Any provincial, district or school paper, in any subject.
- Any Grade 7 paper before 2015. Any DBE report on Grade 7, or on the 2015 tests.
- An ANA paper for Grades 1 to 3. The app gives no exam in those grades.
- These ANA papers, because the DBE file has something else in it: 2013 Grade 5 Afrikaans HL; 2015 Grade 5 Afrikaans HL; 2015 Grade 6 Afrikaans HL; 2015 Grade 7 Afrikaans FAL. The 2012 Grade 5 English HL file is only a memo.
- A thinking level for any single ANA question.

## 6. Sample check against the documents

On 26 December 2026 facts from the draft patterns were looked up again in the documents themselves. **These ${f.sampleCheck.length} agreed.** The ones that did not agree are in section 7, so this list alone does not show how good the patterns are. The check was done by the same AI assistant that wrote this page, not by a teacher. The Afrikaans version of CAPS (KABV) was used where that is the one we hold.

${table(
  ["Fact", "Document", "PDF page"],
  f.sampleCheck.map((s) => [s.fact, s.source, s.page]),
)}

## 7. What did not match

${f.mismatches.length} points, found in the same check. Nothing in \`data/\` was changed. Each needs a decision or a correction.

${table(
  ["Where", "What we have", "What the document says"],
  f.mismatches.map((m) => [m.where, m.ours, m.source]),
)}
`;
  return format(body, { ...(await resolveConfig(PAGE)), parser: "markdown" });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  page().then((text) => {
    writeFileSync(PAGE, text);
    console.log(
      `${PAGE}: ${readFacts().tests.length} tests, ${readBlueprints().blueprints.length} patterns`,
    );
  });
}

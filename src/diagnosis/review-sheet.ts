/**
 * The teacher review sheet for a check-up content file (Stage 24b): every skill, lesson screen,
 * mix-up explanation and hint, English and Afrikaans side by side, in one readable page.
 *
 * Made from the content itself, so it cannot drift: `npm run review:sheet` writes it, and a test
 * fails if the file in docs/review is out of date.
 */
import { af } from "@/i18n/af";
import { en } from "@/i18n/en";
import { seededRng } from "@/practice/numbers";
import { generateDx, MISCONCEPTIONS, type DxQuestion } from "./generators";
import type { DiagnosticFile, LessonStep } from "./import";

const cell = (t: string) => t.replace(/\|/g, "\\|").replace(/\n/g, " ");

function picture(v: LessonStep["visual"]): string {
  if (!v) return "";
  switch (v.kind) {
    case "fractionStrips":
      return `Bars: ${v.strips.map((s) => `${s.n} of ${s.d} parts coloured${s.label ? ` (labelled ${s.label})` : ""}`).join("; ")}`;
    case "dots":
      return `${v.rows} rows of ${v.cols} dots, each row a different colour`;
    case "hundredGrid":
      return `100-square grid, ${v.coloured} coloured`;
    case "pie":
      return `Circle cut into ${v.slices.reduce((s, x) => s + x.parts, 0)} equal parts`;
    case "placeValue":
      return `Place-value chart: ${v.numbers.join(" and ")}${v.highlightPlace === undefined ? "" : `, ${["units", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions"][v.highlightPlace]} marked`}`;
    case "decimalBars":
      return `Bars of the same whole: ${v.bars.map((b) => b.label).join("; ")}`;
    case "bundles":
      return `${v.tens} bundles of ten sticks and ${v.ones} loose sticks`;
    case "numberLine":
      return `Number line: ${v.numbers.map((n) => n ?? "?").join(", ")} (jumps of ${v.step}${v.forwards ? "" : ", back"})`;
    case "objects":
      return `${v.count} pictures of ${v.thing}s`;
    case "columns":
      return `Columns: ${v.a} ${v.op} ${v.b}`;
    case "table":
      return `Table: ${v.top} ${v.columns.map((c) => c[0] ?? "?").join(" | ")}; ${v.bottom} ${v.columns.map((c) => c[1] ?? "?").join(" | ")}`;
  }
}

const USE = { practice: "Practice", recheck: "Re-check" } as const;

/** The right answer as the child would see it (the label for a tapped choice). */
function answerText(q: DxQuestion): string {
  if (q.type === "multiple_choice") return q.choices.find((c) => c.key === q.answer)?.label ?? "";
  return q.answer;
}

/** The question, and the choices to tap when there are some. */
function withChoices(q: DxQuestion): string {
  if (q.type !== "multiple_choice") return q.prompt;
  return `${q.prompt} [${q.choices.map((c) => c.label).join(" / ")}]`;
}

const CATEGORY = {
  conceptual: "Idea",
  procedural: "Calculation",
  application: "Word problem",
  misconception_check: "Mix-up check",
} as const;

export function reviewSheet(file: DiagnosticFile, source: string): string {
  const out: string[] = [];
  const skillName = (code: string) => file.skills.find((s) => s.code === code)?.name ?? code;
  out.push(
    `# Fractions learning loop: content for teacher review`,
    "",
    `**DRAFT, not yet reviewed by a teacher.** Made from \`${source}\` by \`npm run review:sheet\`; do`,
    "not edit this page by hand. Curriculum: " +
      `${file.curriculumVersion}, topic ${file.topicCode}.`,
    "",
    "What to check: is each lesson correct and the way you would teach it? Is the second",
    "explanation really a different method? Is the Afrikaans natural for a Grade 6 child? Are",
    "the mix-up explanations right and kind? Are the parent texts (section 6) clear? Please mark changes on a printout or in a copy.",
    "",
    "## 1. Skills and the learning order",
    "",
    "| Skill | For | Child sees | ATP objectives | Earlier-grade skills | Learn first |",
    "| ----- | --- | ---------- | -------------- | -------------------- | ----------- |",
  );
  for (const s of file.skills) {
    out.push(
      `| ${cell(s.name)} (${s.code}) | ${s.gradeLabel} | ${cell(s.childName)} / ${cell(s.childNameAf)} | ${s.objectiveCodes.join(", ")} | ${s.earlier.map(skillName).join(", ") || "-"} | ${s.learnAfter.map(skillName).join(", ") || "-"} |`,
    );
  }
  out.push("", "## 2. Lessons", "");
  out.push(
    "Each skill has two explanations. The child sees one screen at a time. Explanation 2 is",
    'offered as "Learn it another way" when a re-check shows the skill still needs work.',
    "",
  );
  for (const s of file.skills) {
    out.push(`### ${s.name} (${s.code})`, "");
    for (const e of [1, 2] as const) {
      const pick = (lang: string) =>
        file.lessons.find((l) => l.skill === s.code && l.language === lang && l.explanation === e);
      const en1 = pick("en");
      const af1 = pick("af");
      if (!en1) continue;
      out.push(
        `**Explanation ${e}${e === 2 ? ' ("Learn it another way")' : ""}**`,
        "",
        "| # | English | Afrikaans | Picture |",
        "| - | ------- | --------- | ------- |",
      );
      en1.steps.forEach((step, i) => {
        out.push(
          `| ${i + 1} | ${cell(step.text)} | ${cell(af1?.steps[i]?.text ?? "MISSING")} | ${cell(picture(step.visual))} |`,
        );
      });
      out.push("");
    }
  }
  out.push(
    "## 3. Mix-ups: what the child is told",
    "",
    'Shown in "practise with hints" after a wrong answer that matches the mix-up. The parent',
    "text is shown on the parent report only when the mix-up is seen several times.",
    "",
    "| Mix-up | Parent is told | Child (English) | Child (Afrikaans) |",
    "| ------ | -------------- | --------------- | ----------------- |",
  );
  for (const code of MISCONCEPTIONS) {
    const m = file.misconceptions.find((x) => x.code === code);
    out.push(
      `| ${cell(m?.name ?? code)} (${code}) | ${cell(m?.parentText ?? "-")} | ${cell(en.dx.mixUp[code])} | ${cell(af.dx.mixUp[code])} |`,
    );
  }
  out.push(
    "",
    "## 4. Question forms and their hints",
    "",
    "Numbers change every time (code makes them and works out the answer); one example is shown.",
    'The hint is shown only in "practise with hints".',
    "",
    "| Skill | Used for | Kind | Example question | Hint (English) | Hint (Afrikaans) |",
    "| ----- | -------- | ---- | ---------------- | -------------- | ---------------- |",
  );
  for (const item of file.items) {
    const [qEn, qAf] = [en, af].map((m) =>
      generateDx(item.generator, item.params, seededRng(7), m),
    );
    out.push(
      `| ${cell(skillName(item.skill))} | ${USE[item.use]} | ${CATEGORY[item.category]} | ${cell(qEn.prompt)} | ${cell(qEn.hint)} | ${cell(qAf.hint)} |`,
    );
  }
  out.push(
    "",
    "## 5. Re-check question forms: samples",
    "",
    'Used only for "show what you learnt" and the re-check about a week later, never for',
    "practice, so a re-check shows what stuck rather than what was just repeated. Three",
    "examples of each, with the answer code works out. Please check: does each form test the",
    "same skill as the practice forms, in a different way? Is the answer right?",
    "",
  );
  for (const s of file.skills) {
    const forms = file.items.filter((i) => i.skill === s.code && i.use === "recheck");
    if (forms.length === 0) continue;
    out.push(
      `### ${s.name} (${s.code})`,
      "",
      "| Kind | Question (English) | Answer | Question (Afrikaans) |",
      "| ---- | ------------------ | ------ | -------------------- |",
    );
    for (const item of forms) {
      for (const seed of [3, 11, 29]) {
        const [qEn, qAf] = [en, af].map((m) =>
          generateDx(item.generator, item.params, seededRng(seed), m),
        );
        out.push(
          `| ${CATEGORY[item.category]} | ${cell(withChoices(qEn))} | ${cell(answerText(qEn))} | ${cell(withChoices(qAf))} |`,
        );
      }
    }
    out.push("");
  }
  out.push(
    "## 6. For parents: what to work on next, and something to try together",
    "",
    "Shown on the parent report for the one skill to work on next (when no common mix-up",
    "explains it better). Please check: is it correct, in plain words, and is the activity easy",
    "with ordinary household things?",
    "",
    "| Skill | What to work on next | Try this together |",
    "| ----- | -------------------- | ----------------- |",
  );
  for (const s of file.skills) {
    out.push(`| ${cell(s.name)} | ${cell(s.workOnNext)} | ${cell(s.tryTogether)} |`);
  }
  return out.join("\n") + "\n";
}

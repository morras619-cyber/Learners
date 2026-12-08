/**
 * A readable sheet of one written-question file (Stage 46): every question with its model
 * answer, marking points (one mark each), accepted typed answers and marking rules, so a
 * teacher can check the memos without opening the app. Written by `npm run review:questions`;
 * a test checks it is current.
 */
import type { Passage } from "./formats";
import type { WrittenFile, WrittenQuestion } from "./written";

const FORMAT_NAMES: Record<WrittenQuestion["format"], string> = {
  type_word: "Typed word (marked by the app)",
  type_short: "Typed short answer (app marks accepted answers, the rest goes to the parent)",
  written: "Written answer, typed (the parent marks it with the memo)",
  on_paper: "On paper (the parent marks it with the memo)",
};

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

export function writtenSheetPath(file: { subject: string; grade: number }) {
  return `docs/review/questions/${file.subject.toLowerCase()}-grade${file.grade}-written.md`;
}

function rules(q: WrittenQuestion) {
  const r: string[] = [];
  if (q.format === "type_word" || q.format === "type_short") {
    r.push(q.spellingCounts ? "spelling counts" : "spelling slips go to the parent");
  }
  if (q.closed) r.push("a different single word is marked wrong");
  if (q.caseMatters) r.push("capital letters count");
  if (q.punctuationMatters) r.push("punctuation counts");
  if (q.reasonNeedsFirst) r.push("the later marks count only if the first point is right");
  if (q.summary) r.push("this is the test's summary");
  return r;
}

export function writtenSheet(
  file: WrittenFile,
  source: string,
  passages: Record<string, { en: Passage; af: Passage }> = {},
): string {
  const langs = file.language ? [file.language] : (["en", "af"] as const);
  const objectives = [...new Set(file.questions.map((q) => q.objective))];
  const marks = file.questions.reduce((s, q) => s + q.marks, 0);
  const out: string[] = [
    `# ${file.subject} Grade ${file.grade}: written answers for practice tests`,
    "",
    `Made from \`${source}\` by \`npm run review:questions\`. Do not edit this sheet: change the file and run the command again.`,
    "",
    "**Status: draft.** Written by Claude from the objectives, not yet checked by a teacher. Used only in practice tests (Grades 4-7), never in everyday practice.",
    "",
    `${file.questions.length} questions (${marks} marks) on ${objectives.length} objectives (${file.curriculumVersion}). Objective wording, source document and page: see the curriculum pages for each code.`,
    "",
    "Please check: is the model answer right; would a teacher give these marks for these points; are the accepted typed answers complete (a right answer that is missing goes to the parent, it is never marked wrong unless the rules below say so); is the wording right for the grade.",
    "",
  ];
  if (file.note) out.push(`Note: ${file.note}`, "");

  for (const objective of objectives) {
    out.push(`## ${objective}`, "");
    for (const q of file.questions.filter((x) => x.objective === objective)) {
      out.push(
        `### ${q.id}: ${FORMAT_NAMES[q.format]}, ${q.marks} mark${q.marks > 1 ? "s" : ""}`,
        "",
      );
      if (q.passage) {
        const p = passages[q.passage];
        const title = p ? (file.language === "af" ? p.af.title : p.en.title) : "";
        out.push(`Reading passage: ${q.passage}${title ? ` (${title})` : ""}.`, "");
      }
      const head = langs.map((l) => (l === "en" ? "English" : "Afrikaans"));
      out.push(`| | ${head.join(" | ")} |`, `| --- |${langs.map(() => " --- |").join("")}`);
      const row = (label: string, f: (l: "en" | "af") => string) =>
        out.push(`| ${label} | ${langs.map((l) => cell(f(l))).join(" | ")} |`);
      row("Question", (l) => q[l].prompt);
      row("Model answer", (l) => q[l].model);
      row("Marking points", (l) => q[l].points.map((p, i) => `${i + 1}. ${p}`).join("; "));
      if (q.format === "type_word" || q.format === "type_short")
        row("Accepted typed answers", (l) => (q[l].accept ?? []).join("; "));
      out.push("");
      if (q.pointsEn) {
        out.push(
          `Marking points in English for the parent: ${q.pointsEn.map((p, i) => `${i + 1}. ${p}`).join("; ")}`,
          "",
        );
      }
      const r = rules(q);
      if (r.length) out.push(`Rules: ${r.join("; ")}.`, "");
    }
  }
  return out.join("\n");
}

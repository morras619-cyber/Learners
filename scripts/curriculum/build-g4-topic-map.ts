/**
 * Builds the Grade 4 Mathematics topic-map spreadsheet for human review.
 *
 *   npx tsx scripts/curriculum/build-g4-topic-map.ts
 *
 * Output: data/curriculum/grade4_maths_2026_atp_topic_map.xlsx
 * The spreadsheet (not this script) is what the database import reads.
 */
import { mkdirSync } from "node:fs";
import ExcelJS from "exceljs";
import { FLAGS, SOURCE, TOPICS } from "./g4-maths-2026-atp.transcription";

export const OUTPUT = "data/curriculum/grade4_maths_2026_atp_topic_map.xlsx";

function capsText(caps: { topic: string; pages: string; terms: number[] }[] | undefined) {
  if (!caps) return { topics: "", pages: "", terms: "" };
  return {
    topics: caps.map((c) => c.topic).join("\n"),
    pages: caps.map((c) => `p.${c.pages}`).join("\n"),
    terms: caps.map((c) => c.terms.join(", ")).join("\n"),
  };
}

export function styleSheet(ws: ExcelJS.Worksheet, widths: number[]) {
  ws.columns.forEach((col, i) => {
    col.width = widths[i] ?? 15;
    col.alignment = { vertical: "top", wrapText: true };
  });
  const header = ws.getRow(1);
  header.font = { bold: true };
  header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDDE7F7" } };
  ws.views = [{ state: "frozen", ySplit: 1 }];
}

export async function buildWorkbook() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Learners (draft, not teacher-reviewed)";

  // README
  const readme = wb.addWorksheet("README");
  const lines = [
    "Grade 4 Mathematics topic map - DRAFT, NOT TEACHER-REVIEWED",
    "",
    `Curriculum version: ${SOURCE.curriculumVersion}`,
    `Source: ${SOURCE.documentName} (${SOURCE.documentFile})`,
    `Cross-reference: ${SOURCE.capsDocumentName} (${SOURCE.capsDocumentFile})`,
    "",
    "How this was made: the ATP tables were copied word for word from the PDF page images.",
    "Spelling, capitals and the ATP's own typos are kept. Sub-points start with '– ' on a new line",
    "(the ATP uses dashes or small circles for these).",
    "CAPS page numbers are the numbers printed on the CAPS pages (PDF page = printed page + 5).",
    "",
    "How to review: compare each row of 'Objectives' and 'Prior knowledge' with the ATP page",
    "shown. Mark 'Checked' Y, and write any correction in 'Reviewer comment'. Do not retype",
    "the objective text yourself unless it differs from the PDF.",
    "",
    "'Prior knowledge (ATP)' is the ATP's own 'Prerequisite skill or pre-knowledge' row.",
    "'Prerequisites' (links between objectives) is intentionally EMPTY: neither document",
    "states them, and the founder decided they must come from a teacher, not be guessed.",
    "",
    "'Flags' lists differences between CAPS 2011 and the 2026 ATP, and printing problems.",
    "The founder has decided the term-placement flags (follow the ATP) and the two missing",
    "topics (leave out for now). The rest are for a teacher to decide.",
    "",
    "Everything here will be imported with status 'draft'.",
  ];
  lines.forEach((l) => readme.addRow([l]));
  readme.getColumn(1).width = 100;
  readme.getRow(1).font = { bold: true, size: 14 };

  // Source (machine-readable; the importer reads this sheet)
  const source = wb.addWorksheet("Source");
  source.addRow(["Key", "Value"]);
  const sourceRows: [string, string | number][] = [
    ["curriculum_version", SOURCE.curriculumVersion],
    ["subject_code", "MATH"],
    ["subject_name", SOURCE.subject],
    ["grade", SOURCE.grade],
    ["main_document_title", SOURCE.documentName],
    ["main_document_version", SOURCE.curriculumVersion],
    ["main_document_year", 2026],
    ["main_document_file", SOURCE.documentFile],
    ["reference_document_title", SOURCE.capsDocumentName],
    ["reference_document_version", "CAPS 2011"],
    ["reference_document_year", 2011],
    ["reference_document_file", SOURCE.capsDocumentFile],
  ];
  sourceRows.forEach((r) => source.addRow(r));
  styleSheet(source, [28, 100]);

  // Topics
  const topics = wb.addWorksheet("Topics");
  topics.addRow([
    "Topic code",
    "Term",
    "Weeks",
    "Hours",
    "Kind",
    "Topic (as printed in ATP)",
    "ATP note",
    "ATP page(s)",
    "CAPS topic",
    "CAPS page",
    "CAPS term(s) (p.34)",
    "Term differs from CAPS?",
    "Checked (Y/N)",
    "Reviewer comment",
  ]);
  for (const t of TOPICS) {
    const c = capsText(t.caps);
    const differs =
      t.caps && t.kind === "topic"
        ? t.caps.every((x) => !x.terms.includes(t.term))
          ? "YES"
          : t.caps.some((x) => !x.terms.includes(t.term))
            ? "PARTLY"
            : "no"
        : "";
    topics.addRow([
      t.code,
      t.term,
      t.weeks,
      t.hours,
      t.kind,
      t.title,
      t.note ?? "",
      t.atpPages,
      c.topics,
      c.pages,
      c.terms,
      differs,
      "",
      "",
    ]);
  }
  styleSheet(topics, [11, 6, 9, 7, 11, 34, 40, 9, 34, 10, 14, 12, 10, 30]);

  // Objectives
  const objectives = wb.addWorksheet("Objectives");
  objectives.addRow([
    "Objective code",
    "Topic code",
    "Term",
    "Topic",
    "Concept / sub-heading",
    "Objective (word for word from ATP)",
    "ATP page",
    "Transcriber note",
    "Status",
    "Checked (Y/N)",
    "Reviewer comment",
  ]);
  for (const t of TOPICS) {
    t.objectives.forEach((o, i) => {
      objectives.addRow([
        `${t.code}-${String(i + 1).padStart(2, "0")}`,
        t.code,
        t.term,
        t.title,
        o.concept,
        o.text,
        o.atpPage,
        o.note ?? "",
        "draft",
        "",
        "",
      ]);
    });
  }
  styleSheet(objectives, [15, 11, 6, 26, 26, 60, 8, 26, 8, 10, 30]);

  // Prior knowledge
  const prior = wb.addWorksheet("Prior knowledge (ATP)");
  prior.addRow([
    "Topic code",
    "Term",
    "Topic",
    "Prerequisite skill or pre-knowledge (word for word from ATP)",
    "ATP page",
    "Checked (Y/N)",
    "Reviewer comment",
  ]);
  for (const t of TOPICS) {
    for (const p of t.priorKnowledge) {
      prior.addRow([t.code, t.term, t.title, p.text, p.atpPage, "", ""]);
    }
  }
  styleSheet(prior, [11, 6, 30, 70, 8, 10, 30]);

  // Prerequisites (deliberately empty)
  const prereq = wb.addWorksheet("Prerequisites");
  prereq.addRow(["Objective code", "Requires objective code", "Added by (teacher name)", "Reason"]);
  styleSheet(prereq, [18, 22, 24, 50]);

  // Flags
  const flags = wb.addWorksheet("Flags");
  flags.addRow(["#", "Area", "Issue", "Where to look", "Decision (teacher/founder)"]);
  FLAGS.forEach((f, i) => flags.addRow([i + 1, f.area, f.issue, f.where, f.decision ?? ""]));
  styleSheet(flags, [5, 24, 80, 26, 40]);

  return wb;
}

async function main() {
  mkdirSync("data/curriculum", { recursive: true });
  const wb = await buildWorkbook();
  await wb.xlsx.writeFile(OUTPUT);
  const objectiveCount = TOPICS.reduce((n, t) => n + t.objectives.length, 0);
  const priorCount = TOPICS.reduce((n, t) => n + t.priorKnowledge.length, 0);
  console.log(
    `Wrote ${OUTPUT}: ${TOPICS.length} topic rows, ${objectiveCount} objectives, ${priorCount} prior-knowledge rows, ${FLAGS.length} flags.`,
  );
}

if (process.argv[1]?.endsWith("build-g4-topic-map.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

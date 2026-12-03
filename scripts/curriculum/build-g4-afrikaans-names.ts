/**
 * Builds the Grade 4 Mathematics Afrikaans names spreadsheet for human review.
 *
 *   npm run curriculum:build-g4-af
 *
 * Output: data/curriculum/grade4_maths_afrikaans_names.xlsx
 * The spreadsheet (not this script) is what the database import reads.
 */
import { mkdirSync } from "node:fs";
import ExcelJS from "exceljs";
import { OBJECTIVES, SOURCE, SUBJECT, TOPICS } from "./g4-maths-caps-afrikaans.transcription";

export const OUTPUT = "data/curriculum/grade4_maths_afrikaans_names.xlsx";

function styleSheet(ws: ExcelJS.Worksheet, widths: number[]) {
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

  const readme = wb.addWorksheet("README");
  const missing = OBJECTIVES.filter((o) => !o.af).length;
  [
    "Grade 4 Mathematics - Afrikaans names - DRAFT, NOT TEACHER-REVIEWED",
    "",
    `Curriculum version: ${SOURCE.curriculumVersion} (the English 2026 ATP)`,
    `Afrikaans source: ${SOURCE.documentName} (${SOURCE.documentFile})`,
    `Downloaded from: ${SOURCE.documentUrl}`,
    "",
    "Why: no Afrikaans 2026 Grade 4 ATP could be found online. The Afrikaans names therefore come",
    "from the official Afrikaans CAPS (KABV), the policy the ATP is based on. Nothing was translated",
    "by us: every Afrikaans cell is copied word for word from the KABV page shown.",
    "",
    "An Afrikaans cell is filled ONLY when the English ATP line says the same as an English CAPS",
    `Grade 4 line. ${missing} of ${OBJECTIVES.length} objectives are left EMPTY because the ATP reworded,`,
    "split or combined the CAPS lines; the 'Note' column says why. The app shows the English for",
    "those. Fill them in from the Afrikaans 2026 ATP when you have it.",
    "",
    "Page numbers are the numbers PRINTED on the KABV pages (PDF page = printed page + 5).",
    "Sub-points start with '– ' on a new line (KABV prints '--').",
    "",
    "How to review: compare each Afrikaans cell with the KABV page. Mark 'Checked' Y and write any",
    "correction in 'Reviewer comment'. Do not edit the 'English' columns: the import uses them to",
    "check each name is attached to the right topic or objective.",
    "",
    "Everything here will be imported with status 'draft'.",
  ].forEach((l) => readme.addRow([l]));
  readme.getColumn(1).width = 100;
  readme.getRow(1).font = { bold: true, size: 14 };

  const source = wb.addWorksheet("Source");
  source.addRow(["Key", "Value"]);
  (
    [
      ["language", SOURCE.language],
      ["curriculum_version", SOURCE.curriculumVersion],
      ["document_title", SOURCE.documentName],
      ["document_version", SOURCE.documentVersion],
      ["document_year", SOURCE.documentYear],
      ["document_file", SOURCE.documentFile],
    ] as [string, string | number][]
  ).forEach((r) => source.addRow(r));
  styleSheet(source, [22, 100]);

  const subject = wb.addWorksheet("Subject");
  subject.addRow(["Subject code", "English", "Official name (as printed)", "Page"]);
  subject.addRow([SUBJECT.code, SUBJECT.en, SUBJECT.af, SUBJECT.page]);
  styleSheet(subject, [14, 20, 30, 10]);

  const topics = wb.addWorksheet("Topics");
  topics.addRow([
    "Topic code",
    "English (as printed in ATP)",
    "Official name (as printed)",
    "Page(s)",
    "Note",
    "Checked (Y/N)",
    "Reviewer comment",
  ]);
  for (const t of TOPICS)
    topics.addRow([t.code, t.en, t.af ?? "", t.page ?? "", t.note ?? "", "", ""]);
  styleSheet(topics, [11, 40, 40, 9, 50, 10, 30]);

  const objectives = wb.addWorksheet("Objectives");
  objectives.addRow([
    "Objective code",
    "English (word for word from ATP)",
    "Official sub-heading",
    "Official wording (word for word)",
    "Page",
    "Note",
    "Checked (Y/N)",
    "Reviewer comment",
  ]);
  for (const o of OBJECTIVES) {
    objectives.addRow([
      o.code,
      o.en,
      o.af?.concept ?? "",
      o.af?.text ?? "",
      o.af?.page ?? "",
      o.note ?? "",
      "",
      "",
    ]);
  }
  styleSheet(objectives, [13, 50, 30, 50, 6, 45, 10, 30]);
  return wb;
}

async function main() {
  mkdirSync("data/curriculum", { recursive: true });
  const wb = await buildWorkbook();
  await wb.xlsx.writeFile(OUTPUT);
  const filled = OBJECTIVES.filter((o) => o.af).length;
  console.log(
    `Wrote ${OUTPUT}: ${TOPICS.filter((t) => t.af).length} topic names, ${filled}/${OBJECTIVES.length} objectives in Afrikaans.`,
  );
}

if (process.argv[1]?.endsWith("build-g4-afrikaans-names.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

/**
 * Builds the Afrikaans names spreadsheets for human review, one per file in
 * scripts/curriculum/afrikaans-names/ (Stage 27a).
 *
 *   npm run curriculum:build-af
 *
 * Output: data/curriculum/<key>_afrikaans_names.xlsx (same layout as the Grade 4 maths file).
 * The spreadsheets (not these JSON files) are what the database import reads.
 *
 * Each JSON file is a word-for-word transcription from the official Afrikaans CAPS (KABV) for
 * one subject. An Afrikaans line is filled only where the English ATP line says the same as the
 * English CAPS line; otherwise it is null with a note, and the app shows the English. We never
 * translate curriculum ourselves.
 */
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ExcelJS from "exceljs";
import { z } from "zod";

export const SOURCE_DIR = "scripts/curriculum/afrikaans-names";

const str = z.string().min(1);
const TranscriptionSchema = z.object({
  key: z.string().regex(/^[a-z0-9_-]+$/),
  title: str,
  source: z.object({
    language: z.literal("af"),
    curriculumVersion: str,
    documentName: str,
    documentVersion: str,
    documentYear: z.number().int(),
    documentFile: str,
    documentUrl: str,
  }),
  subject: z.object({ code: str, en: str, af: str, page: str }),
  topics: z.array(
    z.object({
      code: str,
      en: str,
      af: str.nullable(),
      page: str.nullable(),
      note: z.string().optional(),
    }),
  ),
  objectives: z.array(
    z.object({
      code: str,
      en: str,
      af: z.object({ concept: z.string(), text: str, page: z.number().int() }).nullable(),
      note: z.string().optional(),
    }),
  ),
});
export type Transcription = z.infer<typeof TranscriptionSchema>;

export function readTranscriptions(dir = SOURCE_DIR): Transcription[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => {
      const parsed = TranscriptionSchema.safeParse(JSON.parse(readFileSync(join(dir, f), "utf8")));
      if (!parsed.success) throw new Error(`${f}: ${parsed.error.message}`);
      if (`${parsed.data.key}.json` !== f) throw new Error(`${f}: key must match the file name`);
      return parsed.data;
    });
}

export const outputFor = (t: Transcription) => `data/curriculum/${t.key}_afrikaans_names.xlsx`;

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

export function buildWorkbook(t: Transcription) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Learners (draft, not teacher-reviewed)";
  const missing = t.objectives.filter((o) => !o.af).length;

  const readme = wb.addWorksheet("README");
  [
    `${t.title} - Afrikaans names - DRAFT, NOT TEACHER-REVIEWED`,
    "",
    `Curriculum version: ${t.source.curriculumVersion} (the English plans this app follows)`,
    `Afrikaans source: ${t.source.documentName} (${t.source.documentFile})`,
    `Downloaded from: ${t.source.documentUrl}`,
    "",
    "The Afrikaans names come from the official Afrikaans CAPS (KABV), the policy the English",
    "plans are based on. Nothing was translated by us: every Afrikaans cell is copied word for",
    "word from the KABV page shown.",
    "",
    "An Afrikaans cell is filled ONLY when the English plan line says the same as an English CAPS",
    `line. ${missing} of ${t.objectives.length} objectives are left EMPTY (the plan reworded, split or`,
    "added lines, the KABV has no matching line, or the line is not matched yet); the 'Note' column says why. The app shows the",
    "English for those.",
    "",
    "Page numbers are the numbers PRINTED on the KABV pages.",
    "Sub-points start with '– ' on a new line (KABV prints '--' or '-').",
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
      ["language", t.source.language],
      ["curriculum_version", t.source.curriculumVersion],
      ["document_title", t.source.documentName],
      ["document_version", t.source.documentVersion],
      ["document_year", t.source.documentYear],
      ["document_file", t.source.documentFile],
    ] as [string, string | number][]
  ).forEach((r) => source.addRow(r));
  styleSheet(source, [22, 100]);

  const subject = wb.addWorksheet("Subject");
  subject.addRow(["Subject code", "English", "Official name (as printed)", "Page"]);
  subject.addRow([t.subject.code, t.subject.en, t.subject.af, t.subject.page]);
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
  for (const x of t.topics)
    topics.addRow([x.code, x.en, x.af ?? "", x.af ? (x.page ?? "") : "", x.note ?? "", "", ""]);
  styleSheet(topics, [13, 40, 40, 9, 50, 10, 30]);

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
  for (const o of t.objectives)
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
  styleSheet(objectives, [16, 50, 30, 50, 6, 45, 10, 30]);
  return wb;
}

async function main() {
  mkdirSync("data/curriculum", { recursive: true });
  for (const t of readTranscriptions()) {
    await buildWorkbook(t).xlsx.writeFile(outputFor(t));
    console.log(
      `Wrote ${outputFor(t)}: ${t.topics.filter((x) => x.af).length}/${t.topics.length} topic names, ` +
        `${t.objectives.filter((o) => o.af).length}/${t.objectives.length} objectives in Afrikaans.`,
    );
  }
}

if (process.argv[1]?.endsWith("build-afrikaans-names.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

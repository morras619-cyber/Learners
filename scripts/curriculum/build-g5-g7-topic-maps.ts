/**
 * Builds the Grade 5, 6 and 7 Mathematics topic-map spreadsheets for human review.
 *
 *   npm run curriculum:build-g5-g7-maps
 *
 * Output: data/curriculum/grade{5,6,7}_maths_*_topic_map.xlsx, in the same format as Grade 4
 * (so the same importer reads them). The spreadsheets (not this script) are what the database
 * import reads.
 */
import { mkdirSync } from "node:fs";
import ExcelJS from "exceljs";
import { styleSheet } from "./build-g4-topic-map";
import type { Flag, TopicRow, WeeklyNote } from "./g4-maths-2026-atp.transcription";
import * as g5 from "./g5-maths-2026-atp.transcription";
import * as g6 from "./g6-maths-2023-24-atp.transcription";
import * as g7 from "./g7-maths-2023-24-atp.transcription";

export type Map = {
  SOURCE: {
    curriculumVersion: string;
    documentName: string;
    documentVersion: string;
    documentYear: number;
    documentFile: string;
    documentUrl: string;
    subject: string;
    /** Defaults to MATH (the first subject loaded). */
    subjectCode?: string;
    grade: number;
  };
  TOPICS: TopicRow[];
  FLAGS: Flag[];
  /** Notes kept for reviewers, not imported (per week in Grades 1-3, per topic in NST). */
  WEEKLY_NOTES?: WeeklyNote[];
};

export const MAPS: { output: string; map: Map }[] = [
  { output: "data/curriculum/grade5_maths_2026_atp_topic_map.xlsx", map: g5 },
  { output: "data/curriculum/grade6_maths_2023-24_atp_topic_map.xlsx", map: g6 },
  { output: "data/curriculum/grade7_maths_2023-24_atp_topic_map.xlsx", map: g7 },
];

export async function buildWorkbook({ SOURCE, TOPICS, FLAGS, WEEKLY_NOTES }: Map) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Learners (draft, not teacher-reviewed)";

  const older = SOURCE.documentVersion !== SOURCE.curriculumVersion;
  const readme = wb.addWorksheet("README");
  [
    `Grade ${SOURCE.grade} ${SOURCE.subject} topic map - DRAFT, NOT TEACHER-REVIEWED`,
    "",
    `Source: ${SOURCE.documentName} (${SOURCE.documentFile})`,
    `Downloaded from: ${SOURCE.documentUrl}`,
    `Loaded into the app's curriculum set: ${SOURCE.curriculumVersion}`,
    ...(older
      ? [
          "",
          `IMPORTANT: this is the ${SOURCE.documentVersion}, an OLDER plan. No 2026 ATP for this grade and`,
          "subject was published on the DBE website when this was made. Every topic cites this document.",
        ]
      : []),
    "",
    "How this was made: the ATP tables were read from the PDF by a script, then every row was checked",
    "by hand against the page images, and every line was checked by a script to appear in the PDF.",
    "Spelling, capitals and the ATP's own typos are kept. Sub-points start with '– ' on a new line.",
    "The 'Flags' sheet lists every place where we had to make a choice, and printing problems.",
    "",
    "CAPS columns are EMPTY for this grade: the CAPS cross-check is not done yet (see Flags).",
    "'Prerequisites' (links between objectives) is intentionally EMPTY: it must come from a teacher.",
    "",
    "How to review: compare each row of 'Objectives' and 'Prior knowledge' with the ATP page shown.",
    "Mark 'Checked' Y, and write any correction in 'Reviewer comment'.",
    "",
    "Everything here will be imported with status 'draft'.",
  ].forEach((l) => readme.addRow([l]));
  readme.getColumn(1).width = 100;
  readme.getRow(1).font = { bold: true, size: 14 };

  const source = wb.addWorksheet("Source");
  source.addRow(["Key", "Value"]);
  (
    [
      ["curriculum_version", SOURCE.curriculumVersion],
      ["subject_code", SOURCE.subjectCode ?? "MATH"],
      ["subject_name", SOURCE.subject],
      ["grade", SOURCE.grade],
      ["main_document_title", SOURCE.documentName],
      ["main_document_version", SOURCE.documentVersion],
      ["main_document_year", SOURCE.documentYear],
      ["main_document_file", SOURCE.documentFile],
    ] as [string, string | number][]
  ).forEach((r) => source.addRow(r));
  styleSheet(source, [28, 100]);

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
    topics.addRow([t.code, t.term, t.weeks, t.hours, t.kind, t.title, t.note ?? "", t.atpPages]);
  }
  styleSheet(topics, [11, 6, 9, 7, 11, 34, 40, 9, 34, 10, 14, 12, 10, 30]);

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
      ]);
    });
  }
  styleSheet(objectives, [15, 11, 6, 26, 26, 60, 8, 26, 8, 10, 30]);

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
    for (const p of t.priorKnowledge) prior.addRow([t.code, t.term, t.title, p.text, p.atpPage]);
  }
  styleSheet(prior, [11, 6, 30, 70, 8, 10, 30]);

  const prereq = wb.addWorksheet("Prerequisites");
  prereq.addRow(["Objective code", "Requires objective code", "Added by (teacher name)", "Reason"]);
  styleSheet(prereq, [18, 22, 24, 50]);

  const flags = wb.addWorksheet("Flags");
  flags.addRow(["#", "Area", "Issue", "Where to look", "Decision (teacher/founder)"]);
  FLAGS.forEach((f, i) => flags.addRow([i + 1, f.area, f.issue, f.where, f.decision ?? ""]));
  styleSheet(flags, [5, 24, 80, 26, 40]);

  if (WEEKLY_NOTES) {
    // The importer reads sheets by name, so this extra sheet is for reviewers only.
    const weekly = wb.addWorksheet("Weekly notes (not imported)");
    weekly.addRow([
      "Term",
      "Row in ATP",
      "Week(s) or topic",
      "Text (word for word from ATP)",
      "ATP page",
    ]);
    for (const n of WEEKLY_NOTES) weekly.addRow([n.term, n.kind, n.weeks, n.text, n.atpPage]);
    styleSheet(weekly, [6, 30, 30, 70, 8]);
  }
  return wb;
}

async function main() {
  mkdirSync("data/curriculum", { recursive: true });
  for (const { output, map } of MAPS) {
    await (await buildWorkbook(map)).xlsx.writeFile(output);
    const n = map.TOPICS.reduce((s, t) => s + t.objectives.length, 0);
    const p = map.TOPICS.reduce((s, t) => s + t.priorKnowledge.length, 0);
    console.log(
      `Wrote ${output}: ${map.TOPICS.length} topic rows, ${n} objectives, ${p} prior-knowledge rows, ${map.FLAGS.length} flags.`,
    );
  }
}

if (process.argv[1]?.endsWith("build-g5-g7-topic-maps.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

/**
 * Reads a curriculum topic-map spreadsheet (the format of
 * data/curriculum/grade4_maths_2026_atp_topic_map.xlsx) into checked, plain data.
 *
 * The spreadsheet format, not the code, carries the curriculum: a new year or another
 * grade/subject is a new spreadsheet in the same format.
 */
import ExcelJS from "exceljs";
import { z } from "zod";

const str = z.string().trim().min(1);
const optStr = z
  .string()
  .trim()
  .transform((v) => (v === "" ? undefined : v));
const posInt = z.coerce.number().int().positive();

export const SourceSchema = z.object({
  curriculum_version: str,
  subject_code: str,
  subject_name: str,
  grade: z.coerce.number().int().min(1).max(7),
  main_document_title: str,
  main_document_version: str,
  main_document_year: posInt,
  main_document_file: optStr,
  reference_document_title: optStr.optional(),
  reference_document_version: optStr.optional(),
  reference_document_year: z.coerce.number().int().positive().optional(),
  reference_document_file: optStr.optional(),
});

const TopicSchema = z.object({
  code: str,
  term: z.coerce.number().int().min(1).max(4),
  weeks: str,
  hours: str,
  kind: z.enum(["topic", "assessment", "revision"]),
  title: str,
  note: optStr,
  atpPages: str,
  references: z.array(z.object({ label: str, pages: str, terms: z.array(z.number().int()) })),
});

const ObjectiveSchema = z.object({
  code: str,
  topicCode: str,
  concept: str,
  text: str,
  page: posInt,
  transcriberNote: optStr,
});

const PriorSchema = z.object({ topicCode: str, text: str, page: posInt });
const PrereqSchema = z.object({
  objectiveCode: str,
  requiresCode: str,
  addedBy: optStr,
  reason: optStr,
});
const FlagSchema = z.object({ area: str, issue: str, where: str, decision: optStr });

export type TopicMap = {
  source: z.infer<typeof SourceSchema>;
  topics: z.infer<typeof TopicSchema>[];
  objectives: z.infer<typeof ObjectiveSchema>[];
  priorKnowledge: z.infer<typeof PriorSchema>[];
  prerequisites: z.infer<typeof PrereqSchema>[];
  flags: z.infer<typeof FlagSchema>[];
};

export class TopicMapError extends Error {}

/** Text of a cell exactly as stored (rich text joined, numbers as strings). */
export function cellText(cell: ExcelJS.Cell): string {
  const v = cell.value;
  if (v === null || v === undefined) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (typeof v === "object" && "richText" in v) return v.richText.map((r) => r.text).join("");
  if (typeof v === "object" && "text" in v) return String(v.text);
  if (typeof v === "object" && "result" in v) return String(v.result ?? "");
  return String(v);
}

/** Rows of a sheet as objects keyed by the header row. Empty rows are skipped. */
export function rows(wb: ExcelJS.Workbook, sheetName: string, required = true) {
  const ws = wb.getWorksheet(sheetName);
  if (!ws) {
    if (required) throw new TopicMapError(`Sheet "${sheetName}" is missing.`);
    return [];
  }
  const headers: string[] = [];
  ws.getRow(1).eachCell({ includeEmpty: true }, (c, col) => (headers[col] = cellText(c).trim()));
  const out: { rowNumber: number; get: (header: string) => string }[] = [];
  ws.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const values = new Map<string, string>();
    headers.forEach((h, col) => h && values.set(h, cellText(row.getCell(col))));
    if ([...values.values()].every((v) => v.trim() === "")) return;
    out.push({
      rowNumber,
      get: (h) => {
        if (!values.has(h)) throw new TopicMapError(`Sheet "${sheetName}" has no column "${h}".`);
        return values.get(h)!;
      },
    });
  });
  return out;
}

export function parse<T>(schema: z.ZodType<T>, data: unknown, where: string): T {
  const r = schema.safeParse(data);
  if (!r.success) {
    throw new TopicMapError(
      `${where}: ${r.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`,
    );
  }
  return r.data;
}

export async function readTopicMap(path: string): Promise<TopicMap> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path);

  const sourceEntries = Object.fromEntries(
    rows(wb, "Source").map((r) => [r.get("Key").trim(), r.get("Value")]),
  );
  const source = parse(SourceSchema, sourceEntries, "Source sheet");

  const topics = rows(wb, "Topics").map((r) => {
    const labels = r.get("CAPS topic").split("\n").filter(Boolean);
    const pages = r.get("CAPS page").split("\n").filter(Boolean);
    const terms = r.get("CAPS term(s) (p.34)").split("\n").filter(Boolean);
    if (pages.length !== labels.length || terms.length !== labels.length) {
      throw new TopicMapError(
        `Topics row ${r.rowNumber}: CAPS topic/page/term cells need one line each.`,
      );
    }
    return parse(
      TopicSchema,
      {
        code: r.get("Topic code"),
        term: r.get("Term"),
        weeks: r.get("Weeks"),
        hours: r.get("Hours"),
        kind: r.get("Kind"),
        title: r.get("Topic (as printed in ATP)"),
        note: r.get("ATP note"),
        atpPages: r.get("ATP page(s)"),
        references: labels.map((label, i) => ({
          label,
          pages: pages[i].replace(/^p\./, ""),
          terms: terms[i].split(",").map((t) => Number(t.trim())),
        })),
      },
      `Topics row ${r.rowNumber}`,
    );
  });

  const objectives = rows(wb, "Objectives").map((r) =>
    parse(
      ObjectiveSchema,
      {
        code: r.get("Objective code"),
        topicCode: r.get("Topic code"),
        concept: r.get("Concept / sub-heading"),
        text: r.get("Objective (word for word from ATP)"),
        page: r.get("ATP page"),
        transcriberNote: r.get("Transcriber note"),
      },
      `Objectives row ${r.rowNumber}`,
    ),
  );

  const priorKnowledge = rows(wb, "Prior knowledge (ATP)").map((r) =>
    parse(
      PriorSchema,
      {
        topicCode: r.get("Topic code"),
        text: r.get("Prerequisite skill or pre-knowledge (word for word from ATP)"),
        page: r.get("ATP page"),
      },
      `Prior knowledge row ${r.rowNumber}`,
    ),
  );

  const prerequisites = rows(wb, "Prerequisites", false).map((r) =>
    parse(
      PrereqSchema,
      {
        objectiveCode: r.get("Objective code"),
        requiresCode: r.get("Requires objective code"),
        addedBy: r.get("Added by (teacher name)"),
        reason: r.get("Reason"),
      },
      `Prerequisites row ${r.rowNumber}`,
    ),
  );

  const flags = rows(wb, "Flags", false).map((r) =>
    parse(
      FlagSchema,
      {
        area: r.get("Area"),
        issue: r.get("Issue"),
        where: r.get("Where to look"),
        decision: r.get("Decision (teacher/founder)"),
      },
      `Flags row ${r.rowNumber}`,
    ),
  );

  // Cross-checks
  const topicCodes = new Set<string>();
  for (const t of topics) {
    if (topicCodes.has(t.code)) throw new TopicMapError(`Duplicate topic code ${t.code}.`);
    topicCodes.add(t.code);
  }
  const objectiveCodes = new Set<string>();
  for (const o of objectives) {
    if (objectiveCodes.has(o.code)) throw new TopicMapError(`Duplicate objective code ${o.code}.`);
    objectiveCodes.add(o.code);
    if (!topicCodes.has(o.topicCode)) {
      throw new TopicMapError(`Objective ${o.code} refers to unknown topic ${o.topicCode}.`);
    }
  }
  for (const p of priorKnowledge) {
    if (!topicCodes.has(p.topicCode)) {
      throw new TopicMapError(`Prior knowledge refers to unknown topic ${p.topicCode}.`);
    }
  }
  for (const p of prerequisites) {
    for (const code of [p.objectiveCode, p.requiresCode]) {
      if (!objectiveCodes.has(code)) {
        throw new TopicMapError(`Prerequisite refers to unknown objective ${code}.`);
      }
    }
  }

  return { source, topics, objectives, priorKnowledge, prerequisites, flags };
}

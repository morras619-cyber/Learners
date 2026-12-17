/**
 * Stage 27a: every KABV transcription is valid, its spreadsheet is up to date, and the seed
 * imports it. The spreadsheet is what the import reads, so a JSON change without
 * `npm run curriculum:build-af` would be lost.
 */
import { existsSync } from "node:fs";
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { NAME_FILES } from "@/db/seed";
import { outputFor, readTranscriptions } from "./build-afrikaans-names";

const transcriptions = readTranscriptions();
const text = (v: ExcelJS.CellValue) => (v === null || v === undefined ? "" : String(v));

describe("Afrikaans names from the official Afrikaans CAPS (KABV)", () => {
  it("there are transcriptions", () => expect(transcriptions.length).toBeGreaterThanOrEqual(18));

  for (const t of transcriptions) {
    describe(t.key, () => {
      it("is seeded", () => expect(NAME_FILES).toContain(outputFor(t)));

      it("every Afrikaans line has a page; every empty one says why", () => {
        for (const x of t.topics) {
          if (x.af) expect(x.page, x.code).toBeTruthy();
        }
        for (const o of t.objectives) {
          if (!o.af) expect(o.note, o.code).toBeTruthy();
        }
      });

      it("the spreadsheet matches the transcription", async () => {
        expect(existsSync(outputFor(t))).toBe(true);
        const wb = new ExcelJS.Workbook();
        await wb.xlsx.readFile(outputFor(t));
        const rows = (name: string) =>
          wb
            .getWorksheet(name)!
            .getSheetValues()
            .slice(2)
            .filter(Boolean)
            .map((r) => (r as ExcelJS.CellValue[]).slice(1).map(text));
        expect(rows("Subject")[0].slice(0, 3)).toEqual([
          t.subject.code,
          t.subject.en,
          t.subject.af,
        ]);
        expect(rows("Topics").map((r) => r.slice(0, 3))).toEqual(
          t.topics.map((x) => [x.code, x.en, x.af ?? ""]),
        );
        expect(rows("Objectives").map((r) => r.slice(0, 5))).toEqual(
          t.objectives.map((o) => [
            o.code,
            o.en,
            o.af?.concept ?? "",
            o.af?.text ?? "",
            o.af ? String(o.af.page) : "",
          ]),
        );
      });
    });
  }
});

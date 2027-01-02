/**
 * Held questions that the question files have since replaced. A new database never gets them, but
 * one that had them before keeps them (src/questions/import.ts only retires the row). The tests of
 * the hold put them back as they were before the update, so that the hold itself stays tested.
 */
import { readFileSync } from "node:fs";
import type { Db } from "@/db/client";
import { importQuestionFile, parseQuestionFile, readQuestionFile } from "@/questions/import";

const { questions } = JSON.parse(
  readFileSync("src/curriculum/__fixtures__/held-replaced.json", "utf8"),
) as { questions: { id: string }[] };

const FILES = ["data/questions/afrhl/grade4.json", "data/questions/afrhl/grade7.json"];
type Raw = { questions: { id: string }[]; superseded: { id: string }[] };

/** The question files with the old question in place of its replacement. */
const before = () =>
  FILES.map((path) => {
    const file = JSON.parse(readFileSync(path, "utf8")) as Raw;
    const old = questions.filter((q) => file.superseded.some((s) => s.id === q.id));
    const gone = (id: string) => old.some((q) => q.id === id);
    const by = new Set(
      readQuestionFile(path)
        .superseded.filter((s) => gone(s.id))
        .map((s) => s.by),
    );
    return parseQuestionFile({
      ...file,
      questions: [...file.questions.filter((q) => !by.has(q.id)), ...old],
      superseded: file.superseded.filter((s) => !gone(s.id)),
    });
  });

/** The old questions, read with every check of the import. */
export const replacedHeld = () =>
  before().flatMap((f) => f.questions.filter((q) => questions.some((x) => x.id === q.id)));

export async function addReplacedHeld(db: Db) {
  for (const file of before()) await importQuestionFile(db, file);
}

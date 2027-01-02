/**
 * The Social Sciences marking changes of the Afrikaans review (#191, FD-0142): the real marking
 * accepts every right answer listed in docs/review/afrikaans-2027/marking-changes.jsonl and never
 * marks a listed wrong answer right, and no corrected question gives its answer away again.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { correctionsFor } from "@/evidence/corrections";
import { markAnswer, markKey, rightAnswer, wrongAnswer } from "./formats";
import { questionFiles, readQuestionFile } from "./import";
import { readWrittenFile, writtenFiles } from "./import-written";
import { markWritten, writtenKey } from "./written";

type Row = { old: string; new: string; kind: string; accept: string[]; reject: string[] };
const rows = readFileSync("docs/review/afrikaans-2027/marking-changes.jsonl", "utf8")
  .split("\n")
  .filter((l) => /^\{"old": "SS[GH]-/.test(l))
  .map((l) => JSON.parse(l) as Row);

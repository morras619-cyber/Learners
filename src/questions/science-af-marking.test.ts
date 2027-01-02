/**
 * The marking changes of Natural Sciences, Technology, EMS and the arts in the Afrikaans review
 * (#191, FD-0140, FD-0142): the real marking gives the right answer its marks and never marks a
 * wrong one right, and the explanations of the Moon keep saying that it reflects sunlight.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CORRECTIONS } from "@/evidence/corrections";
import { markAnswer, markKey } from "./formats";
import { readQuestionFile } from "./import";
import { readWrittenFile } from "./import-written";
import { markWritten, writtenKey } from "./written";

type Row = { old: string; new: string; kind: string; accept: string[]; reject: string[] };
const rows = readFileSync("docs/review/afrikaans-2027/marking-changes.jsonl", "utf8")
  .split("\n")
  .filter((l) => /^\{"old": "(NST|NS|TECH|EMS|CA[A-Z]+)-/.test(l))
  .map((l) => JSON.parse(l) as Row);
const fileOf = (id: string) => {
  const [subject, grade] = id.toLowerCase().split("-");
  return `data/questions/${subject}/grade${grade.slice(1)}`;
};
const tap = (id: string) =>
  readQuestionFile(`${fileOf(id)}.json`).questions.find((q) => q.id === id);

describe("replaced questions", () => {
  const swaps = rows.filter((r) => r.old !== r.new);
  it("has rows", () => expect(swaps.length).toBe(3));
  it.each(swaps)("$old -> $new", (r) => {
    expect(tap(r.old)).toBeUndefined();
    expect(CORRECTIONS.filter((c) => c.key === r.old).map((c) => c.kind)).toEqual(["marking"]);
    const q = tap(r.new)!;
    const key = markKey(q);
    if (q.format === "match") {
      const right = q.answer as Record<string, string>;
      const ids = Object.keys(right);
      const say = (m: (i: number) => string) => ids.map((id, i) => `${id}:${m(i)}`).join(",");
      expect(
        markAnswer(
          key,
          say((i) => right[ids[i]]),
        ).status,
      ).toBe("right");
      for (let turn = 1; turn < ids.length; turn++) {
        const wrong = say((i) => right[ids[(i + turn) % ids.length]]);
        expect(markAnswer(key, wrong).status).toBe("wrong");
      }
      return;
    }
    // Tap all: the whole set is right; one less or one more is not.
    const right = q.answer as string[];
    const all = Object.keys(q.af!.options!);
    expect(markAnswer(key, right.join(",")).status).toBe("right");
    expect(markAnswer(key, right.slice(1).join(",")).status).toBe("wrong");
    for (const extra of all.filter((o) => !right.includes(o)))
      expect(markAnswer(key, [...right, extra].sort().join(",")).status).toBe("wrong");
  });
});

describe("more right answers accepted in written questions", () => {
  const more = rows.filter((r) => r.old === r.new);
  it("has rows", () => expect(more.length).toBe(11));
  it.each(more)("$new", (r) => {
    const q = readWrittenFile(`${fileOf(r.new)}-written.json`).file.questions.find(
      (x) => x.id === r.new,
    )!;
    const key = writtenKey(q, "af");
    for (const a of r.accept) expect(markWritten(key, a).status, a).toBe("right");
    for (const w of r.reject) expect(markWritten(key, w).status, w).not.toBe("right");
  });
});

it("asks about beendere, never bene, where legs could be meant", () => {
  const sets = ["NST-G5-T1-01-04", "NST-G5-T1-01-05"];
  const mine = readQuestionFile("data/questions/nst/grade5.json").questions.filter((q) =>
    sets.includes(q.objective),
  );
  expect(mine.length).toBe(16);
  for (const q of mine) expect(JSON.stringify(q.af), q.id).not.toMatch(/\bbene\b/);
});

it("says why we see the Moon: it reflects sunlight", () => {
  const mine = readQuestionFile("data/questions/nst/grade6.json").questions.filter(
    (q) => q.objective === "NST-G6-T4-01-06",
  );
  expect(mine.length).toBe(8);
  for (const q of mine) {
    expect(q.en!.why, q.id).toMatch(/reflect/);
    expect(q.af!.why, q.id).toMatch(/weerkaats/);
  }
});

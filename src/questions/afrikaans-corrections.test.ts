/**
 * The Afrikaans language corrections of FD-0142 (draft content version): every marking change in
 * docs/review/afrikaans-2027/marking-changes.jsonl for the two Afrikaans subjects is run through
 * the real marker. What is listed as right must be marked right, and what is listed as wrong may
 * never be. The last tests keep the same faults from coming back in new questions.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { markAnswer, markKey } from "./formats";
import { readQuestionFile } from "./import";
import { readWrittenFile } from "./import-written";
import { markWritten, writtenKey } from "./written";

type Row = {
  old: string;
  new: string;
  kind: string;
  accept: (string | boolean)[];
  reject: (string | boolean)[];
  subject: string;
};
const rows = readFileSync("docs/review/afrikaans-2027/marking-changes.jsonl", "utf8")
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l) as Row)
  .filter((r) => r.subject === "AFRHL" || r.subject === "AFRFAL");

const pairs = (m: Record<string, string>) =>
  Object.entries(m)
    .map((p) => p.join(":"))
    .join(",");

const GRADES = [1, 2, 3, 4, 5, 6, 7];
const files = ["afrhl", "afrfal"].flatMap((s) =>
  GRADES.map((g) => readQuestionFile(`data/questions/${s}/grade${g}.json`)),
);
const tap = new Map(files.flatMap((f) => f.questions.map((q) => [q.id, q] as const)));
const replaced = new Map(files.flatMap((f) => f.superseded.map((s) => [s.id, s.by] as const)));
const written = new Map(
  ["afrhl/grade6", "afrhl/grade7", "afrfal/grade6", "afrfal/grade7"].flatMap((p) =>
    readWrittenFile(`data/questions/${p}-written.json`).file.questions.map(
      (q) => [q.id, q] as const,
    ),
  ),
);

describe("replaced Afrikaans questions", () => {
  const swaps = rows.filter((r) => r.old !== r.new);
  it("has rows", () => expect(swaps.length).toBeGreaterThanOrEqual(30));
  it.each(swaps)("$old -> $new: right is right, wrong is wrong", (r) => {
    expect(tap.has(r.old)).toBe(false);
    expect(replaced.get(r.old)).toBe(r.new);
    const q = tap.get(r.new)!;
    const key = markKey(q);
    if (q.format === "match") {
      expect(markAnswer(key, pairs(q.answer as Record<string, string>)).status).toBe("right");
      const ids = Object.keys(q.answer as Record<string, string>);
      const turned = Object.fromEntries(
        ids.map((id, i) => [id, (q.answer as Record<string, string>)[ids[(i + 1) % ids.length]]]),
      );
      expect(markAnswer(key, pairs(turned)).status).toBe("wrong");
      return;
    }
    const choice = (text: string | boolean) =>
      q.af.options ? Object.entries(q.af.options).find(([, t]) => t === text)?.[0] : String(text);
    for (const a of r.accept) {
      expect(choice(a), String(a)).toBeDefined();
      expect(markAnswer(key, choice(a)!).status, String(a)).toBe("right");
    }
    for (const w of r.reject) {
      expect(choice(w), String(w)).toBeDefined();
      expect(markAnswer(key, choice(w)!).status, String(w)).toBe("wrong");
    }
  });
});

describe("more right answers accepted in written questions", () => {
  const more = rows.filter((r) => r.old === r.new && written.has(r.new));
  it("has rows", () => expect(more.length).toBeGreaterThanOrEqual(7));
  it.each(more)("$new", (r) => {
    const key = writtenKey(written.get(r.new)!, "af");
    for (const a of r.accept)
      expect(markWritten(key, a), String(a)).toMatchObject({ status: "right" });
    for (const w of r.reject)
      expect(markWritten(key, w), String(w)).not.toMatchObject({ status: "right" });
  });
});

describe("the same faults do not come back", () => {
  it("an active-voice question has no second right answer that opens with the object", () => {
    let checked = 0;
    for (const q of tap.values()) {
      if (!/bedrywende vorm/.test(q.af.prompt) || !q.af.options) continue;
      // The passive sentence: "Die brief is deur Ouma geskryf." Its subject is "Die brief".
      const passive = /(?:^'|: )(.+?) (?:is|word) .*\bdeur\b/.exec(q.af.prompt);
      if (!passive) continue;
      checked++;
      for (const o of Object.values(q.af.options))
        if (o.startsWith(`${passive[1]} `))
          expect(o.slice(passive[1].length + 1), q.id).toMatch(/^(is|word) /);
    }
    expect(checked).toBeGreaterThanOrEqual(12);
  });
  it("a passive question with two passive options asks for the same meaning and tense", () => {
    let checked = 0;
    for (const q of tap.values()) {
      if (!/lydende vorm/.test(q.af.prompt) || q.format !== "choose_one") continue;
      const passive = Object.values(q.af.options ?? {}).filter((o) =>
        /\b(is|word)\b.*\bdeur\b/.test(o),
      );
      if (passive.length < 2) continue;
      checked++;
      expect(q.af.prompt, q.id).toMatch(/presies dieselfde|Verander na|Skryf/);
    }
    expect(checked).toBeGreaterThanOrEqual(8);
  });
  it("the Grade 7 questions name the people who are in the text", () => {
    const g7 = files.find((f) => f.subject === "AFRFAL" && f.grade === 7)!;
    const people: [string, string, string[]][] = [
      ["AFRFAL-G7-T1-02-02-Q7v2", "t1-strokie", ["Emma", "Bongi"]],
      ["AFRFAL-G7-T4-02-04-Q3v2", "t1-strokie", ["Emma", "Bongi"]],
      ["AFRFAL-G7-T3-02-01-Q6v2", "t3-radio", ["Anele", "Jamie"]],
      ["AFRFAL-G7-T4-02-04-Q6v2", "t1-verhaal", ["Themba", "Arjun"]],
    ];
    for (const [id, passage, names] of people) {
      const words = JSON.stringify(tap.get(id)!.af);
      expect(words, id).not.toMatch(/Nadia|Ruan|Kevin/);
      for (const n of names) {
        expect(words, id).toContain(n);
        expect(JSON.stringify(g7.passages![passage]), id).toContain(n);
      }
    }
  });
});

/**
 * Fair marking in Afrikaans (FD-0142, draft content version). docs/review/afrikaans-2027/
 * marking-changes.jsonl lists every change that touches a mark. Each row is run through the real
 * marker: what is listed as right must be marked right, and what is listed as wrong may never be.
 * The old question must be replaced, with its old answers kept out of today's conclusions
 * (src/evidence/corrections.ts), and its objective must keep a question. The last tests are general:
 * they keep the same faults from coming back in new questions.
 */
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CORRECTIONS } from "@/evidence/corrections";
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
  grade: number;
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

/** The files of one subject that are there, without ".json". */
const both = (s: string) =>
  [1, 2, 3, 4, 5, 6, 7]
    .map((g) => `data/questions/${s}/grade${g}`)
    .filter((f) => existsSync(`${f}.json`));
const names = ["afrhl", "afrfal"].flatMap(both);
const files = names.map((f) => readQuestionFile(`${f}.json`));
const tap = new Map(files.flatMap((f) => f.questions.map((q) => [q.id, q] as const)));
const replaced = new Map(files.flatMap((f) => f.superseded.map((s) => [s.id, s.by] as const)));
const written = new Map(
  names
    .filter((f) => existsSync(`${f}-written.json`))
    .flatMap((f) => readWrittenFile(`${f}-written.json`).file.questions)
    .map((q) => [q.id, q] as const),
);
/** "AFRHL-G4-T1-04-03-Q3v2" -> its objective. An id always begins with it. */
const objectiveOf = (id: string) => id.replace(/-[QW]\d+(v\d+)?$/, "");

describe("replaced Afrikaans questions", () => {
  const swaps = rows.filter((r) => r.old !== r.new);
  it("has rows", () => expect(swaps.length).toBeGreaterThanOrEqual(30));
  it.each(swaps)("$old -> $new: right is right, wrong is wrong", (r) => {
    expect(tap.has(r.old)).toBe(false);
    // A replacement that was itself improved before the release gives way to the later one.
    const id = replaced.get(r.new) ?? r.new;
    expect(replaced.get(r.old)).toBe(id);
    const q = tap.get(id)!;
    expect(q.objective).toBe(objectiveOf(r.old));
    expect(CORRECTIONS.filter((c) => c.key === r.old).map((c) => c.kind)).toContain(r.kind);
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
    const options = Object.entries(q.af.options ?? {});
    /** The options of a row, as the app would send them: one, several, or in order. */
    const choice = (text: string | boolean): string | undefined => {
      if (!q.af.options) return String(text);
      const one = (t: string) => options.find(([, o]) => o === t)?.[0];
      if (q.format === "choose_all") {
        const keys = String(text).split(", ").map(one);
        return keys.includes(undefined) ? undefined : keys.sort().join(",");
      }
      if (q.format !== "order") return one(String(text));
      let rest = String(text);
      const keys: string[] = [];
      while (rest) {
        const next = options.find(
          ([k, o]) => !keys.includes(k) && (rest === o || rest.startsWith(`${o} `)),
        );
        if (!next) return undefined;
        keys.push(next[0]);
        rest = rest.slice(next[1].length + 1);
      }
      return keys.join(",");
    };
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

  const all = [...tap.values()];
  const options = (q: (typeof all)[number]) => Object.values(q.af.options ?? {});
  const DAY =
    /\b(maandag|dinsdag|woensdag|donderdag|vrydag|saterdag|sondag|januarie|februarie|maart|april|mei|junie|julie|augustus|september|oktober|november|desember)\b/;

  it("no question takes a day or a month with a small letter as right", () => {
    let asked = 0;
    for (const q of all) {
      const opts = Object.entries(q.af.options ?? {});
      const keys = [q.answer].flat().map(String);
      if (/hoofletter/.test(q.af.prompt) && q.format === "choose_all") {
        asked++;
        // Asked which words need a capital: every day and month is one of them.
        for (const [k, o] of opts) if (DAY.test(o.toLowerCase())) expect(keys, q.id).toContain(k);
      } else if (!/hoofletter/.test(q.af.prompt) && q.format !== "build_word") {
        for (const [k, o] of opts)
          if (keys.includes(k) && q.format !== "match") expect(o, q.id).not.toMatch(DAY);
      }
      // The explanation may show the word as it stands in the question, but never as the rule.
      expect(`${q.af.hint} ${q.af.why}`, q.id).not.toMatch(
        /(dae|maande)[^.]*(nie 'n hoofletter|klein ?letter)/i,
      );
    }
    for (const q of written.values())
      for (const a of q.af.accept ?? []) expect(a, q.id).not.toMatch(DAY);
    expect(asked).toBeGreaterThanOrEqual(4);
  });

  it("a build-the-sentence question has no second good order", () => {
    let checked = 0;
    for (const q of all) {
      if (q.format !== "order" || !/(die woorde in volgorde|[Bb]ou die sin)/.test(q.af.prompt))
        continue;
      checked++;
      const s = (q.answer as string[]).map((k) => q.af.options![k]).join(" ");
      // "gee vir ons wol / gee wol vir ons", "spaar elke dag water / spaar water elke dag",
      // "spaar water by die huis / spaar by die huis water": both orders are good Afrikaans.
      expect(s, q.id).not.toMatch(/\b(gee|stuur|bring|wys|koop|skryf|maak)\b.*\bvir\b/);
      expect(s, q.id).not.toMatch(/^\S+ \S+ .*\belke dag\b/);
      expect(s, q.id).not.toMatch(/\bby die huis\b/);
    }
    expect(checked).toBeGreaterThanOrEqual(60);
  });

  it("direct speech with both 'Ek' and 'Hy' or 'Sy' says who is meant", () => {
    let checked = 0;
    for (const q of all) {
      const o = options(q);
      if (!o.some((x) => /sê: "Ek /.test(x)) || !o.some((x) => /sê: "(Hy|Sy) /.test(x))) continue;
      checked++;
      expect(q.af.prompt, q.id).toMatch(/praat oor (homself|haarself)/);
    }
    expect(checked).toBeGreaterThanOrEqual(5);
  });

  it("does not depend on a term that schools use in two ways", () => {
    for (const q of all) {
      // "basisvorm" of a word with two affixes: onvriendelik, onbeleefdheid.
      expect(q.af.prompt, q.id).not.toMatch(/basisvorm.*'on[a-z]+(ig|lik|heid|baar)'/);
      // "saamgestelde sin" with an "omdat" sentence among the wrong options.
      if (!/is 'n saamgestelde sin/.test(q.af.prompt)) continue;
      const right = [q.answer].flat().map(String);
      for (const [k, o] of Object.entries(q.af.options ?? {}))
        if (!right.includes(k)) expect(o, q.id).not.toMatch(/\b(omdat|terwyl|sodat|totdat)\b/);
    }
  });

  it("a question-sentence task has no statement with a question mark as a wrong option", () => {
    let checked = 0;
    for (const q of all) {
      if (!/vraagsin van|vraagvorm/.test(q.af.prompt)) continue;
      const said = /(?:van|vraagvorm): (.+)\.$/.exec(q.af.prompt) ?? /^'(.+)\.'/.exec(q.af.prompt);
      if (!said) continue;
      checked++;
      expect(options(q), q.id).not.toContain(`${said[1]}?`);
    }
    expect(checked).toBeGreaterThanOrEqual(15);
  });

  it("a sound question without words shows a picture with one Afrikaans name", () => {
    // weerlig/blits, rot/muis, pan/eier, sokkies/kouse: the child cannot know which is meant.
    const two = ["lightning", "rat", "pan", "socks"];
    for (const q of all) {
      if (q.format !== "true_false" || q.showWords !== false) continue;
      if (/^(Dit (begin|eindig) met|Die \S+ is (aan|in) )/.test(q.af.prompt))
        expect(two, q.id).not.toContain(q.picture);
    }
  });
});

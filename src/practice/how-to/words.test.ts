/**
 * The words of the hands-on lessons: short enough for Grades 1 to 3 (at most 10 words in a bubble,
 * a wrong-tap reply or a question; a sum or a row of numbers is one word), and the mistakes that
 * the language review of 26 December 2026 found do not come back.
 */
import { describe, expect, it } from "vitest";
import { doItWords } from "@/i18n/do-it";
import { howTo2For } from "@/i18n/how-to-2";
import { roundWordsFor } from "@/i18n/homework-round";
import { messagesFor } from "@/i18n";
import { HOW_TO_KINDS } from "./index";
import { both, LANGS, lessons, plain, ROWS, type Made } from "./test-lessons";
import { countWords, YOUNG_BUBBLE_WORDS } from "./words";

const LIMIT = YOUNG_BUBBLE_WORDS;
const kindsIn = (from: number, to: number) =>
  HOW_TO_KINDS.filter((k) =>
    ROWS.some((r) => r.templateKey === k && r.grade >= from && r.grade <= to),
  );
/** Everything a child can be told in a lesson: bubbles, questions, tap lines and tips. */
function words({ lesson }: Made): string[] {
  const out: string[] = [];
  for (const step of both(lesson).flat()) {
    out.push(plain(step.say));
    if (step.tap) out.push(step.tap);
    if (step.choose)
      out.push(step.choose.question, ...step.choose.options.flatMap((o) => o.tip ?? []));
  }
  return out;
}

describe("how much there is to read in Grades 1 to 3", () => {
  it("counts a sum, a row of numbers and a big number as one word", () => {
    expect(countWords("Look where you landed: 7 + 5 = 12.")).toBe(5);
    expect(countWords("Count in 5s: 5, 10, 15.")).toBe(4);
    expect(countWords("12\u00a0cm + 5 cm = 17 cm")).toBe(1);
    expect(countWords("Go to 1\u00a0000.")).toBe(3);
    expect(countWords("What goes in the box?")).toBe(5);
  });
  it.each(kindsIn(1, 3))("%s: at most 10 words at a time", (kind) => {
    const long = new Set<string>();
    for (const made of lessons(kind, 4))
      if (made.row.grade <= 3)
        for (const text of words(made)) if (countWords(text) > LIMIT) long.add(text);
    expect([...long]).toEqual([]);
  });
  it.each(LANGS)("the replies to a wrong tap are as short (%s)", (lang) => {
    const { why, tap, pick } = doItWords[lang];
    const all = [
      ...Object.values(why).map((x) => x("3 × 4", "12")),
      ...Object.values(tap).map((x) => x("12")),
      ...Object.values(pick).map((x) => (typeof x === "string" ? x : x("12"))),
    ];
    for (const text of all) expect(countWords(text), text).toBeLessThanOrEqual(LIMIT);
  });
});

describe("what the language review found", () => {
  /** "The first 1 are", "1 pieces", "1 stukke": one of something is singular. */
  const PLURAL_ONE =
    /(?<![\d,/+−×÷] ?)\b1 (?:pieces|parts|tens|ones|units|hundreds|jumps|rows|groups|digits|rounds|stukke|dele|tiene|ene|eenhede|honderde|spronge|rye|groepe|syfers|rondtes)\b|first 1 are|eerste 1 is/;
  /** A capital after a small word, in the middle of a sentence. */
  const CAPITAL = /\p{Ll} (?:Agt?stes|Tiendes|Sesdes|Halves|Eighths|Sixths|Tenths)\b/u;

  it.each(HOW_TO_KINDS)("%s: singular, capitals, agtste", (kind) => {
    for (const made of lessons(kind, 2))
      for (const text of words(made)) {
        expect(text).not.toMatch(PLURAL_ONE);
        expect(text).not.toMatch(CAPITAL);
        expect(text).not.toMatch(/\bagstes?\b/i);
      }
  });

  it("ones in Grades 1 to 3, units from Grade 4", () => {
    let seen = 0;
    for (const made of lessons("add-subtract-within", 6)) {
      const text = words(made).join("\n");
      expect(text).not.toMatch(made.row.grade < 4 ? /\bunits\b|\beenhede\b/ : /\bones\b|\bene\b/i);
      if (/\bunits\b|\beenhede\b/.test(text)) seen++;
    }
    expect(seen).toBeGreaterThan(5);
  });

  it("a graph says the same for 1 as for 4", () => {
    expect(howTo2For(messagesFor("en")).graph.same("1")).toMatch(/^Both have 1\./);
    expect(howTo2For(messagesFor("af")).graph.same("1")).toMatch(/^Albei het 1\./);
  });

  it("we divide by a number, and share between children", () => {
    expect(roundWordsFor("en").shareMany("9", 2)).toMatch(/^Divide the hundreds by 9\./);
  });

  /** "Fill up with 0" just before the child's own box reads as "write 0" (review of 26 December). */
  const WRITE_THIS = /\b(?:write|fill|put|skryf|vul|sit)\b[^.?!]{0,25}(?<![\d,/+−])\b\d\b/i;
  it.each(HOW_TO_KINDS)(
    "%s: the line before the child's own box names no digit to write",
    (kind) => {
      for (const { lesson } of lessons(kind, 4))
        for (const way of both(lesson).filter((w) => w.length))
          expect(plain(way.at(-1)!.say)).not.toMatch(WRITE_THIS);
    },
  );

  it("Afrikaans hours: a hyphen only after an e; an example never starts with 1 of something", () => {
    let hours = 0;
    for (const kind of ["read-clock", "time-passed"])
      for (const made of lessons(kind, 20, ["af"])) {
        const text = [plain(made.lesson.prompt), made.lesson.answer, ...words(made)].join("\n");
        expect(text).not.toMatch(/(?:een|vier|vyf|ses|agt|tien|elf|twaalf)-uur/i);
        if (/(?:vier|vyf|ses|agt|tien|elf|twaalf)uur/.test(text)) hours++;
      }
    expect(hours).toBeGreaterThan(5);
    for (const { lesson } of lessons("word-problem", 20))
      expect(plain(lesson.prompt)).not.toMatch(/(?:has|het) 1 \p{L}/u);
  });
});

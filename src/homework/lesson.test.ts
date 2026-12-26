/** The Homework Helper's example, done by the child: the right kind of sum, never the answer. */
import { describe, expect, it } from "vitest";
import { formatFraction, simplest, toMixed } from "@/diagnosis/fractions";
import { messagesFor } from "@/i18n";
import { shortDecimal } from "@/practice/maths/kit";
import { seededRng } from "@/practice/numbers";
import { actsFor } from "@/practice/how-to/act";
import { support } from "./families";
import { solve, workedExample, type Exact } from "./help";
import { actedOut, handsOnLesson } from "./lesson";
import { readHomework, type Sum } from "./read";

const plain = (t: string) => t.replace(/[\u00a0\u202f]/g, " ");
const sumOf = (t: string, grade: number): Sum => {
  const r = readHomework(t, grade);
  if (!r.ok) throw new Error(`${t}: ${r.problem}`);
  return r.sum;
};
/** The answer as a child would write it. */
const written = (x: Exact): string => {
  switch (x.kind) {
    case "whole":
      return String(x.n);
    case "integer":
      return String(x.n).replace("-", "−");
    case "decimal":
      return shortDecimal(x.d.units, x.d.places);
    case "fraction":
    case "simplest": {
      const { n, d } = simplest(x.f);
      return plain(formatFraction(toMixed(n, d)));
    }
    case "remainder":
      return x.r ? `${x.q} r ${x.r}` : String(x.q);
    case "compare":
      return x.sign;
    case "story":
      return written(x.inner);
  }
};

/** The kinds with a drafted lesson. */
const LESSONS: [string, number][] = [
  ["3 + 4", 1],
  ["15 − 8", 1],
  ["45 + 38", 2],
  ["245 + 378", 3],
  ["503 − 248", 3],
  ["4 732 + 2 589", 4],
  ["8 104 − 2 567", 6],
  ["1/8 + 3/8", 4],
  ["3/4 of 20", 4],
  ["5/8 − 3/8", 5],
  ["2 1/5 + 1 3/5", 5],
  ["1/2 + 1/4", 6],
  ["25% of 80", 6],
  ["3,4 + 2,15", 6],
  ["5,2 − 1,75", 6],
  ["2/3 + 1/4", 7],
  ["2/3 × 3/5", 7],
  ["2,5 × 4", 7],
  ["7 + □ = 15", 1],
  ["□ + 25 = 60", 2],
  ["□ − 350 = 275", 4],
  ["28 ÷ □ = 4", 5],
  ["2/3 = □/12", 4],
  ["#compare:405:450", 3],
  ["8²", 7],
  ["√81", 7],
  ["∛27", 7],
  ["4 − 9", 7],
  ["−5 + 3", 7],
  ["2 − (−6)", 7],
  ["2,35 × 10", 6],
  ["1,2 × 0,4", 7],
  ["7,2 ÷ 4", 7],
  ["45,6 ÷ 100", 7],
  ["#round-decimal:3,456:1", 7],
  ["5 × 4", 2],
  ["7 × 8", 4],
  ["15 ÷ 5", 3],
  ["42 ÷ 6", 5],
  ["34 × 6", 4],
  ["97 ÷ 4", 4],
  ["96 ÷ 4", 4],
  ["347 × 28", 6],
  ["1 200 ÷ 100", 5],
  ["#compare:3/4:5/8", 5],
  ["#story-join:5:3:altogether", 1],
  ["#story-take:20:6:left", 2],
  ["#story-groups:4:5:altogether", 2],
  ["#story-share:20:5:each", 3],
];
/** Example prompts that homework itself can read again ("What is 1/2 of 8?" is "1/2 of 8"). */
const bare = (prompt: string) =>
  plain(prompt.split("\n").at(-1)!)
    .replace(/^[^\d(√∛−□]+/, "")
    .replace(/ = [□?]$|\?$/, "")
    .replace(/ van /, " of ");

describe("the example that the child does", () => {
  for (const [text, grade] of LESSONS)
    for (const lang of ["en", "af"])
      it(`${text} (Grade ${grade}, ${lang})`, () => {
        const sum = sumOf(text, grade);
        const s = support(sum, grade);
        if (!s.ok) throw new Error(s.why);
        const answer = written(solve(sum));
        let made = 0;
        for (let seed = 1; seed <= 30; seed++) {
          const x = handsOnLesson(sum, grade, seededRng(seed), lang);
          if (!x) continue;
          made++;
          expect(x.steps.length).toBeLessThanOrEqual(7);
          expect(x.own).toBeTruthy();
          expect(x.prompt).not.toBe(x.own);
          // Something to do, and no key with the homework answer on it.
          const acts = actsFor(x.steps, grade, { ask: x.handsOn.ask, yours: true });
          const more = actsFor(x.another ?? [], grade, { ask: false, yours: true });
          expect([...acts, ...more].some((a) => a && a.kind !== "look")).toBe(true);
          for (const a of acts)
            if (a?.kind === "pick" && a.ask === "box")
              for (const o of a.options)
                if (sum.kind !== "compare") expect(plain(o.text)).not.toBe(answer);
          // An answer of two digits or more is nowhere in what is sent, not even in its own words.
          if (/^\d{2,}$/.test(answer)) {
            const all = plain(JSON.stringify([x.prompt, ...x.steps.map((st) => st.say)]));
            expect(all.replace(/(\d) (?=\d{3})/g, "$1")).not.toMatch(
              new RegExp(`(?<![\\d,/])${answer}(?![\\d/])(?!,\\d)`),
            );
          }
          // The example is a sum of the same kind.
          if (/story|round|compare/.test(text)) continue;
          const again = readHomework(bare(x.prompt), grade);
          if (!again.ok) throw new Error(`${x.prompt}: ${again.problem}`);
          const kind = support(again.sum, grade);
          expect(kind.ok && kind.family, x.prompt).toBe(s.family);
          expect(again.sum).not.toEqual(sum);
        }
        expect(made).toBeGreaterThan(27);
      });

  it.each([
    ["#story-more:35:12:more", 2],
    ["#volume:4:3:2", 6],
  ])("%s keeps the worked example, acted out", (text, grade) => {
    const sum = sumOf(text, grade);
    expect(handsOnLesson(sum, grade, seededRng(1), "en")).toBeNull();
    const s = support(sum, grade);
    if (!s.ok) throw new Error(s.why);
    const answer = written(solve(sum));
    for (let seed = 1; seed <= 20; seed++) {
      const ex = workedExample(sum, s.family, grade, seededRng(seed), messagesFor("en"));
      const x = actedOut(ex, sum, grade);
      expect(x.steps).toBe(ex.steps);
      for (const a of actsFor(x.steps, grade, { ask: x.handsOn.ask }))
        if (a?.kind === "pick" && a.ask === "box")
          for (const o of a.options) expect(plain(o.text)).not.toBe(answer);
    }
  });
});

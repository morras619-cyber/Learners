/**
 * Checks on the fractions loop CONTENT (Stage 24b), so a teacher reviews ideas and wording, not
 * typing mistakes:
 *  - every skill has two explanations, in English and Afrikaans, that match screen by screen;
 *  - every sum written in a lesson is right (code checks the arithmetic);
 *  - every picture's label matches the picture;
 *  - every common mix-up has feedback for the child, and every question form has a hint, in both
 *    languages.
 */
import { readFileSync } from "node:fs";
import { format, resolveConfig } from "prettier";
import { describe, expect, it } from "vitest";
import { af } from "@/i18n/af";
import { en } from "@/i18n/en";
import { seededRng } from "@/practice/numbers";
import { DIAGNOSTIC_FILES } from "@/db/seed";
import { generateDx, MISCONCEPTIONS } from "./generators";
import { lessonScreen, readDiagnosticFile, type LessonStep } from "./import";
import { reviewSheet } from "./review-sheet";

const file = readDiagnosticFile(DIAGNOSTIC_FILES[0]);

// ---- Exact arithmetic on small fractions ----------------------------------------------------
type Q = [number, number]; // numerator, denominator
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const q = (n: number, d = 1): Q => {
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
};
const OPS: Record<string, (a: Q, b: Q) => Q> = {
  "+": (a, b) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]),
  "−": (a, b) => q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]),
  "-": (a, b) => q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]),
  "×": (a, b) => q(a[0] * b[0], a[1] * b[1]),
  of: (a, b) => q(a[0] * b[0], a[1] * b[1]),
  van: (a, b) => q(a[0] * b[0], a[1] * b[1]),
  "÷": (a, b) => q(a[0] * b[1], a[1] * b[0]),
};
/** A number as written: 7, R80, 25%, 3/4 or 2 3/4. */
const NUM = String.raw`R?\d+(?: \d+/\d+|/\d+)?%?`;
const OP = String.raw`\s*(?:[+−×÷-]|\bof\b|\bvan\b)\s*`;
const EXPR = String.raw`${NUM}(?:${OP}${NUM})*`;
/** Two or more expressions joined by "=", not starting in the middle of a sum. */
const CHAIN = new RegExp(String.raw`(?<![\d/+−×÷=-]\s*)${EXPR}(?:\s*=\s*${EXPR})+`, "g");

function value(num: string): Q {
  let t = num.replace(/^R/, "");
  const pct = t.endsWith("%");
  if (pct) t = t.slice(0, -1);
  const m = /^(\d+)(?: (\d+)\/(\d+)|\/(\d+))?$/.exec(t)!;
  let v: Q;
  if (m[2]) v = OPS["+"](q(+m[1]), q(+m[2], +m[3]));
  else if (m[4]) v = q(+m[1], +m[4]);
  else v = q(+m[1]);
  return pct ? q(v[0], v[1] * 100) : v;
}

/** Left to right, × ÷ "of" before + −. */
function evaluate(expr: string): Q {
  const tokens = expr.match(new RegExp(`${NUM}|[+−×÷-]|\\bof\\b|\\bvan\\b`, "g"))!;
  const terms: Q[] = [];
  const signs: string[] = [];
  let cur = value(tokens[0]);
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i];
    const next = value(tokens[i + 1]);
    if (op === "+" || op === "−" || op === "-") {
      terms.push(cur);
      signs.push(op);
      cur = next;
    } else cur = OPS[op](cur, next);
  }
  terms.push(cur);
  return terms.slice(1).reduce((acc, t, i) => OPS[signs[i]](acc, t), terms[0]);
}

export function wrongSums(text: string): string[] {
  const bad: string[] = [];
  for (const m of text.matchAll(CHAIN)) {
    const sides = m[0].split(/\s*=\s*/).map(evaluate);
    if (!sides.every((s) => s[0] * sides[0][1] === sides[0][0] * s[1])) bad.push(m[0]);
  }
  return bad;
}

describe("the sum checker itself", () => {
  it("accepts right sums and catches wrong ones", () => {
    expect(wrongSums("So 1/2 = 2/4 = 4/8. And 2 3/4 = 11/4.")).toEqual([]);
    expect(wrongSums("3/4 of 20 = 15, 25% of R80 = R20, 1/4 = 25/100 = 25%")).toEqual([]);
    expect(wrongSums("3 1/4 − 1 3/4 = 13/4 − 7/4 = 6/4 and 2 + 3 × 4 = 14")).toEqual([]);
    expect(wrongSums("1/2 + 1/4 = 2/6")).toEqual(["1/2 + 1/4 = 2/6"]);
    expect(wrongSums("3/4 of 20 = 5")).toEqual(["3/4 of 20 = 5"]);
    expect(wrongSums("1/4 = 14%")).toEqual(["1/4 = 14%"]);
    // A sum that starts in the middle of a sentence is not misread ("3 wholes × 5 = 15").
    expect(wrongSums("3 wholes × 5 = 15 fifths")).toEqual([]);
  });
});

// ---- Lessons -------------------------------------------------------------------------------
const lesson = (skill: string, language: string, explanation: number) =>
  file.lessons.find(
    (l) => l.skill === skill && l.language === language && l.explanation === explanation,
  );

describe("lessons", () => {
  it.each(file.skills.map((s) => s.code))(
    "%s has two explanations in English and Afrikaans that match screen by screen",
    (code) => {
      for (const e of [1, 2]) {
        const en1 = lesson(code, "en", e);
        const af1 = lesson(code, "af", e);
        expect(en1, `${code} en ${e}`).toBeTruthy();
        expect(af1, `${code} af ${e}`).toBeTruthy();
        expect(af1!.steps.length).toBe(en1!.steps.length);
        expect(af1!.steps.map((s) => s.visual ?? null)).toEqual(
          en1!.steps.map((s) => s.visual ?? null),
        );
        expect(en1!.steps.length).toBeGreaterThanOrEqual(5);
        expect(en1!.steps.length).toBeLessThanOrEqual(8);
      }
      // The second explanation is really different, not the first one again.
      const first = lesson(code, "en", 1)!.steps.map((s) => s.text);
      const second = lesson(code, "en", 2)!.steps.map((s) => s.text);
      expect(second.filter((t) => first.includes(t))).toEqual([]);
    },
  );

  it("every sum written in a lesson is right", () => {
    const bad = file.lessons.flatMap((l) =>
      l.steps.flatMap((s) =>
        wrongSums(s.text).map((w) => `${l.skill} ${l.language} ${l.explanation}: ${w}`),
      ),
    );
    expect(bad).toEqual([]);
  });

  it("every picture label matches the picture", () => {
    const bad: string[] = [];
    for (const l of file.lessons) {
      for (const s of l.steps) {
        if (s.visual?.kind !== "fractionStrips") continue;
        for (const strip of s.visual.strips) {
          expect(strip.n).toBeLessThanOrEqual(strip.d);
          for (const part of (strip.label ?? "").split("=")) {
            if (!/^\d+\/\d+$/.test(part)) continue;
            const [a, b] = part.split("/").map(Number);
            if (a * strip.d !== b * strip.n)
              bad.push(`${l.skill}: ${part} on ${strip.n}/${strip.d}`);
          }
          if (strip.label === "1") expect(strip.n).toBe(strip.d);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("ends with something to try, then the answer on the next screen", () => {
    for (const l of file.lessons) {
      const tryWord = l.language === "en" ? "Try it" : "Probeer dit";
      const i = l.steps.findIndex((s) => s.text.startsWith(tryWord));
      expect(i, `${l.skill} ${l.language} ${l.explanation}`).toBeGreaterThan(0);
      expect(i).toBeGreaterThanOrEqual(l.steps.length - 2);
    }
  });

  it("shows the common mistake kindly in every first explanation", () => {
    for (const l of file.lessons.filter((x) => x.explanation === 1)) {
      const word = l.language === "en" ? /Careful!|Don't|do not/ : /Pasop!|Moenie/;
      expect(
        l.steps.some((s) => word.test(s.text)),
        `${l.skill} ${l.language}`,
      ).toBe(true);
    }
  });

  it("turns a hundred grid into a 10 by 10 picture", () => {
    const step: LessonStep = { text: "Twenty-five", visual: { kind: "hundredGrid", coloured: 25 } };
    const screen = lessonScreen(step);
    expect(screen.visual).toMatchObject({ kind: "grid", width: 10, height: 10 });
    expect(screen.visual?.kind === "grid" && screen.visual.cells).toHaveLength(25);
    expect(screen.visual?.kind === "grid" && screen.visual.cells[24]).toEqual([4, 2]);
  });
});

// ---- Mix-ups and hints ---------------------------------------------------------------------
describe("feedback for the child", () => {
  it("every common mix-up has a short, different explanation in both languages", () => {
    expect(Object.keys(en.dx.mixUp).sort()).toEqual([...MISCONCEPTIONS].sort());
    expect(Object.keys(af.dx.mixUp).sort()).toEqual([...MISCONCEPTIONS].sort());
    for (const code of MISCONCEPTIONS) {
      for (const m of [en, af]) {
        const text = m.dx.mixUp[code];
        expect(text.length, code).toBeGreaterThan(20);
        expect(text.length, code).toBeLessThanOrEqual(200);
        expect(wrongSums(text), code).toEqual([]);
      }
      expect(af.dx.mixUp[code]).not.toBe(en.dx.mixUp[code]);
    }
  });

  it("every question form has a hint in both languages", () => {
    for (const item of file.items) {
      const hints = [en, af].map(
        (m) => generateDx(item.generator, item.params, seededRng(1), m).hint,
      );
      for (const h of hints) expect(h.length, item.generator).toBeGreaterThan(10);
      expect(hints[1], item.generator).not.toBe(hints[0]);
    }
  });
});

describe("the teacher review sheet", () => {
  it("docs/review/fractions-loop-content.md is up to date (npm run review:sheet)", async () => {
    const path = "docs/review/fractions-loop-content.md";
    const options = (await resolveConfig(path)) ?? {};
    const made = await format(reviewSheet(file, DIAGNOSTIC_FILES[0]), {
      ...options,
      filepath: path,
    });
    expect(readFileSync(path, "utf8")).toBe(made);
  });
});

/**
 * No later question asks a result the lessons show (audit, 25 December 2026), checked EXACTLY:
 * for the question kinds below every question the template can make is built, not a sample. The
 * random choices are replaced by a counter that goes through all of them in turn. Story names
 * and things are left at the first one (they do not change the numbers).
 *
 * The check here is separate from the one the app uses: it reads the numbers of every step
 * ("27 + 15 = 42"), and a question on a lesson's fact must be one the app draws again.
 */
import { describe, expect, it, vi } from "vitest";
import { messagesFor } from "@/i18n";
import { generateQuestion } from "@/practice/templates";
import { factFamily, fromLesson } from "./forms";
import { JOURNEYS, journeyByKey, loadJourney } from "./load";
import type { JourneyFile } from "./schema";
import { shownFacts } from "./shown-facts";
import { validateJourney } from "./validate";

/** Goes through every possible list of choices, one list a round. */
const walk = vi.hoisted(() => {
  const s = { path: [] as { at: number; of: number }[], i: 0 };
  return {
    start: () => void (s.path = []),
    round: () => void (s.i = 0),
    choose(of: number) {
      if (s.i === s.path.length) s.path.push({ at: 0, of });
      return s.path[s.i++].at;
    },
    next() {
      s.path.length = s.i;
      while (s.path.length && s.path[s.path.length - 1].at === s.path[s.path.length - 1].of - 1)
        s.path.pop();
      if (!s.path.length) return false;
      s.path[s.path.length - 1].at++;
      return true;
    },
  };
});
const on = vi.hoisted(() => ({ walking: false }));
vi.mock("@/practice/numbers", async (original) => {
  const real = await original<typeof import("@/practice/numbers")>();
  return {
    ...real,
    randomInt: (rng: () => number, min: number, max: number) =>
      on.walking ? min + walk.choose(Math.max(1, max - min + 1)) : real.randomInt(rng, min, max),
    pick: <T>(rng: () => number, items: readonly T[]) => {
      if (!on.walking) return real.pick(rng, items);
      const words = items.length > 4 && items.every((x) => typeof x === "string");
      return items[words ? 0 : walk.choose(items.length)];
    },
  };
});

/** Kinds whose every question is built. Not here: tap questions (multiple-of, share-equally),
 * and expand-number and money, whose numbers are checked by journeys.review.test.ts. */
const EXACT = new Set([
  "add",
  "subtract",
  "add-subtract-within",
  "missing-number",
  "divide",
  "times-table",
  "multiply",
  "word-problem",
  "measure-story",
  "fraction-of",
  "flow-diagram",
  "table-rule",
  "number-pattern",
  "substitute",
]);
const WITH_FACTS = JOURNEYS.filter((j) => j.file.lessonFacts);
const KINDS = WITH_FACTS.flatMap((j) =>
  j.file.forms.filter((f) => EXACT.has(f.template!)).map((f) => ({ j, f })),
);

const STEP = /(\d+) ([+−×÷]) (\d+)(?= = (\d+))/g;
/** One name for the four ways to write a fact. */
const nameOf = (a: number, op: string, b: number, c: number) => {
  const [x, y, z] = op === "+" || op === "×" ? [a, b, c] : [c, b, a];
  return `${op === "+" || op === "−" ? "+" : "×"} ${Math.min(x, y)} ${Math.max(x, y)} ${z}`;
};

describe("every question the kinds can make, against every fact the lessons show", () => {
  it.each(KINDS.map(({ j, f }) => [f.id, j, f] as const))(
    "%s",
    (_, j, form) => {
      const families = j.file.lessonFacts!.flatMap(factFamily);
      const known = new Set(
        shownFacts(j.file)
          .concat(j.file.lessonFacts!)
          .map((e) => {
            const [, a, op, b, c] = /^(\d+) (.) (\d+) = (\d+)$/.exec(e)!;
            return nameOf(+a, op, +b, +c);
          }),
      );
      const m = messagesFor("en");
      const missed: string[] = [];
      let made = 0;
      on.walking = true;
      walk.start();
      try {
        do {
          walk.round();
          const q = generateQuestion(
            form.template as never,
            form.params,
            () => (walk.choose(2) ? 0.75 : 0.25),
            m,
          );
          made++;
          const shown = `${q.prompt.replace("□", String(q.answer))} | ${q.workedStep}`;
          for (const s of shown.replace(/[\u00a0]/g, "").matchAll(STEP))
            if (
              known.has(nameOf(+s[1], s[2], +s[3], +s[4])) &&
              !/[+−×÷] $/.test(shown.slice(0, s.index)) &&
              !fromLesson(`${q.prompt} | ${q.workedStep}`, j.file.lessonExamples, families, [])
            )
              missed.push(shown);
        } while (walk.next());
      } finally {
        on.walking = false;
      }
      expect(made).toBeGreaterThan(10);
      expect([...new Set(missed)].slice(0, 5)).toEqual([]);
    },
    600_000,
  );
});

describe("a fact a lesson shows cannot be left out of the list", () => {
  it.each(WITH_FACTS.map((j) => [j.file.pack.key, j] as const))("%s lists every one", (_, j) => {
    const families = j.file.lessonFacts!.flatMap(factFamily);
    expect(shownFacts(j.file).filter((e) => !families.includes(e.split(" = ")[0]))).toEqual([]);
  });
  it.each([
    ["grade3-add-subtract-to-400", "47 + 10"],
    ["grade3-add-subtract-to-400", "70 + 8"],
    ["grade4-divide-2-by-1-digit", "12 + 6"],
    ["grade5-fractions-of-numbers", "9 + 9"],
    ["grade7-input-output-rules", "28 + 6"],
    ["grade7-input-output-rules", "26 + 7"],
    ["grade7-input-output-rules", "19 + 2"],
  ])("%s without %s fails the validator", (key, fact) => {
    const file = structuredClone(journeyByKey(key).file) as JourneyFile;
    const left = file.lessonFacts!.filter((e) => !factFamily(e).includes(fact));
    expect(left.length).toBe(file.lessonFacts!.length - 1);
    file.lessonFacts = left;
    expect(validateJourney(loadJourney(file)).join("\n")).toMatch(
      `lesson shows ${fact} = ` as never,
    );
  });
  it("reads sums, turned sums, parts, rules, lists and pictures", () => {
    const facts = (en: string, picture?: object) =>
      shownFacts({ lessons: [{ screens: [{ en, af: en, picture }] }] } as never);
    expect(facts("So 27 + 15 = 42.")).toEqual(["27 + 15 = 42"]);
    expect(facts("78 = 70 + 8.")).toEqual(["70 + 8 = 78"]);
    expect(facts("156 = 100 + 50 + 6.")).toEqual([]);
    expect(facts("25 is 20 and 5.")).toEqual(["20 + 5 = 25"]);
    expect(facts("5 + 3 × 7 = 26")).toEqual(["19 + 7 = 26"]);
    expect(facts("3 × 2 + 15 = 21")).toEqual(["6 + 15 = 21"]);
    expect(facts("5, 12, 19, 26")).toEqual(["5 + 7 = 12", "12 + 7 = 19", "19 + 7 = 26"]);
    expect(facts("Look.", { kind: "numberLine", numbers: [62, 52], step: 10 })).toEqual([
      "52 + 10 = 62",
    ]);
    expect(facts("Look.", { kind: "dots", rows: 3, cols: 6 })).toEqual(["3 × 6 = 18"]);
    expect(facts("Look.", { kind: "bundles", tens: 4, ones: 2 })).toEqual(["40 + 2 = 42"]);
    expect(facts("Look.", { kind: "table", columns: [["8 + 2", "10"]] })).toEqual(["8 + 2 = 10"]);
  });
});

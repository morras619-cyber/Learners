/**
 * Whether a practice question's picture shows its answer before the child answers (bank-wide
 * rule, 22 December 2026; the guard over every template is picture-leaks.test.ts, which says
 * what counts as a leak). Used by the practice guard and the journey validator.
 */
import { readdirSync, readFileSync } from "node:fs";
import { isTemplateKey, type GeneratedQuestion } from "./templates";

/** Templates whose picture is the question itself: what the child reads, counts or names. */
export const PICTURE_IS_THE_QUESTION: Record<string, string> = {
  "count-objects": "How many are there? The child counts the picture.",
  "compare-collections": "Who has the most? The child compares the drawn groups.",
  "read-bar-graph": "The child reads the graph.",
  "read-double-bar-graph": "The child reads the graph.",
  "read-pictograph": "The child reads the pictograph.",
  tally: "The child reads the tally.",
  "pie-chart": "The child reads the pie chart.",
  "longest-shortest": "The child compares the drawn lengths.",
  volume: "How many cubes make up this box? The child counts the cubes.",
  "area-count": "The child counts the squares.",
  "name-shape": "The child names the drawn shape.",
  "name-solid": "The child names the drawn object.",
  "name-lines": "The child names the drawn lines.",
  "circle-part": "The child names the marked part.",
  "name-fraction": "What fraction is coloured? The child reads the strip.",
};
/** Templates no bank file uses yet (settings from maths/maths.test.ts), and the biggest settings
 * a journey file uses. */
export const EXTRA: Record<string, unknown[]> = {
  "scientific-notation": [{ maxExp: 9 }],
  "solve-equation": [{ forms: ["x+a", "x-a", "ax", "ax+b"], max: 100 }],
  "unknown-angle": [{ kinds: ["triangle", "straight", "point"] }],
  chance: [{ colours: 4 }],
  // The biggest numbers a journey uses (Grade 6: 6 digits; place names to millions).
  "place-value": [{ min: 100000, max: 9999999 }],
  "compare-numbers": [{ min: 100000, max: 9999999 }],
  "round-off": [{ to: [10, 100, 1000], min: 100000, max: 9999999 }],
};

const plain = (s: string) => s.replace(/[ \u00a0]/g, "");
/** Numbers in the picture, leaving out a number line's jump size and a flow diagram's rules
 * (numbers of the question, not answers). */
function pictureNumbers(v: object): string[] {
  const out: string[] = [];
  const walk = (x: unknown, key = "") => {
    if (key === "step" || key === "ops") return;
    if (typeof x === "number") out.push(String(x));
    else if (typeof x === "string") out.push(...(x.match(/-?\d+(?:,\d+)?/g) ?? []));
    else if (Array.isArray(x)) x.forEach((y) => walk(y));
    else if (x && typeof x === "object") for (const [k, y] of Object.entries(x)) walk(y, k);
  };
  walk(v);
  return out;
}

/** Why a question's picture leaks its answer, or null. */
export function leakOf(template: string, q: GeneratedQuestion): string | null {
  const v = q.visual as (Record<string, unknown> & { kind: string }) | undefined;
  if (!v || template in PICTURE_IS_THE_QUESTION) return null;
  const answer = plain(String(q.answer));
  const prompt = plain(q.prompt);
  const given = (x: string) =>
    new RegExp(`(?<![\\d,])${x.replace("-", "−?-?")}(?![\\d,])`).test(prompt);
  switch (v.kind) {
    case "dots": {
      const { rows, cols } = v as unknown as { rows: number; cols: number };
      if ([rows * cols, rows, cols].map(String).includes(answer))
        return `dots ${rows} × ${cols} count out ${answer}`;
      break;
    }
    case "pairs":
    case "fractionBars":
    case "roundLine":
      return `a ${v.kind} picture shows the answer`;
    case "fractionStrips": {
      const strips = v.strips as { n: number; d: number }[];
      if (q.type === "multiple_choice" && strips.length > 1)
        return "two strips solve the comparison";
      for (const s of strips.slice(1))
        if ((s.n > 0 && String(s.n) === answer) || (!given(String(s.d)) && String(s.d) === answer))
          return `strip ${s.n}/${s.d} shows ${answer}`;
      // The first strip is the fraction the question gives ("one half"), drawn as given.
      return null;
    }
    case "numberLine":
      if (q.type === "multiple_choice") return "a number line orders the choices";
      break;
  }
  if (q.type === "numeric" && pictureNumbers(v).includes(answer) && !given(answer))
    return `${v.kind} shows ${answer}`;
  return null;
}

/** Every setting the question bank uses for each template (data/curriculum/*_question_templates
 * .json), plus EXTRA for templates no bank file uses yet: the cases the bank-wide guards run. */
export function bankCases(): { template: string; params: unknown; where: string }[] {
  const out: { template: string; params: unknown; where: string }[] = [];
  for (const file of readdirSync("data/curriculum").filter((f) =>
    f.endsWith("question_templates.json"),
  ))
    for (const q of JSON.parse(readFileSync(`data/curriculum/${file}`, "utf8")).questions as {
      templateKey: string;
      params: unknown;
      objectiveCode: string;
    }[])
      if (isTemplateKey(q.templateKey))
        out.push({
          template: q.templateKey,
          params: q.params,
          where: `${file} ${q.objectiveCode}`,
        });
  for (const [template, list] of Object.entries(EXTRA))
    for (const params of list) out.push({ template, params, where: "maths.test.ts settings" });
  return out;
}

/**
 * Pictures whose words must name the answer, because the picture shows it as the question: the
 * words are the screen-reader name of what the child looks at. Allowed only for picture kinds
 * the phone draws (mobile/PracticeVisual.js), so the words are never printed instead of the
 * picture; picture-leaks.test.ts checks that.
 */
export const WORDS_NAME_THE_PICTURE: Record<string, string> = {
  ordinal:
    "Which place is the circled one? The words say which one is circled, as the picture shows.",
};

/**
 * Whether a picture's words (the description the phone shows and reads aloud with the picture,
 * src/lib/mobile-practice.ts withVisualText; A-SAF-5) give the answer when the picture itself
 * does not: a typed answer written in them that neither the question nor the picture's own
 * numbers hold, or the right choice named alone. Run after leakOf, which vets the picture.
 */
export function textLeakOf(template: string, q: GeneratedQuestion, text: string): string | null {
  if (template in PICTURE_IS_THE_QUESTION || template in WORDS_NAME_THE_PICTURE) return null;
  // Join only the spaces inside numbers ("12 000"), so words stay apart from numbers.
  const joined = (x: string) => x.replace(/(\d)[ \u00a0](?=\d{3}(?!\d))/g, "$1");
  const said = joined(text);
  const prompt = joined(q.prompt);
  const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const has = (hay: string, x: string) =>
    new RegExp(`(?<![\\p{L}\\d,])${esc(x)}(?![\\p{L}\\d,])`, "u").test(hay);
  const answer = plain(String(q.answer));
  if (!answer) return null;
  if (q.type === "numeric") {
    const inPicture = q.visual ? pictureNumbers(q.visual).includes(answer) : false;
    if (has(said, answer) && !has(prompt, answer) && !inPicture)
      return `the words "${text.slice(0, 60)}" say ${answer}`;
    return null;
  }
  const choices = (q.choices ?? []).map((c) => joined(String(c)));
  const named = choices.filter((c) => c && has(said, c));
  if (named.length === 1 && plain(named[0]) === answer && !has(prompt, named[0]))
    return `the words "${text.slice(0, 60)}" name only the right choice ${answer}`;
  return null;
}

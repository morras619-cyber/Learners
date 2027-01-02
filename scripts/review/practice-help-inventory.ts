/**
 * Inventory of practice help (founder, 25 December 2026): what a child reads after "Hint" or
 * "Show me how", for every maths question kind and every hand-written question, in each language.
 * Reads files only. The findings are explained in docs/review/practice-help-audit.md.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/practice-help-inventory.ts            totals
 *   npx tsx --tsconfig tsconfig.json scripts/review/practice-help-inventory.ts --sample 80
 *
 * Maths kinds are sorted by hand below, from their real steps. Hand-written hints are too many to
 * read one by one (over 22 000), so rules sort them; the audit gives the error rate of the rules.
 */
import { readdirSync, readFileSync } from "node:fs";
import { messagesFor } from "@/i18n";
import { questionAtLevel } from "@/practice/levels";
import { seededRng, shuffle } from "@/practice/numbers";
import { explain } from "@/practice/tutor";

export type HelpClass = "how" | "clue" | "what" | "answer" | "praise" | "none";
const CLASSES: HelpClass[] = ["how", "clue", "what", "answer", "praise", "none"];

/** Maths: the kinds whose steps say only what to find, or only repeat the answer. */
const SAYS_ONLY_WHAT = new Set(
  `order-numbers number-neighbours compare-symbol add-subtract-within missing-number word-problem
   read-clock money measure-story number-pattern table-rule time-passed time-interval symmetry
   read-pictograph read-bar-graph read-double-bar-graph share-equally percent-of
   fraction-decimal-percent decimal-compare decimal-calc add-subtract-fractions prime-factors
   outcomes simplify-fraction squares-cubes shape-pattern puzzle.number-chain`.split(/\s+/),
);
const REPEATS_ANSWER = new Set(
  `number-names expand-number position name-solid transformation circle-part name-lines
   solid-properties`.split(/\s+/),
);

const plain = (t: string) =>
  t
    .toLowerCase()
    .replace(/[.,!?:;"“”‘’()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const has = (text: string, part: string) => ` ${plain(text)} `.includes(` ${plain(part)} `);

const PRAISE =
  /^(try again|you can do it|keep going|good luck|think carefully|do your best|probeer weer|jy kan|dink mooi|hou aan)[.! ]*$/i;
/** Something to do with the hands, eyes, ears or voice. */
const DO =
  /\b(say|listen|count|compare|try each|try every|read (it|the sentence|each|both)|put|take away|take off|cover|clap|change|swap|start with|start at|look at (each|every|the (first|last|end|letters?|sound|word|numbers?))|look for|add|subtract|divide|multiply|join|split|break|sê|luister|tel|vergelyk|probeer|lees (dit|die sin|elke|albei)|sit|vat|haal|klap|ruil|begin (met|by)|kyk na (elke|die (eerste|laaste|einde|letters?|klank|woord|getalle))|soek|trek af|maal|breek|voeg)\b/i;
/** A rule or meaning the child can use on this and the next question. */
const RULE =
  /\b(means?|is a word|always|never|minus|plus|capital letter|full stop|tells? (you|us|who|what|how|when|where)|says? (who|what|how|when|where)|ends? (in|with)|comes? (before|after)|beteken|altyd|nooit|hoofletter|punt|sê (wie|wat|hoe|wanneer|waar|vir (jou|ons))|wys (wie|hoe|wanneer|waar)|eindig op|kom (voor|na))\b/i;
/** Asks the question again, or says only "which word fits". */
const AGAIN =
  /\b(which (word|one|answer|meaning) (makes sense|fits|is right|looks right|sounds right)|with each word|watter (woord|een|antwoord|betekenis) (pas|maak sin|is reg|lyk reg|klink reg)|met elke woord)\b|^(read the (story|passage|poem|text|sentence)( again)?|lees die (storie|teks|gedig|sin)( weer)?)[. ]*$/i;

type Block = {
  prompt: string;
  options?: Record<string, string>;
  hint?: string;
  why?: string;
};

export function classifyHint(q: Block, answer: unknown): HelpClass {
  const hint = q.hint?.trim() ?? "";
  if (!hint) return "none";
  if (PRAISE.test(hint)) return "praise";
  const keys = typeof answer === "string" ? [answer] : [];
  const right = q.options
    ? keys.map((k) => q.options![k]).filter((x): x is string => !!x)
    : typeof answer === "string" && !/^(true|false)$/.test(answer)
      ? [answer]
      : [];
  const wrongs = Object.entries(q.options ?? {})
    .filter(([k]) => !keys.includes(k))
    .map(([, v]) => v);
  // The right option is written in the hint, and no wrong one is.
  if (
    right.some((r) => plain(r).length > 2 && has(hint, r) && !has(q.prompt, r)) &&
    !wrongs.some((w) => has(hint, w))
  )
    return "answer";
  // The word cut into sounds or syllables is the answer too ("ma-ne").
  if (
    right.some(
      (r) =>
        plain(r).length > 2 &&
        has(hint.replace(/(\p{L})-(?=\p{L})/gu, "$1"), r) &&
        !has(hint, r) &&
        !has(q.prompt, r),
    )
  )
    return "answer";
  if (AGAIN.test(hint)) return "what";
  if (DO.test(hint) || RULE.test(hint)) return "how";
  // A fact, a question back, "Think about ..." or which sentence to read: where to look, no way.
  return "clue";
}

type Item = {
  id: string;
  subject: string;
  grade: number;
  lang: "en" | "af";
  prompt: string;
  hint: string;
  answer: string;
  cls: HelpClass;
};
const LANGUAGE_ONLY = new Set(["ENGHL", "ENGFAL", "AFRHL", "AFRFAL"]);

function written(): { items: Item[]; whyOnly: number; onPaper: number } {
  const items: Item[] = [];
  let whyOnly = 0;
  let onPaper = 0;
  for (const dir of readdirSync("data/questions", { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    for (const file of readdirSync(`data/questions/${dir.name}`)) {
      const j = JSON.parse(readFileSync(`data/questions/${dir.name}/${file}`, "utf8"));
      for (const q of j.questions ?? []) {
        if (file.includes("written")) {
          onPaper++;
          continue;
        }
        for (const lang of ["en", "af"] as const) {
          const b = q[lang] as Block | undefined;
          if (!b?.prompt) continue;
          const right =
            typeof q.answer === "string" ? (b.options?.[q.answer] ?? q.answer) : "(several)";
          // After a mistake: the sentence is nothing more than the right answer again.
          if (b.why && plain(b.why).split(" ").length <= plain(right).split(" ").length + 2)
            whyOnly++;
          items.push({
            id: q.id,
            subject: String(j.subject),
            grade: Number(j.grade ?? /grade(\d)/.exec(file)?.[1]),
            lang,
            prompt: b.prompt,
            hint: b.hint ?? "",
            answer: right,
            cls: classifyHint(b, q.answer),
          });
        }
      }
    }
  }
  return { items, whyOnly, onPaper };
}

const mathsClass = (key: string): HelpClass =>
  SAYS_ONLY_WHAT.has(key) ? "what" : REPEATS_ANSWER.has(key) ? "answer" : "how";

function maths() {
  const rows: { key: string; grade: number; cls: HelpClass }[] = [];
  let differ = 0;
  for (let grade = 1; grade <= 7; grade++) {
    const file = `data/curriculum/grade${grade}_maths_question_templates.json`;
    for (const q of JSON.parse(readFileSync(file, "utf8")).questions) {
      rows.push({ key: q.templateKey, grade, cls: mathsClass(q.templateKey) });
      // Both languages must really have the same steps for one class to hold for both.
      const n = (["en", "af"] as const).map((lang) => {
        const m = messagesFor(lang);
        const g = questionAtLevel(q.templateKey, q.params, 2, seededRng(rows.length), m);
        return explain(g.facts, m).steps.length;
      });
      if (n[0] !== n[1]) differ++;
    }
  }
  return { rows, differ };
}

type Counted = { cls: HelpClass };
const tally = <T extends Counted>(xs: T[], by: (x: T) => string) => {
  const out = new Map<string, Record<HelpClass, number>>();
  for (const x of xs) {
    const k = by(x);
    const row = out.get(k) ?? { how: 0, clue: 0, what: 0, answer: 0, praise: 0, none: 0 };
    row[x.cls]++;
    out.set(k, row);
  }
  return [...out].sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true }));
};
const print = (title: string, rows: ReturnType<typeof tally>) => {
  console.log(`\n${title}\n| | ${CLASSES.join(" | ")} | all |`);
  for (const [k, r] of rows)
    console.log(
      `| ${k} | ${CLASSES.map((c) => r[c]).join(" | ")} | ${CLASSES.reduce((n, c) => n + r[c], 0)} |`,
    );
};

if (process.argv[1]?.includes("practice-help-inventory")) {
  const w = written();
  const at = process.argv.indexOf("--sample");
  if (at > 0) {
    for (const x of shuffle(seededRng(Number(process.argv[at + 2] ?? 2026)), w.items).slice(
      0,
      Number(process.argv[at + 1]),
    ))
      console.log(
        `${x.cls.toUpperCase()} | ${x.id} ${x.lang} | ${x.prompt.replace(/\n/g, " / ")} | ANSWER ${x.answer} | HINT ${x.hint}`,
      );
  } else {
    const m = maths();
    console.log(`Maths steps that differ between English and Afrikaans: ${m.differ}`);
    print(
      "Maths, by grade (question links; the same in both languages)",
      tally(m.rows, (r) => `Grade ${r.grade}`),
    );
    print(
      "Maths kinds",
      tally([...new Map(m.rows.map((r) => [r.key, r])).values()], () => "kinds"),
    );
    print(
      "Maths, weak kinds by links",
      tally(
        m.rows.filter((r) => r.cls !== "how"),
        (r) => r.key,
      ),
    );
    console.log(
      `\nHand-written: ${w.onPaper} on-paper questions (no hint; model answer and points)`,
    );
    print(
      "Hand-written, by language",
      tally(w.items, (x) => x.lang),
    );
    print(
      "Hand-written, by subject",
      tally(w.items, (x) => `${x.subject}${LANGUAGE_ONLY.has(x.subject) ? "" : ` ${x.lang}`}`),
    );
    print(
      "Hand-written, by grade",
      tally(w.items, (x) => `Grade ${x.grade}`),
    );
    print(
      "Hand-written, by grade and language",
      tally(w.items, (x) => `Grade ${x.grade} ${x.lang}`),
    );
    console.log(
      `\nFeedback after a mistake that only repeats the answer: ${w.whyOnly} of ${w.items.length}`,
    );
    const same = new Map<string, number>();
    for (const x of w.items) same.set(x.hint, (same.get(x.hint) ?? 0) + 1);
    console.log("\nMost used hints:");
    for (const [h, n] of [...same].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(n, h);
  }
}

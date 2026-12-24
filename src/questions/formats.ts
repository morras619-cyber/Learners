/**
 * Hand-written tap questions (Stage 25a): the file format, the checks a question must pass,
 * and the marking code.
 *
 * - Every question is written in English AND Afrikaans. The options have fixed keys ("a", "b"),
 *   and the answer key is stored once for both languages, so a translation can never change
 *   what is right.
 * - Children only tap (plus one typed word for "spell it" in language subjects).
 * - Marking compares the taps with the stored key. Nothing is guessed: an answer the code
 *   cannot read is "unmarkable" and never counts, right or wrong.
 */
import { z } from "zod";
import { isPictureWord, pictureName } from "./pictures";

export const FORMATS = [
  "choose_one",
  "choose_all",
  "best_explanation",
  "order",
  "match",
  "word_bank",
  "true_false",
  "spell",
  "build_word",
] as const;
export type Format = (typeof FORMATS)[number];

/** The database name of each format ("choose one" was already called multiple_choice). */
export const DB_TYPE = {
  choose_one: "multiple_choice",
  choose_all: "choose_all",
  best_explanation: "best_explanation",
  order: "order",
  match: "match",
  word_bank: "word_bank",
  true_false: "true_false",
  spell: "spell",
  build_word: "build_word",
} as const satisfies Record<Format, string>;

/** Option keys: short, lower-case letters and digits, so an answer like "a:1,b:2" is unambiguous. */
const Key = z.string().regex(/^[a-z0-9]{1,5}$/, "keys are 1-5 lower-case letters or digits");
/** A mix-up (tempting wrong idea) code, like the fractions ones: UPPER_CASE, at most 40. */
const MixUpCode = z.string().regex(/^[A-Z][A-Z0-9_]{2,39}$/);
/** The gap in a word-bank sentence. */
export const GAP = "___";
/** A spelled word: letters only (any alphabet, so Afrikaans ê, ë, ï... too), at most 20. */
const WORD = /^\p{L}{1,20}$/u;

const Text = (max: number) => z.string().trim().min(1).max(max);

/** A reading passage's id in its file, e.g. "news-1". */
const PassageId = z.string().regex(/^[a-z0-9][a-z0-9-]{1,29}$/);
/**
 * A short reading passage (Stage 28a), shown above the questions that use it: written for this
 * app (never copied from a book), in the subject's language. Paragraphs are separated by a
 * blank line.
 */
const PassageBlock = z.object({ title: Text(80), text: Text(1500) }).strict();
export type Passage = z.infer<typeof PassageBlock>;

const LanguageBlock = z.object({
  prompt: Text(300),
  /** The options to tap, by key (not for true/false and spell). Shown in a shuffled order. */
  options: z.record(Key, Text(120)).optional(),
  /** Match only: the right-hand column, by key. */
  targets: z.record(Key, Text(120)).optional(),
  /** Shown when the child taps "Hint", before answering. */
  hint: Text(200),
  /** Shown after answering: why the right answer is right. */
  why: Text(300),
});
export type LanguageBlock = z.infer<typeof LanguageBlock>;

export const QuestionSchema = z
  .object({
    /** Never changes once imported, e.g. "NST-G6-T1-01-Q1". */
    id: z.string().regex(/^[A-Z0-9][A-Za-z0-9-]{2,59}$/),
    /** The objective code this question practises (its source document and page come from it). */
    objective: z.string().min(1),
    format: z.enum(FORMATS),
    /** Reading questions: the passage (in the file's "passages") shown above the question. */
    passage: PassageId.optional(),
    en: LanguageBlock,
    af: LanguageBlock,
    /**
     * The key: one option key (choose one, best explanation, word bank), "true"/"false",
     * a list of keys (choose all: the right ones; order: all of them in order), left-to-right
     * pairs (match), or the word (spell).
     */
    answer: z.union([z.string(), z.array(Key), z.record(Key, Key)]),
    /** Spell only: other accepted spellings (e.g. "colour" and "color"). */
    accept: z.array(z.string()).optional(),
    /** Spell only: the language of the word, for the letter keyboard. */
    wordLanguage: z.enum(["en", "af"]).optional(),
    /** Wrong option key -> the mix-up it may show (one tap formats only). */
    mixUps: z.record(Key, MixUpCode).optional(),
    /**
     * Grades 1-3 (Stage 35): a big picture above the question, from the picture list
     * (src/questions/pictures.ts), e.g. the cat in "Which one rhymes with cat?".
     */
    picture: z.string().optional(),
    /** Grades 1-3: option key -> its picture-word; the option's text must be that word. */
    pictures: z.record(Key, z.string()).optional(),
    /**
     * Grades 1-3: false hides the words under the pictures ("Which one starts with b?" must
     * not show "ball"). Screen readers still say the word.
     */
    showWords: z.boolean().optional(),
    /**
     * Practice only, never in a practice test: the plan says the content is "not examinable"
     * (e.g. Grade 7 Geography, COVID-19; 2023/24 ATP p.3).
     */
    notInTests: z.literal(true).optional(),
  })
  .strict();
export type QuestionDef = z.infer<typeof QuestionSchema>;

/** Language subjects are practised in their own language only (Stage 27c). */
export const LANGUAGE_SUBJECTS: Record<string, "en" | "af"> = {
  ENGHL: "en",
  ENGFAL: "en",
  AFRHL: "af",
  AFRFAL: "af",
};

/**
 * A language-subject file has one language block per question (and per mix-up): "language" says
 * which. The same words are then used whatever the child's app language is, so an English Home
 * Language question is always in English. The missing block is filled with the same words here.
 */
function fillOwnLanguage(json: unknown): unknown {
  if (typeof json !== "object" || json === null) return json;
  const file = structuredClone(json) as Record<string, unknown>;
  // A language subject that forgot "language" is filled too, so the check below can say so.
  const lang = file.language ?? LANGUAGE_SUBJECTS[String(file.subject)];
  if (lang !== "en" && lang !== "af") return file;
  const other = lang === "en" ? "af" : "en";
  const fill = (x: unknown) => {
    const o = x as Record<string, unknown>;
    if (typeof x === "object" && x !== null && o[other] === undefined && o[lang] !== undefined) {
      o[other] = o[lang];
    }
  };
  if (Array.isArray(file.questions)) file.questions.forEach(fill);
  if (typeof file.passages === "object" && file.passages !== null) {
    Object.values(file.passages).forEach(fill);
  }
  if (typeof file.mixUps === "object" && file.mixUps !== null)
    Object.values(file.mixUps).forEach(fill);
  return file;
}

export const QuestionFileSchema = z.preprocess(
  fillOwnLanguage,
  z
    .object({
      curriculumVersion: z.string().min(1),
      /** The subject code, e.g. "NST"; every question's objective must belong to it. */
      subject: z.string().regex(/^[A-Z]{2,10}$/),
      grade: z.number().int().min(1).max(7),
      /** Language subjects only: the one language the questions are written in. */
      language: z.enum(["en", "af"]).optional(),
      note: z.string().optional(),
      /** Every mix-up code used, with a short explanation for parents in both languages. */
      mixUps: z.record(MixUpCode, z.object({ en: Text(300), af: Text(300) }).strict()).default({}),
      /** Reading passages used by the questions, by id (Stage 28a). */
      passages: z
        .record(PassageId, z.object({ en: PassageBlock, af: PassageBlock }).strict())
        .default({}),
      questions: z.array(QuestionSchema),
      /** Objectives that cannot be practised by tapping (dance, writing a paragraph...). */
      classroomOnly: z
        .array(z.object({ objective: z.string().min(1), why: Text(300) }).strict())
        .default([]),
      /**
       * Questions taken out of use because a corrected question replaced them (founder,
       * 13 December 2026). A stored question's marking is never changed: the correction gets a
       * new id (`by`), and the import retires the old one so it is never chosen again. Its row
       * and every answer a child gave to it stay, so learning history is kept.
       */
      superseded: z
        .array(
          z
            .object({
              id: z.string().regex(/^[A-Z0-9][A-Za-z0-9-]{2,59}$/),
              by: z.string().min(1),
              why: Text(300),
            })
            .strict(),
        )
        .default([]),
    })
    .strict(),
);
export type QuestionFile = z.infer<typeof QuestionFileSchema>;

/** How many options each format has (true/false and spell have none). */
const OPTION_COUNT: Record<Format, [number, number] | null> = {
  choose_one: [2, 4],
  choose_all: [3, 6],
  best_explanation: [3, 4],
  order: [3, 6],
  match: [2, 5],
  word_bank: [2, 4],
  true_false: null,
  spell: null,
  build_word: [2, 8],
};
/** Formats where the child taps exactly one option; only these can name a mix-up per option. */
const ONE_TAP: Format[] = ["choose_one", "best_explanation", "word_bank", "true_false"];
export const TRUE_FALSE = ["true", "false"] as const;

const keysOf = (r: Record<string, string> | undefined) => Object.keys(r ?? {}).sort();
const sameList = (a: string[], b: string[]) =>
  a.length === b.length && a.every((x, i) => x === b[i]);
const count = (text: string, part: string) => text.split(part).length - 1;
/** The spelled word as stored and compared: trimmed, one Unicode form, lower case. */
export const normaliseWord = (w: string) => w.normalize("NFC").trim().toLocaleLowerCase("en");
/** A "make the word" tile: 1-3 lower-case letters ("c", "sh", "igh"). */
const TILE = /^\p{Ll}{1,3}$/u;

/**
 * Make the word: tile keys that build `word`, each tile used at most once, or null when the
 * tiles cannot make it.
 */
export function tilesFor(tiles: Record<string, string>, word: string): string[] | null {
  const entries = Object.entries(tiles);
  const go = (rest: string, used: string[]): string[] | null => {
    if (rest === "") return used;
    for (const [k, t] of entries) {
      if (!used.includes(k) && rest.startsWith(t)) {
        const found = go(rest.slice(t.length), [...used, k]);
        if (found) return found;
      }
    }
    return null;
  };
  return go(word, []);
}

/** How many words a prompt has (for the Grades 1-3 limits). */
const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** Everything wrong with one question (empty when it is fine). */
/**
 * `languages`: the language blocks children see (a language subject: its own; every other
 * subject: both). Picture options are checked against the picture's name in each of them.
 */
export function questionProblems(
  q: QuestionDef,
  languages: readonly ("en" | "af")[] = ["en"],
): string[] {
  const p: string[] = [];
  const { en, af, format } = q;
  const range = OPTION_COUNT[format];
  // The same shape in both languages.
  for (const part of ["options", "targets"] as const) {
    if (!sameList(keysOf(en[part]), keysOf(af[part]))) {
      p.push(`English and Afrikaans ${part} have different keys`);
    }
  }
  const keys = keysOf(en.options);
  if (range) {
    if (keys.length < range[0] || keys.length > range[1]) {
      p.push(`${format} needs ${range[0]}-${range[1]} options, has ${keys.length}`);
    }
  } else if (en.options || af.options) {
    p.push(`${format} has no options`);
  }
  if (format !== "match" && (en.targets || af.targets)) p.push("only match has targets");
  // No two options the same (so a wrong option is never the right text again). Capitals count:
  // "The dog ran." and "the dog ran." are different answers to a capital-letter question.
  for (const [lang, block] of [
    ["en", en],
    ["af", af],
  ] as const) {
    for (const part of format === "build_word" ? [] : [block.options, block.targets]) {
      const texts = Object.values(part ?? {}).map((t) => t.trim());
      if (new Set(texts).size !== texts.length) p.push(`${lang}: two options are the same`);
    }
    if (format === "word_bank" && count(block.prompt, GAP) !== 1) {
      p.push(`${lang}: a word-bank sentence needs exactly one gap "${GAP}"`);
    }
  }

  const a = q.answer;
  const isKey = (k: unknown): k is string => typeof k === "string" && keys.includes(k);
  switch (format) {
    case "choose_one":
    case "best_explanation":
    case "word_bank":
      if (!isKey(a)) p.push("the answer must be one of the option keys");
      break;
    case "true_false":
      if (a !== "true" && a !== "false") p.push('the answer must be "true" or "false"');
      break;
    case "choose_all":
      if (!Array.isArray(a) || a.length === 0 || !a.every(isKey) || new Set(a).size !== a.length) {
        p.push("the answer must list one or more different option keys");
      } else if (a.length === keys.length) {
        p.push("at least one option must be wrong");
      }
      break;
    case "order":
      if (!Array.isArray(a) || !sameList([...a].sort(), keys)) {
        p.push("the answer must list every option key once, in order");
      }
      break;
    case "match": {
      const targets = keysOf(en.targets);
      if (targets.length !== keys.length) p.push("match needs as many targets as options");
      if (typeof a !== "object" || Array.isArray(a)) {
        p.push("the answer must pair every option with a target");
      } else if (
        !sameList(Object.keys(a).sort(), keys) ||
        !sameList(Object.values(a).sort(), targets)
      ) {
        p.push("the answer must pair every option with a different target");
      }
      break;
    }
    case "spell":
      if (typeof a !== "string" || !WORD.test(a) || a !== normaliseWord(a)) {
        p.push("the answer must be one lower-case word, letters only, at most 20");
      }
      for (const w of q.accept ?? []) {
        if (!WORD.test(w) || w !== normaliseWord(w) || w === a) {
          p.push(`accepted spelling "${w}" must be a different lower-case word`);
        }
      }
      if (!q.wordLanguage) p.push("spell needs wordLanguage");
      break;
    case "build_word": {
      const tiles = en.options ?? {};
      for (const [k, t] of Object.entries(tiles)) {
        if (!TILE.test(t)) p.push(`tile "${k}" must be 1-3 lower-case letters`);
      }
      if (typeof a !== "string" || !WORD.test(a) || a !== normaliseWord(a)) {
        p.push("the answer must be one lower-case word, letters only, at most 20");
      } else if (!tilesFor(tiles, a)) {
        p.push(`the tiles cannot make "${a}"`);
      } else if (tilesFor(tiles, a)!.length < 2) {
        p.push("the word must take at least 2 tiles");
      }
      break;
    }
  }
  if (format !== "spell" && (q.accept || q.wordLanguage)) {
    p.push("accept and wordLanguage are for spell only");
  }
  // Pictures (Grades 1-3): only words on the picture list, each on its own option.
  if (q.picture !== undefined && !isPictureWord(q.picture)) {
    p.push(`picture "${q.picture}" is not on the picture list`);
  }
  for (const [k, w] of Object.entries(q.pictures ?? {})) {
    if (!keys.includes(k)) p.push(`picture on "${k}", which is not an option`);
    else if (!isPictureWord(w)) p.push(`picture "${w}" is not on the picture list`);
    else {
      for (const lang of languages) {
        const name = pictureName(w, lang);
        if (name === null)
          p.push(`picture "${w}" has no Afrikaans name (src/questions/pictures.ts)`);
        else if (q[lang].options?.[k] !== name) {
          p.push(
            `option "${k}" must be the picture's word "${name}"${lang === "af" ? " (af)" : ""}`,
          );
        }
      }
    }
  }
  if (q.picture !== undefined && isPictureWord(q.picture) && languages.includes("af")) {
    if (pictureName(q.picture, "af") === null) {
      p.push(`picture "${q.picture}" has no Afrikaans name (src/questions/pictures.ts)`);
    }
  }
  if (q.pictures && format === "build_word") p.push("make the word has letter tiles, not pictures");
  if (q.showWords !== undefined && !q.pictures && q.picture === undefined) {
    p.push("showWords is only for questions with pictures");
  }
  // Mix-ups name wrong options of one-tap formats; "best explanation" names one for every wrong.
  const wrongKeys = format === "true_false" ? TRUE_FALSE.filter((k) => k !== a) : keys;
  for (const k of Object.keys(q.mixUps ?? {})) {
    if (!ONE_TAP.includes(format)) p.push(`${format} cannot name mix-ups per option`);
    else if (!wrongKeys.includes(k) || k === a) p.push(`mix-up on "${k}", not a wrong option`);
  }
  if (format === "best_explanation") {
    for (const k of keys) {
      if (k !== a && !q.mixUps?.[k]) p.push(`best explanation: wrong option "${k}" needs a mix-up`);
    }
  }
  return p;
}

/**
 * Grades 1-3 (Stage 35; every subject from Stage 39): the most choices in a one-tap question and
 * the longest story, in words.
 */
const YOUNG: Record<number, { choices: number; storyWords: number }> = {
  1: { choices: 3, storyWords: 30 },
  2: { choices: 4, storyWords: 60 },
  3: { choices: 4, storyWords: 120 },
};

/** Everything wrong with a whole file (empty when it can be imported). */
export function fileProblems(file: QuestionFile): string[] {
  const p: string[] = [];
  const ids = new Set<string>();
  const prompts = new Set<string>();
  const practised = new Set(file.questions.map((q) => q.objective));
  const own = LANGUAGE_SUBJECTS[file.subject];
  if (own && file.language !== own) {
    p.push(
      `${file.subject} is a language subject: set "language": "${own}" and write it in ${own} only`,
    );
  }
  if (!own && file.language) p.push(`only language subjects set "language"`);
  const byId = new Map(file.questions.map((q) => [q.id, q]));
  const retiredIds = new Set<string>();
  for (const r of file.superseded) {
    const replacement = byId.get(r.by);
    if (byId.has(r.id)) p.push(`superseded ${r.id} is still a question in this file`);
    if (retiredIds.has(r.id)) p.push(`superseded ${r.id} is listed twice`);
    retiredIds.add(r.id);
    if (!replacement)
      p.push(`superseded ${r.id}: replacement ${r.by} is not a question in this file`);
    else if (!r.id.startsWith(`${replacement.objective}-Q`))
      p.push(`superseded ${r.id} must belong to the same objective as ${r.by}`);
  }
  const ownOnly = (x: { en: unknown; af: unknown }) =>
    !own || JSON.stringify(x.en) === JSON.stringify(x.af);
  for (const [code, text] of Object.entries(file.mixUps)) {
    if (!ownOnly(text)) p.push(`mix-up ${code}: a language subject has its own language only`);
  }
  const used = new Set(file.questions.flatMap((q) => (q.passage ? [q.passage] : [])));
  // Grades 1-3 language subjects (Stage 35): for children who are only starting to read.
  const young = YOUNG[file.grade];
  const shownLanguages = own ? [own] : (["en", "af"] as const);
  for (const [id, passage] of Object.entries(file.passages)) {
    if (!ownOnly(passage)) p.push(`passage ${id}: a language subject has its own language only`);
    if (!used.has(id)) p.push(`passage ${id} is not used by any question`);
    const words = wordCount(passage.en.text);
    if (young && words > young.storyWords) {
      p.push(
        `passage ${id}: ${words} words, Grade ${file.grade} stories have at most ${young.storyWords}`,
      );
    }
  }
  for (const q of file.questions) {
    if (!ownOnly(q)) {
      p.push(`${q.id}: a language subject has its own language only: remove the other block`);
    }
    if (ids.has(q.id)) p.push(`${q.id}: the id is used twice`);
    ids.add(q.id);
    for (const lang of ["en", "af"] as const) {
      // The same instruction with other pictures or options ("Make the word.") is another question.
      const shown = JSON.stringify([q.picture, q[lang].options, q.passage]);
      const key = `${lang} ${q.format} ${q[lang].prompt.toLocaleLowerCase("en")} ${shown}`;
      if (prompts.has(key)) p.push(`${q.id}: the same question twice (${lang})`);
      prompts.add(key);
    }
    for (const problem of questionProblems(q, shownLanguages)) p.push(`${q.id}: ${problem}`);
    if (young) {
      // A word-bank sentence is the content itself; every other prompt is a short instruction.
      const max = q.format === "word_bank" ? 12 : 6;
      for (const lang of shownLanguages) {
        if (wordCount(q[lang].prompt) > max) {
          p.push(
            `${q.id}: Grade ${file.grade} prompts have at most ${max} words${own ? "" : ` (${lang})`}`,
          );
        }
      }
      const options = Object.keys(q.en.options ?? {}).length;
      if (ONE_TAP.includes(q.format) && options > young.choices) {
        p.push(`${q.id}: Grade ${file.grade} questions have at most ${young.choices} choices`);
      }
    }
    if (q.passage && !file.passages[q.passage]) {
      p.push(`${q.id}: passage ${q.passage} is not in "passages"`);
    }
    for (const code of Object.values(q.mixUps ?? {})) {
      if (!file.mixUps[code]) p.push(`${q.id}: mix-up ${code} is not explained in "mixUps"`);
    }
  }
  const seen = new Set<string>();
  for (const c of file.classroomOnly) {
    if (practised.has(c.objective)) p.push(`${c.objective} has questions and is classroom only`);
    if (seen.has(c.objective)) p.push(`${c.objective} is classroom only twice`);
    seen.add(c.objective);
  }
  return p;
}

// ─────────────────────────────── Marking ───────────────────────────────

/** What the server keeps to mark one question (never sent to the child's device). */
export type MarkKey = {
  format: Format;
  /** Option keys (left column for match). */
  keys: string[];
  /** Match only: right-hand keys. */
  targets?: string[];
  answer: QuestionDef["answer"];
  accept?: string[];
  mixUps?: Record<string, string>;
  /** Make the word only: each tile key's letters. */
  tiles?: Record<string, string>;
};

export function markKey(q: QuestionDef): MarkKey {
  return {
    format: q.format,
    keys: q.format === "true_false" ? [...TRUE_FALSE] : keysOf(q.en.options),
    ...(q.format === "match" && { targets: keysOf(q.en.targets) }),
    answer: q.answer,
    ...(q.accept && { accept: q.accept }),
    ...(q.mixUps && { mixUps: q.mixUps }),
    ...(q.format === "build_word" && { tiles: { ...q.en.options } }),
  };
}

export type Marked =
  | {
      status: "right" | "wrong";
      /** The answer as stored, at most 50 characters. */ given: string;
      mixUp?: string;
    }
  | { status: "unmarkable" };

const UNMARKABLE: Marked = { status: "unmarkable" };
/** Split "a,b,c" into keys; null when anything is not a plain key. */
function keyList(raw: string): string[] | null {
  if (raw === "") return [];
  const parts = raw.split(",");
  return parts.every((k) => /^[a-z0-9]{1,5}$/.test(k)) ? parts : null;
}

/**
 * Mark what the child sent. The answer is:
 *  - one key ("b") for choose one, best explanation, word bank, true/false ("true");
 *  - keys joined by commas for choose all ("a,c", any order) and order ("c,a,b", in order);
 *  - pairs for match ("a:2,b:1", every left key once, every right key once);
 *  - the word for spell (letters only, at most 20);
 *  - tile keys in the order tapped for make the word ("c,a,b"; each tile at most once).
 * Anything else is unmarkable and must not be stored as an answer.
 */
export function markAnswer(k: MarkKey, raw: string): Marked {
  if (typeof raw !== "string" || raw.length > 50) return UNMARKABLE;
  switch (k.format) {
    case "choose_one":
    case "best_explanation":
    case "word_bank":
    case "true_false": {
      if (!k.keys.includes(raw)) return UNMARKABLE;
      const right = raw === k.answer;
      const mixUp = right ? undefined : k.mixUps?.[raw];
      return { status: right ? "right" : "wrong", given: raw, ...(mixUp && { mixUp }) };
    }
    case "choose_all": {
      const list = keyList(raw);
      if (!list || list.length === 0 || new Set(list).size !== list.length) return UNMARKABLE;
      if (!list.every((x) => k.keys.includes(x))) return UNMARKABLE;
      const given = [...list].sort();
      const right = sameList(given, [...(k.answer as string[])].sort());
      return { status: right ? "right" : "wrong", given: given.join(",") };
    }
    case "order": {
      const list = keyList(raw);
      if (!list || !sameList([...list].sort(), [...k.keys].sort())) return UNMARKABLE;
      const right = sameList(list, k.answer as string[]);
      return { status: right ? "right" : "wrong", given: list.join(",") };
    }
    case "match": {
      const pairs = raw.split(",").map((p) => p.split(":"));
      if (!pairs.every((p) => p.length === 2)) return UNMARKABLE;
      const left = pairs.map((p) => p[0]).sort();
      const right = pairs.map((p) => p[1]).sort();
      if (!sameList(left, [...k.keys].sort()) || !sameList(right, [...(k.targets ?? [])].sort())) {
        return UNMARKABLE;
      }
      const key = k.answer as Record<string, string>;
      const ok = pairs.every(([l, r]) => key[l] === r);
      const given = [...pairs]
        .sort((x, y) => x[0].localeCompare(y[0]))
        .map((p) => p.join(":"))
        .join(",");
      return { status: ok ? "right" : "wrong", given };
    }
    case "spell": {
      const word = normaliseWord(raw);
      if (!WORD.test(word)) return UNMARKABLE;
      const ok = word === k.answer || (k.accept ?? []).includes(word);
      return { status: ok ? "right" : "wrong", given: word };
    }
    case "build_word": {
      const list = keyList(raw);
      if (!list || list.length === 0 || new Set(list).size !== list.length) return UNMARKABLE;
      if (!list.every((x) => k.keys.includes(x))) return UNMARKABLE;
      // Right when the tiles make the word, whichever of two same tiles was tapped.
      const word = list.map((x) => k.tiles?.[x] ?? "").join("");
      return { status: word === k.answer ? "right" : "wrong", given: list.join(",") };
    }
  }
}

/** A right answer, in the same form the child sends (for tests and the made-up demo only). */
export function rightAnswer(k: MarkKey): string {
  const a = k.answer;
  if (k.format === "build_word") return tilesFor(k.tiles ?? {}, a as string)!.join(",");
  if (k.format === "match") {
    return Object.entries(a as Record<string, string>)
      .map(([l, r]) => `${l}:${r}`)
      .join(",");
  }
  return Array.isArray(a) ? a.join(",") : (a as string);
}

/** A wrong (but markable) answer, for tests and the made-up demo only. */
export function wrongAnswer(k: MarkKey): string {
  const a = k.answer;
  switch (k.format) {
    case "choose_one":
    case "best_explanation":
    case "word_bank":
    case "true_false":
      return k.keys.find((x) => x !== a)!;
    case "choose_all":
      return k.keys.find((x) => !(a as string[]).includes(x))!;
    case "order":
      return [...(a as string[])].reverse().join(",");
    case "match": {
      const r = a as Record<string, string>;
      const left = Object.keys(r);
      // Give each left item the next one's partner: every pair is wrong.
      return left.map((l, i) => `${l}:${r[left[(i + 1) % left.length]]}`).join(",");
    }
    case "spell":
      // One letter more (or fewer, at the 20-letter limit): still a word, never the key.
      return (a as string).length >= 20 ? (a as string).slice(0, -1) : `${a as string}x`;
    case "build_word": {
      // The right tiles but the last one left off: never the whole word.
      const right = tilesFor(k.tiles ?? {}, a as string)!;
      return right.length > 1 ? right.slice(0, -1).join(",") : k.keys.find((x) => x !== right[0])!;
    }
  }
}

// ─────────────────────────────── Showing ───────────────────────────────

/** What the child's screen gets: no answer key. */
export type TapView = {
  format: Format;
  /** Reading questions: the passage to read first, in the child's language. */
  passage?: Passage;
  prompt: string;
  /** In the order shown (shuffled, except true/false). Grades 1-3: a picture (emoji) too. */
  options: { key: string; text: string; emoji?: string }[];
  /** Grades 1-3: the big picture above the question. */
  /** wordHidden: the name is a right answer, so it is not printed (A-SAF-5). */
  picture?: { emoji: string; word: string; wordHidden?: boolean };
  /** Grades 1-3: false hides the words under the pictures (screen readers still say them). */
  showWords?: boolean;
  /** The language the question is written in (a language subject's own; for "Read to me"). */
  language?: "en" | "af";
  /** Match only, shuffled. */
  targets?: { key: string; text: string }[];
  hint: string;
  /** Spell only: which letters the keyboard needs. */
  wordLanguage?: "en" | "af";
};

/** The right answer in words, for "The answer is ...". */
export function answerInWords(
  q: QuestionDef,
  language: "en" | "af",
  labels: { true: string; false: string },
): string {
  const b = q[language];
  const opt = (key: string) => b.options?.[key] ?? key;
  switch (q.format) {
    case "true_false":
      return q.answer === "true" ? labels.true : labels.false;
    case "spell":
    case "build_word":
      return q.answer as string;
    case "choose_all":
      return (q.answer as string[]).map(opt).join(", ");
    case "order":
      return (q.answer as string[]).map(opt).join(" → ");
    case "match":
      return Object.entries(q.answer as Record<string, string>)
        .map(([l, r]) => `${opt(l)} – ${b.targets?.[r] ?? r}`)
        .join("; ");
    default:
      return opt(q.answer as string);
  }
}

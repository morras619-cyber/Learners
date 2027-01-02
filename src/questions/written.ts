/**
 * Written answers in practice tests (Stage 46): the question file format, the checks a question
 * must pass, and the marking code.
 *
 * Four kinds:
 *  - type_word  (kind A/B): one typed word, compared with the accepted words.
 *  - type_short (kind B):   a short typed answer, compared with the accepted wordings.
 *  - written    (kind C):   1-3 typed sentences, marked by the parent with the memo's points.
 *  - on_paper   (kind D):   written on paper (nothing typed or stored); the parent marks it.
 *
 * The one rule: the code gives a mark by itself only when it is certain. A typed answer that
 * matches an accepted answer (after tidying capitals, spaces, quotes and a final full stop) is
 * right. A "closed" one-word question about language (only these words can be right, like the plural
 * of "child") marks anything else wrong; no question about content or reading is closed, because an
 * unknown word there may be the right one, spelled by ear (#144). Everything else goes to the parent, with the memo: it is never
 * guessed, and an answer the code does not recognise is never marked wrong by the code.
 *
 * Written questions are used ONLY in practice tests, Grades 4-7. They live in their own files
 * (data/questions/<subject>/gradeN-written.json) and never appear in everyday practice.
 */
import { z } from "zod";
import { LANGUAGE_SUBJECTS, type Passage } from "./formats";

export const WRITTEN_FORMATS = ["type_word", "type_short", "written", "on_paper"] as const;
export type WrittenFormat = (typeof WRITTEN_FORMATS)[number];
/** The database question types of written questions (never used in everyday practice). */
export const WRITTEN_DB_TYPES = [...WRITTEN_FORMATS];
/** Written questions are for these grades only (younger children tap). */
export const WRITTEN_MIN_GRADE = 4;

/** The most characters a child may type, per format (nothing is typed for on_paper). */
export const MAX_TYPED: Record<WrittenFormat, number> = {
  type_word: 30,
  type_short: 120,
  written: 300,
  on_paper: 0,
};
/** The most marks a question can be worth. */
const MAX_MARKS = 10;

const Text = (max: number) => z.string().trim().min(1).max(max);
const PassageId = z.string().regex(/^[a-z0-9][a-z0-9-]{1,29}$/);

const LanguageBlock = z
  .object({
    prompt: Text(300),
    /** The model answer: what a good answer looks like (shown after the test). */
    model: Text(600),
    /** The marking points, one per mark, for the parent ("Says the boy was hungry"). */
    points: z.array(Text(200)).min(1).max(MAX_MARKS),
    /** type_word / type_short: the accepted answers in this language. */
    accept: z.array(Text(120)).optional(),
  })
  .strict();
export type WrittenBlock = z.infer<typeof LanguageBlock>;

export const WrittenQuestionSchema = z
  .object({
    /** e.g. "ENGHL-G6-T1-03-W1": the objective code, then -W and a number. */
    id: z.string().regex(/^[A-Z0-9][A-Za-z0-9-]{2,59}$/),
    objective: z.string().min(1),
    format: z.enum(WRITTEN_FORMATS),
    /** A reading passage from this subject's tap question file (or this file's own). */
    passage: PassageId.optional(),
    marks: z.number().int().min(1).max(MAX_MARKS),
    en: LanguageBlock,
    af: LanguageBlock,
    /**
     * Afrikaans language subjects: the marking points in English as well, for the parent
     * (parent pages are in English).
     */
    pointsEn: z.array(Text(200)).optional(),
    /**
     * type_word only: only the accepted words can be right, so anything else is wrong. For language
     * structure, or where spelling counts; never for content (#144).
     */
    closed: z.boolean().optional(),
    /**
     * type_word / type_short: does spelling count? True for language questions (spelling,
     * grammar); false for comprehension and content questions, where the memos take no mark off
     * for spelling unless it changes the meaning. A near-miss then goes to the parent.
     */
    spellingCounts: z.boolean().optional(),
    /** The question tests capital letters / punctuation, so they are compared too. */
    caseMatters: z.boolean().optional(),
    punctuationMatters: z.boolean().optional(),
    /**
     * written / on_paper: the later points count only if the first one is ticked (fact or
     * opinion with a reason; agree or disagree with a reason), as in the school memos.
     */
    reasonNeedsFirst: z.boolean().optional(),
    /** on_paper: this is the test's summary (the blueprint's "summary" section). */
    summary: z.boolean().optional(),
    /**
     * Never in a practice test (written questions appear only there): the objective is
     * classroom only for now, e.g. a sensitive Life Orientation topic awaiting a founder decision.
     */
    notInTests: z.literal(true).optional(),
  })
  .strict();
export type WrittenQuestion = z.infer<typeof WrittenQuestionSchema>;

const PassageBlock = z.object({ title: Text(80), text: Text(1500) }).strict();

/** A language-subject file has one language block per question; the other is filled the same. */
function fillOwnLanguage(json: unknown): unknown {
  if (typeof json !== "object" || json === null) return json;
  const file = structuredClone(json) as Record<string, unknown>;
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
  return file;
}

export const WrittenFileSchema = z.preprocess(
  fillOwnLanguage,
  z
    .object({
      curriculumVersion: z.string().min(1),
      subject: z.string().regex(/^[A-Z]{2,10}$/),
      grade: z.number().int().min(WRITTEN_MIN_GRADE).max(7),
      language: z.enum(["en", "af"]).optional(),
      note: z.string().optional(),
      /** Passages of this file's own (most questions use the tap file's passages). */
      passages: z
        .record(PassageId, z.object({ en: PassageBlock, af: PassageBlock }).strict())
        .default({}),
      questions: z.array(WrittenQuestionSchema).min(1),
    })
    .strict(),
);
export type WrittenFile = z.infer<typeof WrittenFileSchema>;

// ─────────────────────────────── Tidying and comparing ───────────────────────────────

const QUOTES: [RegExp, string][] = [
  [/[‘’ʼ`´]/g, "'"],
  [/[“”]/g, '"'],
  [/[–—]/g, "-"],
];
/** English short forms, so "isn't" and "is not" are the same answer. */
const SHORT_FORMS: [RegExp, string][] = [
  [/\bcan't\b/g, "cannot"],
  [/\bwon't\b/g, "will not"],
  [/\bshan't\b/g, "shall not"],
  [/\b(is|are|was|were|do|does|did|has|have|had|could|should|would|must)n't\b/g, "$1 not"],
  [/\bcan not\b/g, "cannot"],
];

export type TidyOptions = { caseMatters?: boolean; punctuationMatters?: boolean; en?: boolean };

/**
 * An answer as compared: one Unicode form, straight quotes, single spaces, no spaces at the
 * ends; lower case unless capitals are tested; without a final full stop (or ! ?) and with
 * English short forms written out, unless punctuation is tested.
 */
export function tidy(text: string, o: TidyOptions = {}): string {
  let s = text.normalize("NFC");
  for (const [re, to] of QUOTES) s = s.replace(re, to);
  s = s.replace(/\s+/g, " ").trim();
  if (!o.caseMatters) s = s.toLocaleLowerCase("en");
  if (!o.punctuationMatters) {
    s = s.replace(/[.!?]+$/u, "").trim();
    if (o.en) {
      const lower = !o.caseMatters;
      for (const [re, to] of SHORT_FORMS) {
        s = s.replace(lower ? re : new RegExp(re.source, "gi"), to);
      }
    }
  }
  return s;
}

/** The number of one-letter changes (add, remove, change, or swap two) between two words. */
export function editDistance(a: string, b: string): number {
  const x = [...a];
  const y = [...b];
  const d: number[][] = Array.from({ length: x.length + 1 }, (_, i) =>
    Array.from({ length: y.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= x.length; i++) {
    for (let j = 1; j <= y.length; j++) {
      const cost = x[i - 1] === y[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && x[i - 1] === y[j - 2] && x[i - 2] === y[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[x.length][y.length];
}

/** A spelling slip: one letter out, in an answer of at least 4 letters (never a short word). */
const isNearMiss = (given: string, accepted: string) =>
  [...accepted.replace(/[^\p{L}]/gu, "")].length >= 4 && editDistance(given, accepted) === 1;

// ─────────────────────────────── What the child may type ───────────────────────────────

/** Letters (any alphabet), digits, spaces and ordinary punctuation. No @, no emoji. */
const ALLOWED = /^[\p{L}\p{M}\p{N} \n.,;:!?'"‘’“”()\-/]*$/u;

export type TypedCheck =
  | { ok: true; text: string }
  | { ok: false; reason: "empty" | "too_long" | "not_allowed" | "long_number" };

/**
 * Check what the child typed before anything is stored: at most the format's length, only
 * ordinary characters, and no run of 5 or more digits (so a phone number cannot be typed by
 * accident). Tabs and repeated spaces are tidied; at most two lines in a row.
 */
export function readTyped(raw: unknown, format: WrittenFormat): TypedCheck {
  if (typeof raw !== "string") return { ok: false, reason: "empty" };
  const text = raw
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
  if (text === "") return { ok: false, reason: "empty" };
  if ([...text].length > MAX_TYPED[format]) return { ok: false, reason: "too_long" };
  if (format !== "written" && text.includes("\n")) return { ok: false, reason: "not_allowed" };
  if (!ALLOWED.test(text)) return { ok: false, reason: "not_allowed" };
  if (/\p{N}{5,}/u.test(text.replace(/[ \-/]/g, ""))) return { ok: false, reason: "long_number" };
  return { ok: true, text };
}

// ─────────────────────────────── Marking ───────────────────────────────

/** What the server keeps to mark one written question (never sent to the child's device). */
export type WrittenKey = {
  format: WrittenFormat;
  marks: number;
  /** Accepted answers in the language the child sees. */
  accept: string[];
  closed: boolean;
  spellingCounts: boolean;
  caseMatters: boolean;
  punctuationMatters: boolean;
  /** The question is in English (short forms are written out). */
  en: boolean;
};

export function writtenKey(q: WrittenQuestion, language: "en" | "af"): WrittenKey {
  return {
    format: q.format,
    marks: q.marks,
    accept: q[language].accept ?? [],
    closed: q.closed ?? false,
    spellingCounts: q.spellingCounts ?? false,
    caseMatters: q.caseMatters ?? false,
    punctuationMatters: q.punctuationMatters ?? false,
    en: language === "en",
  };
}

export type WrittenMark =
  | {
      /** right / wrong: marked by the app. check: waiting for the parent. */
      status: "right" | "wrong" | "check";
      /** The typed answer as stored ("" for on paper). */
      given: string;
      /** Marks given by the app (null while waiting for the parent). */
      awarded: number | null;
      /** A spelling slip of this accepted answer (for the parent's note). */
      nearMiss?: string;
    }
  | { status: "refused"; reason: Exclude<TypedCheck, { ok: true }>["reason"] };

/** Mark a written answer. On paper: `raw` is ignored and the parent marks it. */
export function markWritten(k: WrittenKey, raw: unknown): WrittenMark {
  if (k.format === "on_paper") return { status: "check", given: "", awarded: null };
  const typed = readTyped(raw, k.format);
  if (!typed.ok) return { status: "refused", reason: typed.reason };
  const given = typed.text;
  if (k.format === "written" || k.accept.length === 0) {
    return { status: "check", given, awarded: null };
  }
  const opts = { caseMatters: k.caseMatters, punctuationMatters: k.punctuationMatters, en: k.en };
  const mine = tidy(given, opts);
  const accepted = k.accept.map((a) => tidy(a, opts));
  if (accepted.includes(mine)) return { status: "right", given, awarded: k.marks };
  // A spelling slip: wrong where spelling is tested and only these words can be right;
  // otherwise the parent decides (a slip can change the meaning: "hair" for "hare").
  const slip = k.accept.find((a, i) => isNearMiss(mine, accepted[i]));
  // A one-word question answered in more words goes to the parent (the school memos give the
  // mark if the right word is there and clear), never marked wrong by the code.
  const oneWord = !/\s/.test(mine);
  if (k.closed && oneWord && k.spellingCounts) return { status: "wrong", given, awarded: 0 };
  if (slip !== undefined) return { status: "check", given, awarded: null, nearMiss: slip };
  if (k.closed && oneWord) return { status: "wrong", given, awarded: 0 };
  return { status: "check", given, awarded: null };
}

/**
 * The marks for the points the parent ticked. With `reasonNeedsFirst`, the later points count
 * only when the first is ticked (no mark for a reason if the fact/opinion part is wrong).
 */
export function marksForPoints(ticked: number[], marks: number, reasonNeedsFirst: boolean) {
  const set = new Set(ticked.filter((i) => Number.isInteger(i) && i >= 0 && i < marks));
  if (reasonNeedsFirst && !set.has(0)) return 0;
  return set.size;
}

// ─────────────────────────────── Showing ───────────────────────────────

/** What the child's screen gets: no accepted answers, no memo. */
export type WrittenView = {
  format: WrittenFormat;
  passage?: Passage;
  prompt: string;
  marks: number;
  maxLength: number;
  /** The language the question is in (for the keyboard's language). */
  language: "en" | "af";
};

/** The memo, as stored with each answer when the test is made (so later edits never change it). */
export type WrittenMemo = {
  format: WrittenFormat;
  marks: number;
  model: string;
  points: string[];
  /** The points in English for the parent (Afrikaans language subjects; else the same). */
  pointsEn: string[];
  accept: string[];
  closed: boolean;
  spellingCounts: boolean;
  reasonNeedsFirst: boolean;
  summary: boolean;
};

export function writtenMemo(q: WrittenQuestion, language: "en" | "af"): WrittenMemo {
  return {
    format: q.format,
    marks: q.marks,
    model: q[language].model,
    points: q[language].points,
    pointsEn: q.pointsEn ?? q.en.points,
    accept: q[language].accept ?? [],
    closed: q.closed ?? false,
    spellingCounts: q.spellingCounts ?? false,
    reasonNeedsFirst: q.reasonNeedsFirst ?? false,
    summary: q.summary ?? false,
  };
}

// ─────────────────────────────── Checks ───────────────────────────────

/** Everything wrong with one written question (empty when it is fine). */
export function writtenQuestionProblems(
  q: WrittenQuestion,
  languages: readonly ("en" | "af")[],
): string[] {
  const p: string[] = [];
  const typed = q.format === "type_word" || q.format === "type_short";
  if (typed && q.marks !== 1) p.push(`${q.format} is worth 1 mark (more marks: use "written")`);
  for (const lang of languages) {
    const b = q[lang];
    if (b.points.length !== q.marks) {
      p.push(`${lang}: ${b.points.length} marking points for ${q.marks} marks (one per mark)`);
    }
    if (typed) {
      const acc = b.accept ?? [];
      if (acc.length === 0) p.push(`${lang}: ${q.format} needs accepted answers`);
      const opts = {
        caseMatters: q.caseMatters,
        punctuationMatters: q.punctuationMatters,
        en: lang === "en",
      };
      const tidied = acc.map((a) => tidy(a, opts));
      if (new Set(tidied).size !== tidied.length)
        p.push(`${lang}: an accepted answer is there twice`);
      for (const a of acc) {
        const r = readTyped(a, q.format);
        if (!r.ok) p.push(`${lang}: accepted answer "${a}" could not be typed (${r.reason})`);
        if (q.format === "type_word" && /\s/.test(a.trim())) {
          p.push(`${lang}: accepted answer "${a}" is more than one word (use type_short)`);
        }
      }
      // The model answer must itself be marked right, or the memo contradicts the marking.
      if (!tidied.includes(tidy(b.model, opts))) {
        p.push(`${lang}: the model answer must be one of the accepted answers`);
      }
    } else if (b.accept) {
      p.push(`${lang}: only type_word and type_short have accepted answers`);
    }
  }
  if (q.closed && q.format !== "type_word") p.push("closed is for type_word only");
  if (typed && q.spellingCounts === undefined) {
    p.push(`${q.format} must say whether spelling counts (spellingCounts)`);
  }
  if (!typed && (q.spellingCounts !== undefined || q.caseMatters || q.punctuationMatters)) {
    p.push("spellingCounts, caseMatters and punctuationMatters are for typed answers");
  }
  if (q.reasonNeedsFirst && (typed || q.marks < 2)) {
    p.push("reasonNeedsFirst is for written or on-paper answers worth 2 or more marks");
  }
  if (q.summary && q.format !== "on_paper") p.push("summary is for on_paper only");
  if (q.pointsEn && q.pointsEn.length !== q.marks) {
    p.push(`pointsEn has ${q.pointsEn.length} points for ${q.marks} marks`);
  }
  return p;
}

/** Everything wrong with a whole file. `tapPassages`: the subject's tap file passages. */
export function writtenFileProblems(
  file: WrittenFile,
  tapPassages: Record<string, unknown> = {},
): string[] {
  const p: string[] = [];
  const own = LANGUAGE_SUBJECTS[file.subject];
  if (own && file.language !== own) {
    p.push(`${file.subject} is a language subject: set "language": "${own}"`);
  }
  if (!own && file.language) p.push(`only language subjects set "language"`);
  const languages = own ? [own] : (["en", "af"] as const);
  const ids = new Set<string>();
  const prompts = new Set<string>();
  const prefix = `${file.subject}-G${file.grade}-`;
  for (const q of file.questions) {
    if (own && JSON.stringify(q.en) !== JSON.stringify(q.af)) {
      p.push(`${q.id}: a language subject has its own language only: remove the other block`);
    }
    if (ids.has(q.id)) p.push(`${q.id}: the id is used twice`);
    ids.add(q.id);
    if (!q.objective.startsWith(prefix)) p.push(`${q.id}: ${q.objective} is not ${prefix}...`);
    if (!new RegExp(`^${q.objective}-W\\d{1,2}$`).test(q.id)) {
      p.push(`${q.id}: the id must be the objective code, then -W and a number`);
    }
    for (const lang of languages) {
      const key = `${lang} ${q[lang].prompt.toLocaleLowerCase("en")} ${q.passage ?? ""}`;
      if (prompts.has(key)) p.push(`${q.id}: the same question twice (${lang})`);
      prompts.add(key);
    }
    if (q.passage && !file.passages[q.passage] && !tapPassages[q.passage]) {
      p.push(`${q.id}: passage ${q.passage} is in neither this file nor the tap file`);
    }
    if (own === "af" && !q.pointsEn) {
      p.push(`${q.id}: an Afrikaans language question needs pointsEn (for the parent)`);
    }
    if (own !== "af" && q.pointsEn) p.push(`${q.id}: pointsEn is for Afrikaans language subjects`);
    // #144: "fotosinthesis" for photosynthesis waits for the parent; it is not 0 at once.
    if (q.closed && !q.spellingCounts && !(own && /-T\d-04-/.test(q.objective)))
      p.push(`${q.id}: closed is only for language structure, or where spelling counts`);
    for (const problem of writtenQuestionProblems(q, languages)) p.push(`${q.id}: ${problem}`);
  }
  return p;
}

// ─────────────────────────────── For tests and the demo ───────────────────────────────

/** A typed answer the code marks right (for tests and the made-up demo only). */
export const rightTyped = (k: WrittenKey) => k.accept[0] ?? "";

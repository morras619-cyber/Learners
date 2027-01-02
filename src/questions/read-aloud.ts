/**
 * "Read to me" (Stage 35, founder decision 7 December 2026: recordings later). A Grades 1-3
 * question can be read aloud from a recording made for this app and served by our own server
 * from public/audio/<language>/<clip>.mp3. No phone voice and no outside service.
 *
 * Until an approved recording exists for the exact words, the button is not shown at all. The
 * list of clips to record is docs/review/read-aloud-clips.md.
 *
 * Clip ids (correction for #63, 24 December 2026): a clip belongs to one language and one exact
 * text, so different words never share a recording. The id is the same scheme as the teaching
 * audio manifest (the maintainer-only audio manifest builder, see docs/standards/read-aloud-audio.md): `<language>-<first 16 hex of SHA-256 of
 * "<language>\n<text>">`, worked out at build time by `clipIdFor()` in read-aloud-ids.ts. This
 * file runs in the child's browser, so it never hashes: it looks a recording up by its exact text.
 */

export type ReadLanguage = "en" | "af";

/** One recording: its id, the fingerprint of the words it was made for, and its approval. */
export interface RecordedClip {
  clip: string;
  textHash: string;
  /** A person (the founder, or a human reviewer) has listened and approved it for these words. */
  approved: boolean;
  /**
   * The text fingerprint the approval was given for. If the words change, the approval is stale
   * and the clip never plays until it is approved again (ChatGPT review, #63, 24 December 2026).
   */
  approvedTextHash?: string;
  /** SHA-256 of the audio file as approved, so a changed recording fails CI (verifyRecorded). */
  fileSha256?: string;
}

/**
 * Recorded clips, by language and exact text: none yet. Each entry is checked by the tests
 * against `clipIdFor()` and the SHA-256 of its text, so a stale or mislabelled clip fails CI.
 */
export const RECORDED: Record<ReadLanguage, ReadonlyMap<string, RecordedClip>> = {
  en: new Map(),
  af: new Map(),
};

/**
 * What a text is. The first five are parts of a question. The last three (#109, 26 December 2026)
 * are the essential lines for Grades 1 to 3: a line of a lesson the child opened, an instruction
 * from the mascot, and what is said when help opens.
 */
export type ReadPart =
  "prompt" | "option" | "hint" | "why" | "passage" | "lesson" | "mascot" | "help";

/**
 * Whether a part may ever be read aloud (founder, 24 December 2026: audio must never reveal an
 * answer, give an unintended clue or invalidate independent evidence). Only the instruction is
 * read today. Options are never read: for spelling, punctuation, phonics and reading items the
 * way an option is spoken would give the answer away. Hints, explanations and passages wait for
 * Phase 2 and a per-item-type review, and are never read during an independent check.
 *
 * #109 adds lessons, the mascot's instructions and the opening line of help, for work with help
 * only. The screens of an independent check (a test, a check-up) have no reading button at all
 * (read-to-me.test.ts keeps the list of screens).
 */
export function mayReadAloud(part: ReadPart): boolean {
  return part === "prompt" || part === "lesson" || part === "mascot" || part === "help";
}

/** The text exactly as it is looked up: Unicode-normalised, outer spaces removed. */
export function readText(text: string): string {
  return text.normalize("NFC").trim();
}

/**
 * "Find this word: bag", "Soek dié woord: tas", "Watter woord is dieselfde as pen?", "kind en wind
 * is dieselfde woord.": reading the word is the task, so hearing it would do the task. Never read
 * aloud, on the website or the phone, even if a recording exists.
 */
const FIND_WORD =
  /^(Find (this|these) words?|Soek dié woorde?):|^Watter woord is dieselfde as | is dieselfde woord\.$/;
export const findsWrittenWord = (prompt: string) => FIND_WORD.test(readText(prompt));

/** A text worth reading: it has at least one letter or digit (not "!", "■" or "• • •"). */
export function hasWords(text: string): boolean {
  return /[\p{L}\p{N}]/u.test(text);
}

/**
 * Where a part's recording is, or null (no button then): the part may be read, the text has
 * words, an exact-text recording exists in that language, and it is approved for these words.
 */
export function clipUrl(
  language: ReadLanguage,
  text: string,
  part: ReadPart = "prompt",
): string | null {
  if (!mayReadAloud(part) || findsWrittenWord(text)) return null;
  const words = readText(text);
  if (!hasWords(words)) return null;
  const r = RECORDED[language].get(words);
  if (!r || r.approved !== true || !/^(en|af)-[0-9a-f]{16}$/.test(r.clip)) return null;
  // The approval must be for these words (the build-time check, verifyRecorded in
  // read-aloud-ids.ts, makes sure textHash really is these words and the id is theirs).
  if (!r.approvedTextHash || r.approvedTextHash !== r.textHash) return null;
  if (!r.clip.startsWith(`${language}-`)) return null;
  return `/audio/${language}/${r.clip}.mp3`;
}

/**
 * A note for the parent (Stage 36 for English, Stage 40 for Afrikaans; founder decisions):
 * a Grade 1 child is only starting to learn their First Additional Language and cannot read
 * its questions yet, and there is no sound until recordings exist. Null when no note is needed.
 */
export function readWithChildNote(
  grade: number,
  homeLanguage: ReadLanguage,
  nickname: string,
  /** The parent's own language. */
  language: ReadLanguage = "en",
): string | null {
  const fal = homeLanguage === "en" ? "af" : "en";
  if (grade !== 1 || RECORDED[fal].size > 0) return null;
  const name = fal === "en" ? "English" : "Afrikaans";
  if (language === "af") {
    const inAf = fal === "en" ? "Engels" : "Afrikaans";
    return `${nickname} begin nou eers ${inAf} leer. Lees asseblief die vrae van ${inAf} Eerste Addisionele Taal saam met ${nickname} totdat die toep dit hardop kan lees.`;
  }
  return `${nickname} is just starting to learn ${name}. Please read the ${name} First Additional Language questions with ${nickname} until the app can read them aloud.`;
}

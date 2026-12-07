/**
 * "Read to me" (Stage 35, founder decision 7 December 2026: recordings later). A Grades 1-3
 * question can be read aloud from a recording of a real person, made for this app and served by
 * our own server from public/audio/<language>/<clip>.mp3. No phone voice and no outside service.
 *
 * Until a recording exists the button is not shown at all. When clips are recorded, add their
 * ids to RECORDED (the list of clips to record is in docs/specs/stage-35-grade1-3-english-hl.md).
 */

/** The clip id of a text: lower case, letters and digits joined by "-", at most 60 characters. */
export function clipId(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

/** Recorded clips, by language: none yet. */
export const RECORDED: Record<"en" | "af", ReadonlySet<string>> = {
  en: new Set<string>(),
  af: new Set<string>(),
};

/** Where a text's recording is, or null when it has not been recorded (no button then). */
export function clipUrl(language: "en" | "af", text: string): string | null {
  const id = clipId(text);
  return id && RECORDED[language].has(id) ? `/audio/${language}/${id}.mp3` : null;
}

/**
 * A note for the parent (Stage 36, founder decision 7 December 2026): a Grade 1 child with
 * English as First Additional Language is only starting to learn English and cannot read the
 * questions yet, and there is no sound until recordings exist. Null when no note is needed.
 */
export function readWithChildNote(
  grade: number,
  homeLanguage: "en" | "af",
  nickname: string,
): string | null {
  const fal = homeLanguage === "en" ? "af" : "en";
  if (grade === 1 && fal === "en" && RECORDED.en.size === 0) {
    return `${nickname} is just starting to learn English. Please read the English First Additional Language questions with ${nickname} until the app can read them aloud.`;
  }
  return null;
}

/**
 * Build-time clip ids for "Read to me" (server and scripts only: uses node:crypto). Same scheme
 * as the teaching audio manifest (the maintainer-only audio manifest builder, see docs/standards/read-aloud-audio.md), so one sentence in one
 * language has one recording across questions and teaching, and different words never share one.
 */
import { createHash } from "node:crypto";
import { hasWords, readText, type ReadLanguage, type RecordedClip } from "./read-aloud";

const sha = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

/** The SHA-256 fingerprint of the exact words a recording is made for. */
export function textHash(text: string): string {
  return sha(readText(text));
}

/** The clip id for one language and one exact text, or null when there is nothing to read. */
export function clipIdFor(language: ReadLanguage, text: string): string | null {
  const words = readText(text);
  if (!hasWords(words)) return null;
  return `${language}-${sha(`${language}\n${words}`).slice(0, 16)}`;
}

/** SHA-256 of a file's bytes (an audio recording). */
export const fileSha256 = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");

/**
 * The build-time check of a recordings registry (ChatGPT review, #63, 24 December 2026). Every
 * entry must be named by `clipIdFor()` for its own language and exact text (so a wrong id in the
 * same language fails, not only another language's), its `textHash` must be the fingerprint of
 * that text, and an approved entry must be approved for that fingerprint (no stale approval) and
 * point at a recording whose bytes are exactly the approved ones. `asset` reads a recording's
 * bytes, or null if it is missing. Returns the problems (none: the registry is safe to serve).
 */
export function verifyRecorded(
  registry: Record<ReadLanguage, ReadonlyMap<string, RecordedClip>>,
  asset: (language: ReadLanguage, clip: string) => Uint8Array | null,
): string[] {
  const problems: string[] = [];
  for (const language of ["en", "af"] as const)
    for (const [text, r] of registry[language]) {
      const where = `${language} "${text}"`;
      if (readText(text) !== text) problems.push(`${where}: not stored as its exact read text`);
      const id = clipIdFor(language, text);
      if (r.clip !== id) problems.push(`${where}: clip ${r.clip} is not its id ${id}`);
      const hash = textHash(text);
      if (r.textHash !== hash)
        problems.push(`${where}: textHash is not the fingerprint of its words`);
      if (!r.approved) continue;
      if (r.approvedTextHash !== hash) problems.push(`${where}: approved for other words (stale)`);
      const bytes = asset(language, r.clip);
      if (!bytes) problems.push(`${where}: recording ${r.clip}.mp3 is missing`);
      else if (!r.fileSha256 || fileSha256(bytes) !== r.fileSha256)
        problems.push(`${where}: recording ${r.clip}.mp3 is not the approved one`);
    }
  return problems;
}

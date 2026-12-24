/**
 * Build-time clip ids for "Read to me" (server and scripts only: uses node:crypto). Same scheme
 * as the teaching audio manifest (the maintainer-only audio manifest builder, see docs/standards/read-aloud-audio.md), so one sentence in one
 * language has one recording across questions and teaching, and different words never share one.
 */
import { createHash } from "node:crypto";
import { hasWords, readText, type ReadLanguage } from "./read-aloud";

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

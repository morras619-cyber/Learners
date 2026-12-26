/** The mascot's invitation for one child, purpose and day (LE2.21; DRAFT library, see types.ts). */
import type { Purpose } from "@/learning/planner/types";
import { gradeGroup } from "@/lib/grade-group";
import { toLanguage } from "../languages";
import { invitationsAf } from "./af";
import { invitationsEn } from "./en";
import type { InvitationLibrary } from "./types";

export const invitationLibrary = (language: unknown): InvitationLibrary =>
  toLanguage(language) === "af" ? invitationsAf : invitationsEn;

/** The child an invitation is for. `nickname` only where the greeting is shown. */
export type Inviter = {
  id: string;
  gradeNumber: number;
  language: string;
  nickname?: string;
  /** "YYYY-MM-DD" in South Africa: the words change from day to day, never within a day. */
  day: string;
};

/** Grades 1-3: the most words on the whole note, besides its buttons (LE1.08). */
export const YOUNG_WORDS = 12;
const wordsIn = (text: string) =>
  text.match(/[\p{L}\p{N}’'-]*[\p{L}\p{N}][\p{L}\p{N}’'-]*/gu)?.length ?? 0;

/** The same text always gives the same small number (FNV-1a): no randomness, no AI call. */
function numberFor(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  // Mix the high bits down, so the last letter alone does not decide.
  h ^= h >>> 15;
  return h >>> 0;
}

export function invitationFor(child: Inviter, purpose: Purpose, topic: string, subject: string) {
  const library = invitationLibrary(child.language);
  const group = gradeGroup(child.gradeNumber);
  const n = numberFor(`${child.id}|${child.day}|${purpose}`);
  const options = library.words[purpose][group];
  const words = options[n % options.length];
  const greetings = group === "young" ? null : library.greetings[group];
  const full = words.purpose(topic, subject);
  // Some topic names are a whole sentence (up to 13 words): then the youngest read the subject,
  // and the topic's own page says the rest. The name itself is never shortened or reworded.
  const long = group === "young" && wordsIn(`${words.hook} ${full}`) > YOUNG_WORDS;
  return {
    ...(child.nickname &&
      greetings && { greeting: greetings[(n >>> 8) % greetings.length](child.nickname) }),
    hook: words.hook,
    purpose: long ? (words.short?.(subject) ?? `${subject}.`) : full,
    action: words.action,
    other: library.other[group],
  };
}

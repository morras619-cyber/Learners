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
  const greetings = library.greetings[group];
  return {
    ...(child.nickname && { greeting: greetings[(n >>> 8) % greetings.length](child.nickname) }),
    hook: words.hook,
    purpose: words.purpose(topic, subject),
    action: words.action,
    other: library.other[group],
  };
}

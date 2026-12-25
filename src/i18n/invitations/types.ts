/**
 * LE2.21, LE2 section 4: the library of invitations from the child's own mascot, by the purpose of
 * the activity and by grade group. DRAFT: LE2-AC04 asks that the founder and a teacher read it
 * before use (docs/open-questions.md, 400), so it is shown only where draft content may be shown
 * (inviter.ts); everywhere else the approved words in home-en.ts and home-af.ts stay.
 *
 * Rules, each kept by library.test.ts:
 * - only the child's nickname and the curriculum's own topic and subject names are put in;
 * - an assessment (diagnose, independent, retention, transfer) never carries a number, an answer,
 *   a method or a hint; a transfer check does not even name the topic, because that would say
 *   which idea to use;
 * - never a promised game or prize, a claim about what the child can or cannot do, a rest, fear,
 *   hurry or a time that we do not know.
 */
import type { Purpose } from "@/learning/planner/types";
import type { GradeGroup } from "@/lib/grade-group";

export type InvitationWords = {
  /** The mascot's short curiosity hook. */
  hook: string;
  /** Honestly, what the activity is. */
  purpose: (topic: string, subject: string) => string;
  /** Grades 1-3, when the topic's name is too long to read (index.ts): it names the subject. */
  short?: (subject: string) => string;
  /** The button. */
  action: string;
};

export type Alternative = { short: string; name: string };

export type InvitationLibrary = {
  /** The greeting on the note, by nickname. Not for Grades 1-3: the page already says "Hi
   *  <name>!", and they read as little as possible. */
  greetings: Record<Exclude<GradeGroup, "young">, ((nickname: string) => string)[]>;
  words: Record<Purpose, Record<GradeGroup, InvitationWords[]>>;
  /** The equally clear other choice: it only moves to the choices already on the page. */
  other: Record<GradeGroup, Alternative>;
  /** The home page's own two lines. Grades 4 to 6 keep the approved ones. */
  page: Record<"young" | "senior", { ready: string; pinned: string }>;
};

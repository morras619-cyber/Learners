/**
 * THE MIX-UP CONTRACT, VERSION 1 (UEI, section 3.2 of the specification): what must be written down
 * about a mix-up before Wraggies may name it as the reason a child finds something hard. One record
 * is one mix-up of one skill, and it changes only by a new version, so that an old conclusion can
 * still be explained. The same for every subject.
 *
 * No record exists yet for the app: only the made-up example in the test and the simulated pilot.
 * It adds no rule for "likely": that stays the check-up rule (misconceptionFindings).
 */
import { z } from "zod";
import type { MisconceptionFinding } from "@/diagnosis/evidence";
import { aboutThePerson } from "./about-the-person";

export const MIX_UP_CONTRACT = 1;

const text = z.string().trim().min(1);
/** Where it can be seen: a question, or a kind of question, and the option or answer that shows it. */
const sighting = z.strictObject({ question: text, answer: text });

export const mixUpSchema = z
  .strictObject({
    contract: z.literal(MIX_UP_CONTRACT),
    id: text,
    version: z.int().positive(),
    skill: text,
    statement: text,
    /** Where the idea comes from; "none" is an honest answer. */
    source: text,
    status: z.enum(["hypothesis", "teacher-reviewed", "retired"]),
    shownBy: z.array(sighting).min(1),
    /** Other reasons for the same answer: a slip, guessing, not knowing the word. */
    mustBeToldApartFrom: z.array(text).min(1),
    /** The questions on which those other reasons would answer differently. */
    separatingQuestions: z.array(text),
    /** What it says about the child as a person. There is nothing it may say, so: empty. */
    neverAbout: z.array(z.enum(["conduct", "belief", "family", "self"])).max(0),
    /** Null while nobody may hear it. */
    words: z.strictObject({ en: text, af: text }).nullable(),
    /** Lesson ids. */
    teaching: z.array(text),
    reviewer: z.strictObject({ role: text, date: z.iso.date() }).nullable(),
  })
  .superRefine((m, ctx) => {
    const no = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (aboutThePerson(null, m.id))
      no("id", "a label about the person is never a mix-up (FD-0124)");
    m.shownBy.forEach((s) => {
      if (aboutThePerson(s.question)) no("shownBy", "this subject has no mix-ups (FD-0124)");
    });
    if (m.status === "teacher-reviewed" && !m.reviewer)
      no("reviewer", "who reviewed it, and when?");
    if (m.status === "teacher-reviewed" && !m.words) no("words", "needed in both languages");
  });
export type MixUp = z.infer<typeof mixUpSchema>;

/** Several records: one id and version is one record, for ever. */
export const mixUpsSchema = z
  .array(mixUpSchema)
  .refine((ms) => new Set(ms.map((m) => `${m.id} ${m.version}`)).size === ms.length, {
    message: "a changed mix-up needs a new version",
  });

/** Where the answer is used. A hypothesis is for simulation only. */
export type Use = "app" | "simulation";

/**
 * May this be given as the reason? `finding`: what the existing check-up rule made of the answers.
 * Without a record, without a question that tells it apart from other reasons, or while it is only a
 * hypothesis, the answer is: there is a gap, and the reason is not known.
 */
export function reasonFrom(
  mixUp: MixUp | undefined,
  finding: Pick<MisconceptionFinding, "code" | "status"> | undefined,
  use: Use,
): { likely: string; version: number } | "not_known" {
  if (!mixUp || finding?.code !== mixUp.id || finding.status !== "likely") return "not_known";
  if (mixUp.separatingQuestions.length === 0 || mixUp.status === "retired") return "not_known";
  if (mixUp.status === "hypothesis" && use !== "simulation") return "not_known";
  return { likely: mixUp.id, version: mixUp.version };
}

/** The words for a parent or a child. Null: say that the reason is not known. */
export const wordsOf = (mixUp: MixUp | undefined, language: "en" | "af"): string | null =>
  mixUp?.status === "teacher-reviewed" && mixUp.separatingQuestions.length > 0
    ? (mixUp.words?.[language] ?? null)
    : null;

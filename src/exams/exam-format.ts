/**
 * Length and format of a practice exam by grade group (LE4.22). The numbers are DATA for a
 * teacher to review, in one file: exam-format.draft.json (open question 410). This module only
 * checks the file against what is already approved, so a draft number can make a paper shorter or
 * lighter but never longer than the approved practice test, and never gives Grades 1-3 an exam.
 */
import { z } from "zod";
import file from "./exam-format.draft.json";
import { CHECK_LENGTH, MAX_PARENT_CHECKS, TEST_LENGTH } from "./limits";
import { WRITTEN_MIN_GRADE } from "@/questions/written";

const Grades = z.array(z.number().int().min(1).max(7)).min(1);
const NoExam = z
  .object({
    grades: Grades,
    practiceExam: z.literal(false),
    maxQuestions: z.number().int().min(1).max(CHECK_LENGTH.foundation),
    why: z.string().min(1),
  })
  .strict();
const WithExam = z
  .object({
    grades: Grades.refine((g) => g.every((x) => x >= WRITTEN_MIN_GRADE), "no exam in Grades 1-3"),
    practiceExam: z.literal(true),
    maxQuestions: z.number().int().min(1).max(TEST_LENGTH),
    /** The share of a section's questions that are written, where the app has them. */
    writtenShare: z.number().min(0).max(1),
    /** At most this many answers wait for a parent to mark. */
    maxParentChecks: z.number().int().min(0).max(MAX_PARENT_CHECKS),
    maxOnPaper: z.number().int().min(0).max(1),
    /** Reading: about this many questions on one text before the next text is opened. */
    questionsPerText: z.number().int().min(1).max(10),
    why: z.string().min(1),
  })
  .strict();
export type ExamFormat = z.infer<typeof WithExam>;

export const ExamFormatFile = z
  .object({
    version: z.string().min(1),
    status: z.literal("draft"),
    about: z.string().min(1),
    groups: z.array(z.discriminatedUnion("practiceExam", [NoExam, WithExam])).min(1),
  })
  .refine(
    (f) => {
      const all = f.groups.flatMap((g) => g.grades).sort();
      return all.join() === "1,2,3,4,5,6,7";
    },
    { error: "every grade exactly once" },
  );

const { groups } = ExamFormatFile.parse(file);

/** The format for this grade, or null where a child gets no practice exam (Grades 1-3). */
export function examFormat(grade: number): ExamFormat | null {
  const g = groups.find((x) => x.grades.includes(grade));
  return g?.practiceExam ? g : null;
}

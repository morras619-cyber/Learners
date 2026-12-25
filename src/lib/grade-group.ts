/**
 * LE1.08, LE2.10, LE3.15: the three presentation groups of the approved documents (Grades 1-3,
 * 4-6 and 7). Presentation only: the same six destinations, the same Brain-chosen invitation and
 * the same educational rules for every group. What the youngest should see is still a teacher's
 * choice (docs/open-questions.md, 401).
 */
export const GRADE_GROUPS = ["young", "middle", "senior"] as const;
export type GradeGroup = (typeof GRADE_GROUPS)[number];

export const gradeGroup = (gradeNumber: number): GradeGroup =>
  gradeNumber <= 3 ? "young" : gradeNumber <= 6 ? "middle" : "senior";

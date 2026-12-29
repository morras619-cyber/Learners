/**
 * What each audience may see of a plan (architecture review, 24 December 2026). A Plan holds
 * audit and adult-only data: exclusions, conflicts, pending decisions, uncertainty, provenance,
 * the Brain's opaque launch detail and adult-only recommendations. None of it may reach a
 * child's screen or device. Surfaces receive only these projections, never the Plan itself.
 */
import type { ActivityKind, Candidate, Plan, Purpose, Situation } from "./types";

/** One activity as a child surface may show it: what it is and where it is, nothing more. */
export type ChildActivity = {
  kind: ActivityKind;
  purpose: Purpose;
  subjectCode: string;
  topicId: string;
  /** True for open work the child can continue (offered, never forced). */
  continues: boolean;
  /** "YYYY-MM-DD" for a recorded test, so the card can say when. */
  testDay?: string;
};

export type ChildView = {
  situation: Situation;
  invitation: ChildActivity | null;
  choices: ChildActivity[];
  showsTestCard: boolean;
};

const childActivity = (c: Candidate): ChildActivity => ({
  kind: c.kind,
  purpose: c.purpose,
  subjectCode: c.subjectCode,
  topicId: c.topicId,
  continues: c.inProgress === true,
  ...(c.testDay ? { testDay: c.testDay } : {}),
});

/** The child-safe projection. The server revalidates any chosen activity before it starts. */
export function childView(p: Omit<Plan, "chosenBy">): ChildView {
  return {
    situation: p.situation,
    invitation: p.primary ? childActivity(p.primary) : null,
    choices: p.alternatives.map(childActivity),
    showsTestCard: p.showsTestCard,
  };
}

/** The adult (parent) projection: only what the Brain addressed to adults. Audit data (exclusions,
 * conflicts, pending, provenance) stays in the server-side Plan for review and tests. */
export function adultView(p: Omit<Plan, "chosenBy">): {
  forAdults: Plan["forAdults"];
  uncertain: Plan["uncertain"];
} {
  return { forAdults: p.forAdults, uncertain: p.uncertain };
}

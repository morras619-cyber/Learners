/**
 * WP05 05D (issue #106 and question 357), for the test-only joined line: what this child did with
 * the skill OUTSIDE the journey, read from every place an answer is kept. Two uses, both
 * only ever make a claim smaller:
 *   - `practisedOn`: the journey days with work on the skill itself. A memory check then says "still
 *     alone, while practising" and not "remembered" (founder, issue #106). Work with help and
 *     repeated questions count too: that is practice, never evidence.
 *   - `metForms`: the transfer kinds the child may have met, so they are not new.
 *
 * "The skill itself" is a question on the skill, or on one of the objectives the skill map gives
 * it: not the rest of the topic. Story problems have one objective shared by several skills, so
 * ordinary practice of those is not counted for any one skill (open question 577).
 *
 * Reads only, always scoped by the child's own id. The sitting code writes it into the journey's
 * record, on this line only. The sitting under way is included, so practice between two of its
 * questions is seen.
 */
import type { Db } from "@/db/client";
import type { VisitFacts } from "../types";

/** Ordinary practice and test questions, by template, that were read against every transfer kind
 * and ask something else (a pair, not an order; an exact answer, not an estimate). Any other
 * question on a transfer kind's objective may be the same kind, so that kind is no longer new. */
const OTHER_KINDS: ReadonlySet<string> = new Set([
  "add-subtract-fractions",
  "compare-fractions",
  "equivalent-fraction",
  "fraction-of",
  "name-fraction",
  "simplify-fraction",
]);

export type Exposure = Pick<VisitFacts, "metForms" | "practisedOn">;

/** What the journey's record does not say yet (null: nothing new), so nothing is kept twice. */
export function newSince(
  events: readonly ({ type: string } & Exposure & { meanwhile?: Exposure })[],
  all: Exposure,
): Exposure | null {
  const known = events.flatMap((e) => [e, ...(e.meanwhile ? [e.meanwhile] : [])]);
  const forms = new Set(known.flatMap((e) => e.metForms ?? []));
  const days = new Set(known.flatMap((e) => e.practisedOn ?? []));
  const metForms = all.metForms?.filter((f) => !forms.has(f)) ?? [];
  const practisedOn = all.practisedOn?.filter((d) => !days.has(d)) ?? [];
  if (!metForms.length && !practisedOn.length) return null;
  return {
    ...(metForms.length && { metForms }),
    ...(practisedOn.length && { practisedOn }),
  };
}

export async function exposureOf(
  db: Pick<
    Db,
    "attempt" | "practiceTestAnswer" | "practiceSession" | "diagnosticItem" | "question"
  >,
  learnerProfileId: string,
  journey: { id: string; skillId: string },
  transferForms: readonly string[],
  dayOf: (at: Date) => number,
  now: Date,
): Promise<Exposure> {
  const mine = { learnerProfileId };
  const until = { lte: now };
  const [items, attempts, tests, lessons, skill] = await Promise.all([
    db.diagnosticItem.findMany({
      where: { skillId: journey.skillId, generatorKey: { in: [...transferForms] } },
      select: { generatorKey: true, objectiveId: true },
    }),
    db.attempt.findMany({
      where: { ...mine, answeredAt: until },
      select: {
        skillId: true,
        objectiveId: true,
        skillJourneyId: true,
        answeredAt: true,
        diagnosticItem: { select: { generatorKey: true } },
        question: { select: { templateKey: true } },
        helpTries: { select: { answeredAt: true } },
      },
    }),
    db.practiceTestAnswer.findMany({
      where: { practiceTest: mine, answeredAt: until },
      select: { questionId: true, answeredAt: true },
    }),
    // A lesson on the skill, read to its end: teaching in between, so no break from it.
    db.practiceSession.findMany({
      where: { ...mine, kind: "lesson", skillId: journey.skillId, completedAt: until },
      select: { completedAt: true },
    }),
    db.diagnosticItem.findMany({
      where: { skillId: journey.skillId },
      select: { skill: { select: { objectives: { select: { objectiveId: true } } } } },
      take: 1,
    }),
  ]);
  const own = new Set(skill.flatMap((s) => s.skill.objectives.map((o) => o.objectiveId)));
  const asked = new Map(
    (
      await db.question.findMany({
        where: { id: { in: [...new Set(tests.map((t) => t.questionId))] } },
        select: { id: true, objectiveId: true, templateKey: true },
      })
    ).map((q) => [q.id, q]),
  );

  const days = new Set<number>();
  /** The objectives with an ordinary question that may be one of the transfer kinds. */
  const unclear = new Set<string>();
  const forms = new Set<string>();
  const worked = (at: Date) => {
    const d = dayOf(at);
    if (d >= 0) days.add(d);
  };
  for (const a of attempts) {
    // The journey keeps its own answers: read here too, its transfer check would undo itself.
    if (a.skillJourneyId === journey.id) continue;
    const form = a.diagnosticItem?.generatorKey;
    if (form) forms.add(form);
    else if (!OTHER_KINDS.has(a.question?.templateKey ?? "")) unclear.add(a.objectiveId);
    // A question of another skill is that skill's.
    if (a.skillId ? a.skillId !== journey.skillId : !own.has(a.objectiveId)) continue;
    worked(a.answeredAt);
    for (const t of a.helpTries) if (t.answeredAt <= now) worked(t.answeredAt);
  }
  for (const t of tests) {
    const q = asked.get(t.questionId);
    if (!q) continue;
    if (!OTHER_KINDS.has(q.templateKey ?? "")) unclear.add(q.objectiveId);
    if (own.has(q.objectiveId)) worked(t.answeredAt);
  }
  for (const l of lessons) worked(l.completedAt!);

  const met = transferForms.filter(
    (f) => forms.has(f) || items.some((i) => i.generatorKey === f && unclear.has(i.objectiveId)),
  );
  return {
    ...(met.length && { metForms: [...new Set(met)].sort() }),
    ...(days.size && { practisedOn: [...days].sort((a, b) => a - b) }),
  };
}

/**
 * What the parent's learning page shows, read once and put in the page's language (OQ346).
 * Every query is scoped to the signed-in parent's family: parentFractionsBrain and
 * parentJourneyBoxes throw ChildNotFoundError for any other child. The language only changes
 * words: the same rows, boxes and order are read either way.
 */
import "server-only";
import type { Db } from "@/db/client";
import { visibleStatuses } from "@/curriculum/status";
import { asWorded } from "@/evidence/as-worded";
import {
  evidenceOf,
  howsOf,
  unusableIn,
  workedBeforeCheck,
  type EvidenceAnswer,
} from "@/evidence/child";
import { boxInAfrikaans, type BoxSkill } from "@/learning/engine/parent-box-af";
import { parentJourneyBoxes } from "@/learning/engine/parent-boxes";
import { skillNameAf } from "@/learning/engine/parent-content-af";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { aloneByTeaching, taughtSkills, waitingByTeaching } from "@/practice/taught-skills";
import { parentFractionsBrain } from "@/learning/fractions-brain";
import { mixUpForParent } from "@/i18n/parent/mix-up-wording";
import type { JourneyBoxProps } from "./JourneyBox";
import type { LearningViewProps } from "./LearningView";

const ended = (b: JourneyBoxProps) =>
  b.view.label === "Finished" || b.view.label === "Stopped early";

/** The English box as a parent reads it: the bank's words, without the one it may never use. */
const asRead = (b: JourneyBoxProps): JourneyBoxProps => ({
  ...b,
  mixUpText: mixUpForParent(b.mixUpText),
  ...(b.update && {
    update: {
      ...b.update,
      hard: { ...b.update.hard, text: mixUpForParent(b.update.hard.text) },
    },
  }),
});

export async function learningPageData(
  db: Db,
  parentId: string,
  childId: string,
  o: {
    language: ParentLanguage;
    today: string;
    allowDraftContent: boolean;
    teachingEngine: boolean;
    now?: Date;
    /** This child's own, where the page has read it already. */
    evidence?: readonly EvidenceAnswer[];
  },
): Promise<Omit<LearningViewProps, "pretendDay" | "oneNextStep"> & { hasJourneys: boolean }> {
  const { child, topics: brain } = await parentFractionsBrain(db, parentId, childId, {
    allowDraftContent: o.allowDraftContent,
    now: o.now,
  });
  const evidence = o.evidence ?? (await evidenceOf(db, child.id));
  const hows = howsOf(evidence);
  const topics = brain.map((t) => ({
    ...t,
    skills: t.skills.map((s) => asWorded(s, hows, unusableIn(evidence))),
  }));
  const all = topics.flatMap((t) => t.skills);
  const taught = await taughtSkills(
    db,
    child.id,
    topics.map((t) => t.topic.id),
    o.allowDraftContent,
    o.now,
  );
  const workedBefore = await workedBeforeCheck(
    db,
    evidence,
    all.map((s) => s.skillId),
  );
  // The one parent projection (A-B51-3, F2): the same boxes as before, built in one place.
  const { rows, boxOf, boxesOf } = await parentJourneyBoxes(
    db,
    parentId,
    childId,
    child.nickname,
    o.today,
    { teachingEngine: o.teachingEngine },
  );
  const af = o.language === "af";
  const journeysOf = (skill: BoxSkill): JourneyBoxProps[] =>
    af
      ? rows
          .filter((r) => r.skillCode === skill.code)
          .map((r) =>
            boxInAfrikaans(boxOf(r, skill.name), r, {
              child: child.nickname,
              skill,
              today: o.today,
            }),
          )
          // As boxesOf: open journeys first, then the finished or stopped ones.
          .sort((a, b) => Number(ended(a)) - Number(ended(b)))
      : boxesOf(skill.code, skill.name).map(asRead);

  // Skill-gap journeys on skills outside Grade 6 fractions (D1, D2, D3: DRAFT, for teacher
  // review): shown in their own section with the skill's name, so no journey is hidden.
  const shown = new Set(topics.flatMap((t) => t.skills.map((s) => s.code)));
  const otherCodes = [...new Set(rows.map((r) => r.skillCode).filter((c) => !shown.has(c)))];
  const otherSkills = otherCodes.length
    ? await db.diagnosticSkill.findMany({
        where: { code: { in: otherCodes } },
        // The active curriculum's name first; a journey on an older one still shows.
        orderBy: { curriculumVersion: { isActive: "desc" } },
        select: { code: true, name: true, childNameAf: true },
        distinct: ["code"],
      })
    : [];
  // The official Afrikaans topic names (KABV), never translated by us.
  const names =
    af && topics.length
      ? await db.topicTranslation.findMany({
          where: {
            topicId: { in: topics.map((t) => t.topic.id) },
            language: "af",
            status: { in: visibleStatuses(o.allowDraftContent) },
          },
          select: { topicId: true, title: true, status: true },
        })
      : [];
  return {
    language: o.language,
    child: { id: child.id, nickname: child.nickname },
    topics: topics.map((t) => ({
      id: t.topic.id,
      title: af
        ? // This page's topics are Grade 6 fractions only (parentFractionsBrain).
          (names.find((n) => n.topicId === t.topic.id)?.title ?? "Breuke")
        : t.topic.title,
      skills: t.skills,
    })),
    others: otherSkills.map((k) => ({
      code: k.code,
      name: af ? skillNameAf(k.code, k.childNameAf) : k.name,
      journeys: journeysOf(k),
    })),
    journeysOf,
    aloneByTeaching: new Set(all.flatMap((s) => (aloneByTeaching(s, taught) ? [s.skillId] : []))),
    waitingByTeaching: new Map(
      all.flatMap((s) => {
        const w = waitingByTeaching(s, taught);
        return w ? [[s.skillId, w] as const] : [];
      }),
    ),
    practisedBefore: new Set(
      all.flatMap((s) =>
        s.understanding.laterCheck && workedBefore(s.skillId, s.understanding.laterCheck.day)
          ? [s.skillId]
          : [],
      ),
    ),
    showsDraft:
      topics.some((t) => t.showsDraft) ||
      otherSkills.length > 0 ||
      names.some((n) => n.status !== "approved"),
    hasJourneys: rows.length > 0,
  };
}

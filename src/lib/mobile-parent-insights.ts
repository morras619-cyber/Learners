/**
 * Parent-facing learning insights for the phone (mobile API v1, Priority 2): the same facts the
 * website's parent pages show (src/app/account/children/[childId]/checkup and /learning), for ONE
 * child of the signed-in parent.
 *
 * NOT YET A ROUTE: the phone has no parent sign-in yet (founder decision D2, doc 14). Until then
 * this is the tested, family-scoped door the future route will call with the signed-in parent's
 * id; nothing reaches it from the phone today.
 *
 * Every fact comes from the website's own engines, never worked out here:
 *   - the check-up report (parentDiagnosis): the word per skill, how sure, what to work on next,
 *     likely mix-ups (never one answer or one day), skills resting where a teacher could help;
 *   - the Learning Brain (parentFractionsBrain): what the child did, what the independent answers
 *     show, and the level they allow, with what is still missing ("we don't know yet");
 *   - the teaching journeys (parentJourneys + journeyForParent, only where the TEACHING_ENGINE
 *     switch is on, never in production): plain sentences from stored decisions.
 * Codes are sent rather than the website's sentences where the website words them in its page,
 * so the phone words them the same way (doc 02 lists them).
 */
import type { Db } from "@/db/client";
import { parentDiagnosis } from "@/diagnosis/report";
import {
  MIX_UP_UNKNOWN,
  journeyFocusWords,
  journeyForParent,
} from "@/learning/engine/parent-words";
import { parentJourneys } from "@/learning/engine/store";
import { parentFractionsBrain } from "@/learning/fractions-brain";
import { mixUpForParent } from "@/i18n/parent/mix-up-wording";
import { todayInSA } from "@/lib/calendar";
import { ChildNotFoundError } from "@/lib/learners";
import { doubtedJourneys } from "@/practice/taught-skills";

const VERSION = 1;

/**
 * Everything a parent may read about one child's learning, or null when the child is not in
 * this parent's family (the same answer as a child that does not exist).
 */
export async function parentLearningInsights(
  db: Db,
  parentId: string,
  childId: string,
  opts: { allowDraftContent: boolean; teachingEngine: boolean; now?: Date },
) {
  let diagnosis;
  let brain;
  try {
    diagnosis = await parentDiagnosis(db, parentId, childId, opts);
    brain = await parentFractionsBrain(db, parentId, childId, opts);
  } catch (e) {
    if (e instanceof ChildNotFoundError) return null;
    throw e;
  }
  const child = diagnosis.child;
  const rows = opts.teachingEngine ? await parentJourneys(db, parentId, childId) : [];
  const mixUps = await db.misconception.findMany({
    where: { code: { in: rows.flatMap((r) => (r.mixUp ? [r.mixUp] : [])) } },
    select: { code: true, parentText: true, doTogether: true },
  });
  // Decision 268: a skill-gap journey is described by its skill, never by a made-up mix-up.
  const skillNames = new Map(
    (
      await db.diagnosticSkill.findMany({
        where: {
          code: { in: rows.filter((r) => !r.mixUp).map((r) => r.skillCode) },
        },
        // The active curriculum last, so its name wins; an older journey still has one.
        orderBy: { curriculumVersion: { isActive: "asc" } },
        select: { code: true, name: true },
      })
    ).map((k) => [k.code, k.name]),
  );
  const today = todayInSA(opts.now);
  const doubted = await doubtedJourneys(db, child.id, opts.now);
  return {
    version: VERSION,
    child: { id: child.id, nickname: child.nickname, gradeNumber: child.gradeNumber },
    showsDraft:
      diagnosis.topics.some((t) => t.showsDraft) || brain.topics.some((t) => t.showsDraft),
    checkups: diagnosis.topics.map((d) => ({
      topicId: d.topic.id,
      topicTitle: d.topic.title,
      overall: d.overall,
      sure: d.sure,
      checkups: { finished: d.checkups.finished, days: d.checkups.days },
      workOnNext: d.workOnNext,
      resting: d.resting,
      findings: d.findings.map((f) => ({
        code: f.code,
        status: f.status,
        name: f.name,
        parentText: mixUpForParent(f.parentText),
        doTogether: f.doTogether,
        skillNames: f.skillNames,
      })),
      // By id, as in `skills`. `apart`: goes well, but harder in a story; `notYet`: not known yet.
      wordProblems: {
        ...d.wordProblems,
        ...(d.wordProblems.apart && {
          apart: d.skills.filter((s) => d.wordProblems.apart!.includes(s.code)).map((s) => s.id),
        }),
        ...(d.wordProblems.notYet && {
          notYet: d.skills.filter((s) => d.wordProblems.notYet!.includes(s.code)).map((s) => s.id),
        }),
      },
      /** How many times the child said "not sure yet" (kept apart from wrong answers). */
      notSure: d.notSure,
      /** The child's next steps, in order, with each step's status. */
      plans: d.plans.map((p) => ({
        skillId: p.skillId,
        name: p.name,
        steps: p.steps.map((st) => ({ kind: st.kind, status: st.status })),
      })),
      skills: d.skills
        .filter((s) => s.kind === "target")
        .map((s) => ({
          skillId: s.id,
          name: s.name,
          word: s.word,
          change: s.change,
          history: s.history,
          // "Based on N answers on D days": how thin the evidence for this skill still is.
          evidence: { answers: s.evidence.answers, days: s.evidence.days },
          laterRecheck: s.laterRecheck
            ? { outcome: s.laterRecheck.outcome, due: s.laterRecheck.due }
            : null,
        })),
    })),
    learningBrain: brain.topics.map((t) => ({
      topicId: t.topic.id,
      topicTitle: t.topic.title,
      skills: t.skills.map((s) => ({
        skillId: s.skillId,
        name: s.name,
        // What the child did; what the answers show; what can fairly be said. Kept apart.
        activity: s.activity,
        evidence: s.evidence,
        understanding: s.understanding,
        next: s.next,
      })),
    })),
    journeys: rows.map((r) => {
      const m = r.mixUp ? mixUps.find((x) => x.code === r.mixUp) : undefined;
      return {
        skillCode: r.skillCode,
        /** "misconception" or "skill_gap" (no confirmed mix-up: `mixUp` is null). */
        basis: r.basis,
        mixUp: r.mixUp,
        mixUpText: journeyFocusWords(
          r.basis,
          (skillNames.get(r.skillCode) ?? r.skillCode).toLowerCase(),
          r.mixUp ? mixUpForParent(m?.parentText ?? MIX_UP_UNKNOWN) : null,
        ),
        doTogether: m?.doTogether ?? null,
        view: journeyForParent({ ...r, doubted: doubted.has(r.id) }, child.nickname, today),
      };
    }),
  };
}

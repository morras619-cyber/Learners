/** MTL1 — simple in-session support priority. Offline candidate only. No learner labels,
 * parent reporting, persistence or release. Consume trusted server-side marked observations
 * later, never client supplied pattern codes or task identity. */
import raw from "../../docs/specs/master-teaching-library/fractions.json";
import { MISCONCEPTIONS, type Misconception } from "../../src/diagnosis/generators";
// WUI5: the fraction reader is MTL-owned; no dependency on the EI3 experiments.
import { parseDraftFraction } from "./mtl-fraction";
export const library = raw.entries;
export const VERSION = raw.version;
const supportedSkills = new Set(library.flatMap((x) => x.skills));
const known = new Set<string>(MISCONCEPTIONS);
export function findLesson(id: string) {
  return library.find((x) => x.id === id) ?? null;
}
export type Observation = {
  id: string;
  skill: string;
  taskKey: string;
  format: "choice" | "constructed";
  outcome: "correct" | "incorrect" | "invalid" | "not-sure" | "unanswered";
  assistance: "none" | "hint" | "worked-example" | "answer-shown" | "unknown";
  attempt: number;
  matched: readonly Misconception[];
  sensitiveTo: readonly Misconception[];
};
const maps = (skill: string, code: Misconception) =>
  library.find((x) => x.skills.includes(skill) && x.legacyPatterns.includes(code))?.id ?? null;
/** Ordered history for ONE child; taskKey is a server-owned canonical mathematical identity,
 * shared by translations, answer orders and repeated presentations. Caller must ensure this
 * invariant before live use. No dates required. Duplicate events/items cannot inflate counts. */
export function supportPriorities(rows: readonly Observation[]) {
  const usedIds = new Set<string>(),
    seen = new Set<string>();
  const groups = new Map<
    string,
    {
      skill: string;
      id: string;
      matches: string[];
      active: string[];
      success: string[];
      choiceOnly: boolean;
      successChoiceOnly: boolean;
      historySuccess: number;
      reviewedAgain: boolean;
    }
  >();
  const exclusions: { id: string; reason: string }[] = [];
  const get = (skill: string, id: string) => {
    const k = skill + ":" + id;
    let g = groups.get(k);
    if (!g) {
      g = {
        skill,
        id,
        matches: [],
        active: [],
        success: [],
        choiceOnly: true,
        successChoiceOnly: true,
        historySuccess: 0,
        reviewedAgain: false,
      };
      groups.set(k, g);
    }
    return g;
  };
  for (const r of rows) {
    if (
      !r.id ||
      !r.taskKey ||
      !supportedSkills.has(r.skill) ||
      !Number.isSafeInteger(r.attempt) ||
      r.attempt < 1 ||
      !["choice", "constructed"].includes(r.format) ||
      !["correct", "incorrect", "invalid", "not-sure", "unanswered"].includes(r.outcome) ||
      !["none", "hint", "worked-example", "answer-shown", "unknown"].includes(r.assistance) ||
      [...r.matched, ...r.sensitiveTo].some((c) => !known.has(c)) ||
      new Set(r.matched).size !== r.matched.length ||
      new Set(r.sensitiveTo).size !== r.sensitiveTo.length ||
      r.matched.some((c) => !r.sensitiveTo.includes(c)) ||
      (r.outcome !== "incorrect" && r.matched.length)
    )
      throw Error("Invalid trusted observation");
    if (usedIds.has(r.id)) {
      exclusions.push({ id: r.id, reason: "duplicate-event" });
      continue;
    }
    usedIds.add(r.id);
    const key = r.skill + ":" + r.taskKey;
    if (seen.has(key)) {
      exclusions.push({ id: r.id, reason: "repeated-task" });
      continue;
    }
    seen.add(key);
    if (
      r.attempt !== 1 ||
      r.assistance !== "none" ||
      !["correct", "incorrect"].includes(r.outcome)
    ) {
      exclusions.push({ id: r.id, reason: "not-independent-marked-response" });
      continue;
    }
    if (r.outcome === "incorrect") {
      if (r.matched.length !== 1) {
        exclusions.push({
          id: r.id,
          reason: r.matched.length ? "ambiguous-pattern" : "unmapped-error",
        });
        continue;
      }
      const id = maps(r.skill, r.matched[0]);
      if (!id) {
        exclusions.push({ id: r.id, reason: "pattern-outside-mapped-skill" });
        continue;
      }
      const g = get(r.skill, id);
      g.matches.push(r.id);
      g.active.push(r.id);
      g.choiceOnly &&= r.format === "choice";
      g.success = [];
      g.successChoiceOnly = true;
      g.reviewedAgain = false;
    } else {
      const ids = new Set(
        r.sensitiveTo.map((c) => maps(r.skill, c)).filter((id): id is string => !!id),
      );
      for (const id of ids) {
        const g = groups.get(r.skill + ":" + id);
        if (!g || !g.active.length) continue;
        g.historySuccess++;
        g.success.push(r.id);
        g.successChoiceOnly &&= r.format === "choice";
        if (g.success.length >= (g.successChoiceOnly ? 3 : 2)) {
          g.active = [];
          g.choiceOnly = true;
          g.reviewedAgain = true;
        }
      }
    }
  }
  const findings = [...groups.values()].map((g) => {
    const status =
      g.active.length === 0
        ? "recent-success-observed"
        : g.success.length
          ? "mixed-check-again"
          : g.active.length >= (g.choiceOnly ? 3 : 2)
            ? "recurring-pattern"
            : "single-clue";
    return {
      skill: g.skill,
      struggleId: g.id,
      lessonId: findLesson(g.id)!.lessonId,
      totalMatches: g.matches.length,
      activeMatches: g.active.length,
      supportingIds: [...g.active],
      subsequentSuccessIds: [...g.success],
      status,
      confirmedCause: false,
      masteryConfirmed: false,
    };
  });
  const ranked = findings
    .filter((x) => x.status === "recurring-pattern")
    .sort(
      (a, b) =>
        b.activeMatches - a.activeMatches ||
        a.struggleId.localeCompare(b.struggleId) ||
        a.skill.localeCompare(b.skill),
    );
  const tied = ranked.length > 1 && ranked[0].activeMatches === ranked[1].activeMatches;
  return {
    version: VERSION,
    findings,
    exclusions,
    proposedSupport: tied ? null : (ranked[0] ?? null),
    nextAction: tied
      ? "choose-or-ask-one-check"
      : ranked.length
        ? "offer-targeted-lesson"
        : findings.some((f) => f.status === "single-clue" || f.status === "mixed-check-again")
          ? "offer-help-or-one-check"
          : "offer-general-help",
    lessonOnRequest: true,
    waitingDaysRequired: 0,
    parentLabelAllowed: false,
    releaseAllowed: false,
  };
}
type Task = (typeof library)[number]["guided"];
/** Prototype marking for explicit lesson examples. Unsupported formats are invalid, never
 * evidence of misunderstanding. No free-text or AI grading. */
export function markLessonTask(task: Task, rawAnswer: string, language: "en" | "af") {
  if (typeof rawAnswer !== "string" || rawAnswer.length > 64) return "invalid";
  const t = rawAnswer.trim().toLowerCase();
  if (task.format === "yes-no") {
    const yes = language === "af" ? "ja" : "yes",
      no = language === "af" ? "nee" : "no";
    if (t !== yes && t !== no) return "invalid";
    return (t === yes ? "yes" : "no") === task.answer ? "correct" : "incorrect";
  }
  if (task.format === "integer" && !/^\d{1,9}$/.test(t)) return "invalid";
  const x = parseDraftFraction(t),
    y = parseDraftFraction(task.answer);
  if (!x || !y) return "invalid";
  return x.n * y.d === y.n * x.d ? "correct" : "incorrect";
}

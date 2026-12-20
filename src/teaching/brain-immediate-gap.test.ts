/**
 * Known gap, pinned on purpose (MIF1.1 assessment review, finding 1). The live Brain
 * (src/learning/brain.ts) does not read "straight after teaching": answers given in a separate
 * practice, check-up or retest session started a minute after a lesson count as independent.
 * So an intervention's immediate check must be asked inside the teaching session
 * (intervention-record.ts, `recordedIn: "teaching-session"`). Whether the Brain should change
 * is the founder's decision (docs/open-questions.md). If the Brain changes, update this test.
 */
import { describe, expect, it } from "vitest";
import {
  familiarFlags,
  understandSkill,
  type HistoryAnswer,
  type HistorySession,
} from "@/learning/brain";

const cats = ["conceptual", "procedural", "application"] as const;

function lessonThenChecks(activity: HistoryAnswer["activity"]) {
  const answers: HistoryAnswer[] = [];
  const sessions: HistorySession[] = [];
  for (const d of [1, 3, 5]) {
    const t = (m: number) => new Date(`2026-11-0${d}T10:${String(m).padStart(2, "0")}:00+02:00`);
    sessions.push({ kind: "lesson", startedAt: t(0), completedAt: t(4) });
    for (let i = 0; i < 4; i++)
      answers.push({
        at: t(5 + i),
        activity,
        questionKey: `q-${d}-${i}`,
        form: `f${i % 3}`,
        category: cats[i % 3],
        correct: true,
        notSure: false,
        misconception: null,
        couldShow: [],
        multipleChoice: false,
        hintBefore: false,
        exampleBefore: false,
      } as HistoryAnswer);
  }
  return understandSkill(
    { answers, helpTries: [], sessions },
    familiarFlags(answers, []),
    new Date("2026-11-06T12:00:00+02:00"),
  ).understanding.level;
}

describe("known gap: the Brain does not see 'straight after teaching'", () => {
  it("separate sessions a minute after a lesson count as independent today", () => {
    expect(lessonThenChecks("independent")).toBe("can_do_alone");
  });

  it("answers recorded as guided never reach Can do it alone", () => {
    expect(lessonThenChecks("guided")).toBe("getting_it");
  });
});

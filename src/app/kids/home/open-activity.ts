import "server-only";
import { redirect } from "next/navigation";
import { getLearnerDb } from "@/db/learner-db";
import { testWithParts } from "@/exams/test-parts";
import { quietHere } from "@/learning/planner/home";
import { startPartsRound } from "@/learning/planner/study-round";
import { isQuiet, skillOf } from "@/learning/planner/plan";
import type { Candidate } from "@/learning/planner/types";
import type { TutorStep } from "@/learning/tutor";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { hasPracticeQuestions } from "@/practice/session";
import { startCheckupAction, startStepAction } from "../checkup/actions";
import { startExtraPracticeAction, startJourneyAction } from "../journey/actions";
import {
  startInvitedAction,
  startMemoryAction,
  startPracticeAction,
  startTestCheckAction,
  startWithLessonAction,
} from "../practice/actions";

type Learner = Awaited<ReturnType<typeof requireChild>>["learner"];

/**
 * Opens an activity the planner has just named, through its existing start action, with all of
 * that action's own checks (rests, open check-ups, stops, content status). Used by the home
 * board and by "Practise this" after a Pizza Shop game, so both open the same thing.
 */
export async function openActivity(learner: Learner, activity: Candidate) {
  const topicPage = `/kids/topics/${activity.topicId}`;
  // Where the Brain leads, its own step says exactly what to open (brain-v43.ts).
  if (activity.source.startsWith("brain:")) {
    const step = activity.detail as TutorStep | undefined;
    switch (step?.kind) {
      case "checkup":
        return startCheckupAction(step.topicId);
      case "journey":
        return startJourneyAction(step.topicId, step.skillId);
      case "step":
        return startStepAction(step.topicId, step.skillId, step.step);
      case "practice":
        return startExtraPracticeAction(step.topicId, step.skillId);
    }
    redirect(topicPage);
  }
  // Help on a topic begins with teaching, never with the same round again; looking back is the
  // memory challenge (FD-0098).
  // After help that went well comes an ordinary round, to see it alone (below).
  const alone = !!(activity.detail as { alone?: true } | undefined)?.alone;
  if (activity.source === "difficulty" && !alone) return startWithLessonAction(activity.topicId);
  // A few new questions: the shared skill step, or what was not right in a practice test.
  if (activity.source === "test_check" || skillOf(activity))
    return startTestCheckAction(activity.topicId);
  if (activity.source === "look_back") return startMemoryAction(activity.subjectCode);
  // A coming test of which only some parts of this topic are asked: a round on those (#176).
  const eventId = await testWithParts(getLearnerDb(), learner.id, activity);
  if (eventId) {
    const id = await startPartsRound(
      getLearnerDb(),
      learner,
      { topicId: activity.topicId, eventId },
      {
        allowDraftContent: getConfig().allowDraftContent,
        ...(isQuiet(activity) && {
          heldObjectives: await quietHere(
            getLearnerDb(),
            (await requireChild()).deviceId,
            learner,
            activity.topicId,
            { allowDraftContent: getConfig().allowDraftContent },
          ),
        }),
      },
    );
    redirect(id ? `/kids/practice/${id}` : topicPage);
  }
  if (isQuiet(activity)) return startInvitedAction(activity.topicId);
  // A class topic or a coming test: one ordinary practice round on the topic.
  if (
    await hasPracticeQuestions(
      getLearnerDb(),
      learner,
      activity.topicId,
      getConfig().allowDraftContent,
    )
  )
    return startPracticeAction(activity.topicId);
  redirect(topicPage);
}

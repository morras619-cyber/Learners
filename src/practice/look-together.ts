/**
 * "Let's look at one together": one hands-on "Show me how" lesson on a question of a topic, offered
 * after a check-up when there is no next step yet (walk review of 26 December 2026, H1). It uses the
 * draft lessons that exist already (src/practice/how-to), so only where drafts are allowed.
 *
 * It is help and nothing else: nothing is stored, marked or counted, no question of the check-up is
 * shown, and nothing is said about how the check-up went. Which kind of question it shows does not
 * depend on the child's answers.
 */
import type { Db } from "@/db/client";
import { learnerOptions } from "@/curriculum/browse";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { howToLesson, HOW_TO_KINDS } from "./how-to";
import type { HandsOn } from "./how-to/act";
import type { Rng } from "./numbers";
import { practiceQuestionWhere } from "./session";
import { generateQuestion } from "./templates";
import type { Step } from "./tutor";

export type Together = {
  prompt: string;
  steps: Step[];
  another: Step[];
  handsOn: HandsOn;
  onesHeading?: string;
};
type Learner = Parameters<typeof learnerOptions>[0] & { language: string };

/** The kinds of question with a lesson of their own; in a fractions topic only those on fractions. */
async function kinds(db: Db, learner: Learner, topicId: string) {
  const found = await db.question.findMany({
    where: {
      ...practiceQuestionWhere(learner as never, [topicId], true),
      templateKey: { in: HOW_TO_KINDS },
    },
    orderBy: { id: "asc" },
    select: { templateKey: true, params: true },
  });
  const fractions = found.filter((q) => q.templateKey!.includes("fraction"));
  return fractions.length > 0 ? fractions : found;
}

/**
 * A lesson ends with one or two steps that go back to the child's own question. Here there is no
 * question on the screen, so the lesson stops before them, when its example is worked out.
 */
export function exampleOnly(steps: Step[], own: string): Step[] {
  const back = steps.findIndex(
    ({ scene }) => scene.kind === "lines" && scene.lines[0]?.[0]?.text === own,
  );
  return steps.slice(0, back > 0 ? back : -1);
}

export async function canLookTogether(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: { drafts: boolean },
) {
  return opts.drafts && (await kinds(db, learner, topicId)).length > 0;
}

export async function lookTogether(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: { drafts: boolean; rng?: Rng },
): Promise<Together | null> {
  if (!opts.drafts) return null;
  const rng = opts.rng ?? Math.random;
  const questions = await kinds(db, learner, topicId);
  const m = messagesFor(learner.language);
  const h = howToMessagesFor(learner.language);
  const grade = learner.gradeNumber;
  // A few kinds of sum have no lesson of their own yet: then another question is tried.
  for (let i = 0; i < 40 && questions.length > 0; i++) {
    const { templateKey, params } = questions[Math.floor(rng() * questions.length)];
    const q = generateQuestion(templateKey!, params, rng, m);
    const lesson = howToLesson(templateKey!, {
      own: {
        prompt: q.prompt,
        choices: "choices" in q ? q.choices : undefined,
        answer: String(q.answer),
        says: [],
      },
      params,
      grade,
      rng,
      m,
      h,
    });
    if (!lesson) continue;
    return {
      prompt: lesson.prompt,
      steps: exampleOnly(lesson.steps, q.prompt),
      another: exampleOnly(lesson.another, q.prompt),
      // No answer to give away: every question in the example may be asked.
      handsOn: { grade, ask: true },
      ...(grade <= 3 ? { onesHeading: h.onesLetter } : {}),
    };
  }
  return null;
}

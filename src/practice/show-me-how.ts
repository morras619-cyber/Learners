/**
 * The one door to "Show me how" for the website and the phone. It first asks session.ts for the
 * example exactly as before: that checks the round belongs to this child, refuses rounds without
 * hints, and records that the child had help (so the answer counts as supported). Only then, and
 * only where draft content may be shown, a draft lesson that teaches how takes its place
 * (src/practice/how-to). Marking, evidence and stored questions are untouched.
 */
import type { Db } from "@/db/client";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import type { Facts } from "./template-kit";
import { howToLesson } from "./how-to";
import type { Rng } from "./numbers";
import { tutorExample } from "./session";
import type { Step } from "./tutor";

export type Example = { prompt: string; steps: Step[]; another?: Step[] };

type Shown = { prompt?: string; choices?: string[]; answer?: string; facts?: Facts };
type Plan = {
  items: (Shown & { questionId: string; variants?: Shown[]; level?: number })[];
  language?: string;
  pending?: { index: number; step: string };
};

export async function showMeHow(
  db: Db,
  learnerId: string,
  sessionId: string,
  opts: { drafts: boolean; rng?: Rng },
): Promise<Example | null> {
  const rng = opts.rng ?? Math.random;
  const example = await tutorExample(db, learnerId, sessionId, rng);
  if (!example || !opts.drafts) return example;
  // Scoped by the child again: this query never trusts the one above.
  const s = await db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId, kind: "practice" },
    select: { plan: true, _count: { select: { attempts: true } } },
  });
  if (!s) return example;
  const plan = s.plan as unknown as Plan;
  const slot = plan.items[plan.pending?.step === "again" ? plan.pending.index : s._count.attempts];
  const own = slot?.variants ? slot.variants[(slot.level ?? 1) - 1] : slot;
  if (!own?.prompt || own.answer === undefined) return example;
  const question = await db.question.findUnique({
    where: { id: slot.questionId },
    select: { templateKey: true, params: true },
  });
  if (!question?.templateKey) return example;
  const lesson = howToLesson(question.templateKey, {
    own: {
      prompt: own.prompt,
      choices: own.choices,
      answer: own.answer,
      says: own.facts?.kind === "steps" ? own.facts.steps.map((x) => x.say) : [],
    },
    params: question.params,
    rng,
    m: messagesFor(plan.language),
    h: howToMessagesFor(plan.language),
  });
  return lesson ? { prompt: lesson.prompt, steps: lesson.steps, another: lesson.another } : example;
}

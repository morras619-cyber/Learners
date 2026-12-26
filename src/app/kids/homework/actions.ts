"use server";

import { notFound } from "next/navigation";
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import {
  doExampleFor,
  freshFor,
  lessonFor,
  markFor,
  practiceTopic,
  readSum,
  type DoExampleResult,
  type FreshResult,
  type MarkResult,
  type ReadResult,
} from "@/homework/child";
import { openDoor } from "@/homework/open-check";
import { MAX_INPUT } from "@/homework/read";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";

/**
 * The Homework Helper (LE6): only with the intelligent homepage switch. Nothing the child types is
 * stored or logged. The right answer never leaves the server.
 */
function open() {
  const { intelligentHome, allowDraftContent } = getConfig();
  // The methods are drafts until a teacher has reviewed them, like all draft content.
  if (!intelligentHome || !allowDraftContent) notFound();
  return { allowDraftContent };
}
// One character more than the limit, so a sum that is too long gets its own kind message.
const SumText = z.string().transform((s) => s.slice(0, MAX_INPUT + 1));
const Answer = z.object({
  sum: SumText,
  answer: z.string().max(24),
  tries: z.number().int().min(0).max(99),
});

export async function readSumAction(input: string): Promise<ReadResult> {
  const { learner } = await requireChild();
  const opts = open();
  const sum = SumText.safeParse(input);
  return sum.success
    ? readSum(getLearnerDb(), learner, sum.data, opts)
    : { ok: false, why: "not_maths" };
}

export async function exampleAction(input: string): Promise<DoExampleResult> {
  const { learner } = await requireChild();
  const opts = open();
  const sum = SumText.safeParse(input);
  return sum.success
    ? doExampleFor(getLearnerDb(), learner, sum.data, { ...opts, rng: Math.random })
    : { ok: false, why: "not_maths" };
}

export async function answerAction(input: z.infer<typeof Answer>): Promise<MarkResult> {
  const { learner } = await requireChild();
  const opts = open();
  const parsed = Answer.safeParse(input);
  return parsed.success
    ? markFor(getLearnerDb(), learner, parsed.data, opts)
    : { ok: false, why: "not_maths" };
}

const Fresh = z.object({ sum: SumText, seen: z.array(z.string().max(300)).max(50) });
/** After help: a fresh sum of the same kind, done alone (LE6.17). Marked by answerAction. */
export async function freshAction(input: z.infer<typeof Fresh>): Promise<FreshResult> {
  const { learner } = await requireChild();
  const opts = open();
  const parsed = Fresh.safeParse(input);
  return parsed.success
    ? freshFor(getLearnerDb(), learner, parsed.data, { ...opts, rng: Math.random })
    : null;
}

export async function practiceTopicAction(input: string) {
  const { learner, deviceId } = await requireChild();
  const opts = open();
  const sum = SumText.safeParse(input);
  return sum.success
    ? practiceTopic(getLearnerDb(), learner, sum.data, { ...opts, deviceId })
    : null;
}

/** The app's own lesson for this kind of sum, if the child's plan has it next (LE6.12). */
export async function lessonAction(input: string) {
  const { learner } = await requireChild();
  const opts = open();
  const sum = SumText.safeParse(input);
  return sum.success ? lessonFor(getLearnerDb(), learner, sum.data, opts) : null;
}

/** What the child still has open to do alone, and the button back to it (null: it cannot open now). */
export async function openDoorAction() {
  const { learner } = await requireChild();
  const door = await openDoor(getLearnerDb(), learner, open());
  return door && { say: door.say, label: door.label, href: door.href };
}

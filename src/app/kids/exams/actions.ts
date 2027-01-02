"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { startAnother, startChosen } from "@/exams/centre";
import { startExam } from "@/exams/practice-exam";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";

const Code = z.string().regex(/^[A-Z0-9_-]{1,20}$/i);
const Topics = z.array(z.uuid()).max(60);

/** The Exam Centre exists only with the intelligent homepage switch (off by default). */
function options() {
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) notFound();
  return { allowDraftContent };
}

/** Start a practice test on the topics the child ticked. The server checks every one again. */
export async function startChosenTestAction(subjectCode: string, form: FormData) {
  const { learner } = await requireChild();
  const opts = options();
  const code = Code.safeParse(subjectCode);
  if (!code.success) notFound();
  const page = `/kids/exams/${code.data}`;
  const topicIds = Topics.safeParse(form.getAll("topic"));
  if (!topicIds.success) notFound();
  if (topicIds.data.length === 0) redirect(`${page}?note=pick`);
  const r = await startChosen(
    getLearnerDb(),
    learner,
    { subjectCode: code.data, topicIds: topicIds.data },
    opts,
  );
  redirect(r.ok ? `/kids/test/${r.testId}` : `${page}?note=other`);
}

/** Open the practice exam the child chose on its start page. The server works everything out again. */
export async function startExamAction(subjectCode: string, term: number) {
  const { learner } = await requireChild();
  const opts = options();
  const code = Code.safeParse(subjectCode);
  if (!code.success || !Number.isInteger(term)) notFound();
  const testId = await startExam(getLearnerDb(), learner, code.data, term, opts);
  redirect(testId ? `/kids/test/${testId}` : `/kids/exams/${code.data}/${term}`);
}

/** Try another test on the same topics as one of the child's own Exam Centre tests. */
export async function anotherChosenTestAction(testId: string) {
  const { learner } = await requireChild();
  const opts = options();
  if (typeof testId !== "string" || testId.length > 64) notFound();
  const r = await startAnother(getLearnerDb(), learner, testId, opts);
  if (!r) notFound();
  redirect(r.ok ? `/kids/test/${r.testId}` : `/kids/exams/${r.subjectCode}?note=other`);
}

"use server";

import "@/practice/fair-draw";
import { notFound, redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { checkTestAnswer, deletePracticeTest } from "@/exams/practice-test";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";

/** Delete one practice test and its answers. Only for the parent's own child. */
export async function deleteTestAction(childId: string, testId: string) {
  const parent = await requireParent();
  const ok = await deletePracticeTest(getDb(), parent.userId, childId, testId).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  if (!ok) notFound();
  redirect(`/account/children/${childId}/tests?notice=deleted`);
}

/**
 * The parent marks one written answer by ticking the marking guide's points (Stage 46). Only
 * the parent's own child's finished test, only written answers; checked again on the server.
 */
export async function checkAnswerAction(
  childId: string,
  testId: string,
  index: number,
  form: FormData,
) {
  const parent = await requireParent();
  const ticked = form
    .getAll("point")
    .slice(0, 10)
    .map((v) => (typeof v === "string" && /^\d$/.test(v) ? Number(v) : -1));
  const r = await checkTestAnswer(getDb(), parent.userId, { childId, testId, index, ticked }).catch(
    (e) => {
      if (e instanceof ChildNotFoundError) notFound();
      throw e;
    },
  );
  if (!r.ok && r.reason !== "bad_points") notFound();
  // `q`: the card the parent was on, opened again; the anchor does the same without JavaScript.
  redirect(
    `/account/children/${childId}/tests/${testId}?notice=${r.ok ? "checked" : "bad"}&q=${index + 1}#answer-${index + 1}`,
  );
}

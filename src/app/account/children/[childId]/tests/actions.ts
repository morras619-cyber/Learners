"use server";

import { notFound, redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { deletePracticeTest } from "@/exams/practice-test";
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

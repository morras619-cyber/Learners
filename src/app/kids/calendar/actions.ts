"use server";

import { redirect } from "next/navigation";
import { getLearnerDb } from "@/db/learner-db";
import { setDoneByChild } from "@/lib/calendar";
import { requireChild } from "@/lib/child-session";

/** The child ticks their own homework or project; anything else is quietly ignored. */
export async function childDoneAction(eventId: string, done: boolean, back: string) {
  const { learner } = await requireChild();
  await setDoneByChild(getLearnerDb(), learner.id, eventId, done);
  // Only our own calendar or home screen.
  redirect(
    /^\/kids\/(calendar(\?week=\d{4}-\d{2}-\d{2})?|home)$/.test(back) ? back : "/kids/calendar",
  );
}

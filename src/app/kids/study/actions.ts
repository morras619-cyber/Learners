"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { markBookDayDone } from "@/lib/study";

/** "I did it" on a school-book day: only the child's own plan, only today. */
export async function bookDayDoneAction() {
  const { learner } = await requireChild();
  await markBookDayDone(getDb(), learner, { allowDraftContent: getConfig().allowDraftContent });
  redirect("/kids/study");
}

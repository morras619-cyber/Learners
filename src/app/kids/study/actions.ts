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
  // Where the session is shown: in My Calendar with the intelligent homepage (LE5.02).
  redirect(getConfig().intelligentHome ? "/kids/calendar#study" : "/kids/study");
}

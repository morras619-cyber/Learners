"use server";

import "@/practice/fair-draw";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";
import { AvailabilitySchema, saveAvailability, setStudyDay } from "@/lib/study";

export type StudyTimesState = { saved?: boolean; error?: string } | undefined;

/** Every action checks the signed-in parent; the study module only touches their children. */
export async function saveStudyTimesAction(
  childId: string,
  _prev: StudyTimesState,
  form: FormData,
): Promise<StudyTimesState> {
  const parent = await requireParent();
  const input = {
    weekdays: form.getAll("weekdays").map(String),
    minutes: String(form.get("minutes") ?? ""),
    busyDaysOff: form.get("busyDaysOff") === "on",
  };
  const parsed = AvailabilitySchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  try {
    await saveAvailability(getDb(), parent.userId, childId, parsed.data);
  } catch (e) {
    if (e instanceof ChildNotFoundError) return { error: "Child not found." };
    throw e;
  }
  return { saved: true };
}

export async function studyDayAction(
  childId: string,
  change: "skip" | "extra",
  on: boolean,
  form: FormData,
) {
  const parent = await requireParent();
  const day = String(form.get("day") ?? "");
  const ok = await setStudyDay(getDb(), parent.userId, childId, day, change, on).catch((e) => {
    if (e instanceof ChildNotFoundError) return false;
    throw e;
  });
  const notice = !ok
    ? "bad_day"
    : change === "skip"
      ? on
        ? "skipped"
        : "unskipped"
      : on
        ? "added"
        : "removed";
  redirect(`/account/calendar/plan/${childId}?notice=${notice}`);
}

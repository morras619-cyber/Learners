"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db/client";
import { toLanguage } from "@/i18n/languages";
import { pretendDayPassedByParent, previewDayShiftOn } from "@/learning/engine/preview-day";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";

/**
 * Temporary test environment only: "pretend a day has passed" for one of the signed-in parent's
 * own made-up children (preview-day.ts). Another family's child, or any other setting: not found.
 */
export async function parentPretendDayPassedAction(childId: string, language?: unknown) {
  const parent = await requireParent();
  const id = z.uuid().safeParse(childId);
  if (!previewDayShiftOn() || !id.success) notFound();
  await pretendDayPassedByParent(getDb(), parent.userId, id.data).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  redirect(
    `/account/children/${id.data}/learning${toLanguage(language) === "af" ? "?lang=af" : ""}`,
  );
}

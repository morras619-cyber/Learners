"use server";

import { getDb } from "@/db/client";
import { saveClassTopicChoices } from "@/lib/class-topics";
import { getConfig } from "@/lib/config";
import { requireParent } from "@/lib/session";

export type ClassTopicsState = { saved?: boolean; error?: string } | undefined;

export async function saveClassTopicsAction(
  childId: string,
  _prev: ClassTopicsState,
  form: FormData,
): Promise<ClassTopicsState> {
  const parent = await requireParent();
  const choices: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (key.startsWith("subject:")) choices[key.slice("subject:".length)] = String(value);
  }
  // Scoped to this parent's own children; only the child's own subjects and topics are accepted.
  const ok = await saveClassTopicChoices(
    getDb(),
    parent.userId,
    childId,
    choices,
    getConfig().allowDraftContent,
  ).catch(() => false);
  return ok ? { saved: true } : { error: "Something went wrong. Please try again." };
}

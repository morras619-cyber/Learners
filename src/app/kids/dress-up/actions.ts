"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { chooseOutfit, LockedItemError } from "@/lib/choose-outfit";

/** The signed-in child changes their own animal's outfit (only unlocked items). */
export async function chooseOutfitAction(form: FormData) {
  const { learner } = await requireChild();
  try {
    await chooseOutfit(getDb(), learner.id, {
      hat: form.get("hat"),
      background: form.get("background"),
    });
  } catch (e) {
    // Locked or unknown items are simply ignored: the screen only offers unlocked ones.
    if (!(e instanceof LockedItemError) && !(e instanceof z.ZodError)) throw e;
  }
  revalidatePath("/kids/dress-up");
}

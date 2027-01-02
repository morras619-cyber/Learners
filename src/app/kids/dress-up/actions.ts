"use server";

import "@/practice/fair-draw";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { rewardsHidden } from "@/lib/calm-rewards";
import { requireChild } from "@/lib/child-session";
import { chooseOutfit, LockedItemError } from "@/lib/choose-outfit";

/** The signed-in child changes their own animal's outfit (only unlocked items); the animal cheers. */
export async function chooseOutfitAction(form: FormData) {
  const { learner } = await requireChild();
  if (rewardsHidden()) redirect("/kids/home");
  try {
    await chooseOutfit(getLearnerDb(), learner.id, {
      hat: form.get("hat"),
      background: form.get("background"),
    });
  } catch (e) {
    // Locked or unknown items are simply ignored: the screen only offers unlocked ones.
    if (!(e instanceof LockedItemError) && !(e instanceof z.ZodError)) throw e;
    revalidatePath("/kids/dress-up");
    return;
  }
  revalidatePath("/kids/dress-up");
  redirect("/kids/dress-up?changed=1");
}

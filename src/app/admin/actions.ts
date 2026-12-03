"use server";

import { refresh, revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { changeContentStatus, StatusChangeSchema } from "@/curriculum/status";
import { requireAdmin } from "@/lib/session";

export async function changeStatusAction(form: FormData) {
  const admin = await requireAdmin();
  const change = StatusChangeSchema.parse({
    type: form.get("type"),
    id: form.get("id"),
    to: form.get("to"),
  });
  // changeContentStatus checks the admin role again and refuses invalid status changes.
  await changeContentStatus(getDb(), admin.userId, change);
  // Show the new status on this page, and don't let the overview show an old one.
  revalidatePath("/admin", "layout");
  refresh();
}

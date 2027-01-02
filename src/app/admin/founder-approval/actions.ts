"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { applyFounderApproval, ConfirmationError } from "@/curriculum/approval";
import { requireAdmin } from "@/lib/session";

/** The founder's one button: approve every item not on the hold list (src/curriculum/approval.ts). */
export async function founderApprovalAction(form: FormData) {
  const admin = await requireAdmin();
  const confirm = String(form.get("confirm") ?? "");
  let approved = 0;
  try {
    // applyFounderApproval checks the admin role and two-step login again, in the database.
    approved = (await applyFounderApproval(getDb(), admin.userId, { confirm })).approved;
  } catch (e) {
    if (e instanceof ConfirmationError) redirect("/admin/founder-approval?error=confirm");
    throw e;
  }
  revalidatePath("/admin", "layout");
  redirect(`/admin/founder-approval?done=${approved}`);
}

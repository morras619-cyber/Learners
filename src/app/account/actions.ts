"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db/client";
import { getAuth } from "@/lib/auth";
import { giveAccountConsent, hasCurrentConsent, withdrawAccountConsent } from "@/lib/consent";
import { requireSignedIn } from "@/lib/session";

export async function logoutAction() {
  await getAuth().api.signOut({ headers: await headers() });
  redirect("/login?notice=logged_out");
}

export async function withdrawConsentAction() {
  const parent = await requireSignedIn();
  await withdrawAccountConsent(getDb(), parent.userId);
  await getAuth().api.signOut({ headers: await headers() });
  redirect("/login?notice=withdrawn");
}

const AcceptSchema = z.object({ acceptTerms: z.literal("on"), acceptPrivacy: z.literal("on") });

export async function acceptConsentAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const parent = await requireSignedIn();
  const parsed = AcceptSchema.safeParse({
    acceptTerms: formData.get("acceptTerms"),
    acceptPrivacy: formData.get("acceptPrivacy"),
  });
  if (!parsed.success) {
    return { error: "Please tick both boxes to agree to the Terms and the Privacy Notice." };
  }
  const db = getDb();
  if (!(await hasCurrentConsent(db, parent.userId))) {
    await giveAccountConsent(db, parent.userId);
  }
  redirect("/account");
}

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

export type DeleteAccountState = { message?: string } | undefined;

const DeleteAccountSchema = z.object({
  password: z.string().min(1).max(128),
  understand: z.literal("on"),
});

export async function deleteAccountAction(
  _prev: DeleteAccountState,
  form: FormData,
): Promise<DeleteAccountState> {
  await requireSignedIn();
  const parsed = DeleteAccountSchema.safeParse({
    password: form.get("password"),
    understand: form.get("understand"),
  });
  if (!parsed.success) {
    return { message: "Please type your password and tick the box to confirm." };
  }
  try {
    // The login library checks the password, then deletes the account; our hook first
    // deletes the children only this parent looks after (see src/lib/account-deletion.ts).
    await getAuth().api.deleteUser({
      body: { password: parsed.data.password },
      headers: await headers(),
    });
  } catch (e) {
    const status = (e as { statusCode?: number; status?: number | string }).statusCode;
    if (status === 429)
      return { message: "Too many tries. Please wait 15 minutes. Nothing was deleted." };
    return { message: "That password is not right. Nothing was deleted." };
  }
  redirect("/login?notice=account_deleted");
}

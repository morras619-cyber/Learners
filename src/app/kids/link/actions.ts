"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { clearChildCookie, getChildToken, setDeviceCookie } from "@/lib/child-session";
import { endLearnerSession } from "@/lib/family-device";
import { redeemLinkCode } from "@/lib/phone-link";

export type LinkState = { message?: "badCode" | "busy"; typed?: string } | undefined;

/** The child's phone uses a code from the parent's phone (Stage 41). */
export async function linkPhoneAction(_prev: LinkState, form: FormData): Promise<LinkState> {
  const typed = String(form.get("code") ?? "").slice(0, 20);
  const db = getDb();
  const result = await redeemLinkCode(db, typed);
  if (!result.ok) return { message: result.reason === "busy" ? "busy" : "badCode", typed };
  // A child still logged in on this phone (from an earlier link) is logged out first.
  await endLearnerSession(db, await getChildToken());
  await clearChildCookie();
  await setDeviceCookie(result.token);
  redirect("/kids");
}

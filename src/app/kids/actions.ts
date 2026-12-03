"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db/client";
import {
  clearChildCookie,
  getChildToken,
  getDeviceToken,
  setChildCookie,
} from "@/lib/child-session";
import { childLogin, endLearnerSession } from "@/lib/family-device";

export type PinState = { message?: string; locked?: boolean } | undefined;

export async function pinLoginAction(
  childId: string,
  _prev: PinState,
  form: FormData,
): Promise<PinState> {
  const pin = z.string().max(10).safeParse(form.get("pin"));
  const result = await childLogin(getDb(), await getDeviceToken(), childId, pin.data ?? "");
  if (result.ok) {
    await setChildCookie(result.sessionToken, result.expiresAt);
    redirect("/kids/home");
  }
  if (result.reason === "not_found") redirect("/kids");
  if (result.reason === "locked") {
    return {
      locked: true,
      message: "Too many tries. Ask a grown-up for help, or wait 15 minutes.",
    };
  }
  if (result.reason === "device_busy") {
    return { message: "Lots of tries on this phone. Please wait 15 minutes, or ask a grown-up." };
  }
  return { message: "Not quite. Try again." };
}

export async function switchChildAction() {
  await endLearnerSession(getDb(), await getChildToken());
  await clearChildCookie();
  redirect("/kids");
}

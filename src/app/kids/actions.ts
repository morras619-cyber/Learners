"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { getLearnerDb } from "@/db/learner-db";
import {
  clearChildCookie,
  getChildToken,
  getDeviceToken,
  setChildCookie,
} from "@/lib/child-session";
import { childLogin, endLearnerSession } from "@/lib/family-device";
import { getConfig } from "@/lib/config";
import { PinSchema } from "@/lib/pin";
import { previewErrorText } from "@/components/PreviewError";

/** `message` names the words to show (in the child's language, see src/i18n and pin-words.ts). */
export type PinState =
  | {
      message?: "pinWrong" | "pinDeviceBusy" | "lastTry";
      /** Outside production only: a server error's message, for testers (never in production). */
      previewError?: string;
    }
  | undefined;

export async function pinLoginAction(
  childId: string,
  _prev: PinState,
  form: FormData,
): Promise<PinState> {
  try {
    return await pinLogin(childId, form);
  } catch (err) {
    unstable_rethrow(err); // the redirects below are not errors
    if (getConfig().isProduction) throw err;
    console.error(err);
    return { previewError: previewErrorText(err) };
  }
}

async function pinLogin(childId: string, form: FormData): Promise<PinState> {
  // Not four numbers: it cannot be the PIN, so it does not use up a try (as on the phone).
  const pin = PinSchema.safeParse(form.get("pin"));
  if (!pin.success) return { message: "pinWrong" };
  const result = await childLogin(getLearnerDb(), await getDeviceToken(), childId, pin.data);
  if (result.ok) {
    await setChildCookie(result.sessionToken, result.expiresAt);
    redirect("/kids/home");
  }
  if (result.reason === "not_found") redirect("/kids");
  if (result.reason === "locked") {
    // The page says for how long, by the server's clock.
    revalidatePath(`/kids/${childId}`);
    return {};
  }
  if (result.reason === "device_busy") {
    return { message: "pinDeviceBusy" };
  }
  return { message: result.triesLeft === 1 ? "lastTry" : "pinWrong" };
}

export async function switchChildAction() {
  await endLearnerSession(getLearnerDb(), await getChildToken());
  await clearChildCookie();
  redirect("/kids");
}

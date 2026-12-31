"use server";

import { headers } from "next/headers";
import { refresh } from "next/cache";
import { getDb } from "@/db/client";
import { audit } from "@/lib/audit";
import { getAuth } from "@/lib/auth";
import { getConfig } from "@/lib/config";
import { parentAreaOn } from "@/lib/mobile-parent-api";
import { approveParentPhone, parentPhoneWaiting } from "@/lib/parent-phone";
import { endAllParentPhones } from "@/lib/parent-phone-end";
import { requireParent } from "@/lib/session";

export type PhoneSignInState =
  | { problem: "gone" | "wrong" | "tooMany"; code?: undefined }
  | { problem?: undefined; code: string; loggedOut: boolean }
  | undefined;

/** #83: the parent's password, every time, then the code to type in the app. */
export async function showPhoneCodeAction(
  request: string,
  _prev: PhoneSignInState,
  form: FormData,
): Promise<PhoneSignInState> {
  const parent = await requireParent();
  const db = getDb();
  if (!parentAreaOn() || !(await parentPhoneWaiting(db, request))) return { problem: "gone" };
  const password = form.get("password");
  if (typeof password !== "string" || !password || password.length > 128)
    return { problem: "wrong" };
  try {
    // The login library checks it, with its own limit per parent and its audit line (auth.ts).
    await getAuth().api.verifyPassword({ body: { password }, headers: await headers() });
  } catch (e) {
    return { problem: (e as { statusCode?: number }).statusCode === 429 ? "tooMany" : "wrong" };
  }
  const code = await approveParentPhone(db, getConfig(), parent.userId, request);
  if (!code) return { problem: "gone" };
  if (form.get("stay") === "on") return { code, loggedOut: false };
  // The browser of a phone a child may use too must not stay logged in. The row itself goes, not
  // the cookie: changing the cookie here would reload the page and take the code away.
  const own = await getAuth().api.getSession({ headers: await headers() });
  if (own) {
    await db.session.deleteMany({ where: { id: own.session.id } });
    await audit(db, {
      action: "auth.logout",
      actorType: "parent",
      actorUserId: parent.userId,
      targetType: "session",
      targetId: own.session.id,
    });
  }
  return { code, loggedOut: true };
}

/** Closes the parent area on every phone of this parent. */
export async function closeParentPhonesAction() {
  const parent = await requireParent();
  await endAllParentPhones(getDb(), parent.userId);
  refresh();
}

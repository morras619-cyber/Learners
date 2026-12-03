/**
 * Cookies for family devices and children's sessions (server only). Both are HttpOnly
 * (page scripts cannot read them), SameSite=Lax, and Secure on https.
 */
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { getConfig } from "./config";
import { DEVICE_COOKIE_DAYS, findLearnerSession } from "./family-device";

export const DEVICE_COOKIE = "learners.family_device";
export const CHILD_COOKIE = "learners.child_session";

const baseOptions = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: getConfig().appUrl.startsWith("https://"),
  path: "/",
});

export async function setDeviceCookie(token: string) {
  (await cookies()).set(DEVICE_COOKIE, token, {
    ...baseOptions(),
    maxAge: DEVICE_COOKIE_DAYS * 24 * 3600,
  });
}

export async function getDeviceToken() {
  return (await cookies()).get(DEVICE_COOKIE)?.value;
}

export async function setChildCookie(token: string, expiresAt: Date) {
  (await cookies()).set(CHILD_COOKIE, token, { ...baseOptions(), expires: expiresAt });
}

export async function getChildToken() {
  return (await cookies()).get(CHILD_COOKIE)?.value;
}

export async function clearChildCookie() {
  (await cookies()).delete(CHILD_COOKIE);
}

/** The signed-in child, or back to the "Who is learning?" screen. */
export async function requireChild() {
  const session = await findLearnerSession(getDb(), await getChildToken());
  if (!session) redirect("/kids");
  return session;
}

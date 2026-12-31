/**
 * The ONE place pages and server actions find out who is signed in (data access layer).
 * Every page or action that touches account data calls one of these, on the server.
 */
import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { getAuth } from "./auth";
import { getConfig } from "./config";
import { hasCurrentConsent } from "./consent";
import { loginRefused } from "./preview-access";

export type ParentSession = {
  userId: string;
  email: string;
  role: "parent" | "admin";
  twoFactorEnabled: boolean;
};

export async function getParentSession(): Promise<ParentSession | null> {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  // Also somebody who was logged in with a published demo login before it was refused (#113).
  if (loginRefused(getConfig(), session.user.email)) return null;
  const role = (session.user as { role?: string }).role === "admin" ? "admin" : "parent";
  const twoFactorEnabled =
    (session.user as { twoFactorEnabled?: boolean }).twoFactorEnabled === true;
  return { userId: session.user.id, email: session.user.email, role, twoFactorEnabled };
}

/** Signed in, but consent not checked (used by the consent page itself). */
export async function requireSignedIn(): Promise<ParentSession> {
  const s = await getParentSession();
  if (!s) redirect("/login");
  return s;
}

/** Signed in AND has agreed to the current Terms and Privacy Notice. */
export async function requireParent(): Promise<ParentSession> {
  const s = await requireSignedIn();
  if (!(await hasCurrentConsent(getDb(), s.userId))) redirect("/consent");
  return s;
}

/** An admin, whether or not two-step login is set up yet (only for the set-up page). */
export async function requireAdminRole(): Promise<ParentSession> {
  const s = await requireParent();
  if (s.role !== "admin") notFound();
  return s;
}

/**
 * Signed in, consent current, an admin AND two-step login set up. Anyone else gets "not
 * found"; an admin without two-step login is sent to set it up first.
 */
export async function requireAdmin(): Promise<ParentSession> {
  const s = await requireAdminRole();
  if (!s.twoFactorEnabled) redirect("/admin/two-step");
  return s;
}

/**
 * The ONE place pages and server actions find out who is signed in (data access layer).
 * Every page or action that touches account data calls one of these, on the server.
 */
import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { getAuth } from "./auth";
import { hasCurrentConsent } from "./consent";

export type ParentSession = { userId: string; email: string; role: "parent" | "admin" };

export async function getParentSession(): Promise<ParentSession | null> {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  const role = (session.user as { role?: string }).role === "admin" ? "admin" : "parent";
  return { userId: session.user.id, email: session.user.email, role };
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

/** Signed in, consent current, AND an admin. Anyone else gets "not found". */
export async function requireAdmin(): Promise<ParentSession> {
  const s = await requireParent();
  if (s.role !== "admin") notFound();
  return s;
}

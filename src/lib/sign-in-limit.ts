/**
 * A limit on guessing one parent's password (#129, founder decision FD-0096).
 *
 * The login library limits each visitor address. Someone who guesses from many addresses at once
 * passes that, so wrong passwords are also counted per email address, from everywhere together.
 *
 * - The answer is the same whether or not the email has an account.
 * - A stranger must not be able to shut a parent out. After a right password the browser gets a
 *   signed "known browser" cookie, and from then on it has its own count for that account. The
 *   cookie lets nobody in: the password is still needed.
 * - On a new phone, while someone else is guessing, "Forgot password?" starts the count again.
 * - The count ends by itself after 15 minutes. Nothing here can lock an account for good.
 * - No email is sent about it (someone could use that to flood an inbox); it is in the audit log.
 */
import { createHmac, randomUUID } from "node:crypto";
import type { Db } from "@/db/client";
import { clearRateLimit, hitRateLimit, LIMITS, refundRateLimit } from "./rate-limit";

export const KNOWN_BROWSER_COOKIE = "learners.known_browser";
export const KNOWN_BROWSER_DAYS = 180;

/** A one-way code of the email address, only computable with the server's own secret. */
const accountCode = (secret: string, email: string) =>
  createHmac("sha256", secret).update(`sign-in:${email.trim().toLowerCase()}`).digest("hex");

/** The value for the cookie of a browser that has just given the right password. */
export const knownBrowser = (secret: string, email: string) =>
  `${accountCode(secret, email)}.${randomUUID()}`;

/** Which count a try belongs to: this browser's own, or the one everybody else shares. */
export function signInKey(secret: string, email: string, cookie: string | null | undefined) {
  const account = accountCode(secret, email);
  const [forAccount, browser] = (cookie ?? "").split(".");
  return forAccount === account && browser ? `signin:known:${browser}` : `signin:${account}`;
}

/** Counted BEFORE the password is looked at, so guesses at the same moment cannot slip past. */
export const takeSignInTry = (db: Db, key: string, now: Date) =>
  hitRateLimit(db, key, LIMITS.signInPerAccount, now);

/** The password was right: that was no guess. */
export const giveBackSignInTry = (db: Db, key: string, now: Date) =>
  refundRateLimit(db, key, LIMITS.signInPerAccount, now);

/** A new password was chosen through the emailed link: the parent can log in at once. */
export const clearSignInTries = (db: Db, secret: string, email: string) =>
  clearRateLimit(db, signInKey(secret, email, null));

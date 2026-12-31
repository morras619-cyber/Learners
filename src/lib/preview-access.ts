/**
 * The hosted preview is for made-up families only (founder decision #113, SEC-24). A second lock
 * behind the hosting's own sign-in, which is what keeps strangers out:
 * - signing up works only with a reserved made-up address (example.com and the like). A real
 *   parent's address is refused before anything is stored;
 * - the two demo logins, whose passwords are published in this public repository, are refused.
 *   The founder's own test family is not touched. The temporary GitHub test environment, which has
 *   its own password gate and its own throwaway database, keeps them;
 * - search engines are asked to stay away (not an access control).
 * No change to production, local development or the automated tests.
 */
import type { AppConfig } from "./config";

const MADE_UP = /@([a-z0-9-]+\.)*(example\.(com|org|net)|[a-z0-9-]+\.test)$/;

/** An address in a domain reserved for examples: it can never be a real person's. */
export const madeUpEmail = (email: string) => MADE_UP.test(email.trim().toLowerCase());

/** The published demo logins (src/db/seed.ts; a test keeps the two lists the same). */
const PUBLISHED_LOGINS = ["demo.parent@example.com", "demo.admin@example.com"];

type Env = Pick<AppConfig, "appEnv" | "previewDayShift">;

export const madeUpOnly = (cfg: Env) => cfg.appEnv === "preview";

export const signUpRefused = (cfg: Env, email: unknown) =>
  madeUpOnly(cfg) && !(typeof email === "string" && madeUpEmail(email));

export const loginRefused = (cfg: Env, email: unknown) =>
  madeUpOnly(cfg) &&
  !cfg.previewDayShift &&
  typeof email === "string" &&
  PUBLISHED_LOGINS.includes(email.trim().toLowerCase());

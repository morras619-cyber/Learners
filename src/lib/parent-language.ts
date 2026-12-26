/**
 * LE8.25: the language of the parent's own pages (server only). The parent's choice is kept in one
 * plain cookie on that phone or computer: "en" or "af", nothing else, nothing in the database.
 * With INTELLIGENT_HOME off the cookie is never read, so every page is in English unless a page's own
 * `?lang=af` asks otherwise ("What Wraggies knows", FD-0086).
 */
import "server-only";
import { cookies } from "next/headers";
import { toLanguage, type Language } from "@/i18n/languages";
import { getConfig } from "./config";

export const PARENT_LANGUAGE_COOKIE = "learners.parent_language";
const DAYS = 365;

/** `asked`: a page's own `?lang=`, which wins for that page. Otherwise the kept choice. */
export async function parentLanguage(asked?: unknown): Promise<Language> {
  if (asked === "af" || asked === "en") return asked;
  if (!getConfig().intelligentHome) return "en";
  return toLanguage((await cookies()).get(PARENT_LANGUAGE_COOKIE)?.value);
}

export async function rememberParentLanguage(language: Language) {
  (await cookies()).set(PARENT_LANGUAGE_COOKIE, language, {
    httpOnly: true,
    sameSite: "lax",
    secure: getConfig().appUrl.startsWith("https://"),
    path: "/",
    maxAge: DAYS * 24 * 3600,
  });
}

/** Where to go back to after choosing: only one of the parent's own pages, never elsewhere. */
export function parentPageOr(back: unknown, otherwise = "/account") {
  if (typeof back !== "string" || !/^\/account(?:[/?][\w\-/?=&.%]*)?$/.test(back)) return otherwise;
  const url = new URL(back, "https://own.invalid");
  if (!/^\/account(\/|$)/.test(url.pathname)) return otherwise;
  url.searchParams.delete("lang"); // the kept choice decides from now on
  return `${url.pathname}${url.search}`;
}

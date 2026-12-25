"use server";

import { redirect } from "next/navigation";
import { toLanguage } from "@/i18n/languages";
import { parentPageOr, rememberParentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";

/** The parent chooses the language of their own pages; the same page opens again in it. */
export async function setParentLanguageAction(form: FormData) {
  await requireParent();
  await rememberParentLanguage(toLanguage(form.get("language")));
  redirect(parentPageOr(form.get("back")));
}

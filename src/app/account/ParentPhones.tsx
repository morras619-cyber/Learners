import { SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import type { Language } from "@/i18n/languages";
import { phoneSignInWords } from "@/i18n/parent/phone-sign-in";
import { parentAreaOn } from "@/lib/mobile-parent-api";
import { ofPhones } from "@/lib/parent-phone-end";
import { closeParentPhonesAction } from "./phone-sign-in/actions";

/** Shown only while this parent's own area is open on a phone (#83). */
export async function ParentPhones({ userId, language }: { userId: string; language: Language }) {
  if (!parentAreaOn()) return null;
  const open = await getDb().session.count({
    where: { userId, token: ofPhones, expiresAt: { gt: new Date() } },
  });
  if (!open) return null;
  const t = phoneSignInWords(language);
  return (
    <form action={closeParentPhonesAction} data-testid="parent-phones">
      <p className="mb-2 text-base">{t.open}</p>
      <SecondaryButton type="submit">{t.close}</SecondaryButton>
    </form>
  );
}

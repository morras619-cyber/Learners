import { messagesFor } from "@/i18n";
import { htmlLang, type Language } from "@/i18n/languages";

/**
 * Must be shown on any screen that displays curriculum content whose status is
 * not "approved" (draft or in review). Approved content, including founder-approved content
 * (22 December 2026), shows no banner; nothing may call founder approval teacher review.
 * Child screens pass the child's language; parent and admin screens are English.
 */
export function PrototypeBanner({ language = "en" }: { language?: Language }) {
  return (
    <div
      role="note"
      lang={htmlLang(language)}
      className="w-full bg-amber-100 px-4 py-2 text-center text-sm font-semibold text-amber-950"
    >
      {messagesFor(language).prototype}
    </div>
  );
}

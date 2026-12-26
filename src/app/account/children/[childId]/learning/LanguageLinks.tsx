/** The language switch of the parent pages that exist in both languages (OQ346). */
import Link from "next/link";
import { htmlLang, LANGUAGE_NAMES, LANGUAGES } from "@/i18n/languages";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { ParentLanguageSwitch } from "@/components/ParentLanguage";
import { getConfig } from "@/lib/config";
import { pageWords } from "./page-words";

/** English | Afrikaans, each named in itself. With the intelligent homepage the
 * choice is kept for every parent page; otherwise a plain link (?lang=af) and nothing is stored. */
export function LanguageLinks({ language, href }: { language: ParentLanguage; href: string }) {
  if (getConfig().intelligentHome) return <ParentLanguageSwitch language={language} back={href} />;
  return (
    <nav
      aria-label={pageWords(language).languageLabel}
      className="flex flex-wrap items-center gap-x-4 text-base"
      data-testid="page-language"
    >
      <span>{pageWords(language).languageLabel}:</span>
      {LANGUAGES.map((l) =>
        l === language ? (
          <strong key={l} aria-current="true" lang={htmlLang(l)}>
            {LANGUAGE_NAMES[l]}
          </strong>
        ) : (
          <Link
            key={l}
            href={l === "en" ? href : `${href}${href.includes("?") ? "&" : "?"}lang=${l}`}
            lang={htmlLang(l)}
            className="flex min-h-12 min-w-12 items-center text-blue-700 underline"
          >
            {LANGUAGE_NAMES[l]}
          </Link>
        ),
      )}
    </nav>
  );
}

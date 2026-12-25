/** The language switch of the parent pages that exist in both languages (OQ346). */
import Link from "next/link";
import { htmlLang, LANGUAGE_NAMES, LANGUAGES } from "@/i18n/languages";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { pageWords } from "./page-words";

/** English | Afrikaans, each named in itself. A plain link (?lang=af): nothing is stored. */
export function LanguageLinks({ language, href }: { language: ParentLanguage; href: string }) {
  return (
    <nav
      aria-label={pageWords(language).languageLabel}
      className="flex items-center gap-4 text-base"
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

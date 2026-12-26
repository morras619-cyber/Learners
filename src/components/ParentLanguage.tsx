/**
 * LE8.25: the parts every parent page shares to be in the parent's language. The language is only
 * known once the request is read, so a page's title and links wait for it (English until then).
 */
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { setParentLanguageAction } from "@/app/account/language-action";
import { htmlLang, LANGUAGE_NAMES, LANGUAGES, type Language } from "@/i18n/languages";
import { parentWords, type ParentWords } from "@/i18n/parent";
import { getConfig } from "@/lib/config";
import { parentLanguage } from "@/lib/parent-language";

type Of = (w: ParentWords) => string;

async function Words({ of }: { of: Of }) {
  const language = await parentLanguage();
  const text = of(parentWords(language));
  return language === "en" ? text : <span lang={htmlLang(language)}>{text}</span>;
}

/** One title or link text outside the page's own waiting part. */
export function ParentText({ of }: { of: Of }) {
  return (
    <Suspense fallback={of(parentWords("en"))}>
      <Words of={of} />
    </Suspense>
  );
}

/** The browser tab's title. */
export async function parentTitle(of: Of): Promise<Metadata> {
  return { title: `${of(parentWords(await parentLanguage()))} - Wraggies` };
}

/** Marks a page's words as Afrikaans for screen readers; nothing in English (the site's own). */
export function InLanguage({ language, children }: { language: Language; children: ReactNode }) {
  return language === "en" ? (
    children
  ) : (
    <div lang={htmlLang(language)} className="contents">
      {children}
    </div>
  );
}

/** Words that stay English for now (consent, privacy): read out in English, and said so. */
export function EnglishOnly({ language, children }: { language: Language; children: ReactNode }) {
  const note = parentWords(language).englishOnly;
  if (note === null) return children;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-zinc-700">{note}</p>
      <div lang="en-ZA" className="flex flex-col gap-2">
        {children}
      </div>
    </div>
  );
}

/** English | Afrikaans, each named in itself: a tap keeps the choice on this device. */
export function ParentLanguageSwitch({ language, back }: { language: Language; back: string }) {
  if (!getConfig().intelligentHome) return null;
  const label = parentWords(language).language;
  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center gap-x-4 text-base"
      data-testid="page-language"
    >
      <span>{label}:</span>
      {LANGUAGES.map((l) =>
        l === language ? (
          <strong key={l} aria-current="true" lang={htmlLang(l)}>
            {LANGUAGE_NAMES[l]}
          </strong>
        ) : (
          <form key={l} action={setParentLanguageAction}>
            <input type="hidden" name="language" value={l} />
            <input type="hidden" name="back" value={back} />
            <button
              type="submit"
              lang={htmlLang(l)}
              className="min-h-12 min-w-12 text-blue-700 underline"
            >
              {LANGUAGE_NAMES[l]}
            </button>
          </form>
        ),
      )}
    </nav>
  );
}

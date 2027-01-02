/**
 * The children's version of the error page: the cream background, the lion, a few calm words
 * and one big "Go home" button (no blame, nothing to read beyond a line). In the child's own
 * language when we know it; otherwise English with Afrikaans underneath, like the
 * "Who is learning?" screen.
 *
 * No server-only code, so the client error page can use it.
 */
import Link from "next/link";
import { errorWords } from "@/i18n/errors";
import { BTN_PRIMARY, BTN_QUIET, KidsBackground, Mascot } from "./ui";

export type ErrorLanguage = "en" | "af" | "both";

/** One line of words, or the English line with the Afrikaans one under it. */
export function Words({
  lang,
  pick,
  className,
  heading = false,
  second = "opacity-70",
}: {
  lang: ErrorLanguage;
  pick: (w: (typeof errorWords)["en"]) => string;
  className: string;
  heading?: boolean;
  /** How the Afrikaans line under the English one looks. */
  second?: string;
}) {
  const Tag = heading ? "h1" : "p";
  if (lang !== "both") {
    return (
      <Tag className={className} lang={lang === "af" ? "af-ZA" : "en-ZA"}>
        {pick(errorWords[lang])}
      </Tag>
    );
  }
  return (
    <Tag className={`flex flex-col gap-1 ${className}`}>
      <span lang="en-ZA">{pick(errorWords.en)}</span>
      <span lang="af-ZA" className={second}>
        {pick(errorWords.af)}
      </span>
    </Tag>
  );
}

export const label = (lang: ErrorLanguage, pick: (w: (typeof errorWords)["en"]) => string) =>
  lang === "both" ? `${pick(errorWords.en)} / ${pick(errorWords.af)}` : pick(errorWords[lang]);

export type ErrorScreenProps = {
  kind: "not-found" | "error";
  lang: ErrorLanguage;
  code?: string;
  onRetry?: () => void;
};

export const wordsFor = (kind: ErrorScreenProps["kind"]) => ({
  title: (w: (typeof errorWords)["en"]) => (kind === "not-found" ? w.notFoundTitle : w.errorTitle),
  text: (w: (typeof errorWords)["en"]) => (kind === "not-found" ? w.notFoundText : w.errorText),
});

export function KidsErrorScreen({ kind, lang, code, onRetry }: ErrorScreenProps) {
  const { title, text } = wordsFor(kind);
  return (
    <KidsBackground>
      <main
        data-testid="kids-error-screen"
        className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 p-6 pb-44 text-center"
      >
        <Mascot className="h-32 w-32" crop="full" wait />
        <Words
          heading
          lang={lang}
          pick={title}
          className="text-brand-teal font-display text-3xl font-bold"
        />
        <Words lang={lang} pick={text} className="text-xl font-semibold text-zinc-700" />
        <div className="mt-2 flex w-full flex-col gap-3">
          <Link href="/kids/home" className={BTN_PRIMARY}>
            {label(lang, (w) => w.goHome)}
          </Link>
          {onRetry && (
            <button type="button" onClick={onRetry} className={BTN_QUIET}>
              {label(lang, (w) => w.tryAgain)}
            </button>
          )}
        </div>
        {code && (
          <p className="text-sm text-zinc-500">
            {label(lang, (w) => w.codeForParent)}: <span className="font-mono">{code}</span>
          </p>
        )}
      </main>
    </KidsBackground>
  );
}

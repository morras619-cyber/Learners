/**
 * The frame of every page about a child's learning in the Parent Centre (docs/design/
 * visual-direction.md): calm, for adults, in the Wraggies teal. One header says where the parent
 * is, about which child, and offers the other language once; the draft notice is a slim strip under
 * it. Plain HTML and CSS, no script. Used only with INTELLIGENT_HOME.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import type { Language } from "@/i18n/languages";
import { LanguageLinks } from "@/app/account/children/[childId]/learning/LanguageLinks";

/** Every blue of the older parts (links, buttons) is the brand's teal inside this frame. */
const COLOURS =
  "[--color-blue-700:var(--brand-link)] [--color-blue-800:var(--brand-deep)] [--brand-link:#105b56] [--brand-deep:#0b3f3b]";

export function ParentPage({ lang, children }: { lang?: string; children: ReactNode }) {
  return (
    <main
      lang={lang}
      data-parent-page=""
      className={`[&_h2]:text-brand-teal-dark flex w-full flex-1 flex-col bg-[#eff4f3] text-[#1b2b2a] ${COLOURS}`}
    >
      {children}
    </main>
  );
}

const WIDTH = { wide: "max-w-5xl", middle: "max-w-2xl" };

export function ParentHead({
  title,
  avatar,
  under,
  back,
  language,
  here,
  draft,
  width = "wide",
  children,
}: {
  title: ReactNode;
  avatar?: string;
  /** One short line under the title: the child, the grade. */
  under?: ReactNode;
  back?: { href: string; text: string };
  language: Language;
  /** This page's own address, to come back to in the other language; none: no choice is offered. */
  here?: string;
  /** Something on the page is not approved yet. */
  draft: boolean;
  width?: keyof typeof WIDTH;
  /** At the right of the title: another child, or the settings. */
  children?: ReactNode;
}) {
  return (
    <>
      <header className="bg-brand-teal-dark text-white">
        <div className={`mx-auto flex w-full flex-col px-4 pt-1 pb-3 sm:px-6 ${WIDTH[width]}`}>
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            {back ? (
              <Link
                href={back.href}
                className="flex min-h-12 min-w-12 items-center gap-2 text-base"
              >
                <span aria-hidden="true">‹</span>
                <span className="underline underline-offset-4">{back.text}</span>
              </Link>
            ) : (
              <span className="flex min-h-12 items-center text-base font-semibold">Wraggies</span>
            )}
            <div className="[&_button]:text-white [&_button]:underline-offset-4 [&_strong]:sr-only">
              {here && <LanguageLinks language={language} href={here} />}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {avatar && (
              <span
                aria-hidden="true"
                className="bg-brand-cream flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-3xl"
              >
                {avatar}
              </span>
            )}
            <div className="min-w-0 flex-1 basis-32">
              <h1 className="text-2xl leading-tight font-bold sm:text-3xl">{title}</h1>
              {under && <p className="text-base text-[#d5e6e3]">{under}</p>}
            </div>
            {children}
          </div>
        </div>
      </header>
      {draft && <PrototypeBanner language={language} compact />}
    </>
  );
}

/** What stands under the header. */
export const ParentBody = ({
  width = "wide",
  children,
}: {
  width?: keyof typeof WIDTH;
  children: ReactNode;
}) => (
  <div className={`mx-auto flex w-full flex-col gap-4 px-4 pt-4 pb-10 sm:px-6 ${WIDTH[width]}`}>
    {children}
  </div>
);

/**
 * While a part of a page is read, its language is not known yet: dots for the eye, and for a
 * screen reader the words in both languages. So no English stands on an Afrikaans page.
 */
export const ParentLoading = () => (
  <p className="p-2 text-2xl leading-none text-zinc-600">
    <span aria-hidden="true">•••</span>
    <span className="sr-only">
      Loading... <span lang="af-ZA">Laai tans...</span>
    </span>
  </p>
);

/** The whole page while it is read. */
export const ParentWaiting = () => (
  <ParentPage>
    <header className="bg-brand-teal-dark text-white">
      <h1 className="mx-auto w-full max-w-5xl px-4 py-5 text-2xl font-bold sm:px-6">Wraggies</h1>
    </header>
    <ParentBody>
      <ParentLoading />
    </ParentBody>
  </ParentPage>
);

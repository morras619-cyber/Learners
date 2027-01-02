/**
 * The children's error page in the Soft Mint look: the same calm words and the same buttons as
 * KidsErrorScreen, on the mint paper. The child's own buddy stands on the card when we know which
 * child it is; when we do not, only the Wraggies logo, never somebody else's buddy.
 *
 * No server-only code, so the client error page can use it.
 */
import Image from "next/image";
import Link from "next/link";
import { label, Words, wordsFor, type ErrorScreenProps } from "@/components/kids/KidsErrorScreen";
import type { GradeGroup } from "@/lib/grade-group";
import { BigLogo } from "./BigLogo";
import { buddyArt } from "./buddy-art";
import sk from "./sketch.module.css";

export function SketchErrorScreen({
  kind,
  lang,
  code,
  onRetry,
  avatar,
  grades,
}: ErrorScreenProps & { avatar?: string; grades?: GradeGroup }) {
  const { title, text } = wordsFor(kind);
  const buddy = avatar ? buddyArt(avatar) : null;
  return (
    <div data-grades={grades} className={`${sk.paper} flex w-full flex-1 flex-col`}>
      <main data-testid="kids-error-screen" className={sk.page}>
        <BigLogo />
        <div className={sk.oops}>
          {buddy && (
            <Image
              src={buddy.src}
              alt=""
              width={buddy.width}
              height={buddy.height}
              priority
              unoptimized
            />
          )}
          <section className={sk.taped}>
            <Words
              heading
              lang={lang}
              pick={title}
              className={sk.tapedLine}
              second={sk.secondLanguage}
            />
            <Words lang={lang} pick={text} className={sk.about} second={sk.secondLanguage} />
            <div className={sk.choices}>
              <Link href="/kids/home" className={sk.go}>
                {label(lang, (w) => w.goHome)}
              </Link>
              {onRetry && (
                <button type="button" onClick={onRetry} className={sk.other}>
                  {label(lang, (w) => w.tryAgain)}
                </button>
              )}
            </div>
            {code && (
              <p className={sk.free}>
                {label(lang, (w) => w.codeForParent)}: <span className="font-mono">{code}</span>
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

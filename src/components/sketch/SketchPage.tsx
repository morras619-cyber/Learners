/**
 * A child page in the one learner look (Soft Mint since 2 January 2027; founder, 24 December 2026:
 * one platform, one look), used in place of KidsPage while the intelligent homepage switch
 * (INTELLIGENT_HOME) is on. Server component: mint and dotted paper and the page column; the
 * parts inside come from
 * sketch.module.css and StickyNote.
 */
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { messagesFor } from "@/i18n";
import { homeMessagesFor } from "@/i18n/home";
import type { Language } from "@/i18n/languages";
import type { GradeGroup } from "@/lib/grade-group";
import { buddyArt } from "./buddy-art";
import { longestWord } from "./letters";
import sk from "./sketch.module.css";

export function SketchPage({
  children,
  calm,
  grades,
  draft,
  after,
}: {
  children: ReactNode;
  calm?: boolean;
  /** LE1.08: the grade group's own look (Grades 1-3 bigger, Grade 7 calmer). */
  grades?: GradeGroup;
  /**
   * The child's language when the page shows content that is not approved: the full prototype
   * notice at the foot, as on the home page. Give the same to SketchTop, for the short word at
   * the top (src/app/kids/prototype-notice.db.test.ts keeps both on every such page).
   */
  draft?: Language | false;
  /** For the grown-up, below everything the child needs. */
  after?: ReactNode;
}) {
  return (
    <div
      data-grades={grades}
      className={`${sk.paper} ${calm ? sk.calm : ""} flex w-full flex-1 flex-col`}
    >
      <main className={sk.page}>
        {children}
        {(draft || after) && (
          <footer className={`${sk.foot} ${sk.quietNotice}`}>
            {draft && <PrototypeBanner language={draft} />}
            {after}
          </footer>
        )}
      </main>
    </div>
  );
}

/**
 * The top line of a page: Back, the Wraggies logo in the middle where there is room, and the short
 * "Prototype" word when the page shows draft content.
 */
export function SketchTop({
  href,
  label,
  draft,
}: {
  href: string;
  label: string;
  draft?: Language | false;
}) {
  return (
    <div className={sk.top}>
      <SketchBack href={href} label={label} />
      <Image
        className={sk.topLogo}
        src="/sketch/wraggies-logo.webp"
        alt=""
        width={320}
        height={154}
        unoptimized
      />
      {draft && (
        <span className={sk.draftWord} role="note" aria-label={messagesFor(draft).prototype}>
          {homeMessagesFor(draft).sketch.prototype}
        </span>
      )}
    </div>
  );
}

/**
 * The head of a page: its name on the mint, with the child's own buddy standing behind the first
 * white card below. So a white card comes straight after a head with a buddy: words that belong
 * before that card (its heading) go in as `children`, beside the buddy. No card: no buddy.
 * A page that is mostly a game leaves the buddy out too, so the game starts high.
 */
export function SketchHead({
  title,
  eyebrow,
  icon,
  avatar,
  children,
}: {
  title: string;
  /** What the page belongs to, above its name. */
  eyebrow?: ReactNode;
  /** The subject's picture. */
  icon?: ReactNode;
  /** The child's own buddy (`learner.avatarKey`). */
  avatar?: string;
  children?: ReactNode;
}) {
  const buddy = avatar ? buddyArt(avatar) : null;
  return (
    <header className={sk.head} data-buddy={buddy ? "" : undefined}>
      <div className={sk.headWords}>
        {eyebrow}
        <h1 className={sk.title} style={{ "--letters": longestWord(title) } as CSSProperties}>
          {icon && (
            <span className={sk.titleIcon} aria-hidden="true">
              {icon}
            </span>
          )}
          <span>{title}</span>
        </h1>
        {children && <div className={sk.headMore}>{children}</div>}
      </div>
      {buddy && (
        <Image
          className={sk.headBuddy}
          src={buddy.src}
          alt=""
          width={buddy.width}
          height={buddy.height}
          priority
          unoptimized
        />
      )}
    </header>
  );
}

/** The Back button at the top left of a page. */
export function SketchBack({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className={sk.back}>
      <span aria-hidden="true">←</span> {label}
    </Link>
  );
}

/** The ✕ at the top of a question screen: leave and come back later. */
export function SketchClose({
  href,
  label,
  action,
}: {
  href: string;
  label: string;
  /** A-B51-3 (G7): the same button posts this action (stop for today) instead of the link. */
  action?: () => Promise<void>;
}) {
  if (action)
    return (
      <form action={action}>
        <button type="submit" className={sk.close} aria-label={label}>
          <span aria-hidden="true">✕</span>
        </button>
      </form>
    );
  return (
    <Link href={href} className={sk.close} aria-label={label}>
      <span aria-hidden="true">✕</span>
    </Link>
  );
}

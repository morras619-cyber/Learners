/**
 * A child page in the Sketchbook look (founder, 24 December 2026: one platform, one look),
 * used in place of KidsPage while the intelligent homepage switch (INTELLIGENT_HOME) is on.
 * Server component: squared paper and the page column; the parts inside come from
 * sketch.module.css and StickyNote.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import sk from "./sketch.module.css";

export function SketchPage({ children, calm }: { children: ReactNode; calm?: boolean }) {
  return (
    <div className={`${sk.paper} ${calm ? sk.calm : ""} flex w-full flex-1 flex-col`}>
      <main className={sk.page}>{children}</main>
    </div>
  );
}

/** The dashed Back button at the top left of a page. */
export function SketchBack({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className={sk.back}>
      <span aria-hidden="true">←</span> {label}
    </Link>
  );
}

/** The ✕ at the top of a question screen: leave and come back later. */
export function SketchClose({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className={sk.close} aria-label={label}>
      <span aria-hidden="true">✕</span>
    </Link>
  );
}

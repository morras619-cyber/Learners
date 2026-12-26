import type { ReactNode } from "react";
import { cardClass, IconTile } from "./ui";
import { BulbIcon, Chevron, CompassIcon, FlagIcon, StarIcon } from "./icons";
import { StickyNote } from "@/components/sketch/StickyNote";
import sk from "@/components/sketch/sketch.module.css";

const ICONS = {
  quick: <FlagIcon className="h-8 w-8" />,
  memory: <BulbIcon className="h-8 w-8" />,
  mastery: <StarIcon className="h-8 w-8" />,
  puzzle: <CompassIcon className="h-8 w-8" />,
} as const;
const TONES = { quick: "coral", memory: "lavender", mastery: "yellow", puzzle: "mint" } as const;

/** A Stage 34 activity as a big card: a button that starts it (a server action). */
export function ActivityCard({
  kind,
  title,
  about,
  action,
}: {
  kind: keyof typeof ICONS;
  title: ReactNode;
  about: string;
  action: () => Promise<void>;
}) {
  return (
    <form action={action} className="w-full">
      <button type="submit" className={cardClass()} data-activity={kind}>
        <IconTile tone={TONES[kind]}>{ICONS[kind]}</IconTile>
        <span className="flex-1">
          {title}
          <span className="block text-base font-semibold text-zinc-600">{about}</span>
        </span>
        <Chevron className="h-6 w-6 shrink-0 text-zinc-400" />
      </button>
    </form>
  );
}

/**
 * The same activity as a pinned sticky note, for pages in the Sketchbook look (founder,
 * 24 December 2026: one platform, one look). Put it in a <ul className={sk.grid}> <li>.
 */
export function ActivityNote({
  kind,
  title,
  about,
  action,
  index,
}: {
  kind: keyof typeof ICONS;
  title: ReactNode;
  about: string;
  action: () => Promise<void>;
  index: number;
}) {
  return (
    <form action={action} className="h-full">
      <StickyNote submit index={index} data={{ activity: kind }}>
        <span className={sk.noteIcon} aria-hidden="true">
          {ICONS[kind]}
        </span>
        <strong>{title}</strong>
        <small>{about}</small>
      </StickyNote>
    </form>
  );
}

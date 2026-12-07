import type { ReactNode } from "react";
import { cardClass, IconTile } from "./ui";
import { BulbIcon, Chevron, CompassIcon, FlagIcon, StarIcon } from "./icons";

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

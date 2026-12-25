import Link from "next/link";
import { avatarFor } from "@/lib/avatars";
import { KIND_NAMES, daysBetween, type Occurrence } from "@/lib/calendar";
import { getConfig } from "@/lib/config";

type Item = Occurrence & { child: { nickname: string; avatarKey: string } };

export function EventLine({ item, today }: { item: Item; today: string }) {
  const when = [item.startTime, item.endTime].filter(Boolean).join(" - ");
  const scopes = getConfig().intelligentHome;
  const isTest = item.kind === "test" || item.kind === "exam";
  const extra = [
    KIND_NAMES[item.kind],
    item.subject?.name,
    // LE5.08: only the parent's own ticks are ever the scope, so say whose they are.
    item.topics.length > 0
      ? `${item.topics.length} topic${item.topics.length === 1 ? "" : "s"}${scopes ? " you chose" : ""}`
      : scopes && isTest && "topics not known yet",
    item.repeatsWeeklyUntil && "every week",
  ].filter(Boolean);
  const daysLeft = daysBetween(today, item.day);
  return (
    <Link
      href={`/account/calendar/event/${item.id}`}
      className="flex min-h-14 items-center gap-3 rounded-lg border-2 border-zinc-300 p-3"
    >
      <span className="text-3xl" aria-hidden>
        {avatarFor(item.child.avatarKey).emoji}
      </span>
      <span className="flex flex-col">
        <strong className={`text-base ${item.done ? "line-through" : ""}`}>{item.title}</strong>
        <span className="text-sm text-zinc-700">
          {item.child.nickname}
          {when && ` · ${when}`} · {extra.join(" · ")}
        </span>
        {item.done && <span className="text-sm font-semibold text-green-800">Done</span>}
      </span>
      <span className="ml-auto shrink-0 text-sm font-semibold text-zinc-700">
        {daysLeft === 0 ? "Today" : daysLeft === 1 ? "Tomorrow" : `In ${daysLeft} days`}
      </span>
    </Link>
  );
}

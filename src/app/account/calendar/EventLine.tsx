import Link from "next/link";
import { eventTitle } from "@/i18n/event-title";
import type { Language } from "@/i18n/languages";
import { parentWords } from "@/i18n/parent";
import { avatarFor } from "@/lib/avatars";
import { daysBetween, type Occurrence } from "@/lib/calendar";
import { getConfig } from "@/lib/config";

type Item = Occurrence & { child: { nickname: string; avatarKey: string } };

export function EventLine({
  item,
  today,
  language = "en",
}: {
  item: Item;
  today: string;
  language?: Language;
}) {
  const w = parentWords(language);
  const t = w.calendar;
  const when = [item.startTime, item.endTime].filter(Boolean).join(" - ");
  const scopes = getConfig().intelligentHome;
  const isTest = item.kind === "test" || item.kind === "exam";
  const extra = [
    w.kinds[item.kind],
    item.subject?.name,
    // LE5.08: only the parent's own ticks are ever the scope, so say whose they are.
    item.topics.length > 0
      ? t.topicsChosen(item.topics.length, scopes)
      : scopes && isTest && item.works.length === 0 && t.topicsUnknown,
    item.repeatsWeeklyUntil && t.everyWeek,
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
        <strong className={`text-base ${item.done ? "line-through" : ""}`}>
          {eventTitle(item.title, language)}
        </strong>
        <span className="text-sm text-zinc-700">
          {item.child.nickname}
          {when && ` · ${when}`} · {extra.join(" · ")}
        </span>
        {item.done && <span className="text-sm font-semibold text-green-800">{t.done}</span>}
      </span>
      <span className="ml-auto shrink-0 text-sm font-semibold text-zinc-700">
        {daysLeft === 0 ? w.today : daysLeft === 1 ? w.tomorrow : w.inDays(daysLeft)}
      </span>
    </Link>
  );
}

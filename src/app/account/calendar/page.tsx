import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Alert, Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { addDays, familyCalendar, formatDay } from "@/lib/calendar";
import { EventLine } from "./EventLine";
import { requireParent } from "@/lib/session";

export const metadata: Metadata = { title: "Calendar - Learners" };

const NOTICES: Record<string, string> = {
  added: "Added to the calendar.",
  saved: "Changes saved.",
  deleted: "Event deleted.",
};

async function Calendar({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; weeks?: string }>;
}) {
  const { notice, weeks } = await searchParams;
  const parent = await requireParent();
  const showWeeks = weeks === "12" ? 12 : 4;
  // Only this parent's own children and their events.
  const cal = await familyCalendar(getDb(), parent.userId, { days: showWeeks * 7 });
  const days = [...new Set(cal.items.map((i) => i.day))];
  return (
    <>
      {notice && NOTICES[notice] && <Alert kind="info">{NOTICES[notice]}</Alert>}
      <p className="text-base">
        Tests, projects, homework, sport and school events, so nobody forgets. Your children see
        their own on their home screen and can tick homework and projects done.
      </p>

      {cal.children.length === 0 ? (
        <p className="text-base text-zinc-700">Add a child first.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {cal.children.map((c) => (
            <Link
              key={c.id}
              href={`/account/calendar/add/${c.id}`}
              className="flex min-h-12 items-center justify-center rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white"
            >
              Add for {c.nickname}
            </Link>
          ))}
          {cal.children.map((c) => (
            <Link
              key={`plan-${c.id}`}
              href={`/account/calendar/plan/${c.id}`}
              className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
            >
              Study plan for {c.nickname}
            </Link>
          ))}
        </div>
      )}

      {cal.reminders.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="reminders">
          <h2 id="reminders" className="text-xl font-bold">
            Reminders
          </h2>
          <ul className="flex flex-col gap-2">
            {cal.reminders.map((r) => (
              <li key={`${r.id}-${r.day}`}>
                <EventLine item={r} today={cal.today} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3" aria-labelledby="coming-up">
        <h2 id="coming-up" className="text-xl font-bold">
          Next {showWeeks} weeks
        </h2>
        {days.length === 0 && <p className="text-base text-zinc-700">Nothing on the calendar.</p>}
        {days.map((day) => (
          <div key={day} className="flex flex-col gap-2">
            <h3 className="text-base font-bold">
              {day === cal.today ? "Today, " : ""}
              {formatDay(day)}
            </h3>
            <ul className="flex flex-col gap-2">
              {cal.items
                .filter((i) => i.day === day)
                .map((i) => (
                  <li key={`${i.id}-${i.child.nickname}`}>
                    <EventLine item={i} today={cal.today} />
                  </li>
                ))}
            </ul>
          </div>
        ))}
        {showWeeks === 4 ? (
          <Link href="/account/calendar?weeks=12" className="min-h-12 text-blue-700 underline">
            Show the next 12 weeks
          </Link>
        ) : (
          <p className="text-sm text-zinc-600">Up to {formatDay(addDays(cal.today, 83))}.</p>
        )}
        <p className="text-xs text-zinc-600">Past events are removed 3 months after their date.</p>
      </section>
    </>
  );
}

export default function CalendarPage({ searchParams }: PageProps<"/account/calendar">) {
  return (
    <Page title="Calendar">
      <Suspense fallback={<p>Loading...</p>}>
        <Calendar searchParams={searchParams as Promise<{ notice?: string; weeks?: string }>} />
      </Suspense>
      <Link href="/account" className="min-h-12 text-blue-700 underline">
        Back to your account
      </Link>
    </Page>
  );
}

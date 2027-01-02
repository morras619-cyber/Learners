import { ParentLoading } from "@/components/parent/ParentPage";
import Link from "next/link";
import { Suspense } from "react";
import {
  InLanguage,
  ParentLanguageSwitch,
  ParentText,
  parentTitle,
} from "@/components/ParentLanguage";
import { Alert, Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { parentWords } from "@/i18n/parent";
import { addDays, familyCalendar, formatDay } from "@/lib/calendar";
import { EventLine } from "./EventLine";
import { shownSchoolPeriod } from "@/lib/school-days";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";

export const generateMetadata = () => parentTitle((w) => w.calendar.title);

async function Calendar({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; weeks?: string }>;
}) {
  const { notice, weeks } = await searchParams;
  const parent = await requireParent();
  const language = await parentLanguage();
  const w = parentWords(language);
  const t = w.calendar;
  const showWeeks = weeks === "12" ? 12 : 4;
  // Only this parent's own children and their events.
  const cal = await familyCalendar(getDb(), parent.userId, { days: showWeeks * 7, language });
  const period = shownSchoolPeriod(cal.today);
  const days = [...new Set(cal.items.map((i) => i.day))];
  return (
    <InLanguage language={language}>
      <ParentLanguageSwitch
        language={language}
        back={`/account/calendar${showWeeks === 12 ? "?weeks=12" : ""}`}
      />
      {notice && t.notices[notice] && <Alert kind="info">{t.notices[notice]}</Alert>}
      <p className="text-base">{t.intro}</p>

      {cal.children.length === 0 ? (
        <p className="text-base text-zinc-700">{t.addChildFirst}</p>
      ) : (
        <div className="flex flex-col gap-2">
          {cal.children.map((c) => (
            <Link
              key={c.id}
              href={`/account/calendar/add/${c.id}`}
              className="flex min-h-12 items-center justify-center rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white"
            >
              {t.addFor(c.nickname)}
            </Link>
          ))}
          {cal.children.map((c) => (
            <Link
              key={`plan-${c.id}`}
              href={`/account/calendar/plan/${c.id}`}
              className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
            >
              {t.planFor(c.nickname)}
            </Link>
          ))}
        </div>
      )}

      {period && (
        <section
          className="flex flex-col gap-1"
          aria-labelledby="school-dates"
          data-testid="school-dates"
        >
          <h2 id="school-dates" className="text-xl font-bold">
            {t.schoolDates}
          </h2>
          <p className="text-base">
            {period.kind === "term"
              ? t.term(
                  period.term,
                  formatDay(period.start, language),
                  formatDay(period.end, language),
                )
              : [
                  t.holiday,
                  period.next && t.back(period.next.term, formatDay(period.next.start, language)),
                ]
                  .filter(Boolean)
                  .join(" ")}
          </p>
          <p className="text-sm text-zinc-600">{t.official}</p>
        </section>
      )}

      {cal.reminders.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="reminders">
          <h2 id="reminders" className="text-xl font-bold">
            {t.reminders}
          </h2>
          <ul className="flex flex-col gap-2">
            {cal.reminders.map((r) => (
              <li key={`${r.id}-${r.day}`}>
                <EventLine item={r} today={cal.today} language={language} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3" aria-labelledby="coming-up">
        <h2 id="coming-up" className="text-xl font-bold">
          {t.nextWeeks(showWeeks)}
        </h2>
        {days.length === 0 && <p className="text-base text-zinc-700">{t.nothing}</p>}
        {days.map((day) => (
          <div key={day} className="flex flex-col gap-2">
            <h3 className="text-base font-bold">
              {day === cal.today ? `${w.today}, ` : ""}
              {formatDay(day, language)}
            </h3>
            <ul className="flex flex-col gap-2">
              {cal.items
                .filter((i) => i.day === day)
                .map((i) => (
                  <li key={`${i.id}-${i.child.nickname}`}>
                    <EventLine item={i} today={cal.today} language={language} />
                  </li>
                ))}
            </ul>
          </div>
        ))}
        {showWeeks === 4 ? (
          <Link href="/account/calendar?weeks=12" className="min-h-12 text-blue-700 underline">
            {t.show12}
          </Link>
        ) : (
          <p className="text-sm text-zinc-600">
            {t.upTo(formatDay(addDays(cal.today, 83), language))}
          </p>
        )}
        <p className="text-xs text-zinc-600">{t.removed}</p>
      </section>
    </InLanguage>
  );
}

export default function CalendarPage({ searchParams }: PageProps<"/account/calendar">) {
  return (
    <Page title={<ParentText of={(w) => w.calendar.title} />}>
      <Suspense fallback={<ParentLoading />}>
        <Calendar searchParams={searchParams as Promise<{ notice?: string; weeks?: string }>} />
      </Suspense>
      <Link href="/account" className="min-h-12 text-blue-700 underline">
        <ParentText of={(w) => w.backToAccount} />
      </Link>
    </Page>
  );
}

import { eventTitle } from "@/i18n/event-title";
import { ParentLoading } from "@/components/parent/ParentPage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import {
  InLanguage,
  ParentLanguageSwitch,
  ParentText,
  parentTitle,
} from "@/components/ParentLanguage";
import { Alert, Page, SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import { canChooseTest } from "@/exams/centre";
import { parentWords } from "@/i18n/parent";
import { youngCheckWords } from "@/i18n/parent/young-checks";
import { addDays, formatDay } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { studyPlanForParent } from "@/lib/study";
import { isOptional } from "@/lib/study-plan";
import { saveStudyTimesAction, studyDayAction } from "../actions";
import { StudyTimesForm } from "../StudyTimesForm";
import { missionsOn } from "@/missions/mission";
import { MissionsSwitch } from "@/app/account/children/[childId]/missions/MissionsSwitch";

export const generateMetadata = () => parentTitle((w) => w.plan.title);

async function Plan({
  params,
  searchParams,
}: {
  params: Promise<{ childId: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const parent = await requireParent();
  const { childId } = await params;
  const language = await parentLanguage();
  const w = parentWords(language);
  const t = w.plan;
  const { notice } = await searchParams;
  // Only this parent's own children; anything else is "not found".
  const p = await studyPlanForParent(getDb(), parent.userId, childId, {
    allowDraftContent: getConfig().allowDraftContent,
    language,
  }).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  const name = p.child.nickname;
  // #105: Grades 1 to 3 get no practice test, so the plan does not suggest one.
  const kind = (k: keyof typeof t.kind) =>
    k === "review" && !canChooseTest(p.child) ? youngCheckWords(language).review : t.kind[k];
  const skip = studyDayAction.bind(null, p.child.id, "skip", true);
  const unskip = studyDayAction.bind(null, p.child.id, "skip", false);
  const addExtra = studyDayAction.bind(null, p.child.id, "extra", true);
  const removeExtra = studyDayAction.bind(null, p.child.id, "extra", false);
  const note = notice ? t.notices[notice] : undefined;

  return (
    <InLanguage language={language}>
      <ParentLanguageSwitch language={language} back={`/account/calendar/plan/${p.child.id}`} />
      {p.showsDraft && <PrototypeBanner language={language} />}
      {note && <Alert kind={notice === "bad_day" ? "error" : "info"}>{note}</Alert>}
      <p className="text-base">{t.intro(name)}</p>

      {p.tests.length === 0 ? (
        <p className="rounded-lg border-2 border-zinc-300 p-3 text-base">{t.none}</p>
      ) : (
        p.tests.map((test) => {
          const days = p.plan.filter((d) => d.test.eventId === test.eventId);
          const sessions = days.filter((d) => !isOptional(d));
          // Said plainly when time runs out (LE5.22): a topic that no session or review holds.
          const ticked = test.topics.filter((x) => !x.general).length;
          const left = [...test.topics, ...(test.works ?? [])].filter(
            (x) => !x.held && !sessions.some((d) => d.topics.some((y) => y.id === x.id)),
          );
          return (
            <section
              key={test.eventId}
              className="flex flex-col gap-2"
              aria-labelledby={`test-${test.eventId}`}
            >
              <h2 id={`test-${test.eventId}`} className="text-xl font-bold">
                {eventTitle(test.title, language)} · {formatDay(test.day, language)}
              </h2>
              <p className="text-sm text-zinc-700">
                {test.subject.name} · {/* A book, or not known yet: no "0 topics". */}
                {(ticked > 0 || (!test.works?.length && test.scope !== "unknown")) &&
                  `${t.topics(ticked)} · `}
                <Link
                  href={`/account/calendar/event/${test.eventId}`}
                  className="text-blue-700 underline"
                >
                  {t.changeTopics}
                </Link>
              </p>
              {test.topics
                .filter((x) => x.held)
                .map((x) => (
                  <p key={x.id} className="text-base text-zinc-700">
                    {t.resting(x.title)}
                  </p>
                ))}
              {test.scope === "unknown" ? (
                <p className="text-base text-zinc-700">{t.unknown(test.topics.length > 0)}</p>
              ) : (
                test.topics.length + (test.works ?? []).length === 0 && (
                  <p className="text-base text-zinc-700">{t.noTopics}</p>
                )
              )}
              {sessions.length === 0 && left.length > 0 && (
                <p className="text-base text-zinc-700">{t.noDays}</p>
              )}
              {sessions.length > 0 && left.length > 0 && (
                <p className="text-base text-zinc-700">
                  {t.noRoom(left.map((x) => x.title).join(", "))}
                </p>
              )}
              <ol className="flex flex-col gap-2">
                {days.map((d) => (
                  <li
                    key={d.day}
                    className="flex flex-col gap-1 rounded-lg border-2 border-zinc-300 p-3"
                  >
                    <span className="text-base font-bold">
                      {d.day === p.today ? `${w.today}, ` : ""}
                      {formatDay(d.day, language)}
                    </span>
                    <span className="text-sm font-semibold text-zinc-700">
                      {kind(
                        d.kind === "review" && d.topics.length > 0 && d.topics.every((x) => x.work)
                          ? "read_again"
                          : d.kind,
                      )}
                    </span>
                    {d.kind === "study" && d.rounds !== undefined && (
                      <span className="text-sm text-zinc-700">{t.shared}</span>
                    )}
                    {d.kind !== "test_day" && (
                      <ul className="list-disc pl-5 text-base">
                        {d.topics.map((x) => (
                          <li key={x.id}>
                            {x.title}
                            {x.work ? t.reads : !x.practise && t.book}
                            {x.parts && t.onlyParts}
                            {x.general && t.general}
                            {x.evidence === "difficult" && t.hard}
                          </li>
                        ))}
                      </ul>
                    )}
                    {d.kind !== "test_day" && (
                      <form action={skip}>
                        <input type="hidden" name="day" value={d.day} />
                        <SecondaryButton type="submit">{t.skip}</SecondaryButton>
                      </form>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          );
        })
      )}

      <section className="flex flex-col gap-2" aria-labelledby="changes">
        <h2 id="changes" className="text-xl font-bold">
          {t.change}
        </h2>
        <form action={addExtra} className="flex flex-col gap-2">
          <label htmlFor="extra-day" className="text-base font-semibold">
            {t.addExtra}
          </label>
          <input
            id="extra-day"
            name="day"
            type="date"
            min={p.today}
            max={addDays(p.today, 366)}
            required
            className="min-h-12 rounded-lg border-2 border-zinc-400 px-3 text-base"
          />
          <SecondaryButton type="submit">{t.addThis}</SecondaryButton>
        </form>
        {p.skipped.length > 0 && (
          <>
            <h3 className="text-base font-bold">{t.skipped}</h3>
            <ul className="flex flex-col gap-2">
              {p.skipped.map((day) => (
                <li key={day} className="flex items-center gap-3">
                  <span className="text-base">{formatDay(day, language)}</span>
                  <form action={unskip} className="ml-auto">
                    <input type="hidden" name="day" value={day} />
                    <SecondaryButton type="submit">{t.undo}</SecondaryButton>
                  </form>
                </li>
              ))}
            </ul>
          </>
        )}
        {p.extra.length > 0 && (
          <>
            <h3 className="text-base font-bold">{t.extra}</h3>
            <ul className="flex flex-col gap-2">
              {p.extra.map((day) => (
                <li key={day} className="flex items-center gap-3">
                  <span className="text-base">{formatDay(day, language)}</span>
                  <form action={removeExtra} className="ml-auto">
                    <input type="hidden" name="day" value={day} />
                    <SecondaryButton type="submit">{t.remove}</SecondaryButton>
                  </form>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="study-times">
        <h2 id="study-times" className="text-xl font-bold">
          {t.times}
        </h2>
        {!p.availability.set && <p className="text-sm text-zinc-700">{t.timesDefault}</p>}
        <StudyTimesForm
          action={saveStudyTimesAction.bind(null, p.child.id)}
          initial={p.availability}
          language={language}
        />
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="daily-missions">
        <h2 id="daily-missions" className="text-xl font-bold">
          {getConfig().intelligentHome ? w.suggestions.title : t.missions}
        </h2>
        {!getConfig().intelligentHome && (
          <p className="text-sm text-zinc-700">{t.missionsNote(name)}</p>
        )}
        <MissionsSwitch
          childId={p.child.id}
          nickname={p.child.nickname}
          on={await missionsOn(getDb(), p.child.id)}
          from="plan"
          language={language}
        />
      </section>
    </InLanguage>
  );
}

export default function StudyPlanPage({
  params,
  searchParams,
}: PageProps<"/account/calendar/plan/[childId]">) {
  return (
    <Page title={<ParentText of={(w) => w.plan.title} />}>
      <Suspense fallback={<ParentLoading />}>
        <Plan params={params} searchParams={searchParams as Promise<{ notice?: string }>} />
      </Suspense>
      <Link href="/account/calendar" className="min-h-12 text-blue-700 underline">
        <ParentText of={(w) => w.backToCalendar} />
      </Link>
    </Page>
  );
}

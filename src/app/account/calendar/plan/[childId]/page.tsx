import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Alert, Page, SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import { addDays, formatDay } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";
import { studyPlanForParent } from "@/lib/study";
import type { PlanDay } from "@/lib/study-plan";
import { saveStudyTimesAction, studyDayAction } from "../actions";
import { StudyTimesForm } from "../StudyTimesForm";
import { missionsOn } from "@/missions/mission";
import { MissionsSwitch } from "@/app/account/children/[childId]/missions/MissionsSwitch";

export const metadata: Metadata = { title: "Study plan - Wraggies" };

const NOTICES: Record<string, [kind: "info" | "error", text: string]> = {
  skipped: ["info", "Day skipped. The other days have been rearranged."],
  unskipped: ["info", "The day is back in the plan."],
  added: ["info", "Extra study day added."],
  removed: ["info", "Extra day removed."],
  bad_day: ["error", "Please choose a date from today onwards."],
};

const KIND_LABEL: Record<PlanDay["kind"], string> = {
  study: "Study",
  review: "Go over all the topics, or try a practice test",
  test_day: "Test day: a short warm-up at most",
};

async function Plan({
  params,
  searchParams,
}: {
  params: Promise<{ childId: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const parent = await requireParent();
  const { childId } = await params;
  const { notice } = await searchParams;
  // Only this parent's own children; anything else is "not found".
  const p = await studyPlanForParent(getDb(), parent.userId, childId, {
    allowDraftContent: getConfig().allowDraftContent,
  }).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  const name = p.child.nickname;
  const skip = studyDayAction.bind(null, p.child.id, "skip", true);
  const unskip = studyDayAction.bind(null, p.child.id, "skip", false);
  const addExtra = studyDayAction.bind(null, p.child.id, "extra", true);
  const removeExtra = studyDayAction.bind(null, p.child.id, "extra", false);
  const note = notice ? NOTICES[notice] : undefined;

  return (
    <>
      {p.showsDraft && <PrototypeBanner />}
      {note && <Alert kind={note[0]}>{note[1]}</Alert>}
      <p className="text-base">
        A suggested plan for {name}&apos;s tests and exams, made from the topics you ticked and what{" "}
        {name} has practised. It changes by itself after each session and when a day is missed. You
        decide: skip days, add days or change the topics on the test.
      </p>

      {p.tests.length === 0 ? (
        <p className="rounded-lg border-2 border-zinc-300 p-3 text-base">
          No plan yet. Add a test or exam with its topics to the calendar, and a plan appears here.
        </p>
      ) : (
        p.tests.map((t) => {
          const days = p.plan.filter((d) => d.test.eventId === t.eventId);
          return (
            <section
              key={t.eventId}
              className="flex flex-col gap-2"
              aria-labelledby={`test-${t.eventId}`}
            >
              <h2 id={`test-${t.eventId}`} className="text-xl font-bold">
                {t.title} · {formatDay(t.day)}
              </h2>
              <p className="text-sm text-zinc-700">
                {t.subject.name} · {t.topics.length} topic{t.topics.length === 1 ? "" : "s"} ·{" "}
                <Link
                  href={`/account/calendar/event/${t.eventId}`}
                  className="text-blue-700 underline"
                >
                  change topics
                </Link>
              </p>
              {t.topics
                .filter((x) => x.held)
                .map((x) => (
                  <p key={x.id} className="text-base text-zinc-700">
                    {x.title} is resting for now, so nothing is planned on it.
                  </p>
                ))}
              {days.length <= 1 && t.topics.some((x) => !x.held) && (
                <p className="text-base text-zinc-700">
                  No study days are left before this test. Add an extra day below if you like.
                </p>
              )}
              <ol className="flex flex-col gap-2">
                {days.map((d) => (
                  <li
                    key={d.day}
                    className="flex flex-col gap-1 rounded-lg border-2 border-zinc-300 p-3"
                  >
                    <span className="text-base font-bold">
                      {d.day === p.today ? "Today, " : ""}
                      {formatDay(d.day)}
                    </span>
                    <span className="text-sm font-semibold text-zinc-700">
                      {KIND_LABEL[d.kind]}
                    </span>
                    {d.kind !== "test_day" && (
                      <ul className="list-disc pl-5 text-base">
                        {d.topics.map((x) => (
                          <li key={x.id}>
                            {x.title}
                            {!x.practise &&
                              " (revise from the school book: no practice in the app yet)"}
                            {x.evidence === "difficult" && " · extra time: found hard"}
                          </li>
                        ))}
                      </ul>
                    )}
                    {d.kind !== "test_day" && (
                      <form action={skip}>
                        <input type="hidden" name="day" value={d.day} />
                        <SecondaryButton type="submit">Skip this day</SecondaryButton>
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
          Change the days
        </h2>
        <form action={addExtra} className="flex flex-col gap-2">
          <label htmlFor="extra-day" className="text-base font-semibold">
            Add an extra study day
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
          <SecondaryButton type="submit">Add this day</SecondaryButton>
        </form>
        {p.skipped.length > 0 && (
          <>
            <h3 className="text-base font-bold">Skipped days</h3>
            <ul className="flex flex-col gap-2">
              {p.skipped.map((day) => (
                <li key={day} className="flex items-center gap-3">
                  <span className="text-base">{formatDay(day)}</span>
                  <form action={unskip} className="ml-auto">
                    <input type="hidden" name="day" value={day} />
                    <SecondaryButton type="submit">Undo</SecondaryButton>
                  </form>
                </li>
              ))}
            </ul>
          </>
        )}
        {p.extra.length > 0 && (
          <>
            <h3 className="text-base font-bold">Extra days</h3>
            <ul className="flex flex-col gap-2">
              {p.extra.map((day) => (
                <li key={day} className="flex items-center gap-3">
                  <span className="text-base">{formatDay(day)}</span>
                  <form action={removeExtra} className="ml-auto">
                    <input type="hidden" name="day" value={day} />
                    <SecondaryButton type="submit">Remove</SecondaryButton>
                  </form>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="study-times">
        <h2 id="study-times" className="text-xl font-bold">
          Study times
        </h2>
        {!p.availability.set && (
          <p className="text-sm text-zinc-700">
            Not chosen yet, so the plan uses Monday to Thursday, about 20 minutes.
          </p>
        )}
        <StudyTimesForm
          action={saveStudyTimesAction.bind(null, p.child.id)}
          initial={p.availability}
        />
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="daily-missions">
        <h2 id="daily-missions" className="text-xl font-bold">
          Daily missions
        </h2>
        <p className="text-sm text-zinc-700">
          The study times also set how long {p.child.nickname}&apos;s daily mission is.
        </p>
        <MissionsSwitch
          childId={p.child.id}
          nickname={p.child.nickname}
          on={await missionsOn(getDb(), p.child.id)}
          from="plan"
        />
      </section>
    </>
  );
}

export default function StudyPlanPage({
  params,
  searchParams,
}: PageProps<"/account/calendar/plan/[childId]">) {
  return (
    <Page title="Study plan">
      <Suspense fallback={<p>Loading...</p>}>
        <Plan params={params} searchParams={searchParams as Promise<{ notice?: string }>} />
      </Suspense>
      <Link href="/account/calendar" className="min-h-12 text-blue-700 underline">
        Back to the calendar
      </Link>
    </Page>
  );
}

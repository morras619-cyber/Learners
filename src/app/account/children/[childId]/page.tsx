import type { Metadata } from "next";
import { LANGUAGE_NAMES, toLanguage } from "@/i18n/languages";
import { ART_FORM_NAMES, ART_FORMS_GRADE, type ArtForm } from "@/curriculum/art-forms";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Alert, Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { childProgress } from "@/dashboard/dashboard";
import { classTopicsForLearner, learnerOptions } from "@/curriculum/browse";
import { getConfig } from "@/lib/config";
import { formatDay, formatTime } from "@/dashboard/format";
import { avatarFor } from "@/lib/avatars";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";
import { checkupTopicIds } from "@/diagnosis/report";
import { missionsOn } from "@/missions/mission";
import { answersToCheck } from "@/exams/practice-test";
import { linkButton } from "./progress/ProgressParts";
import { progressWords } from "./progress/progress-words";
import { MissionsSwitch } from "./missions/MissionsSwitch";
import { readWithChildNote } from "@/questions/read-aloud";

export const metadata: Metadata = { title: "Progress - Wraggies" };

const LEVEL_STYLES: Record<string, string> = {
  getting_started: "bg-sky-100 text-sky-950",
  building_confidence: "bg-violet-100 text-violet-950",
  strong: "bg-green-100 text-green-950",
};

/** Check-ups and their follow-ups show no marks: they are for finding out, not for scoring. */
const KIND_NAMES: Record<string, string> = {
  checkup: "Check-up",
  lesson: "Lesson",
  guided: "Practice with hints",
  independent: "Practice on their own",
  retest: "Retest",
  journey: "Teaching session",
};

async function Progress({ params }: { params: Promise<{ childId: string }> }) {
  const parent = await requireParent();
  const { childId } = await params;
  // Only this parent's own children; anything else is "not found".
  const p = await childProgress(getDb(), parent.userId, childId).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  const now = new Date();
  const { child } = p;
  const { intelligentHome } = getConfig();
  const words = progressWords("en"); // this page is in English
  const locked = child.pinLockedUntil && child.pinLockedUntil > now;
  const hasCheckups =
    (await checkupTopicIds(getDb(), child, getConfig().allowDraftContent)).length > 0;
  const editHref = `/account/children/${child.id}/edit`;
  const readNote = readWithChildNote(
    child.gradeNumber,
    toLanguage(child.homeLanguage),
    child.nickname,
  );
  const missionsOff = !(await missionsOn(getDb(), child.id));
  // What the child told us in their welcome: their own words, never evidence (src/learning/welcome.ts).
  const said = await getDb().subject.findMany({
    where: { code: { in: [...child.saysEnjoys, ...child.saysHard] } },
    select: { code: true, name: true },
  });
  const subjectName = (code: string) => said.find((s) => s.code === code)?.name ?? code;
  // Written answers in practice tests waiting for the parent to check (Stage 46).
  const toCheck = await answersToCheck(getDb(), parent.userId, child.id);
  const inClass = await classTopicsForLearner(getDb(), child.id, {
    ...learnerOptions(child, getConfig().allowDraftContent),
    language: undefined, // parent screens are in English
  });

  return (
    <>
      {(p.showsDraft || inClass.some((c) => c.draft)) && <PrototypeBanner />}
      <div className="flex items-center gap-3">
        <span className="text-5xl" aria-hidden>
          {avatarFor(child.avatarKey).emoji}
        </span>
        <div>
          <h2 className="text-2xl font-bold">{child.nickname}</h2>
          <p className="text-base text-zinc-700">
            Grade {child.gradeNumber} · {LANGUAGE_NAMES[toLanguage(child.language)]}
          </p>
          <p className="text-sm text-zinc-700">
            {LANGUAGE_NAMES[toLanguage(child.homeLanguage)]} Home Language ·{" "}
            {LANGUAGE_NAMES[toLanguage(child.homeLanguage) === "en" ? "af" : "en"]} First Additional
            Language
          </p>
          {child.gradeNumber === ART_FORMS_GRADE && (
            <p className="text-sm text-zinc-700">
              Creative Arts:{" "}
              {child.artForms.length > 0 ? (
                child.artForms.map((a) => ART_FORM_NAMES[a as ArtForm]).join(" and ")
              ) : (
                <>
                  not chosen yet (all four shown).{" "}
                  <Link href={editHref} className="text-blue-700 underline">
                    Choose two
                  </Link>
                </>
              )}
            </p>
          )}
        </div>
      </div>
      {readNote && <Alert kind="info">{readNote}</Alert>}
      {locked && (
        <Alert kind="error">
          {child.nickname}&apos;s profile is locked after too many wrong PINs.{" "}
          <Link href={editHref} className="underline">
            Set a new PIN
          </Link>{" "}
          to unlock it now, or wait 15 minutes.
        </Alert>
      )}

      {intelligentHome && (
        // LE8: one account of the learning (the same source as the child's My Progress), so the
        // older "Topics" labels and pointers below are left out, never shown beside it.
        <section className="flex flex-col gap-2" aria-labelledby="how-going">
          <h2 id="how-going" className="text-xl font-bold">
            {words.title}
          </h2>
          <Link href={`/account/children/${child.id}/progress`} className={linkButton}>
            {words.open(child.nickname)}
          </Link>
          <Link href={`/account/children/${child.id}/week`} className={linkButton}>
            {words.week.link}
          </Link>
        </section>
      )}

      {!intelligentHome && p.suggestions.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">Worth practising together</h2>
          <ul className="flex flex-col gap-2">
            {p.suggestions.map((s) => (
              <li key={s.objectiveId} className="rounded-lg border-2 border-amber-300 p-3">
                <p className="font-semibold">
                  {s.topicTitle} <span className="font-normal text-zinc-700">({s.subject})</span>
                </p>
                <p className="text-base">{s.objectiveText}</p>
                <p className="mt-1 text-sm text-zinc-700">
                  {child.nickname} has answered {s.answers} questions on this over {s.sessions}{" "}
                  practice sessions, and fewer than half of the recent ones were right. A few short
                  sessions, or doing a couple together, usually helps. This is a pointer, not a test
                  result.
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!intelligentHome && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-bold">Topics</h2>
          {p.subjects.length === 0 && (
            <p className="text-base text-zinc-700">
              {child.nickname} has not practised any topics yet.
            </p>
          )}
          {p.subjects.map((s) => (
            <div key={s.name} className="flex flex-col gap-2">
              <h3 className="text-lg font-semibold">{s.name}</h3>
              {s.terms.map((t) => (
                <div key={t.number} className="flex flex-col gap-1">
                  <h4 className="text-base font-semibold text-zinc-700">Term {t.number}</h4>
                  <ul className="flex flex-col gap-1">
                    {t.topics.map((topic) => (
                      <li
                        key={topic.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-zinc-300 p-3"
                      >
                        <span className="text-base">
                          {topic.title}
                          {topic.masteryStar && (
                            <span className="block text-sm font-semibold text-amber-800">
                              ★ Mastery challenge done
                            </span>
                          )}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${LEVEL_STYLES[topic.level] ?? ""}`}
                        >
                          {topic.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
          <details className="text-sm text-zinc-700">
            <summary className="min-h-12 cursor-pointer py-3 font-semibold">
              What do these labels mean?
            </summary>
            <ul className="flex list-disc flex-col gap-1 pl-6">
              <li>
                <strong>Getting started</strong>: has begun this topic. Early days.
              </li>
              <li>
                <strong>Building confidence</strong>: getting at least half right over several
                questions.
              </li>
              <li>
                <strong>Strong</strong>: most answers right, over at least 2 separate sessions.
              </li>
            </ul>
            <p className="mt-2">
              A topic only moves up when every part {child.nickname} has practised gets there.
              Labels are based on practice in this app only.
            </p>
          </details>
        </section>
      )}

      {hasCheckups && (
        <section className="flex flex-col gap-2" aria-labelledby="checkups">
          <h2 id="checkups" className="text-xl font-bold">
            Check-ups
          </h2>
          <p className="text-base">
            Short check-ups that look for which part of a topic is hard, and why. Labels only appear
            once there is enough evidence.
          </p>
          <Link
            href={`/account/children/${child.id}/checkup`}
            className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
          >
            See what the check-ups show
          </Link>
        </section>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">Recent activity</h2>
        {p.recent.length === 0 && <p className="text-base text-zinc-700">Nothing yet.</p>}
        <ul className="flex flex-col gap-1">
          {p.recent.map((r) => (
            <li key={r.id} className="rounded-lg border border-zinc-300 p-3 text-base">
              <span className="text-sm text-zinc-700">
                {formatDay(r.at, now)}, {formatTime(r.at)}
              </span>
              <br />
              {r.activity === "quick" || r.activity === "memory"
                ? `${ACTIVITY_NAMES[r.activity]}: ${r.subject}`
                : r.activity !== "round"
                  ? `${ACTIVITY_NAMES[r.activity]}: ${r.topicTitle}`
                  : r.topicTitle}
              <br />
              <span className="text-sm text-zinc-700">
                {r.kind !== "practice"
                  ? `${KIND_NAMES[r.kind]} · ${r.answered} question${r.answered === 1 ? "" : "s"}${r.finished ? "" : " so far"}`
                  : r.finished
                    ? `${r.correct} of ${r.answered} right`
                    : `Stopped after ${r.answered} question${r.answered === 1 ? "" : "s"}`}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="in-class-now">
        <h2 id="in-class-now" className="text-xl font-bold">
          In class now
        </h2>
        {inClass.length === 0 ? (
          <p className="text-base text-zinc-700">
            Not chosen yet. Tell us what {child.nickname}&apos;s class is busy with, and it is shown
            first.
          </p>
        ) : (
          <ul className="flex flex-col gap-1">
            {inClass.map((c) => (
              <li key={c.topicId} className="rounded-lg border-2 border-green-400 p-3 text-base">
                <span className="text-sm text-zinc-700">{c.subjectName}</span>
                <br />
                {c.title}
              </li>
            ))}
          </ul>
        )}
        <Link
          href={`/account/children/${child.id}/class`}
          className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
        >
          Choose what {child.nickname} is doing in class
        </Link>
      </section>

      {(child.saysEnjoys.length > 0 || child.saysHard.length > 0) && (
        <section className="flex flex-col gap-2" aria-labelledby="child-says">
          <h2 id="child-says" className="text-xl font-bold">
            What {child.nickname} told us
          </h2>
          {child.saysEnjoys.length > 0 && (
            <p className="text-base">Enjoys: {child.saysEnjoys.map(subjectName).join(", ")}</p>
          )}
          {child.saysHard.length > 0 && (
            <p className="text-base">Finds hard: {child.saysHard.map(subjectName).join(", ")}</p>
          )}
          <p className="text-sm text-zinc-700">
            This is what {child.nickname} said, not a result. We use it only to choose where to look
            first; {child.nickname}&apos;s answers decide what we teach.
          </p>
        </section>
      )}

      <section className="flex flex-col gap-2" aria-labelledby="daily-missions">
        <h2 id="daily-missions" className="text-xl font-bold">
          Daily missions
        </h2>
        <MissionsSwitch
          childId={child.id}
          nickname={child.nickname}
          on={!missionsOff}
          from="progress"
        />
        <Link
          href={`/account/children/${child.id}/missions`}
          className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
        >
          Today&apos;s mission and the last 14 days
        </Link>
      </section>

      <Link
        href={`/account/children/${child.id}/tests`}
        className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        {toCheck > 0
          ? `Practice test results (${toCheck} ${toCheck === 1 ? "answer" : "answers"} to check)`
          : "Practice test results"}
      </Link>

      <Link
        href={`/account/calendar/add/${child.id}`}
        className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        Add a test, project or sport to the calendar
      </Link>

      <Link
        href={editHref}
        className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        Edit profile or change PIN
      </Link>
      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">{child.nickname}&apos;s data</h2>
        <form method="post" action={`/account/children/${child.id}/export`}>
          <button
            type="submit"
            className="min-h-12 w-full rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
          >
            Download {child.nickname}&apos;s data
          </button>
        </form>
        <p className="text-sm text-zinc-700">
          A file with everything Wraggies stores about {child.nickname} (a JSON file, readable in
          any text editor).
        </p>
        <Link
          href={`/account/children/${child.id}/delete`}
          className="flex min-h-12 items-center justify-center rounded-lg border-2 border-red-700 px-4 text-lg font-semibold text-red-800"
        >
          Delete {child.nickname}&apos;s profile
        </Link>
      </section>
    </>
  );
}

/** Stage 34 activities, as the parent sees them. */
const ACTIVITY_NAMES = {
  round: "Practice",
  quick: "Quick challenge",
  memory: "Memory challenge",
  mastery: "Mastery challenge",
  puzzle: "Puzzles",
  game_check: "Pizza Shop check",
} as const;

export default function ChildProgressPage({ params }: PageProps<"/account/children/[childId]">) {
  return (
    <Page title="Progress">
      <Suspense fallback={<p>Loading...</p>}>
        <Progress params={params} />
      </Suspense>
      <Link href="/account" className="min-h-12 text-blue-700 underline">
        Back to your account
      </Link>
    </Page>
  );
}

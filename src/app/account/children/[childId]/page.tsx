import { LANGUAGE_NAMES, toLanguage } from "@/i18n/languages";
import { ART_FORMS_GRADE } from "@/curriculum/art-forms";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import {
  EnglishOnly,
  InLanguage,
  ParentLanguageSwitch,
  ParentText,
  parentTitle,
} from "@/components/ParentLanguage";
import { ChosenNow } from "@/components/parent/ChosenNow";
import { ParentBody, ParentHead, ParentPage } from "@/components/parent/ParentPage";
import { saidAtAGlance } from "@/dashboard/parent-story";
import { Glance } from "./progress/Glance";
import { Alert, Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { homeworkParentFor } from "@/i18n/homework-parent";
import { parentWords } from "@/i18n/parent";
import { pinWords } from "@/i18n/pin-words";
import { minutesLeft } from "@/lib/family-device";
import { childProgress } from "@/dashboard/dashboard";
import { parentProgress } from "@/dashboard/parent-progress";
import { evidenceReader } from "@/evidence/child";
import { evidenceLines } from "@/i18n/parent/evidence";
import { officialName, parentTopicName } from "@/i18n/topic-names-for-parents";
import { classTopicsForLearner, learnerOptions } from "@/curriculum/browse";
import { todayInSA } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { formatDay, formatTime } from "@/dashboard/format";
import { avatarFor } from "@/lib/avatars";
import { ChildNotFoundError } from "@/lib/learners";
import { logServerError } from "@/lib/server-log";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { checkupTopicIds } from "@/diagnosis/report";
import { missionsOn } from "@/missions/mission";
import { answersToCheck } from "@/exams/practice-test";
import { calmWords } from "./progress/calm-words";
import { Fold } from "./progress/Fold";
import {
  asksParent,
  CountedChange,
  card,
  InThePlan,
  NextLine,
  PlainAnswer,
  RowLink,
  Rows,
  WhatYouCanDo,
  YouLine,
} from "./progress/ProgressParts";
import { progressWords } from "./progress/progress-words";
import { MissionsSwitch } from "./missions/MissionsSwitch";
import { readWithChildNote } from "@/questions/read-aloud";

export const generateMetadata = () => parentTitle((w) => w.child.title);

const LEVEL_STYLES: Record<string, string> = {
  getting_started: "bg-sky-100 text-sky-950",
  building_confidence: "bg-violet-100 text-violet-950",
  strong: "bg-green-100 text-green-950",
};

type Props = PageProps<"/account/children/[childId]">;

async function Progress({ params, searchParams }: Props) {
  const parent = await requireParent();
  const { childId } = await params;
  const settingsOpen = (await searchParams).settings === "open";
  const db = getDb();
  const { intelligentHome, allowDraftContent, teachingEngine } = getConfig();
  const language = await parentLanguage();
  const w = parentWords(language);
  const t = w.child;
  // Only this parent's own children; anything else is "not found".
  const evidence = evidenceReader(db);
  const p = await childProgress(getDb(), parent.userId, childId, {
    language,
    allowDraftContent,
    evidence,
  }).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  const now = new Date();
  const { child } = p;
  const words = progressWords(language);
  const closed = minutesLeft(child.pinLockedUntil, now);
  const pin = pinWords(language);
  const hasCheckups =
    (await checkupTopicIds(getDb(), child, getConfig().allowDraftContent)).length > 0;
  const editHref = `/account/children/${child.id}/edit`;
  const readNote = readWithChildNote(
    child.gradeNumber,
    toLanguage(child.homeLanguage),
    child.nickname,
    language,
  );
  const missionsOff = !(await missionsOn(getDb(), child.id));
  // What the child told us in their welcome: their own words, never evidence (src/learning/welcome.ts).
  const said = await getDb().subject.findMany({
    where: { code: { in: [...child.saysEnjoys, ...child.saysHard] } },
    select: {
      code: true,
      name: true,
      names: { where: { language }, select: { name: true } },
    },
  });
  const subjectName = (code: string) => {
    const s = said.find((x) => x.code === code);
    return s?.names[0]?.name ?? s?.name ?? code;
  };
  // Written answers in practice tests waiting for the parent to check (Stage 46).
  const toCheck = await answersToCheck(getDb(), parent.userId, child.id);
  const inClass = await classTopicsForLearner(getDb(), child.id, {
    ...learnerOptions(child, getConfig().allowDraftContent),
    language, // the parent's, not the child's
  });

  const artForms = child.gradeNumber === ART_FORMS_GRADE && (
    <p className="text-sm text-zinc-700">
      {t.arts}{" "}
      {child.artForms.length > 0 ? (
        child.artForms.map((a) => t.artNames[a]).join(t.and)
      ) : (
        <>
          {t.artsNotChosen}{" "}
          <Link href={editHref} className="text-blue-700 underline">
            {t.chooseTwo}
          </Link>
        </>
      )}
    </p>
  );
  const lockedNote = closed && (
    <Alert kind="error">
      {pin.parent.closed(child.nickname, pin.time(closed))}{" "}
      <Link href={editHref} className="underline">
        {pin.parent.openLink}
      </Link>
    </Alert>
  );
  const childSaid = (child.saysEnjoys.length > 0 || child.saysHard.length > 0) && (
    <section className="flex flex-col gap-2" aria-labelledby="child-says">
      <h2 id="child-says" className="text-xl font-bold">
        {t.said(child.nickname)}
      </h2>
      {child.saysEnjoys.length > 0 && (
        <p className="text-base">
          {t.enjoys} {child.saysEnjoys.map(subjectName).join(", ")}
        </p>
      )}
      {child.saysHard.length > 0 && (
        <p className="text-base">
          {t.hard} {child.saysHard.map(subjectName).join(", ")}
        </p>
      )}
      <p className="text-sm text-zinc-700">{t.saidNote(child.nickname)}</p>
    </section>
  );
  // The names the child reads, on the calm page only; the older page keeps the plan's own.
  const reader = { gradeNumber: child.gradeNumber, language };
  const nameOf = intelligentHome ? parentTopicName(reader) : (title: string) => title;
  const recent = (
    <ul className="flex flex-col gap-1">
      {p.recent.map((r) => (
        <li key={r.id} className="rounded-lg border border-zinc-300 p-3 text-base">
          <span className="text-sm text-zinc-700">
            {formatDay(r.at, now, language)}, {formatTime(r.at)}
          </span>
          <br />
          {r.activity === "quick" || r.activity === "memory"
            ? `${t.activity[r.activity]}: ${r.subject}`
            : r.activity !== "round"
              ? `${t.activity[r.activity]}: ${nameOf(r.topicTitle)}`
              : nameOf(r.topicTitle)}
          <br />
          <span className="text-sm text-zinc-700">
            {r.kind !== "practice"
              ? `${t.kind[r.kind]} · ${t.questions(r.answered, !r.finished)}`
              : r.finished
                ? t.right(r.correct, r.answered)
                : t.stopped(r.answered)}
          </span>
        </li>
      ))}
    </ul>
  );

  if (intelligentHome) {
    // Founder, 25 December 2026: four short blocks instead of eleven buttons of the same weight.
    // LE8: one account of the learning (the same source as the child's My Progress), so the older
    // "Topics" labels and pointers are left out, never shown beside it. If it cannot be made, the
    // page still opens.
    const learning = await parentProgress(db, parent.userId, child.id, {
      language,
      allowDraftContent,
      teachingEngine,
      evidence,
    }).catch((error) => {
      logServerError(error, { event: "child_page_learning" });
      return null;
    });
    const calm = calmWords(language);
    const base = `/account/children/${child.id}`;
    return (
      <InLanguage language={language}>
        <ParentHead
          title={child.nickname}
          avatar={avatarFor(child.avatarKey).emoji}
          under={w.grade(child.gradeNumber)}
          back={{ href: "/account", text: calm.family }}
          language={language}
          here={base}
          draft={p.showsDraft || !!learning?.showsDraft || inClass.some((c) => c.draft)}
        />
        <ParentBody>
          {artForms}
          {lockedNote}
          {readNote && <Alert kind="info">{readNote}</Alert>}
          <div className="grid items-start gap-4 md:grid-cols-[3fr_2fr]">
            <section className={card} aria-labelledby="how-going">
              <h2 id="how-going" className="text-xl font-bold">
                {words.title}
              </h2>
              {learning && (
                <>
                  <PlainAnswer p={learning} growth counts={false} />
                  <Glance p={learning} today={todayInSA()} />
                  {asksParent(learning) ? <WhatYouCanDo p={learning} /> : <YouLine p={learning} />}
                  <NextLine p={learning} said={saidAtAGlance(learning, todayInSA())} />
                </>
              )}
              <Link
                href={`${base}/progress`}
                className="flex min-h-12 items-center justify-center rounded-xl bg-blue-700 px-4 text-center text-lg font-semibold text-white"
              >
                {words.open(child.nickname)}
              </Link>
              <Rows>
                <RowLink href={`${base}/week`}>{words.week.link}</RowLink>
                <RowLink href={`${base}/tests`}>{t.tests(toCheck)}</RowLink>
                {hasCheckups && <RowLink href={`${base}/checkup`}>{t.checkupsLink}</RowLink>}
              </Rows>
              {/* What was done is context, not learning (LE8.06): one tap away. */}
              {p.recent.length > 0 && (
                <Fold title={`${t.recent}: ${p.recent.length}`} testId="recent">
                  {recent}
                </Fold>
              )}
            </section>

            <div className="flex min-w-0 flex-col gap-4">
              <section className={card} aria-labelledby="school">
                <h2 id="school" className="text-xl font-bold">
                  {calm.school}
                </h2>
                <h3 className="text-base font-semibold">{t.inClass}</h3>
                {inClass.length === 0 ? (
                  <p className="text-base text-zinc-700">{t.inClassNone(child.nickname)}</p>
                ) : (
                  <ul className="flex flex-col gap-1">
                    {inClass.map((c) => (
                      <li key={c.topicId} className="text-base">
                        {c.subjectName}: {parentTopicName(reader)(c.title)}
                        <InThePlan official={officialName(reader, c.title)} language={language} />
                      </li>
                    ))}
                  </ul>
                )}
                <Rows>
                  <RowLink href={`${base}/class`}>{t.inClassChoose(child.nickname)}</RowLink>
                  <RowLink href={`/account/calendar/add/${child.id}`}>{t.addEvent}</RowLink>
                </Rows>
              </section>

              <Fold
                boxed
                testId="settings"
                open={settingsOpen}
                title={calm.settingsFor(child.nickname)}
              >
                <RowLink href={editHref}>{t.edit}</RowLink>
                <p className="text-base">
                  {LANGUAGE_NAMES[toLanguage(child.homeLanguage)]} {t.homeLanguage} ·{" "}
                  {LANGUAGE_NAMES[toLanguage(child.homeLanguage) === "en" ? "af" : "en"]} {t.fal}
                </p>
                <h3 className="text-lg font-semibold">{w.suggestions.title}</h3>
                <MissionsSwitch
                  childId={child.id}
                  nickname={child.nickname}
                  on={!missionsOff}
                  from="settings"
                  language={language}
                />
                <RowLink href={`${base}/missions`}>{w.suggestions.earlier}</RowLink>
                {childSaid}
                {/* The Homework Helper itself also needs drafts, so its explanation does too (LE6.25). */}
                {allowDraftContent && (
                  <RowLink href={`${base}/homework`}>{homeworkParentFor(language).link}</RowLink>
                )}
              </Fold>
            </div>
          </div>
          {/* Download and delete are never folded away. */}
          <EnglishOnly language={language}>
            <section className={card}>
              <h2 className="text-xl font-bold">{child.nickname}&apos;s data</h2>
              <form method="post" action={`${base}/export`}>
                <button
                  type="submit"
                  className="flex min-h-12 w-full items-center justify-between text-left text-base font-semibold"
                >
                  Download {child.nickname}&apos;s data <span aria-hidden="true">›</span>
                </button>
              </form>
              <p className="text-sm text-zinc-700">
                A file with everything Wraggies stores about {child.nickname} (a JSON file, readable
                in any text editor).
              </p>
              <Link
                href={`${base}/delete`}
                className="flex min-h-12 items-center justify-between border-t border-zinc-200 text-base font-semibold text-red-800"
              >
                Delete {child.nickname}&apos;s profile <span aria-hidden="true">›</span>
              </Link>
            </section>
          </EnglishOnly>
        </ParentBody>
      </InLanguage>
    );
  }

  return (
    <InLanguage language={language}>
      <ParentLanguageSwitch language={language} back={`/account/children/${child.id}`} />
      {(p.showsDraft || inClass.some((c) => c.draft)) && <PrototypeBanner language={language} />}
      <div className="flex items-center gap-3">
        <span className="text-5xl" aria-hidden>
          {avatarFor(child.avatarKey).emoji}
        </span>
        <div>
          <h2 className="text-2xl font-bold">{child.nickname}</h2>
          <p className="text-base text-zinc-700">
            {w.grade(child.gradeNumber)} · {LANGUAGE_NAMES[toLanguage(child.language)]}
          </p>
          <p className="text-sm text-zinc-700">
            {LANGUAGE_NAMES[toLanguage(child.homeLanguage)]} {t.homeLanguage} ·{" "}
            {LANGUAGE_NAMES[toLanguage(child.homeLanguage) === "en" ? "af" : "en"]} {t.fal}
          </p>
          {artForms}
        </div>
      </div>
      {readNote && <Alert kind="info">{readNote}</Alert>}
      {lockedNote}

      {p.suggestions.length > 0 && (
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
                        {evidenceLines(topic.answers, "en").shown.map((x) => (
                          <span key={x} className="block text-sm text-zinc-700">
                            {x}
                          </span>
                        ))}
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
        <CountedChange on={p.recounted} language="en" />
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
            A topic only moves up when every part {child.nickname} has practised gets there. Labels
            are based on practice in this app only.
          </p>
        </details>
      </section>

      {hasCheckups && (
        <section className="flex flex-col gap-2" aria-labelledby="checkups">
          <h2 id="checkups" className="text-xl font-bold">
            {t.checkups}
          </h2>
          <p className="text-base">{t.checkupsHow}</p>
          <Link
            href={`/account/children/${child.id}/checkup`}
            className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
          >
            {t.checkupsLink}
          </Link>
        </section>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">{t.recent}</h2>
        {p.recent.length === 0 && <p className="text-base text-zinc-700">{t.nothing}</p>}
        {recent}
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="in-class-now">
        <h2 id="in-class-now" className="text-xl font-bold">
          {t.inClass}
        </h2>
        {inClass.length === 0 ? (
          <p className="text-base text-zinc-700">{t.inClassNone(child.nickname)}</p>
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
          {t.inClassChoose(child.nickname)}
        </Link>
      </section>

      {childSaid}

      <section className="flex flex-col gap-2" aria-labelledby="daily-missions">
        <h2 id="daily-missions" className="text-xl font-bold">
          {t.missions}
        </h2>
        <MissionsSwitch
          childId={child.id}
          nickname={child.nickname}
          on={!missionsOff}
          from="progress"
          language={language}
        />
        <Link
          href={`/account/children/${child.id}/missions`}
          className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
        >
          {t.missionsLink}
        </Link>
      </section>

      <Link
        href={`/account/children/${child.id}/tests`}
        className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        {t.tests(toCheck)}
      </Link>

      <Link
        href={`/account/calendar/add/${child.id}`}
        className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        {t.addEvent}
      </Link>

      <Link
        href={editHref}
        className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        {t.edit}
      </Link>
      <EnglishOnly language={language}>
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
      </EnglishOnly>
    </InLanguage>
  );
}

function ChildPage({ params, searchParams }: Props) {
  // The page's title is the name of the parent's own child, in its header (known once read).
  if (getConfig().intelligentHome)
    return (
      <ParentPage>
        <Suspense fallback={<p className="p-6">Loading...</p>}>
          <Progress params={params} searchParams={searchParams} />
        </Suspense>
      </ParentPage>
    );
  return (
    <Page title={parentWords("en").child.title}>
      <Suspense fallback={<p>Loading...</p>}>
        <Progress params={params} searchParams={searchParams} />
      </Suspense>
      <Link href="/account" className="min-h-12 text-blue-700 underline">
        <ParentText of={(w) => w.backToAccount} />
      </Link>
    </Page>
  );
}

export default function ChildProgressPage(props: Parameters<typeof ChildPage>[0]) {
  return <ChosenNow page={() => ChildPage(props)} />;
}

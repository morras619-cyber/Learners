import { ParentBody, ParentHead, ParentLoading, ParentPage } from "@/components/parent/ParentPage";
import { overviewWords } from "@/app/account/children/[childId]/progress/overview-words";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/app/account/dashboard/[childId]/Icon";
import { InLanguage, parentTitle } from "@/components/ParentLanguage";
import { LOOK, ResultCounts, ResultIcon } from "@/components/parent/ResultMark";
import { subjectLook } from "@/components/parent/subject-look";
import { Alert } from "@/components/ui";
import { getDb } from "@/db/client";
import { eventTitle } from "@/i18n/event-title";
import { parentWords } from "@/i18n/parent";
import { youngCheckWords } from "@/i18n/parent/young-checks";
import { practiceExamMessagesFor } from "@/i18n/practice-exam";
import { marksSoFar } from "@/i18n/parent/test-results";
import { formatDay, formatTime } from "@/dashboard/format";
import { canChooseTest } from "@/exams/centre";
import { checkedTestsForParent } from "@/exams/checked-answers";
import { avatarFor } from "@/lib/avatars";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";

export const generateMetadata = () => parentTitle((w) => w.tests.title);

async function Tests({
  params,
  searchParams,
}: {
  params: Promise<{ childId: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const parent = await requireParent();
  const { childId } = await params;
  const { intelligentHome } = getConfig();
  const language = await parentLanguage();
  const w = parentWords(language);
  const t = w.tests;
  const { notice } = await searchParams;
  // Only this parent's own children; anything else is "not found".
  const { child, tests } = await checkedTestsForParent(
    getDb(),
    parent.userId,
    childId,
    language,
  ).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  return (
    <InLanguage language={language}>
      <ParentHead
        title={t.title}
        avatar={avatarFor(child.avatarKey).emoji}
        under={`${child.nickname} · ${w.grade(child.gradeNumber)}`}
        back={{
          href: `/account/children/${child.id}`,
          text: w.backToProgress(child.nickname),
        }}
        language={language}
        here={intelligentHome ? `/account/children/${child.id}/tests` : undefined}
        draft={false}
      />
      <ParentBody>
        {notice === "deleted" && <Alert kind="info">{t.deleted}</Alert>}
        {(tests.length > 0 || canChooseTest(child)) && (
          <p className="text-base">{(intelligentHome ? t.introCentre : t.intro)(child.nickname)}</p>
        )}
        {tests.length === 0 ? (
          <p className="rounded-2xl border border-[#d5e0de] bg-white p-4 text-base">
            {(canChooseTest(child)
              ? intelligentHome
                ? t.noneCentre
                : t.none
              : youngCheckWords(language).none)(child.nickname)}
          </p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {tests.map((test) => {
              const look = subjectLook(test.subject.code);
              return (
                <li key={test.id}>
                  <Link
                    href={`/account/children/${child.id}/tests/${test.id}`}
                    className="flex h-full min-h-12 flex-col gap-3 rounded-2xl bg-white p-5 text-base shadow-[0_1px_2px_rgba(11,63,59,0.07),0_10px_24px_-14px_rgba(11,63,59,0.25)] hover:shadow-[0_0_0_2px_#7fa39d]"
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className="grid h-12 w-12 shrink-0 place-items-center rounded-xl"
                        style={look.colours}
                      >
                        <Icon name={look.icon} size={26} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-lg leading-tight font-bold">
                          {test.kind === "check" ? t.quick : ""}
                          {test.exam
                            ? practiceExamMessagesFor(language).name(test.exam)
                            : test.calendarEvent
                              ? eventTitle(test.calendarEvent.title, language)
                              : test.subject.name}
                        </span>
                        <span className="block text-zinc-700">
                          {(test.exam || test.calendarEvent) && `${test.subject.name} · `}
                          {formatDay(test.startedAt, new Date(), language)}{" "}
                          {formatTime(test.startedAt)}
                        </span>
                      </span>
                    </span>
                    <span className="text-brand-teal-dark text-2xl leading-tight font-bold">
                      {test.completedAt
                        ? marksSoFar(
                            language,
                            t.marks,
                            test.marksAwarded,
                            test.marksChecked,
                            test.waitingCount,
                          )
                        : t.notFinished(test.questionCount, test.total)}
                    </span>
                    {test.completedAt && (
                      <ResultCounts tally={{ ...test.tally, waiting: 0 }} language={language} />
                    )}
                    {test.completedAt && test.byParent > 0 && (
                      <span className="text-zinc-700">{overviewWords(language).byParent}</span>
                    )}
                    {test.completedAt && test.waitingCount > 0 && (
                      <span
                        className="flex items-center gap-2 rounded-xl px-4 py-3 font-semibold"
                        style={{ color: LOOK.waiting.ink, background: LOOK.waiting.tint }}
                      >
                        <ResultIcon state="waiting" />
                        {t.toCheck(test.waitingCount)}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </ParentBody>
    </InLanguage>
  );
}

export default function TestsPage({
  params,
  searchParams,
}: PageProps<"/account/children/[childId]/tests">) {
  return (
    <ParentPage>
      <Suspense fallback={<ParentLoading />}>
        <Tests params={params} searchParams={searchParams as Promise<{ notice?: string }>} />
      </Suspense>
    </ParentPage>
  );
}

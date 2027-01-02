import { ParentLoading } from "@/components/parent/ParentPage";
import { overviewWords } from "@/app/account/children/[childId]/progress/overview-words";
import Link from "next/link";
import { notFound } from "next/navigation";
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
import { youngCheckWords } from "@/i18n/parent/young-checks";
import { practiceExamMessagesFor } from "@/i18n/practice-exam";
import { checkedMarks } from "@/i18n/waiting-answers";
import { formatDay, formatTime } from "@/dashboard/format";
import { canChooseTest } from "@/exams/centre";
import { checkedTestsForParent } from "@/exams/checked-answers";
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
      <ParentLanguageSwitch language={language} back={`/account/children/${child.id}/tests`} />
      {notice === "deleted" && <Alert kind="info">{t.deleted}</Alert>}
      {(tests.length > 0 || canChooseTest(child)) && (
        <p className="text-base">{(intelligentHome ? t.introCentre : t.intro)(child.nickname)}</p>
      )}
      {tests.length === 0 ? (
        <p className="rounded-lg border-2 border-zinc-300 p-3 text-base">
          {(canChooseTest(child)
            ? intelligentHome
              ? t.noneCentre
              : t.none
            : youngCheckWords(language).none)(child.nickname)}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {tests.map((test) => (
            <li key={test.id}>
              <Link
                href={`/account/children/${child.id}/tests/${test.id}`}
                className="flex min-h-12 flex-col rounded-lg border-2 border-zinc-300 p-3 text-base"
              >
                <span className="font-bold">
                  {test.kind === "check" ? t.quick : ""}
                  {test.exam
                    ? practiceExamMessagesFor(language).name(test.exam)
                    : (test.calendarEvent?.title ?? test.subject.name)}{" "}
                  · {formatDay(test.startedAt, new Date(), language)} {formatTime(test.startedAt)}
                </span>
                <span>
                  {test.subject.name} ·{" "}
                  {test.completedAt
                    ? checkedMarks(
                        language,
                        t.marks,
                        test.marksAwarded,
                        test.marksChecked,
                        test.waitingCount,
                      )
                    : t.notFinished(test.questionCount, test.total)}
                </span>
                {test.completedAt && test.byParent > 0 && (
                  <span>{overviewWords(language).byParent}</span>
                )}
                {test.completedAt && test.waitingCount > 0 && (
                  <span className="font-semibold">{t.toCheck(test.waitingCount)}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link href={`/account/children/${child.id}`} className="min-h-12 text-blue-700 underline">
        {w.backToProgress(child.nickname)}
      </Link>
    </InLanguage>
  );
}

export default function TestsPage({
  params,
  searchParams,
}: PageProps<"/account/children/[childId]/tests">) {
  return (
    <Page title={<ParentText of={(w) => w.tests.title} />}>
      <Suspense fallback={<ParentLoading />}>
        <Tests params={params} searchParams={searchParams as Promise<{ notice?: string }>} />
      </Suspense>
    </Page>
  );
}

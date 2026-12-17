import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Alert, Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { formatDay, formatTime } from "@/dashboard/format";
import { practiceTestsForParent } from "@/exams/practice-test";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";

export const metadata: Metadata = { title: "Practice tests - Learners" };

async function Tests({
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
  const { child, tests } = await practiceTestsForParent(getDb(), parent.userId, childId).catch(
    (e) => {
      if (e instanceof ChildNotFoundError) notFound();
      throw e;
    },
  );
  return (
    <>
      {notice === "deleted" && <Alert kind="info">Practice test deleted.</Alert>}
      <p className="text-base">
        Practice tests {child.nickname} took before a test or exam on the calendar. They are kept
        apart from everyday practice and do not change {child.nickname}&apos;s progress. They are
        kept until you delete them.
      </p>
      {tests.length === 0 ? (
        <p className="rounded-lg border-2 border-zinc-300 p-3 text-base">
          No practice tests yet. {child.nickname} can start one from a test or exam on their
          calendar, once it has topics with questions in the app.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {tests.map((t) => (
            <li key={t.id}>
              <Link
                href={`/account/children/${child.id}/tests/${t.id}`}
                className="flex min-h-12 flex-col rounded-lg border-2 border-zinc-300 p-3 text-base"
              >
                <span className="font-bold">
                  {t.kind === "check" ? "Quick check: " : ""}
                  {t.calendarEvent?.title ?? t.subject.name} · {formatDay(t.startedAt, new Date())}{" "}
                  {formatTime(t.startedAt)}
                </span>
                <span>
                  {t.subject.name} ·{" "}
                  {t.completedAt
                    ? `${t.marksAwarded} out of ${t.marksTotal} marks`
                    : `Not finished (${t.questionCount} of ${t.total} answered)`}
                </span>
                {t.completedAt && t.waitingCount > 0 && (
                  <span className="font-semibold">
                    {t.waitingCount === 1
                      ? "1 answer to check"
                      : `${t.waitingCount} answers to check`}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link href={`/account/children/${child.id}`} className="min-h-12 text-blue-700 underline">
        Back to {child.nickname}&apos;s progress
      </Link>
    </>
  );
}

export default function TestsPage({
  params,
  searchParams,
}: PageProps<"/account/children/[childId]/tests">) {
  return (
    <Page title="Practice tests">
      <Suspense fallback={<p>Loading...</p>}>
        <Tests params={params} searchParams={searchParams as Promise<{ notice?: string }>} />
      </Suspense>
    </Page>
  );
}

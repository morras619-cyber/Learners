import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Page, SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import { formatDay, formatTime } from "@/dashboard/format";
import { practiceTestReport } from "@/exams/practice-test";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";
import { deleteTestAction } from "../actions";

export const metadata: Metadata = { title: "Practice test result - Learners" };

async function Report({ params }: { params: Promise<{ childId: string; testId: string }> }) {
  const parent = await requireParent();
  const { childId, testId } = await params;
  // Only this parent's own children and their tests; anything else is "not found".
  const r = await practiceTestReport(getDb(), parent.userId, childId, testId).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  if (!r) notFound();
  const { child, test } = r;
  const name = child.nickname;
  return (
    <>
      <PrototypeBanner />
      <section className="flex flex-col gap-1" aria-labelledby="mark">
        <h2 id="mark" className="text-xl font-bold">
          {test.eventTitle ?? test.subjectName} · {formatDay(test.startedAt, new Date())}{" "}
          {formatTime(test.startedAt)}
        </h2>
        <p className="text-base">
          {test.subjectName}
          {test.blueprintTitle && ` · shaped like: ${test.blueprintTitle}`}
        </p>
        <p className="text-2xl font-bold">
          {test.completed
            ? `${test.correct} out of ${test.total}`
            : `Not finished: ${r.answers.length} of ${test.total} answered`}
        </p>
        <p className="text-base">
          {test.minutesTaken !== null
            ? `Time taken: ${test.minutesTaken} minute${test.minutesTaken === 1 ? "" : "s"} (suggested about ${test.minutes}).`
            : `Suggested time: about ${test.minutes} minutes.`}
        </p>
        <p className="text-sm text-zinc-700">
          A practice test only has questions the app can mark for certain. It is a guide, not the
          school&apos;s mark, and one test is not enough to say a topic is hard.
        </p>
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="per-topic">
        <h2 id="per-topic" className="text-xl font-bold">
          Marks per topic
        </h2>
        <ul className="flex flex-col gap-2">
          {r.perTopic.map((p) => (
            <li key={p.id} className="rounded-lg border-2 border-zinc-300 p-3 text-base">
              {p.title}: <strong>{`${p.right} out of ${p.answered}`}</strong>
              {p.answered < p.questions && ` (${p.questions - p.answered} not answered)`}
            </li>
          ))}
        </ul>
      </section>

      {r.workOnNext.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="work-on">
          <h2 id="work-on" className="text-xl font-bold">
            What to work on next
          </h2>
          <ul className="list-disc pl-5 text-base">
            {r.workOnNext.map((p) => (
              <li key={p.id}>{p.title}</li>
            ))}
          </ul>
          <p className="text-sm text-zinc-700">
            These topics had fewer than about 6 in 10 right. The study plan already gives more time
            to topics {name} finds hard in everyday practice.
          </p>
        </section>
      )}

      {r.mixUps.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="mix-ups">
          <h2 id="mix-ups" className="text-xl font-bold">
            Kinds of mistakes
          </h2>
          <ul className="list-disc pl-5 text-base">
            {r.mixUps.map((x) => (
              <li key={x.text}>
                {x.text}
                {x.count > 1 && ` (${x.count} times)`}
              </li>
            ))}
          </ul>
        </section>
      )}

      {(r.onPaper.length > 0 || r.missingTopics.length > 0) && (
        <section className="flex flex-col gap-2" aria-labelledby="not-in-test">
          <h2 id="not-in-test" className="text-xl font-bold">
            Not in this practice test
          </h2>
          {r.onPaper.length > 0 && (
            <>
              <p className="text-base">The school test also has parts done on paper:</p>
              <ul className="list-disc pl-5 text-base">
                {r.onPaper.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </>
          )}
          {r.missingTopics.length > 0 && (
            <>
              <p className="text-base">
                These ticked topics have no questions in the app yet (revise from the school book):
              </p>
              <ul className="list-disc pl-5 text-base">
                {r.missingTopics.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      <section className="flex flex-col gap-2" aria-labelledby="answers">
        <h2 id="answers" className="text-xl font-bold">
          Every answer
        </h2>
        <ol className="flex flex-col gap-2">
          {r.answers.map((a) => (
            <li key={a.index} className="rounded-lg border-2 border-zinc-300 p-3 text-base">
              <p className="font-semibold">
                {a.index + 1}. {a.prompt}
              </p>
              <p>
                {name}&apos;s answer: {a.given} · {a.correct ? "right" : `right answer: ${a.right}`}
              </p>
              <p className="text-sm text-zinc-700">{a.workedStep}</p>
            </li>
          ))}
        </ol>
      </section>

      <form action={deleteTestAction.bind(null, child.id, test.id)}>
        <SecondaryButton type="submit">Delete this practice test</SecondaryButton>
      </form>
      <Link
        href={`/account/children/${child.id}/tests`}
        className="min-h-12 text-blue-700 underline"
      >
        All of {name}&apos;s practice tests
      </Link>
    </>
  );
}

export default function TestReportPage({
  params,
}: PageProps<"/account/children/[childId]/tests/[testId]">) {
  return (
    <Page title="Practice test result">
      <Suspense fallback={<p>Loading...</p>}>
        <Report params={params} />
      </Suspense>
    </Page>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Alert, Page, SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import { formatDay, formatTime } from "@/dashboard/format";
import { practiceTestReport } from "@/exams/practice-test";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";
import { checkAnswerAction, deleteTestAction } from "../actions";

type Answer = NonNullable<Awaited<ReturnType<typeof practiceTestReport>>>["answers"][number];

/**
 * A written answer (Stage 46): the child's answer, the marking guide (model answer and the
 * points, one mark each, in English for the parent) and tick boxes. Ticking the points and
 * saving gives the marks; a mark the app gave can be changed the same way.
 */
function WrittenCheck({
  a,
  name,
  childId,
  testId,
}: {
  a: Answer;
  name: string;
  childId: string;
  testId: string;
}) {
  const memo = a.written!;
  const ticked = new Set(
    a.pointsTicked ?? (a.markedBy === "app" && a.correct ? memo.points.map((_, i) => i) : []),
  );
  const ownPoints = memo.points.join("|") !== memo.pointsEn.join("|");
  return (
    <div className="flex flex-col gap-2">
      <p className="whitespace-pre-line">
        {memo.format === "on_paper" ? (
          <>{name} wrote this on paper. Look at the page while you mark.</>
        ) : (
          <>
            {name}&apos;s answer: <strong>{a.given}</strong>
          </>
        )}
      </p>
      <p>
        {a.markedBy === "waiting" ? (
          <strong>
            Waiting for you to check ({memo.marks === 1 ? "1 mark" : `${memo.marks} marks`}).
          </strong>
        ) : (
          <>
            <strong>
              {a.marksAwarded} out of {a.marks}
            </strong>{" "}
            {a.markedBy === "parent" ? "(checked by you)" : "(marked by the app)"}
          </>
        )}
      </p>
      {a.nearMiss && (
        <p className="rounded bg-amber-50 p-2 text-sm">
          This looks like a spelling slip of <strong>{a.nearMiss}</strong>.{" "}
          {memo.spellingCounts
            ? "This question tests spelling, so school memos would not give the mark."
            : "School memos do not take marks off for spelling in reading and content questions, unless the spelling changes the meaning."}
        </p>
      )}
      <div className="rounded-lg bg-zinc-50 p-3 text-base">
        <p className="font-semibold">Marking guide (draft, not yet checked by a teacher)</p>
        <p className="whitespace-pre-line">A good answer: {a.right}</p>
        {memo.accept.length > 1 && (
          <p className="text-sm text-zinc-700">Also right: {memo.accept.slice(1).join("; ")}</p>
        )}
        {memo.reasonNeedsFirst && (
          <p className="text-sm text-zinc-700">
            As in school memos: the marks for the reason count only if the first point is right.
          </p>
        )}
      </div>
      <form
        action={checkAnswerAction.bind(null, childId, testId, a.index)}
        className="flex flex-col gap-1"
      >
        <fieldset className="flex flex-col gap-1">
          <legend className="font-semibold">
            Tick what {name}&apos;s answer has (1 mark each):
          </legend>
          {memo.pointsEn.map((point, i) => (
            <label key={i} className="flex min-h-12 items-center gap-3 text-base">
              <input
                type="checkbox"
                name="point"
                value={i}
                defaultChecked={ticked.has(i)}
                className="h-6 w-6 shrink-0"
              />
              <span>
                {point}
                {ownPoints && (
                  <span lang="af" className="block text-sm text-zinc-600">
                    {memo.points[i]}
                  </span>
                )}
              </span>
            </label>
          ))}
        </fieldset>
        <SecondaryButton type="submit">
          {a.markedBy === "waiting" ? "Save the marks" : "Change the marks"}
        </SecondaryButton>
      </form>
    </div>
  );
}

export const metadata: Metadata = { title: "Practice test result - Wraggies" };

async function Report({
  params,
  searchParams,
}: {
  params: Promise<{ childId: string; testId: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const parent = await requireParent();
  const { childId, testId } = await params;
  const { notice } = await searchParams;
  // Only this parent's own children and their tests; anything else is "not found".
  const r = await practiceTestReport(getDb(), parent.userId, childId, testId).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  if (!r) notFound();
  const { child, test } = r;
  const name = child.nickname;
  const waiting = r.answers.filter((a) => a.markedBy === "waiting");
  return (
    <>
      <PrototypeBanner />
      {notice === "checked" && <Alert kind="info">Marks saved.</Alert>}
      {notice === "bad" && <Alert kind="error">Those marks could not be saved. Try again.</Alert>}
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
            ? `${test.marksAwarded} out of ${test.marksTotal} marks`
            : `Not finished: ${r.answers.length} of ${test.total} answered`}
        </p>
        {test.completed && waiting.length > 0 && (
          <p className="text-base font-semibold">
            {waiting.length === 1
              ? "1 written answer is waiting for you to check"
              : `${waiting.length} written answers are waiting for you to check`}{" "}
            (worth {waiting.reduce((s, a) => s + a.marks, 0)} marks, not counted yet).
          </p>
        )}
        <p className="text-base">
          {test.minutesTaken !== null
            ? `Time taken: ${test.minutesTaken} minute${test.minutesTaken === 1 ? "" : "s"} (suggested about ${test.minutes}).`
            : `Suggested time: about ${test.minutes} minutes.`}
        </p>
        <p className="text-sm text-zinc-700">
          The app marks an answer by itself only when it is certain. Written answers it cannot be
          sure of are for you to check with the marking guide. The test is a guide, not the
          school&apos;s mark, and one test is not enough to say a topic is hard.
        </p>
        {/* LE4.09, LE4.17: an honest word when the bank had too few new questions left. */}
        {getConfig().intelligentHome && r.metBefore > 0 && (
          <p className="text-sm text-zinc-700" data-testid="met-before">
            {r.metBefore} of these questions {r.metBefore === 1 ? "was" : "were"} not new to {name}.
            A test asks new questions first and uses earlier ones when there are not enough. A right
            answer to a question seen before may only show that {name} remembers it.
          </p>
        )}
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="per-topic">
        <h2 id="per-topic" className="text-xl font-bold">
          Marks per topic
        </h2>
        <ul className="flex flex-col gap-2">
          {r.perTopic.map((p) => (
            <li key={p.id} className="rounded-lg border-2 border-zinc-300 p-3 text-base">
              {p.title}: <strong>{`${p.marksAwarded} out of ${p.marksChecked} marks`}</strong>
              {p.answered < p.questions && ` (${p.questions - p.answered} not answered)`}
            </li>
          ))}
        </ul>
      </section>

      {test.completed && waiting.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="to-check">
          <h2 id="to-check" className="text-xl font-bold">
            To check
          </h2>
          <ul className="list-disc pl-5 text-base">
            {waiting.map((a) => (
              <li key={a.index}>
                <a href={`#answer-${a.index + 1}`} className="text-blue-700 underline">
                  Question {a.index + 1}
                </a>
                : {a.prompt}
              </li>
            ))}
          </ul>
        </section>
      )}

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
            <li
              key={a.index}
              id={`answer-${a.index + 1}`}
              data-result={a.markedBy === "waiting" ? "waiting" : a.correct ? "right" : "wrong"}
              className="rounded-lg border-2 border-zinc-300 p-3 text-base"
            >
              <p className="font-semibold">
                {a.index + 1}. {a.prompt}
              </p>
              {a.written && test.completed ? (
                <WrittenCheck a={a} name={name} childId={child.id} testId={test.id} />
              ) : (
                <>
                  <p className="whitespace-pre-line">
                    {name}&apos;s answer: {a.given} ·{" "}
                    {a.correct ? "right" : `right answer: ${a.right}`}
                  </p>
                  <p className="text-sm text-zinc-700">{a.workedStep}</p>
                </>
              )}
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
  searchParams,
}: PageProps<"/account/children/[childId]/tests/[testId]">) {
  return (
    <Page title="Practice test result">
      <Suspense fallback={<p>Loading...</p>}>
        <Report params={params} searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}

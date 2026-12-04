import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { parentDiagnosis, type TopicDiagnosis } from "@/diagnosis/report";
import { RULES, type SkillState } from "@/diagnosis/evidence";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";

export const metadata: Metadata = { title: "Check-up - Learners" };

const STATE: Record<SkillState, { label: string; style: string }> = {
  not_enough_evidence: { label: "Not enough evidence yet", style: "bg-zinc-100 text-zinc-900" },
  needs_help: { label: "Needs help", style: "bg-amber-100 text-amber-950" },
  still_learning: { label: "Still learning", style: "bg-sky-100 text-sky-950" },
  strong: { label: "Strong", style: "bg-green-100 text-green-950" },
};

const STEP_NAMES = {
  lesson: "Learn it (a short lesson)",
  guided: "Practise with hints",
  independent: "Practise on their own",
  retest: "Show what they learnt (a short retest)",
} as const;

const STEP_STATUS = {
  done: "done",
  next: "next",
  later: "later",
  tomorrow: "from tomorrow",
} as const;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function Topic({ d, nickname }: { d: TopicDiagnosis; nickname: string }) {
  const targets = d.skills.filter((s) => s.kind === "target");
  return (
    <section className="flex flex-col gap-4" aria-labelledby={`t-${d.topic.id}`}>
      <h2 id={`t-${d.topic.id}`} className="text-xl font-bold">
        {d.topic.subject.name}: {d.topic.title}
      </h2>
      <p className="text-base">
        {d.checkups.finished === 0
          ? `${nickname} has not finished a check-up on this topic yet.`
          : `${plural(d.checkups.finished, "check-up")} on ${plural(d.checkups.days, "day")} · ${plural(d.answers, "answer")} in all.`}
        {d.notSure > 0 && ` ${nickname} said "not sure yet" ${plural(d.notSure, "time")}.`}
      </p>

      <ul className="flex flex-col gap-2" data-testid="skills">
        {targets.map((s) => (
          <li key={s.id} className="rounded-lg border border-zinc-300 p-3 text-base">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong>{s.name}</strong>
              <span
                className={`rounded-full px-3 py-1 text-sm font-semibold ${STATE[s.evidence.state].style}`}
              >
                {STATE[s.evidence.state].label}
              </span>
            </div>
            <p className="text-sm text-zinc-700">
              {s.evidence.answers === 0
                ? "No answers yet."
                : `Based on ${plural(s.evidence.answers, "answer")} on ${plural(s.evidence.days, "day")}, ${s.evidence.right} right.`}
            </p>
            {s.earlier?.verdict === "starts_earlier" && (
              <p className="mt-1 text-sm">
                The gap seems to start earlier: {nickname} also found the earlier-grade skill hard (
                {s.earlier.names.join(", ")}). The practice starts there.
              </p>
            )}
            {s.earlier?.verdict === "earlier_fine" && (
              <p className="mt-1 text-sm">
                The earlier-grade skill ({s.earlier.names.join(", ")}) looks fine, so the difficulty
                is with the Grade 6 step itself.
              </p>
            )}
            {s.improvement && (
              <p className="mt-1 text-sm">
                Before practising: {s.improvement.before.right} of {s.improvement.before.answers}{" "}
                right. In the retests after: {s.improvement.after.right} of{" "}
                {s.improvement.after.answers} right.
              </p>
            )}
          </li>
        ))}
      </ul>

      {d.findings.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-bold">Possible misunderstandings</h3>
          <ul className="flex flex-col gap-2">
            {d.findings.map((f) => (
              <li key={f.code} className="rounded-lg border-2 border-amber-300 p-3 text-base">
                <strong>{f.name}</strong>
                {f.status === "grown_out_of" && (
                  <span className="ml-2 rounded-full bg-green-100 px-2 text-sm">
                    seems to have grown out of it
                  </span>
                )}
                <p className="mt-1">{f.parentText}</p>
                <p className="mt-1 text-sm text-zinc-700">
                  Seen {plural(f.times, "time")} on {plural(f.days, "day")} (
                  {f.skillNames.join(", ")}).
                </p>
                {f.status === "likely" && (
                  <p className="mt-2">
                    <strong>Try together:</strong> {f.doTogether}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {d.wordProblems.flagged && (
        <p className="rounded-lg bg-sky-50 p-3 text-base">
          <strong>Word problems:</strong> {nickname} does the plain calculations well (
          {d.wordProblems.calculation.right} of {d.wordProblems.calculation.answers} right) but
          finds the same maths harder in a story ({d.wordProblems.application.right} of{" "}
          {d.wordProblems.application.answers} right). Reading the question together, and asking
          &quot;what must we find?&quot;, may help more than extra sums.
        </p>
      )}

      {d.plans.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-bold">{nickname}&apos;s next steps</h3>
          {d.plans.map((p) => (
            <div key={p.skillId} className="rounded-lg border border-zinc-300 p-3 text-base">
              <strong>{p.name}</strong>
              <ol className="mt-1 list-decimal pl-6">
                {p.steps.map((s) => (
                  <li key={s.kind}>
                    {STEP_NAMES[s.kind]} ({STEP_STATUS[s.status]})
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

async function Checkup({ params }: { params: Promise<{ childId: string }> }) {
  const parent = await requireParent();
  const { childId } = await params;
  // Only this parent's own children; anything else is "not found".
  const data = await parentDiagnosis(getDb(), parent.userId, childId, {
    allowDraftContent: getConfig().allowDraftContent,
  }).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  const { child, topics } = data;
  return (
    <>
      {topics.some((t) => t.showsDraft) && <PrototypeBanner />}
      <h2 className="text-2xl font-bold">{child.nickname}</h2>
      {topics.length === 0 ? (
        <p className="text-base">
          There are no check-ups for Grade {child.gradeNumber} yet. The first one is for Grade 6
          fractions.
        </p>
      ) : (
        topics.map((d) => <Topic key={d.topic.id} d={d} nickname={child.nickname} />)
      )}
      <details className="rounded-lg border border-zinc-300 p-3 text-base">
        <summary className="min-h-12 cursor-pointer py-3 font-semibold">How this works</summary>
        <ul className="flex list-disc flex-col gap-1 pl-6">
          <li>
            A check-up asks a few questions per skill: some about the idea, some calculations, some
            word problems, and some that check for a common mix-up. {child.nickname} is not told
            right or wrong, and can say &quot;not sure yet&quot;.
          </li>
          <li>
            We only give a label once there is enough evidence: at least {RULES.some.answers}{" "}
            answers, on at least {RULES.some.days} different days, of at least{" "}
            {RULES.some.categories} kinds. One check-up never gives a label.
          </li>
          <li>
            A misunderstanding is only shown when the same kind of wrong answer comes up more than
            once, on different days.
          </li>
          <li>
            These rules are a first version and have not yet been checked against real results. The
            questions have not yet been reviewed by a teacher. Treat this as a hint, not a verdict,
            and talk to {child.nickname}&apos;s teacher if you are worried.
          </li>
        </ul>
      </details>
      <Link href={`/account/children/${child.id}`} className="min-h-12 text-blue-700 underline">
        Back to progress
      </Link>
    </>
  );
}

export default function CheckupReportPage({
  params,
}: PageProps<"/account/children/[childId]/checkup">) {
  return (
    <Page title="Check-up">
      <Suspense fallback={<p>Loading...</p>}>
        <Checkup params={params} />
      </Suspense>
    </Page>
  );
}

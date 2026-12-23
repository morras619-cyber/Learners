import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { parentDiagnosis, type TopicDiagnosis } from "@/diagnosis/report";
import { RULES } from "@/diagnosis/evidence";
import type { Change, HowSure, Overall, SkillWord } from "@/diagnosis/progression";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";

export const metadata: Metadata = { title: "Check-up - Wraggies" };

const WORD: Record<SkillWord, { label: string; style: string }> = {
  not_checked: { label: "Not checked yet", style: "bg-zinc-100 text-zinc-900" },
  not_enough_evidence: { label: "Not enough evidence yet", style: "bg-zinc-100 text-zinc-900" },
  needs_help: { label: "Needs help", style: "bg-amber-100 text-amber-950" },
  still_developing: { label: "Still developing", style: "bg-sky-100 text-sky-950" },
  strong: { label: "Strong", style: "bg-green-100 text-green-950" },
  learnt: { label: "Learnt", style: "bg-green-200 text-green-950" },
};

const OVERALL: Record<Overall, string> = {
  not_enough_evidence: "Not enough evidence yet",
  improving: "Improving",
  mixed: "Some progress, some slipping back",
  keep_practising: "Keep practising",
  doing_well: "Doing well",
};

const SURE: Record<HowSure, string> = {
  not_sure_yet: "Not sure yet",
  fairly_sure: "Fairly sure",
  quite_sure: "Quite sure",
};

const CHANGE: Record<Change["word"], string> = {
  improved: "Improved after practice",
  no_clear_change: "No clear change yet",
  went_back: "Went back a little",
};

/** "2026-03-12" as "12 Mar". */
const shortDay = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

const list = (xs: string[]) =>
  xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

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

type ReportSkill = TopicDiagnosis["skills"][number];
/** One skill of the check-up report. */
function SkillItem({ s, nickname, grade }: { s: ReportSkill; nickname: string; grade: number }) {
  return (
    <li className="rounded-lg border border-zinc-300 p-3 text-base">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong>{s.name}</strong>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${WORD[s.word].style}`}>
          {WORD[s.word].label}
        </span>
      </div>
      <p className="text-sm text-zinc-700">
        {s.evidence.answers === 0
          ? "No answers yet."
          : `Based on ${plural(s.evidence.answers, "answer")} on ${plural(s.evidence.days, "day")}.`}
        {s.word === "learnt" && " Checked again about a week later."}
      </p>
      {s.change && (
        <p className="mt-1 text-sm">
          {CHANGE[s.change.word]}: before {s.change.before.right} of {s.change.before.answers}{" "}
          right, after {s.change.after.right} of {s.change.after.answers}.
        </p>
      )}
      {s.earlier?.verdict === "starts_earlier" && (
        <p className="mt-1 text-sm">
          The gap seems to start earlier: {nickname} also found the earlier-grade skill hard (
          {s.earlier.names.join(", ")}). The practice starts there.
        </p>
      )}
      {s.earlier?.verdict === "earlier_fine" && (
        <p className="mt-1 text-sm">
          The earlier-grade skill ({s.earlier.names.join(", ")}) looks fine, so the difficulty is
          with the Grade {grade} step itself.
        </p>
      )}
    </li>
  );
}

function Topic({
  d,
  nickname,
  grade,
  inJourney,
}: {
  d: TopicDiagnosis;
  nickname: string;
  grade: number;
  /** Skills a teaching journey teaches: their old step list is not shown (it does not apply). */
  inJourney: ReadonlySet<string>;
}) {
  const plans = d.plans.filter((p) => !inJourney.has(p.skillId));
  const targets = d.skills.filter((s) => s.kind === "target");
  const unchecked = targets.filter((s) => s.word === "not_checked" && s.evidence.answers === 0);
  const checked = targets.filter((s) => !unchecked.includes(s));
  const rank = (w: SkillWord) => Object.keys(WORD).indexOf(w);
  const progressed = targets
    .filter(
      (s) =>
        s.change?.word === "improved" ||
        (s.history.length > 1 && rank(s.word) > rank(s.history[0].word)),
    )
    .map((s) => s.name.toLowerCase());
  const practice = targets
    .filter((s) => s.word === "needs_help" || s.word === "still_developing")
    .map((s) => s.name.toLowerCase());
  // Only skills whose word changed: one word since the start is already in the list above.
  const overTime = targets.filter((s) => s.history.length > 1);
  return (
    <section className="flex flex-col gap-4" aria-labelledby={`t-${d.topic.id}`}>
      <h2 id={`t-${d.topic.id}`} className="text-xl font-bold">
        {d.topic.subject.name}: {d.topic.title}
      </h2>
      {d.checkups.finished === 0 ? (
        <p className="text-base">{nickname} has not finished a check-up on this topic yet.</p>
      ) : (
        <div
          className="flex flex-col gap-1 rounded-lg bg-zinc-50 p-3 text-base"
          data-testid="overall"
        >
          <p>
            <strong>Overall: {OVERALL[d.overall]}</strong>
          </p>
          {(progressed.length > 0 || practice.length > 0) && (
            <p>
              {progressed.length > 0 && `${nickname} has made progress with ${list(progressed)}. `}
              {practice.length > 0 &&
                `${list(practice).replace(/^./, (c) => c.toUpperCase())} still ${practice.length === 1 ? "needs" : "need"} practice.`}
            </p>
          )}
          <p>
            How sure are we? {SURE[d.sure.word]}: {plural(d.sure.answers, "answer")} over{" "}
            {plural(d.sure.days, "day")}.
            {d.notSure > 0 && ` ${nickname} said "not sure yet" ${plural(d.notSure, "time")}.`}
          </p>
        </div>
      )}

      {d.resting.length > 0 && (
        <p className="rounded-lg border-2 border-amber-300 p-3 text-base" data-testid="resting">
          <strong>{list(d.resting)}:</strong> this is taking longer than usual. A teacher could help
          find out why. We will not offer more rounds on it for {RULES.rounds.pauseDays} days;{" "}
          {nickname} can still practise freely.
        </p>
      )}

      {checked.length > 0 && (
        <ul className="flex flex-col gap-2" data-testid="skills">
          {checked.map((s) => (
            <SkillItem key={s.id} s={s} nickname={nickname} grade={grade} />
          ))}
        </ul>
      )}
      {unchecked.length > 0 && (
        // Skills with no answers yet, folded away so the result shows first (review N5).
        <details className="rounded-lg border border-zinc-300 p-3 text-base">
          <summary className="min-h-12 cursor-pointer py-3 font-semibold">
            Other skills ({unchecked.length}, not checked yet)
          </summary>
          <ul className="flex flex-col gap-2" data-testid="skills-unchecked">
            {unchecked.map((s) => (
              <SkillItem key={s.id} s={s} nickname={nickname} grade={grade} />
            ))}
          </ul>
        </details>
      )}

      {d.workOnNext && (
        <div
          className="flex flex-col gap-2 rounded-lg border-2 border-teal-600 p-3 text-base"
          data-testid="work-on-next"
        >
          <h3 className="text-lg font-bold">What to work on next</h3>
          <p>
            {d.workOnNext.stepBack && "First a step back: "}
            {d.workOnNext.text}
          </p>
          {d.workOnNext.mixUp && (
            <p>
              A likely mix-up: <strong>{d.workOnNext.mixUp.name}.</strong> {d.workOnNext.mixUp.text}
            </p>
          )}
          <h4 className="font-bold">Try this together (about 10 minutes)</h4>
          <p>{d.workOnNext.tryTogether}</p>
        </div>
      )}

      {overTime.length > 0 && (
        <div className="flex flex-col gap-1" data-testid="over-time">
          <h3 className="text-lg font-bold">Over time</h3>
          <ul className="flex flex-col gap-1 text-base">
            {overTime.map((s) => (
              <li key={s.id}>
                <strong>{s.name}:</strong>{" "}
                {s.history.map((h) => `${WORD[h.word].label} (${shortDay(h.day)})`).join(" → ")}
              </li>
            ))}
          </ul>
        </div>
      )}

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

      {plans.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-bold">{nickname}&apos;s next steps</h3>
          {plans.map((p) => (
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
  // Skills with a teaching journey (only where the teaching engine runs): the journey, shown on
  // "What Learners knows", replaces the old step list for them, as on the child's topic page.
  const inJourney = new Set(
    getConfig().teachingEngine
      ? (
          await getDb().skillJourney.findMany({
            where: { learnerProfileId: child.id },
            select: { skillId: true },
          })
        ).map((r) => r.skillId)
      : [],
  );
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
        topics.map((d) => (
          <Topic
            key={d.topic.id}
            d={d}
            nickname={child.nickname}
            grade={child.gradeNumber}
            inJourney={inJourney}
          />
        ))
      )}
      {topics.length > 0 && (child.gradeNumber === 6 || inJourney.size > 0) && (
        <Link
          href={`/account/children/${child.id}/learning`}
          className="min-h-12 text-blue-700 underline"
        >
          What Wraggies knows so far, skill by skill (early version)
        </Link>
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
            &quot;Not enough evidence yet&quot; means we have not seen enough answers, on enough
            different days, to say anything fair. It is not a bad result: more check-ups will tell.
          </li>
          <li>
            &quot;Learnt&quot; means strong now, and still right when we checked again about a week
            later. &quot;Before&quot; and &quot;after&quot; numbers only appear once there are at
            least {RULES.change.before} answers on each side.
          </li>
          <li>
            A misunderstanding is only shown when the same kind of wrong answer comes up more than
            once, on different days.
          </li>
          <li>
            These rules are a first version and have not yet been checked against real results. The
            questions have not yet been reviewed by a teacher. Treat this as a hint, not a verdict,
            and talk to {child.nickname}&apos;s teacher if you are worried. This is a guide for
            parents, not a diagnosis of a learning difficulty.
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

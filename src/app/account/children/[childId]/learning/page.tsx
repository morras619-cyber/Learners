import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { RULES } from "@/diagnosis/evidence";
import type { HowSure } from "@/diagnosis/progression";
import {
  BRAIN_RULES,
  type Level,
  type Missing,
  type NextStep,
  type Pattern,
} from "@/learning/brain";
import { headsUpWords, journeyFocusWords, journeyForParent } from "@/learning/engine/parent-words";
import { parentHeadsUps } from "@/learning/engine/sitting";
import { QUESTIONS_CHANGED, parentJourneys } from "@/learning/engine/store";
import { parentFractionsBrain, type FractionsSkillBrain } from "@/learning/fractions-brain";
import { todayInSA } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";
import { previewDayShiftOn } from "@/learning/engine/preview-day";
import { EngineTestView } from "./EngineTestView";
import { parentPretendDayPassedAction } from "./actions";
import { JourneyBox, type JourneyBoxProps } from "./JourneyBox";

export const metadata: Metadata = { title: "What Wraggies knows - Wraggies" };

/** The provisional levels (spec 4.6): early rules being checked with teachers. */
const LEVEL: Record<Level, { label: string; style: string }> = {
  not_enough_evidence: { label: "Not enough evidence yet", style: "bg-zinc-100 text-zinc-900" },
  getting_it: { label: "Getting it", style: "bg-sky-100 text-sky-950" },
  can_do_alone: { label: "Can do it alone", style: "bg-green-100 text-green-950" },
  remembers_it: { label: "Remembers it", style: "bg-green-200 text-green-950" },
};

const SURE: Record<HowSure, string> = {
  not_sure_yet: "Not sure yet",
  fairly_sure: "Fairly sure",
  quite_sure: "Quite sure",
};

const PATTERN: Record<Pattern, string | null> = {
  none: null,
  slips: "Some wrong answers, but no pattern: everyone makes slips, so this is not a weakness.",
  pattern:
    "A pattern over several days and kinds of question: this skill needs more work (not from one answer or one day).",
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const date = (d: Date) =>
  d.toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    timeZone: "Africa/Johannesburg",
  });
const shortDay = (day: string) => date(new Date(`${day}T12:00:00Z`));

function missingText(m: Missing): string {
  switch (m.need) {
    case "right_answers":
      return `Right on ${m.want - m.have} more different question${m.want - m.have === 1 ? "" : "s"} (with or without help).`;
    case "days_with_right_answers":
      return `Right answers on ${m.want - m.have} more day${m.want - m.have === 1 ? "" : "s"}.`;
    case "independent_answers":
      return `${m.want - m.have} more answers on their own, on questions new to them.`;
    case "independent_days":
      return `Answers on their own on ${m.want - m.have} more day${m.want - m.have === 1 ? "" : "s"}.`;
    case "kinds_of_question":
      return `Answers on ${m.want - m.have} more kind${m.want - m.have === 1 ? "" : "s"} of question.`;
    case "more_right_alone":
      return `More right on their own: ${m.right} of the last ${m.of} now, ${m.wantRight} needed.`;
    case "mix_up_to_grow_out_of":
      return "A likely mix-up to grow out of first (see the check-up report).";
    case "later_check":
      return `A short check from ${date(m.from)}, with no lesson, hints or help in between.`;
    case "later_check_again":
      return `The last later check did not go well: practise, then another check from ${date(m.from)}.`;
    case "transfer_questions":
      return '"Can use it" (the skill in a new kind of problem) comes in a later part.';
  }
}

function nextText(n: NextStep, nickname: string): string {
  switch (n.step) {
    case "find_out":
      return "Find out where they are: a short check-up.";
    case "look_underneath":
      return `Look underneath: check the earlier skills this one needs, then teach it another way.`;
    case "teach":
      return "Learn it first: a short lesson.";
    case "practise_alone":
      return `Practise on their own (no hints), on new questions, on a day without a lesson on it, so we can see what ${nickname} can do alone.`;
    case "check_later":
      return n.due
        ? "A short check now that some time has passed, to see if it stuck."
        : `Nothing new for now. A short check from ${date(n.from)} to see if it stuck.`;
    case "keep_strong":
      return "Keep it strong with a question now and then.";
  }
}

function Skill({
  s,
  nickname,
  journeys,
}: {
  s: FractionsSkillBrain;
  nickname: string;
  journeys: JourneyBoxProps[];
}) {
  const a = s.activity;
  const i = s.evidence.independent;
  const sup = s.evidence.supported;
  const u = s.understanding;
  const pattern = PATTERN[u.pattern];
  return (
    <li
      className="flex flex-col gap-3 rounded-lg border border-zinc-300 p-3 text-base"
      data-testid="brain-skill"
    >
      <h3 className="text-lg font-bold">{s.name}</h3>
      {journeys.map((j, i) => (
        <JourneyBox key={i} {...j} />
      ))}

      <div className="rounded-lg bg-zinc-50 p-3" data-testid="activity">
        <h4 className="font-bold">1. What {nickname} did</h4>
        {a.questionsAnswered === 0 && a.lessonsRead === 0 ? (
          <p>Nothing on this skill yet.</p>
        ) : (
          <p>
            {plural(a.questionsAnswered, "question")} answered, on {plural(a.days, "day")}
            {a.lessonsRead > 0 && `; ${plural(a.lessonsRead, "lesson")} read`}
            {a.triesAfterHelp > 0 &&
              `; ${a.triesAfterHelp} ${a.triesAfterHelp === 1 ? "try" : "tries"} after help`}
            {a.hintsOpened > 0 && `; ${plural(a.hintsOpened, "hint")} opened`}
            {a.answersShown > 0 && `; asked to see ${plural(a.answersShown, "answer")}`}.
          </p>
        )}
      </div>

      <div className="rounded-lg bg-zinc-50 p-3" data-testid="evidence">
        <h4 className="font-bold">2. What the answers show</h4>
        <p>
          <strong>On their own:</strong>{" "}
          {i.answers === 0
            ? "no answers yet on new questions without help."
            : `right on ${i.right} of ${i.answers} new questions with no help, on ${plural(i.days, "day")}.`}
        </p>
        {sup.answers > 0 && (
          <p>
            <strong>With help or straight after teaching:</strong> right on {sup.right} of{" "}
            {sup.answers}. These show {nickname} is learning; they do not count towards &quot;can do
            it alone&quot;.
          </p>
        )}
      </div>

      <div className="rounded-lg bg-zinc-50 p-3" data-testid="understanding">
        <h4 className="font-bold">3. What we can say so far</h4>
        <p className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-3 py-1 font-semibold ${LEVEL[u.level].style}`}>
            {LEVEL[u.level].label}
          </span>
          <span className="text-sm text-zinc-700">How sure: {SURE[u.sure]}</span>
        </p>
        {pattern && <p className="mt-1">{pattern}</p>}
        {u.laterCheck && (
          <p className="mt-1">
            Later check on {shortDay(u.laterCheck.day)}: {u.laterCheck.right} of {u.laterCheck.of}{" "}
            right.
          </p>
        )}
        {u.missing.length > 0 && (
          <>
            <p className="mt-2 font-semibold">Still needed for the next step up:</p>
            <ul className="list-disc pl-6">
              {u.missing.map((m) => (
                <li key={m.need + ("code" in m ? m.code : "")}>{missingText(m)}</li>
              ))}
            </ul>
          </>
        )}
        {u.history.length > 1 && (
          <p className="mt-2 text-sm text-zinc-700">
            Over time:{" "}
            {u.history.map((h) => `${shortDay(h.day)} ${LEVEL[h.level].label}`).join(" → ")}
          </p>
        )}
      </div>

      <p className="rounded-lg border-2 border-teal-600 p-3" data-testid="next">
        <strong>Next:</strong> {nextText(s.next, nickname)}
      </p>
      <EngineTestView s={s} />
    </li>
  );
}

async function Learning({ params }: { params: Promise<{ childId: string }> }) {
  const parent = await requireParent();
  const { childId } = await params;
  // Only this parent's own children; anything else is "not found".
  const db = getDb();
  const config = getConfig();
  const { child, topics } = await parentFractionsBrain(db, parent.userId, childId, {
    allowDraftContent: config.allowDraftContent,
  }).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  // I4: the teaching journeys (only where the teaching engine runs: never in production).
  const rows = config.teachingEngine ? await parentJourneys(db, parent.userId, childId) : [];
  // Early help (founder decision 1): a gentle note on hard journeys, never in production.
  const headsUps = await parentHeadsUps(db, parent.userId, childId);
  const mixUps = await db.misconception.findMany({
    where: { code: { in: rows.flatMap((r) => (r.mixUp ? [r.mixUp] : [])) } },
    select: { code: true, parentText: true, doTogether: true },
  });
  const today = todayInSA();
  const ended = (j: JourneyBoxProps) =>
    j.view.label === "Finished" || j.view.label === "Stopped early";
  const journeysOf = (code: string, skillName: string): JourneyBoxProps[] =>
    rows
      .filter((r) => r.skillCode === code)
      .map((r) => {
        const m = r.mixUp ? mixUps.find((x) => x.code === r.mixUp) : undefined;
        return {
          // Decision 268: a skill-gap journey says the cause is not known yet (no mix-up named).
          mixUpText: journeyFocusWords(
            r.basis,
            skillName.toLowerCase(),
            r.mixUp ? (m?.parentText ?? r.mixUp) : null,
          ),
          doTogether:
            m?.doTogether ?? "Work through a few examples together, away from the screen.",
          // A round stopped because the questions changed is not counted as a time taught.
          episode:
            rows.filter(
              (x) =>
                x.skillCode === r.skillCode &&
                x.mixUp === r.mixUp &&
                x.basis === r.basis &&
                x.episode < r.episode &&
                x.closedReason !== QUESTIONS_CHANGED,
            ).length + 1,
          view: journeyForParent(r, child.nickname, today),
          headsUp: (() => {
            const h = headsUps.find((x) => x.journeyId === r.id);
            return h ? headsUpWords(child.nickname, skillName, h.anotherWay, h.note) : null;
          })(),
        };
      })
      // Open journeys first, then the finished or stopped ones.
      .sort((a, b) => Number(ended(a)) - Number(ended(b)));
  // Skill-gap journeys on skills outside Grade 6 fractions (D1, D2, D3: DRAFT, for teacher
  // review): shown in their own section with the skill's name, so no journey is hidden.
  const shown = new Set(topics.flatMap((t) => t.skills.map((s) => s.code)));
  const otherCodes = [...new Set(rows.map((r) => r.skillCode).filter((c) => !shown.has(c)))];
  const otherSkills = otherCodes.length
    ? await db.diagnosticSkill.findMany({
        where: { code: { in: otherCodes } },
        select: { code: true, name: true },
        distinct: ["code"],
      })
    : [];
  // "Pretend a day has passed" moves the learning dates back, but the engine's dated
  // conclusions cannot move (append-only): say so rather than show dates as exact (B2). Shown
  // next to the journeys: in their own section when there is one, otherwise at the top.
  const previewNote = previewDayShiftOn() && rows.length > 0 && (
    <p
      className="rounded-lg border-2 border-dashed border-zinc-400 bg-zinc-50 p-3 text-base"
      data-testid="preview-dates-note"
    >
      Test preview: dates are approximate after pretend days.
    </p>
  );
  return (
    <>
      {(topics.some((t) => t.showsDraft) || otherSkills.length > 0) && <PrototypeBanner />}
      <h2 className="text-2xl font-bold">{child.nickname}</h2>
      {otherSkills.length === 0 && previewNote}
      <p className="rounded-lg bg-sky-50 p-3 text-base">
        {otherSkills.length > 0
          ? "An early version."
          : "An early version, for Grade 6 fractions only."}{" "}
        We keep three things apart: what {child.nickname} <strong>did</strong>, what the answers{" "}
        <strong>show</strong>, and what we can fairly <strong>say</strong>. Lots of practice is not
        the same as understanding.
      </p>
      {topics.length === 0
        ? otherSkills.length === 0 && (
            <p className="text-base">This is only for Grade 6 fractions for now.</p>
          )
        : topics.map((t) => (
            <section
              key={t.topic.id}
              className="flex flex-col gap-3"
              aria-labelledby={`b-${t.topic.id}`}
            >
              <h2 id={`b-${t.topic.id}`} className="text-xl font-bold">
                {t.topic.title}
              </h2>
              <ul className="flex flex-col gap-3">
                {t.skills.map((s) => (
                  <Skill
                    key={s.skillId}
                    s={s}
                    nickname={child.nickname}
                    journeys={journeysOf(s.code, s.name)}
                  />
                ))}
              </ul>
            </section>
          ))}
      {otherSkills.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="other-journeys">
          <h2 id="other-journeys" className="text-xl font-bold">
            Other teaching journeys
          </h2>
          {previewNote}
          {otherSkills.map((k) => (
            <div key={k.code} className="flex flex-col gap-2" data-testid="other-journey">
              <h3 className="text-lg font-bold">{k.name}</h3>
              {journeysOf(k.code, k.name).map((j, i) => (
                <JourneyBox key={i} {...j} />
              ))}
            </div>
          ))}
        </section>
      )}
      {previewDayShiftOn() && rows.length > 0 && (
        <form action={parentPretendDayPassedAction.bind(null, child.id)}>
          <button
            type="submit"
            className="min-h-12 w-full rounded-lg border-2 border-dashed border-zinc-400 bg-zinc-50 px-3 py-2 font-bold text-zinc-700"
          >
            Test preview: pretend a day has passed for {child.nickname}
          </button>
        </form>
      )}
      <details className="rounded-lg border border-zinc-300 p-3 text-base">
        <summary className="min-h-12 cursor-pointer py-3 font-semibold">How we decide</summary>
        <ul className="flex list-disc flex-col gap-1 pl-6">
          <li>
            <strong>On their own</strong> means a first try, with no hint, no example and no help,
            on a question {child.nickname} had not seen before, and not straight after teaching: a
            lesson (opened, even if not finished), hints practice or a guided lesson earlier that
            day (or in the last {BRAIN_RULES.afterTeaching.withinHours} hours), or help earlier in
            the same practice. Everything else is &quot;with help&quot;: kept, because it shows
            learning, but never counted as doing it alone, and a right answer straight after
            teaching never shows that a mix-up has gone.
          </li>
          <li>
            <strong>Getting it:</strong> right on {BRAIN_RULES.gettingIt.differentRight} different
            questions (with or without help) on {BRAIN_RULES.gettingIt.days} different days.
          </li>
          <li>
            <strong>Can do it alone:</strong> at least {RULES.strong.answers} answers on their own,
            on {RULES.strong.days} different days, from {RULES.strong.categories} kinds of question,
            with at least {Math.round(RULES.strongAtLeast * 10)} in every 10 of the last{" "}
            {RULES.recentWindow} right, and no likely mix-up left.
          </li>
          <li>
            <strong>Remembers it:</strong> {BRAIN_RULES.remembers.passRight} of the first{" "}
            {BRAIN_RULES.remembers.questions} answers right at least{" "}
            {BRAIN_RULES.remembers.afterDays} days later, with no lesson, hints or help in between.
            A level can go down again if a later check does not go well.
          </li>
          <li>
            One wrong answer, or one bad day, is never called a weakness. A pattern needs under half
            right over at least {BRAIN_RULES.pattern.answers} answers, on {BRAIN_RULES.pattern.days}{" "}
            days and {BRAIN_RULES.pattern.kinds} kinds of question.
          </li>
          <li>
            These are early rules, not settled standards: we are checking them with teachers and
            will adjust them. This is a guide for parents, not a diagnosis.
          </li>
        </ul>
      </details>
      <Link
        href={`/account/children/${child.id}/checkup`}
        className="min-h-12 text-blue-700 underline"
      >
        Back to the check-up report
      </Link>
    </>
  );
}

export default function LearningPage({
  params,
}: PageProps<"/account/children/[childId]/learning">) {
  return (
    <Page title="What Wraggies knows">
      <Suspense fallback={<p>Loading...</p>}>
        <Learning params={params} />
      </Suspense>
    </Page>
  );
}

/**
 * LE8.03, LE8.11, LE8.35: the two pictures of the parent's dashboard. Plain HTML, no chart
 * library; every picture is repeated in words and reads without colour.
 *
 * What we have seen: skills on the steps of the Brain's own history; for a child the Brain does
 * not follow step by step, the answers alone and with help. How a lesson went is told in words on
 * the details page only (which answers may be compared waits for a teacher, open question 371).
 * Practice tests have their own card: never joined, compared or called a
 * trend (LE8 section 6; which results may be compared waits for a teacher, open question 370).
 *
 * Where things stand now: each practised topic counted once, a bar for each subject.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { displayTitle } from "@/components/kids/title";
import {
  GROUPS,
  type Group,
  type Improved,
  type ParentItem,
  type ParentProgress,
  tally,
  type TestResult,
} from "@/dashboard/parent-progress";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { pageWords } from "../learning/page-words";
import { calmWords } from "./calm-words";
import { overviewWords } from "./overview-words";
import { Fold } from "./Fold";
import { AnswerBars, Bar, BarKey, card, Sign, withLang } from "./ProgressParts";
import { progressWords } from "./progress-words";

const NAMED = 2;
/** Skills on their steps. */
const GAINS = 2;

/** The name of the skill, then the two things that can be seen, under their own headings. */
const ROW = "grid grid-cols-[minmax(0,1fr)_5rem_5.25rem] items-center gap-x-1";

/**
 * One skill on its two steps: a filled stop was seen, a dashed one is not there yet. A date
 * stands only at a step in the Brain's own history.
 */
function Steps({
  x,
  nickname,
  language,
}: {
  x: Improved;
  nickname: string;
  language: ParentLanguage;
}) {
  const w = progressWords(language);
  const date = (day: string) => pageWords(language).date(new Date(`${day}T12:00:00Z`));
  const later = x.level === "remembers_it";
  const stops = [
    { id: "now", seen: true, day: x.aloneOn ? date(x.aloneOn) : "" },
    { id: "later", seen: later, day: later ? date(x.day) : "" },
  ];
  return (
    <li data-testid="gain" data-level={later ? "later" : "now"} className={`${ROW} py-1.5`}>
      <strong className="text-base leading-snug">{displayTitle(x.title)}</strong>
      {stops.map((s) => (
        <span
          key={s.id}
          aria-hidden="true"
          className="flex flex-col items-center text-sm leading-tight text-zinc-700"
        >
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full font-bold ${
              s.seen ? "bg-green-700 text-white" : "border-2 border-dashed border-zinc-500 bg-white"
            }`}
          >
            {s.seen && "✓"}
          </span>
          {s.day}
        </span>
      ))}
      <span className="sr-only">
        {later &&
          x.aloneOn &&
          `${w.improved(nickname, displayTitle(x.title), date(x.aloneOn), "can_do_alone")} `}
        {w.improved(nickname, displayTitle(x.title), date(x.day), x.level)}
      </span>
    </li>
  );
}

/** How many tests fit side by side on a small phone. */
const TESTS = 5;

/** The tests with a final mark, and those in the picture: the subject tested last. */
function testsShown(p: ParentProgress) {
  const final = p.tests.filter((t) => t.waiting === 0);
  return {
    final,
    shown: final.filter((t) => t.subject === final.at(-1)?.subject).slice(-TESTS),
  };
}

/**
 * Each finished practice test as a column that is full at full marks, for the subject tested
 * last. No line, no arrow, no average, and its own card: it is no sign of getting better or worse
 * (open question 370). A test with answers still to check has no final mark: only mentioned.
 */
export function TestResults({ p }: { p: ParentProgress }) {
  const o = overviewWords(p.language);
  if (p.tests.length === 0) return null;
  const { final, shown } = testsShown(p);
  const waiting = p.tests.length - final.length;
  const c = calmWords(p.language);
  const base = `/account/children/${p.child.id}/tests`;
  const column = (t: TestResult) => {
    const day = pageWords(p.language).date(t.at);
    return (
      <li key={t.id} className="w-14">
        <Link
          href={`${base}/${t.id}`}
          aria-label={o.testSays(t.subjectName, day, t.marks, t.of)}
          data-testid="test-result"
          className="flex flex-col items-center gap-1 text-center text-sm whitespace-nowrap"
        >
          <strong>
            {t.marks}/{t.of}
          </strong>
          <span className="flex h-20 w-8 items-end overflow-hidden rounded border-2 border-blue-700">
            <span className="w-full bg-blue-700" style={{ height: `${(t.marks / t.of) * 100}%` }} />
          </span>
          <span className="text-zinc-700">{day}</span>
        </Link>
      </li>
    );
  };
  return (
    <section aria-labelledby="tests" data-testid="tests-chart" className={card}>
      <h2 id="tests" className="text-xl font-bold">
        {o.tests}
      </h2>
      {shown.length > 0 && (
        <div data-tests={shown[0].subject}>
          <h3 className="pb-1 text-base font-semibold">{shown[0].subjectName}</h3>
          <ul className="flex gap-1">{shown.map(column)}</ul>
        </div>
      )}
      {shown.length > 1 && <p className="text-sm text-zinc-700">{c.notCompared}</p>}
      {/* Only the parent can check these, so it is never folded away. */}
      {waiting > 0 && (
        <Link href={base} className="flex min-h-8 items-center text-base text-blue-700 underline">
          {o.waiting(waiting)}
        </Link>
      )}
      {final.length > shown.length && (
        <Link href={base} className="flex min-h-8 items-center text-base text-blue-700 underline">
          {o.allTests}
        </Link>
      )}
    </section>
  );
}

/**
 * What was seen: skills now shown alone, and what went back or was not all right at a later check.
 * Where nothing is followed step by step, the child's answers alone and with help.
 */
export function SeenChart({
  p,
  none,
  all,
  before = p,
  period = false,
}: {
  p: ParentProgress;
  none: string;
  /** Before the filter: a period leaves out skills shown alone earlier. */
  before?: ParentProgress;
  /** Only a period is shown, not everything so far. */
  period?: boolean;
  /** The details page, where every skill is listed. */
  all: string;
}) {
  const o = overviewWords(p.language);
  const shown = p.improved.slice(0, GAINS);
  const more = p.improved.length - shown.length;
  const items = p.subjects.flatMap((s) => s.items);
  const answers = p.subjects.flatMap((s) => s.answers);
  const steps = items.some((x) => x.steps);
  // A child who can do a skill alone never reads "no skill shown alone yet", whatever the period.
  const [nothing, note] = !steps
    ? [o.noChange, none]
    : before.subjects.some((s) => s.items.some((x) => x.steps && x.group === "alone"))
      ? [o.noneNew, period ? o.noneNewPeriod : o.noneNewNote]
      : [o.noneAlone, o.noneAloneNote];
  // What is not all right is never cut short.
  const again = items.flatMap((x) => [
    ...(x.slippedSince ? [{ title: x.title, day: x.slippedSince, say: o.slipped }] : []),
    ...(x.notYetLater ? [{ title: x.title, day: x.notYetLater, say: o.againSays }] : []),
  ]);
  const date = (day: string) => pageWords(p.language).date(new Date(`${day}T12:00:00Z`));
  return (
    <section aria-labelledby="msg-improved" data-testid="msg-improved" className={card}>
      <h2 id="msg-improved" className="text-xl font-bold">
        {o.chart}
      </h2>
      {shown.length > 0 && (
        <div>
          <h3 className="sr-only">{o.skills}</h3>
          <div
            aria-hidden="true"
            className={`${ROW} pb-1 text-center text-xs leading-tight font-semibold`}
          >
            <span />
            {[o.steps.now, o.steps.later].map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
          <ul className="divide-y divide-zinc-200 border-t border-zinc-200">
            {shown.map((x) => (
              <Steps
                key={`${x.title}-${x.day}`}
                x={x}
                nickname={p.child.nickname}
                language={p.language}
              />
            ))}
          </ul>
        </div>
      )}
      {more > 0 && (
        <Link
          href={`${withLang(all, p.language)}#msg-improved`}
          className="flex min-h-8 items-center text-base text-blue-700 underline"
        >
          {o.moreAlone(more)}
        </Link>
      )}
      {again.length > 0 && (
        <div data-testid="look-again" className="text-base">
          <h3 className="font-bold">{o.again}</h3>
          <ul>
            {again.map((x) => (
              <li key={`${x.title}-${x.day}`}>{x.say(displayTitle(x.title), date(x.day))}</li>
            ))}
          </ul>
        </div>
      )}
      {!steps && answers.length > 0 && (
        <>
          <AnswerBars t={tally(answers)} language={p.language} />
          <BarKey language={p.language} />
        </>
      )}
      {shown.length + again.length === 0 && (steps || answers.length === 0) && (
        <div
          data-testid="no-change"
          className="flex flex-col items-center justify-center gap-1 rounded-lg bg-zinc-50 p-3 text-center"
        >
          <strong className="text-lg">{nothing}</strong>
          <p className="text-base text-zinc-700">{note}</p>
        </div>
      )}
    </section>
  );
}

const split = (items: ParentItem[]) =>
  GROUPS.map((g) => ({ g, xs: items.filter((x) => x.group === g) })).filter(
    ({ xs }) => xs.length > 0,
  );

export function StatusNow({
  p,
  nothing,
  note,
  soFar = false,
  all,
  children,
}: {
  p: ParentProgress;
  /** Said when nothing was practised. */
  nothing: string;
  /** One more line under the picture, for a chosen period. */
  note?: string;
  /** All the work so far: then say how much of the year's plan was practised at all (LE8.06). */
  soFar?: boolean;
  /** The details page, where every topic is listed. */
  all: string;
  /** What comes next and what the parent can do: one line each, under the picture. */
  children?: ReactNode;
}) {
  const w = progressWords(p.language);
  const o = overviewWords(p.language);
  const subjects = p.subjects.filter((s) => s.items.length > 0);
  const items = subjects.flatMap((s) => s.items);
  return (
    <section aria-labelledby="status" data-testid="status-now" className={card}>
      <h2 id="status" className="text-xl font-bold">
        {o.now}
      </h2>
      {items.length === 0 ? (
        <p className="text-base">{p.subjects.length > 0 ? w.noItems : nothing}</p>
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {subjects.map((s) => (
              <li key={s.code} data-bar={s.code} className="flex flex-col gap-1 text-base">
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  {s.name}
                  {soFar && s.practised && (
                    <span className="text-sm text-zinc-700" data-testid="practised">
                      {o.practised(s.practised.done, s.practised.of)}
                    </span>
                  )}
                </span>
                <Bar items={s.items} />
                {subjects.length > 1 && (
                  <span className="sr-only">
                    {split(s.items)
                      .map(({ g, xs }) => `${w.group[g]}: ${xs.length}`)
                      .join(", ")}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <ul className="flex flex-col gap-1.5 border-t border-zinc-200 pt-2">
            {split(items).map(({ g, xs }) => (
              <li key={g} data-group={g} className="flex gap-2 text-base">
                <Sign group={g as Group} />
                <span className="min-w-0">
                  {w.group[g]}: <strong>{xs.length}</strong>
                  {g !== "unknown" && (
                    <span className="block text-sm text-zinc-700">
                      {xs
                        .slice(0, NAMED)
                        .map((x) => displayTitle(x.title))
                        .join(" · ")}
                      {xs.length > NAMED && (
                        <>
                          {" "}
                          <Link
                            href={withLang(all, p.language)}
                            aria-label={o.moreOf(xs.length - NAMED, w.group[g])}
                            className="inline-flex min-h-6 items-center text-blue-700 underline"
                          >
                            {o.more(xs.length - NAMED)}
                          </Link>
                        </>
                      )}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          {/* A chosen period changes what is counted, so that is never folded away. */}
          {note && <p className="mt-auto text-sm text-zinc-700">{note}</p>}
          {/* Else "1 of 19 topics" beside six skills would look like a mistake. */}
          {items.some((x) => x.steps) && <p className="text-sm text-zinc-700">{o.bySkill}</p>}
        </>
      )}
      {children && (
        <div className="flex flex-col gap-1 border-t border-zinc-200 pt-2">{children}</div>
      )}
    </section>
  );
}

/**
 * Everything that explains the numbers of the page, behind one quiet link at the bottom: what is
 * counted, why something is not known yet, and why there is no line over time (LE8.09, LE8.41).
 */
export function AboutNumbers({ p, before = p }: { p: ParentProgress; before?: ParentProgress }) {
  const o = overviewWords(p.language);
  if (p.subjects.length === 0 && p.tests.length === 0) return null;
  const items = p.subjects.flatMap((s) => s.items);
  const { shown } = testsShown(p);
  const met = shown.reduce((n, t) => n + t.metBefore, 0);
  const others = [...new Set(p.tests.map((t) => t.subjectName))].filter(
    (name) => name !== shown[0]?.subjectName,
  );
  const lines = [
    p.subjects.length > 0 && progressWords(p.language).practisedOnly,
    items.some((x) => x.group === "unknown") &&
      `${progressWords(p.language).group.unknown}: ${o.few}`,
    // A child taught step by step in another skill never reads that only fractions are (LE9.19).
    items.some((x) => x.steps)
      ? o.stepsFor
      : before.journeys.length === 0 && p.subjects.some((s) => s.answers.length > 0) && o.noSteps,
    met > 0 && o.met(met),
    shown.length > 0 && others.length > 0 && o.alsoTested(others.join(", ")),
  ].filter((x) => typeof x === "string");
  return (
    <Fold testId="over-time" title={calmWords(p.language).about}>
      {lines.map((x) => (
        <p key={x} className="text-sm">
          {x}
        </p>
      ))}
      <p className="text-sm">
        <strong>{o.overTimeTitle}</strong> {o.overTime}
      </p>
    </Fold>
  );
}

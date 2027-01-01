/**
 * LE8.03, LE8.11, LE8.35: the two pictures of the parent's dashboard. Plain HTML, no chart
 * library; every picture is repeated in words and reads without colour.
 *
 * What we have seen: skills on the steps of the Brain's own history; for a child the Brain does
 * not follow step by step, the answers alone and with help. How a lesson went is told in words on
 * the details page only (which answers may be compared waits for a teacher, open question 371).
 * The latest practice test has its own card: never joined, compared or called a
 * trend (LE8 section 6; which results may be compared waits for a teacher, open question 370).
 *
 * Where things stand now: each practised topic counted once, a bar for each subject.
 */
import Link from "next/link";
import { displayTitle } from "@/components/kids/title";
import {
  GROUPS,
  type Group,
  type Improved,
  type ParentItem,
  type ParentProgress,
} from "@/dashboard/parent-progress";
import type { Counted } from "@/dashboard/day-work";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { storyWords } from "@/i18n/parent/story";
import { calmWords, shortDate } from "./calm-words";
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
  const date = (day: string) => shortDate(new Date(`${day}T12:00:00Z`), language);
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
          className={`relative flex flex-col items-center text-sm leading-tight text-zinc-700 ${s.id === "now" ? `before:absolute before:top-3 before:left-1/2 before:w-[calc(100%+0.25rem)] before:border-t-2 ${later ? "before:border-brand-teal" : "before:border-dashed before:border-zinc-400"}` : ""}`}
        >
          <span
            className={`relative flex h-6 w-6 items-center justify-center rounded-full font-bold ${
              s.seen
                ? "bg-brand-teal text-white"
                : "border-2 border-dashed border-zinc-500 bg-white"
            }`}
          >
            {s.seen && "✓"}
          </span>
          {s.day || "\u00a0"}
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

/** The latest test with a final mark; the others are on the page of all practice tests. */
const latestTest = (p: ParentProgress) => p.tests.filter((t) => t.waiting === 0).at(-1);

/**
 * The latest finished practice test in one line, with a bar that is full at full marks. Never two
 * results beside each other: that would invite a comparison that may not be made (open question
 * 370). A test with answers still to check has no final mark: only mentioned.
 */
export function TestResults({ p }: { p: ParentProgress }) {
  const o = overviewWords(p.language);
  if (p.tests.length === 0) return null;
  const t = latestTest(p);
  const waiting = p.tests.filter((x) => x.waiting > 0).length;
  const base = `/account/children/${p.child.id}/tests`;
  const day = t && shortDate(t.at, p.language);
  return (
    <section aria-labelledby="tests" data-testid="tests-chart" className={card}>
      <h2 id="tests" className="text-xl font-bold">
        {t ? calmWords(p.language).latestTest : o.tests}
      </h2>
      {t && (
        <Link
          href={`${base}/${t.id}`}
          aria-label={o.testSays(t.subjectName, day!, t.marks, t.of)}
          data-testid="test-result"
          className="flex min-h-12 flex-col justify-center gap-1 text-base"
        >
          <span className="flex flex-wrap justify-between gap-x-3">
            <span>
              {t.subjectName} · {day}
            </span>
            <strong>
              {t.marks}/{t.of}
            </strong>
          </span>
          <span className="border-brand-teal flex h-4 overflow-hidden rounded border-2">
            <span className="bg-brand-teal" style={{ width: `${(t.marks / t.of) * 100}%` }} />
          </span>
        </Link>
      )}
      {!!t?.byParent && <p className="text-base">{o.byParent}</p>}
      {/* Only the parent can check these, so it is never folded away. */}
      {waiting > 0 && (
        <Link href={base} className="flex min-h-12 items-center text-base text-blue-700 underline">
          {o.waiting(waiting)}
        </Link>
      )}
      {p.tests.length > 1 && (
        <Link href={base} className="flex min-h-12 items-center text-base text-blue-700 underline">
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
  counted,
  before = p,
  period = false,
}: {
  p: ParentProgress;
  none: string;
  /** The questions of the bars, right and not. */
  counted: Counted;
  /** Before the filter: a period leaves out skills shown alone earlier. */
  before?: ParentProgress;
  /** Only a period is shown, not everything so far. */
  period?: boolean;
  /** The details page, where every skill is listed. */
  all: string;
}) {
  const o = overviewWords(p.language);
  const c = calmWords(p.language);
  const shown = p.improved.slice(0, GAINS);
  const more = p.improved.length - shown.length;
  const items = p.subjects.flatMap((s) => s.items);
  const answered = counted.own.of + counted.helped.of + counted.unmarked > 0;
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
  const date = (day: string) => shortDate(new Date(`${day}T12:00:00Z`), p.language);
  return (
    <section aria-labelledby="msg-improved" data-testid="msg-improved" className={card}>
      <h2 id="msg-improved" className="text-xl font-bold">
        {shown.length > 0
          ? o.skills
          : !steps && answered
            ? period
              ? c.periodAnswers
              : c.allAnswers
            : o.chart}
      </h2>
      {shown.length > 0 && (
        <div>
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
          className="flex min-h-12 items-center text-base text-blue-700 underline"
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
      {!steps && answered && (
        <>
          {/* Every answer, not the reason for a status: that looks at recent work, part by part. */}
          <p className="-mt-3 text-sm text-zinc-700">{c.notMark}</p>
          <AnswerBars t={counted} language={p.language} short />
          <BarKey language={p.language} />
          {/* What a fair "better" would need: said once, never drawn from other questions. */}
          <p className="text-sm text-zinc-700" data-testid="growth-needs">
            {storyWords(p.language).growthNeeds}
          </p>
        </>
      )}
      {shown.length + again.length === 0 && (steps || !answered) && (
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
  named = [],
  note,
  soFar = false,
  all,
}: {
  p: ParentProgress;
  /** Said when nothing was practised. */
  nothing: string;
  /** Titles the page already names with their status: their group is then only counted here. */
  named?: readonly string[];
  /** One more line under the picture, for a chosen period. */
  note?: string;
  /** All the work so far: then say how much of the year's plan was practised at all (LE8.06). */
  soFar?: boolean;
  /** The details page, where every topic is listed. */
  all: string;
}) {
  const w = progressWords(p.language);
  const o = overviewWords(p.language);
  const subjects = p.subjects.filter((s) => s.items.length > 0);
  const items = subjects.flatMap((s) => s.items);
  /** Under a group: its names, unless the page has said them already. */
  const under = (g: Group, xs: ParentItem[]) => {
    // "We don't know yet, we need more answers" is the plain answer when it is true of everything.
    if (g === "unknown") return xs.length === items.length ? null : o.few;
    if (xs.some((x) => named.includes(x.title))) return null;
    const names = xs.slice(0, NAMED).map((x) => displayTitle(x.title));
    return `${names.join(" · ")}${xs.length > NAMED ? ` ${o.more(xs.length - NAMED)}` : ""}`;
  };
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
                {/* Else "1 of 19 topics" beside six skills would look like a mistake. */}
                {s.items.some((x) => x.steps) && (
                  <span className="text-sm text-zinc-700">{o.bySkill}</span>
                )}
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
          <ul className="flex flex-col divide-y divide-zinc-200 border-t border-zinc-200">
            {split(items).map(({ g, xs }) => (
              <li key={g} data-group={g}>
                <Link
                  href={withLang(all, p.language)}
                  className="flex min-h-12 items-center gap-2 py-2 text-base"
                >
                  <Sign group={g as Group} />
                  <span className="min-w-0 flex-1">
                    {w.group[g]}: <strong>{xs.length}</strong>
                    {under(g, xs) && (
                      <span className="block text-sm text-zinc-700">{under(g, xs)}</span>
                    )}
                  </span>
                  <span aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ul>
          {/* A chosen period changes what is counted, so that is never folded away. */}
          {note && <p className="mt-auto text-sm text-zinc-700">{note}</p>}
        </>
      )}
    </section>
  );
}

/**
 * Everything that explains the numbers of the page, behind one quiet link at the bottom: what is
 * counted and why there is no line over time (LE8.09, LE8.41).
 */
export function AboutNumbers({ p, before = p }: { p: ParentProgress; before?: ParentProgress }) {
  const o = overviewWords(p.language);
  if (p.subjects.length === 0 && p.tests.length === 0) return null;
  const items = p.subjects.flatMap((s) => s.items);
  const latest = latestTest(p);
  const met = latest?.metBefore ?? 0;
  const others = [...new Set(p.tests.map((t) => t.subjectName))].filter(
    (name) => name !== latest?.subjectName,
  );
  const lines = [
    p.subjects.length > 0 && progressWords(p.language).practisedOnly,
    // A child taught step by step in another skill never reads that only fractions are (LE9.19).
    items.some((x) => x.steps)
      ? o.stepsFor
      : before.journeys.length === 0 && p.subjects.some((s) => s.answers.length > 0) && o.noSteps,
    met > 0 && calmWords(p.language).met(met),
    latest && others.length > 0 && o.alsoTested(others.join(", ")),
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

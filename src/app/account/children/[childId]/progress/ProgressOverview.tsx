/**
 * LE8.03, LE8.11, LE8.35: the two pictures of the parent's dashboard. Plain HTML, no chart
 * library; every picture is repeated in words and reads without colour.
 *
 * Improvement: each skill whose level went up in the Brain's own history, on the steps it took.
 * Above it the finished practice tests, each on its own day with its own marks (LE8 section 6:
 * "present individual results without implying a valid trend"). They are never joined by a line or
 * compared: which results may be compared waits for a teacher (open question 370).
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
  type TestResult,
} from "@/dashboard/parent-progress";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { pageWords } from "../learning/page-words";
import { overviewWords } from "./overview-words";
import { card, SIGN, Sign, TILE } from "./ProgressParts";
import { progressWords } from "./progress-words";

const NAMED = 3;

/** The name of the skill, then three steps under their own headings (on a phone the name is above). */
const ROW = "grid grid-cols-3 items-center sm:grid-cols-[2fr_1fr_1fr_1fr]";

/** One skill on its steps: a filled stop is seen, an open one is not there yet. */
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
  const date = pageWords(language).date(new Date(`${x.day}T12:00:00Z`));
  const later = x.level === "remembers_it";
  const stops = [
    { id: "before", look: "border-2 border-green-700 bg-white", sign: "", day: "" },
    { id: "now", look: "bg-green-700 text-white", sign: "✓", day: later ? "" : date },
    later
      ? { id: "later", look: "bg-green-700 text-white", sign: "✓", day: date }
      : { id: "later", look: "border-2 border-zinc-300 bg-white", sign: "", day: "" },
  ];
  return (
    <li data-testid="gain" data-level={later ? "later" : "now"} className={`${ROW} py-2`}>
      <strong className="col-span-3 pb-1 text-base sm:col-span-1 sm:pr-2 sm:pb-0">
        {displayTitle(x.title)}
      </strong>
      {stops.map((s, i) => (
        <span
          key={s.id}
          aria-hidden="true"
          className="relative flex h-11 flex-col items-center text-sm text-zinc-700"
        >
          {i > 0 && (
            <span
              className={`absolute top-2.5 right-[calc(50%+0.875rem)] left-[calc(-50%+0.875rem)] h-1 rounded ${
                i === 1 || later ? "bg-green-700" : "bg-zinc-300"
              }`}
            />
          )}
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full font-bold ${s.look}`}
          >
            {s.sign}
          </span>
          {s.day}
        </span>
      ))}
      <span className="sr-only">{w.improved(nickname, displayTitle(x.title), date, x.level)}</span>
    </li>
  );
}

/** How many tests of one subject fit side by side on a small phone, and how many subjects. */
const TESTS = 5;
const TEST_SUBJECTS = 2;

/**
 * Each finished practice test as a column that is full at full marks. No line, no arrow, no
 * average. A test with answers still to check has no final mark, so it is only mentioned.
 */
function TestResults({ p }: { p: ParentProgress }) {
  const o = overviewWords(p.language);
  const final = p.tests.filter((t) => t.waiting === 0);
  const waiting = p.tests.length - final.length;
  if (p.tests.length === 0) return null;
  // The subject tested last comes first.
  const subjects = [...new Set(final.map((t) => t.subject).reverse())];
  const shown = subjects
    .slice(0, TEST_SUBJECTS)
    .map((code) => final.filter((t) => t.subject === code).slice(-TESTS));
  const base = `/account/children/${p.child.id}/tests`;
  const column = (t: TestResult) => {
    const day = pageWords(p.language).date(t.at);
    return (
      <li key={t.id} className="w-14">
        <Link
          href={`${base}/${t.id}`}
          aria-label={o.testSays(day, t.marks, t.of)}
          data-testid="test-result"
          className="flex flex-col items-center gap-1 text-sm"
        >
          <strong>{o.mark(t.marks, t.of)}</strong>
          <span className="flex h-20 w-8 items-end overflow-hidden rounded border-2 border-blue-700">
            <span className="w-full bg-blue-700" style={{ height: `${(t.marks / t.of) * 100}%` }} />
          </span>
          <span className="text-zinc-700">{day}</span>
        </Link>
      </li>
    );
  };
  return (
    <div data-testid="tests-chart" className="flex flex-col gap-2">
      <h3 className="text-base font-bold">{o.tests}</h3>
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        {shown.map((tests) => (
          <div key={tests[0].subject} data-tests={tests[0].subject}>
            <p className="pb-1 text-base">{tests[0].subjectName}</p>
            <ul className="flex gap-1">{tests.map(column)}</ul>
          </div>
        ))}
      </div>
      <p className="text-sm text-zinc-700">
        {final.length > 1 && `${o.different} `}
        {waiting > 0 && o.waiting(waiting)}
      </p>
      {final.length > shown.flat().length && (
        <Link href={base} className="flex min-h-12 items-center text-base text-blue-700 underline">
          {o.allTests}
        </Link>
      )}
    </div>
  );
}

export function ImprovementChart({ p, none }: { p: ParentProgress; none: string }) {
  const o = overviewWords(p.language);
  const shown = p.improved.slice(0, NAMED);
  const more = p.improved.length - shown.length;
  return (
    <section aria-labelledby="msg-improved" data-testid="msg-improved" className={card}>
      <h2 id="msg-improved" className="text-xl font-bold">
        {o.chart}
      </h2>
      <TestResults p={p} />
      {shown.length > 0 ? (
        <div>
          {p.tests.length > 0 && <h3 className="pb-2 text-base font-bold">{o.skills}</h3>}
          <div aria-hidden="true" className={`${ROW} pb-1 text-center text-sm font-semibold`}>
            <span className="hidden sm:block" />
            {[o.steps.before, o.steps.now, o.steps.later].map((name) => (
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
      ) : (
        <div
          data-testid="no-change"
          className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-lg bg-zinc-50 p-4 text-center ${p.tests.length > 0 ? "" : "min-h-36"}`}
        >
          <strong className="text-lg">{o.noChange}</strong>
          <p className="text-base text-zinc-700">{none}</p>
        </div>
      )}
      {more > 0 && <p className="text-base text-zinc-700">{o.more(more)}</p>}
      {(p.subjects.length > 0 || p.tests.length > 0) && (
        <details data-testid="over-time" className="mt-auto text-sm text-zinc-700">
          <summary className="flex min-h-12 cursor-pointer items-center underline">
            {o.overTimeTitle}
          </summary>
          <p>{o.overTime}</p>
        </details>
      )}
    </section>
  );
}

const split = (items: ParentItem[]) =>
  GROUPS.map((g) => ({ g, xs: items.filter((x) => x.group === g) })).filter(
    ({ xs }) => xs.length > 0,
  );

/** One subject's bar: a part for each group, with its sign and its number. */
function Bar({ items }: { items: ParentItem[] }) {
  return (
    <div aria-hidden="true" className="flex h-7 w-full gap-0.5">
      {split(items).map(({ g, xs }) => (
        <span
          key={g}
          className={`flex min-w-10 basis-0 items-center justify-center gap-0.5 rounded text-sm font-bold ${TILE[g]}`}
          style={{ flexGrow: xs.length }}
        >
          {SIGN[g]} {xs.length}
        </span>
      ))}
    </div>
  );
}

export function StatusNow({
  p,
  nothing,
  note,
}: {
  p: ParentProgress;
  /** Said when nothing was practised. */
  nothing: string;
  /** One more line under the picture, for a chosen period. */
  note?: string;
}) {
  const w = progressWords(p.language);
  const o = overviewWords(p.language);
  const subjects = p.subjects.filter((s) => s.items.length > 0);
  const items = subjects.flatMap((s) => s.items);
  return (
    <section aria-labelledby="status" data-testid="status-now" className={card}>
      <div>
        <h2 id="status" className="text-xl font-bold">
          {o.now}
        </h2>
        {items.length > 0 && <p className="text-sm text-zinc-700">{o.counted(items.length)}</p>}
      </div>
      {items.length === 0 ? (
        <p className="text-base">{p.subjects.length > 0 ? w.noItems : nothing}</p>
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {subjects.map((s) => (
              <li key={s.code} data-bar={s.code} className="flex flex-col gap-1 text-base">
                {s.name}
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
          <ul className="flex flex-col gap-3 border-t border-zinc-200 pt-3">
            {split(items).map(({ g, xs }) => (
              <li key={g} data-group={g} className="flex gap-2 text-base">
                <Sign group={g as Group} />
                <span className="min-w-0">
                  {w.group[g]}: <strong>{xs.length}</strong>
                  <span className="block text-sm text-zinc-700">
                    {g === "unknown"
                      ? o.few
                      : xs
                          .slice(0, NAMED)
                          .map((x) => displayTitle(x.title))
                          .join(" · ")}
                    {g !== "unknown" && xs.length > NAMED && ` ${o.more(xs.length - NAMED)}`}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          {note && <p className="mt-auto text-sm text-zinc-700">{note}</p>}
        </>
      )}
    </section>
  );
}

/**
 * LE8 (#67 gap 15): the parts the parent's progress page and weekly page share. Light pictures in
 * plain HTML, no chart library and no script. Every picture is hidden from screen readers and
 * repeated in words with its numbers, and reads without colour: each group has its own sign, and
 * in the answer bars full means right and empty means not right yet.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { displayTitle } from "@/components/kids/title";
import {
  GROUPS,
  tally,
  type Answer,
  type Group,
  type Improved,
  type Journey,
  type ParentItem,
  type ParentProgress,
  type Taught,
  type Tally,
  type YouCan,
} from "@/dashboard/parent-progress";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { pageWords } from "../learning/page-words";
import { Fold } from "./Fold";
import { calmWords, shortNext, shortYou } from "./calm-words";
import { nextText, progressWords, youText } from "./progress-words";

export const SIGN: Record<Group, string> = {
  alone: "✓",
  learning: "•••",
  needs: "✎",
  unknown: "?",
};
export const TILE: Record<Group, string> = {
  alone: "bg-green-700 text-white",
  learning: "bg-sky-700 text-white",
  needs: "bg-amber-600 text-zinc-950",
  unknown: "border-2 border-dashed border-zinc-500 bg-white text-zinc-900",
};

const shortDay = (day: string, language: ParentLanguage) =>
  pageWords(language).date(new Date(`${day}T12:00:00Z`));

/** The parent's language only where the page needs it; the child's part of a link stays. */
export const withLang = (href: string, language: ParentLanguage) =>
  language === "en" ? href : `${href}${href.includes("?") ? "&" : "?"}lang=${language}`;

/** One box of the dashboard. */
export const card = "flex flex-col gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-3";

export const linkButton =
  "flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 py-2 text-center text-lg font-semibold";

/** One bar: a part for each group, with its sign and its number. The words stand beside it. */
export function Bar({ items }: { items: Pick<ParentItem, "group">[] }) {
  return (
    <div aria-hidden="true" className="flex h-7 w-full gap-0.5">
      {GROUPS.map((g) => ({ g, n: items.filter((x) => x.group === g).length }))
        .filter(({ n }) => n > 0)
        .map(({ g, n }) => (
          <span
            key={g}
            className={`flex min-w-10 basis-0 items-center justify-center gap-0.5 rounded text-sm font-bold ${TILE[g]}`}
            style={{ flexGrow: n }}
          >
            {SIGN[g]} {n}
          </span>
        ))}
    </div>
  );
}

export function Sign({ group }: { group: Group }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-base font-bold ${TILE[group]}`}
    >
      {SIGN[group]}
    </span>
  );
}

/** One bar for all topics and skills, and the same counts in words: the only key on the page. */
export function GroupPicture({
  items,
  language,
  keyElsewhere = false,
}: {
  items: Pick<ParentItem, "id" | "group">[];
  language: ParentLanguage;
  /** The page has one key for all its pictures: the words are then for a screen reader only. */
  keyElsewhere?: boolean;
}) {
  const w = progressWords(language);
  return (
    <div data-testid="group-picture">
      <Bar items={items} />
      <ul className={keyElsewhere ? "sr-only" : "mt-2 flex flex-wrap gap-x-4 gap-y-1 text-base"}>
        {GROUPS.map((g) => ({ g, n: items.filter((x) => x.group === g).length }))
          .filter(({ n }) => n > 0)
          .map(({ g, n }) => (
            <li key={g} data-group={g}>
              <span aria-hidden="true">{SIGN[g]} </span>
              {w.group[g]}: <strong>{n}</strong>
            </li>
          ))}
      </ul>
    </div>
  );
}

/** Answers alone and answers with help, one bar each on the same scale. */
export function AnswerBars({ t, language }: { t: Tally; language: ParentLanguage }) {
  const w = progressWords(language);
  const most = Math.max(t.own.of, t.helped.of, 1);
  const rows = [
    { id: "own", name: w.alone, c: t.own },
    { id: "helped", name: w.helped, c: t.helped },
  ];
  return (
    <div className="flex flex-col gap-2" data-testid="answer-bars">
      {rows.map(({ id, name, c }) => (
        <div key={id} data-answers={id}>
          <p className="text-base">
            <strong>{name}:</strong> {w.right(c.right, c.of)}
          </p>
          {c.of > 0 && (
            <div aria-hidden="true" className="flex h-4 gap-0.5">
              {c.right > 0 && (
                <span
                  className="rounded-r bg-blue-700"
                  style={{ width: `${(100 * c.right) / most}%` }}
                />
              )}
              {c.of > c.right && (
                <span
                  className="rounded-r border-2 border-blue-700 bg-white"
                  style={{ width: `${(100 * (c.of - c.right)) / most}%` }}
                />
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** What the full and empty bars mean, said once on a page. */
export function BarKey({ language }: { language: ParentLanguage }) {
  const w = progressWords(language);
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-700">
      <span className="flex items-center gap-1">
        <span aria-hidden="true" className="h-4 w-6 bg-blue-700" /> {w.key.right}
      </span>
      <span className="flex items-center gap-1">
        <span aria-hidden="true" className="h-4 w-6 border-2 border-blue-700 bg-white" />{" "}
        {w.key.notYet}
      </span>
    </p>
  );
}

/** One topic or skill: its name, and more when the parent opens it. */
export function Item({
  x,
  nickname,
  language,
}: {
  x: ParentItem;
  nickname: string;
  language: ParentLanguage;
}) {
  const w = progressWords(language);
  return (
    <li data-item={x.group}>
      <details className="rounded-lg border border-zinc-300 px-3">
        <summary className="flex min-h-12 cursor-pointer items-center gap-2 py-2 text-base">
          <Sign group={x.group} />
          <span>
            {displayTitle(x.title)}
            {/* Seen once above each group (ProgressDetails); a screen reader hears it here too. */}
            <span className="sr-only">: {w.group[x.group]}</span>
          </span>
          <span aria-hidden="true" className="ml-auto text-zinc-600">
            ▾
          </span>
        </summary>
        <div className="flex flex-col gap-2 pb-3">
          <p className="text-base">{w.groupMeans[x.group](nickname)}</p>
          {x.slippedSince && (
            <p className="text-base">{w.slipped(shortDay(x.slippedSince, language))}</p>
          )}
          {x.notYetLater && (
            <p className="text-base">{w.notYetLater(shortDay(x.notYetLater, language))}</p>
          )}
          <AnswerBars t={tally(x.answers)} language={language} />
        </div>
      </details>
    </li>
  );
}

function Message({
  id,
  title,
  children,
  idPrefix = "",
  urgent = false,
  level = 3,
}: {
  id: string;
  title: string;
  children: ReactNode;
  /** Where one page has the message more than once (one for each child). */
  idPrefix?: string;
  /** A real request to the parent: it stands out. */
  urgent?: boolean;
  /** Under the page's title (2) or under a heading of its own (3). */
  level?: 2 | 3;
}) {
  const H = level === 2 ? "h2" : "h3";
  const headingId = `${idPrefix}msg-${id}`;
  return (
    <section
      aria-labelledby={headingId}
      data-testid={`msg-${id}`}
      className={`rounded-xl border px-4 ${urgent ? "pt-3 pb-1" : "py-3"} ${urgent ? "border-amber-600 bg-amber-50" : "border-zinc-300 bg-white"}`}
    >
      <H id={headingId} className={`font-bold ${level === 2 ? "text-xl" : "text-lg"}`}>
        {title}
      </H>
      {children}
    </section>
  );
}

export function WhatImproved({
  improved,
  none,
  p,
}: {
  improved: Improved[];
  none: string;
  p: ParentProgress;
}) {
  const w = progressWords(p.language);
  return (
    <Message id="improved" title={w.improvedTitle}>
      {improved.length === 0 ? (
        <p className="text-base">{none}</p>
      ) : (
        <ul className="flex flex-col gap-1 text-base">
          {improved.map((x) => (
            <li key={`${x.title}-${x.day}`}>
              {displayTitle(x.title)}:{" "}
              {(x.level === "remembers_it"
                ? calmWords(p.language).stillKnows
                : calmWords(p.language).shownAlone)(shortDay(x.day, p.language))}
            </li>
          ))}
        </ul>
      )}
    </Message>
  );
}

/** What comes next; with nothing asked of the parent, also what they can do, in the same box. */
export function WhatNext({
  p,
  withYou = false,
  level,
  allSubjects,
}: {
  p: ParentProgress;
  withYou?: boolean;
  level?: 2 | 3;
  /** Said when one subject is chosen: this box is never filtered. */
  allSubjects?: string;
}) {
  const H = level === 2 ? "h2" : "h3";
  const w = progressWords(p.language);
  const next = "title" in p.next ? { ...p.next, title: displayTitle(p.next.title) } : p.next;
  return (
    <Message id="next" title={w.nextTitle} level={level}>
      {allSubjects && <p className="text-sm text-zinc-700">{allSubjects}</p>}
      <p className="text-base">
        {shortNext(next, p.child.nickname, calmWords(p.language), (d) => shortDay(d, p.language)) ??
          nextText(next, p.child.nickname, w, (d) => shortDay(d, p.language))}
      </p>
      {withYou && (
        <div data-testid="msg-you" className="mt-2 border-t border-zinc-200 pt-2">
          <H className="text-base font-bold">{w.youTitle}</H>
          <p className="text-base">{youWords(p.youCan, p)}</p>
        </div>
      )}
    </Message>
  );
}

const youWords = (as: YouCan, p: ParentProgress) => {
  const you = "title" in as ? { ...as, title: displayTitle(as.title) } : as;
  return (
    shortYou(you, p.child.nickname, calmWords(p.language)) ??
    youText(you, p.child.nickname, progressWords(p.language))
  );
};

/** What comes next in one line, inside another card. */
export function NextLine({ p }: { p: ParentProgress }) {
  const c = calmWords(p.language);
  const next = "title" in p.next ? { ...p.next, title: displayTitle(p.next.title) } : p.next;
  const day = (d: string) => shortDay(d, p.language);
  return (
    <p data-testid="msg-next" className="text-base">
      <strong>{c.next}</strong>{" "}
      {shortNext(next, p.child.nickname, c, day) ??
        nextText(next, p.child.nickname, progressWords(p.language), day)}
    </p>
  );
}

/** What the parent can do in one line, where nothing is asked of them. */
export const YouLine = ({ p }: { p: ParentProgress }) => (
  <div data-testid="msg-you">
    <p className="text-base">{youWords(p.youCan, p)}</p>
  </div>
);

/** What the signs mean, once for a whole page. */
export function GroupKey({ language }: { language: ParentLanguage }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-700" data-testid="group-key">
      {GROUPS.map((g) => (
        <li key={g}>
          <span aria-hidden="true">{SIGN[g]} </span>
          {progressWords(language).group[g]}
        </li>
      ))}
    </ul>
  );
}

/** Only these two ask something of the parent; everything else is optional (parent-progress.ts). */
export const asksParent = (p: Pick<ParentProgress, "youCan">) =>
  p.youCan.kind === "asked" || p.youCan.kind === "check_answers";

export function WhatYouCanDo({
  p,
  idPrefix,
  level,
  allSubjects,
}: {
  p: ParentProgress;
  idPrefix?: string;
  level?: 2 | 3;
  /** Said when one subject is chosen: a request is never filtered away. */
  allSubjects?: string;
}) {
  const w = progressWords(p.language);
  const base = `/account/children/${p.child.id}`;
  const linkFor = (you: YouCan) =>
    you.kind === "asked"
      ? { href: withLang(`${base}/learning`, p.language), text: w.you.askedLink }
      : you.kind === "check_answers"
        ? { href: `${base}/tests`, text: w.you.checkLink }
        : null;
  const all = [p.youCan, ...p.alsoAsked];
  return (
    <Message id="you" idPrefix={idPrefix} title={w.youTitle} urgent={asksParent(p)} level={level}>
      {allSubjects && <p className="text-sm text-zinc-700">{allSubjects}</p>}
      {all.map((you, i) => {
        // Skills one after the other lead to the same page: one link after the last of them.
        const link = linkFor(you);
        const more = all[i + 1]?.kind === you.kind;
        return (
          <div key={i} data-request={you.kind} className={i > 0 ? "mt-2" : undefined}>
            <p className="text-base">{youWords(you, p)}</p>
            {link && !more && (
              <Link
                href={link.href}
                className="flex min-h-12 items-center text-lg font-semibold text-blue-700 underline"
              >
                {link.text}
              </Link>
            )}
          </div>
        );
      })}
    </Message>
  );
}

/** Lessons and teaching journeys, and what the child showed alone before and after them. */
export function Teaching({
  lessons,
  journeys,
  none,
  p,
}: {
  lessons: Taught[];
  journeys: Journey[];
  /** What to say when nothing is listed (null: the page says it itself). */
  none: string | null;
  p: ParentProgress;
}) {
  const w = progressWords(p.language);
  const pw = pageWords(p.language);
  return (
    <section className="flex flex-col gap-2" aria-labelledby="taught" data-testid="taught">
      <h2 id="taught" className="text-xl font-bold">
        {w.taughtTitle}
      </h2>
      {/* What was taught is seen at once; how it went opens with a tap (LE8.08, LE8.41). */}
      {lessons.length + journeys.length === 0 && none && <p className="text-base">{none}</p>}
      <ul className="flex flex-col gap-2 text-base">
        {journeys.map((j, i) => (
          <li key={`j${i}`} data-testid="taught-journey">
            <Fold boxed title={`${j.title} (${pw.journey.label[j.label]})`}>
              <p>{j.status}</p>
            </Fold>
          </li>
        ))}
        {lessons.map(({ title, record: r, mixed }) => (
          <li
            key={`${title}-${r.taughtAt.getTime()}`}
            data-testid="taught-lesson"
            data-verdict={mixed ? "mixed" : r.verdict}
          >
            <Fold boxed title={w.taught(title, pw.date(r.taughtAt))}>
              <p>
                {w.before} {w.right(r.before.right, r.before.answers)}.
              </p>
              <p>
                {w.after} {w.right(r.anotherDay.right, r.anotherDay.answers)}.
              </p>
              <p>
                {mixed ? w.mixed : w.verdict[r.verdict](p.child.nickname)}
                {!mixed && r.later?.passed && ` ${w.laterGood}`}
              </p>
            </Fold>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The answers of a period: the picture, the same in words, and what it does and does not say. */
export function Answers({ answers, language }: { answers: Answer[]; language: ParentLanguage }) {
  const w = progressWords(language);
  return (
    <section className="flex flex-col gap-2" aria-labelledby="answers" data-testid="answers">
      <h2 id="answers" className="text-xl font-bold">
        {w.answers}
      </h2>
      <AnswerBars t={tally(answers)} language={language} />
      <BarKey language={language} />
      <details className="text-sm text-zinc-700">
        <summary className="min-h-12 cursor-pointer py-3 font-semibold">{w.how}</summary>
        <p>{w.answersNote}</p>
      </details>
    </section>
  );
}

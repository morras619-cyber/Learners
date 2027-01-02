/**
 * LE8 (#67 gap 15): the parts the parent's progress page and weekly page share. Light pictures in
 * plain HTML, no chart library and no script. Every picture is hidden from screen readers and
 * repeated in words with its numbers, and reads without colour: each group has its own sign, and
 * in the answer bars full means right and empty means not right yet.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { topicSays } from "@/i18n/parent/topic-says";
import { displayTitle } from "@/components/kids/title";
import { inThePlan } from "@/i18n/topic-names-for-parents";
import {
  GROUPS,
  tally,
  type Group,
  type Improved,
  type Journey,
  type ParentItem,
  type ParentProgress,
  type Taught,
  type Tally,
  type YouCan,
} from "@/dashboard/parent-progress";
import type { Counted } from "@/dashboard/day-work";
import { countedChange, evidenceLines } from "@/i18n/parent/evidence";
import { storyWords } from "@/i18n/parent/story";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { pageWords } from "../learning/page-words";
import { Fold } from "./Fold";
import { calmWords, shortDate, shortNext, shortYou, whyNext } from "./calm-words";
import { plainAnswer } from "./plain-answer";
import { nextText, progressWords, youText } from "./progress-words";

export const SIGN: Record<Group, string> = {
  alone: "✓",
  learning: "•••",
  needs: "✎",
  unknown: "?",
};
export const TILE: Record<Group, string> = {
  alone: "bg-brand-teal text-white",
  learning: "bg-[#4a8fc7] text-[#0c1a24]",
  needs: "bg-[#e8a33d] text-[#1b2b2a]",
  unknown: "border-2 border-dashed border-zinc-500 bg-white text-zinc-900",
};

const shortDay = (day: string, language: ParentLanguage) =>
  shortDate(new Date(`${day}T12:00:00Z`), language);

/** The parent's language only where the page needs it; the child's part of a link stays. */
export const withLang = (href: string, language: ParentLanguage) =>
  language === "en" ? href : `${href}${href.includes("?") ? "&" : "?"}lang=${language}`;

/** One box of the dashboard. */
export const card =
  "flex min-w-0 flex-col gap-3 rounded-2xl border border-[#d5e0de] bg-white p-4 shadow-xs";

export const linkButton =
  "flex min-h-12 items-center justify-center rounded-xl border border-brand-teal bg-white px-4 py-2 text-center text-base font-semibold text-brand-teal";

/**
 * One equal square for each topic or skill, with the sign of its group: so nothing looks bigger
 * than it is, and two topics never look like a whole subject. The words stand beside it.
 */
export function Bar({ items }: { items: Pick<ParentItem, "group">[] }) {
  return (
    <div aria-hidden="true" className="flex flex-wrap gap-1">
      {GROUPS.flatMap((g) => items.filter((x) => x.group === g)).map(({ group }, i) => (
        <span
          key={i}
          data-square={group}
          className={`flex h-6 w-6 items-center justify-center rounded text-sm leading-none font-bold ${TILE[group]}`}
        >
          {group === "learning" ? "…" : SIGN[group]}
        </span>
      ))}
    </div>
  );
}

/** A row that opens another page: the one look for every such link on the parent's pages. */
export function RowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="flex min-h-12 items-center justify-between gap-3 py-2 text-base font-semibold"
    >
      <span className="min-w-0">{children}</span> <span aria-hidden="true">›</span>
    </Link>
  );
}

/** Rows under each other in one box. */
export const Rows = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col divide-y divide-zinc-200">{children}</div>
);

/**
 * "How is my child?" in one plain answer, before any picture: how many topics and skills stand
 * where. Counts only. Without anything to count it says that instead.
 */
export function PlainAnswer({
  p,
  short = false,
  growth = false,
  oneLine = false,
  counts: withCounts = true,
}: {
  p: ParentProgress;
  /** One sentence only (a card between other children). */
  short?: boolean;
  growth?: boolean;
  /** Where the groups follow below with their signs and names: only the numbers, in one line. */
  oneLine?: boolean;
  /** False where a picture beside it already counts every group. */
  counts?: boolean;
}) {
  const w = progressWords(p.language);
  const items = p.subjects.flatMap((s) => s.items);
  const counts = GROUPS.map((g) => ({ g, k: items.filter((x) => x.group === g).length })).filter(
    ({ k }) => k > 0,
  );
  const alone = items.filter((x) => x.group === "alone").length;
  const { early, main, activity, checkup, facts, remembered } = plainAnswer(p, short);
  return (
    <div data-testid="answer">
      {main && <p className="text-xl leading-snug font-semibold">{main}</p>}
      {activity && !(short && main) && (
        <p className="text-base" data-testid="activity">
          {activity}
        </p>
      )}
      {facts.map((f) => (
        <p key={f.id} className="pt-1 text-base" data-testid={`fact-${f.id}`}>
          {f.text}
        </p>
      ))}
      {checkup && !short && (
        <p className="text-base" data-testid="checkup-done">
          {checkup}
        </p>
      )}
      {!early && withCounts && oneLine && counts.length > (alone > 0 ? 1 : 0) && (
        <p className="text-base">
          {counts
            .filter(({ g }) => g !== "alone")
            .map(({ g, k }) => `${w.group[g]}: ${k}`)
            .join(" · ")}
        </p>
      )}
      {/* The other groups, each with its sign: that is also the key to the squares. */}
      {!early && withCounts && !oneLine && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-base">
          {counts
            .filter(({ g }) => g !== "alone")
            .map(({ g, k }) => (
              <li key={g} className="flex items-center gap-2">
                <Sign group={g} />
                <span>
                  {w.group[g]}: <strong>{k}</strong>
                </span>
              </li>
            ))}
        </ul>
      )}
      {growth && remembered && (
        <p className="text-base" data-testid="remembered">
          <span aria-hidden="true">{SIGN.alone} </span>
          {remembered}
        </p>
      )}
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
  signs = false,
}: {
  items: Pick<ParentItem, "id" | "group">[];
  language: ParentLanguage;
  /** The page has one key for all its pictures: the words are then for a screen reader only. */
  keyElsewhere?: boolean;
  /** Each group on its own line with its sign, as the key beside the picture. */
  signs?: boolean;
}) {
  const w = progressWords(language);
  return (
    <div data-testid="group-picture">
      <Bar items={items} />
      <ul
        className={
          keyElsewhere
            ? "sr-only"
            : signs
              ? "mt-2 flex flex-col gap-1 text-sm"
              : "mt-1 flex flex-wrap gap-x-4 text-sm"
        }
      >
        {GROUPS.map((g) => ({ g, n: items.filter((x) => x.group === g).length }))
          .filter(({ n }) => n > 0)
          .map(({ g, n }) => (
            <li key={g} data-group={g}>
              {signs ? <strong>{n} </strong> : <span aria-hidden="true">{SIGN[g]} </span>}
              {signs ? w.group[g] : `${w.group[g]}: `}
              {!signs && <strong>{n}</strong>}
            </li>
          ))}
      </ul>
    </div>
  );
}

/** Answers alone and answers with help, one bar each on the same scale. */
export function AnswerBars({
  t,
  language,
  short = false,
}: {
  /** `unmarked`: written test answers a parent still has to mark: neither right nor wrong. */
  t: Tally & { unmarked?: number };
  language: ParentLanguage;
  /** On the overview: no bar for help when there was none. */
  short?: boolean;
}) {
  const w = progressWords(language);
  const story = storyWords(language);
  const most = Math.max(t.own.of, t.helped.of, 1);
  const rows = [
    { id: "own", name: w.alone, c: t.own },
    { id: "helped", name: w.helped, c: t.helped },
  ].filter(({ id, c }) => !short || id === "own" || c.of > 0);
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
                  className={`rounded-r ${id === "own" ? "bg-brand-teal" : "bg-[#8fb8b2]"}`}
                  style={{ width: `${(100 * c.right) / most}%` }}
                />
              )}
              {c.of > c.right && (
                <span
                  className="border-brand-teal rounded-r border-2 bg-white"
                  style={{ width: `${(100 * (c.of - c.right)) / most}%` }}
                />
              )}
            </div>
          )}
        </div>
      ))}
      {evidenceLines(t, language).shown.map((x) => (
        <p key={x} className="text-base" data-testid="answer-kind">
          {x}
        </p>
      ))}
      {t.after > 0 && <p className="text-base">{story.rightAfter(t.after)}</p>}
      {!!t.unmarked && <p className="text-sm text-zinc-700">{story.unmarked(t.unmarked)}</p>}
    </div>
  );
}

/** What the full and empty bars mean, said once on a page. */
export function BarKey({ language }: { language: ParentLanguage }) {
  const w = progressWords(language);
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-700">
      <span className="flex items-center gap-1">
        <span aria-hidden="true" className="bg-brand-teal h-4 w-6 rounded-sm" /> {w.key.right}
      </span>
      <span className="flex items-center gap-1">
        <span
          aria-hidden="true"
          className="border-brand-teal h-4 w-6 rounded-sm border-2 bg-white"
        />{" "}
        {w.key.notYet}
      </span>
    </p>
  );
}

/** The name in the school plan, small, under a friendlier one; nothing where they are the same. */
export const InThePlan = ({
  official,
  language,
}: {
  official: string | null | undefined;
  language: ParentLanguage;
}) =>
  official ? (
    <span className="block text-sm text-zinc-700" data-testid="official-name">
      {inThePlan(language, official)}
    </span>
  ) : null;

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
  const says = topicSays(x, nickname, language);
  return (
    <li data-item={x.group}>
      <details className="rounded-lg border border-zinc-300 px-3">
        <summary className="flex min-h-12 cursor-pointer items-center gap-2 py-2 text-base">
          <Sign group={x.group} />
          <span>
            {displayTitle(x.title)}
            <InThePlan official={x.official} language={language} />
            {/* Seen once above each group (ProgressDetails); a screen reader hears it here too. */}
            <span className="sr-only">: {says.label}</span>
          </span>
          <span aria-hidden="true" className="ml-auto text-zinc-600">
            ▾
          </span>
        </summary>
        <div className="flex flex-col gap-2 pb-3">
          {says.means && <p className="text-base">{says.means}</p>}
          {[...says.lines, ...(says.next ? [{ id: "next", ...says.next }] : [])].map((l) => (
            <p key={l.id} className="text-base" data-part={l.id}>
              <strong className="block">{l.title}</strong>
              {l.text}
            </p>
          ))}
          {says.notes.map((n) => (
            <p key={n} className="text-base">
              {n}
            </p>
          ))}
          <AnswerBars t={tally(x.answers)} language={language} />
          {says.more.length > 0 && (
            <details>
              <summary className="flex min-h-12 cursor-pointer items-center text-base font-bold">
                {says.moreTitle}
              </summary>
              <div className="flex flex-col gap-2">
                {says.more.map((m) => (
                  <p key={m} className="text-base">
                    {m}
                  </p>
                ))}
              </div>
            </details>
          )}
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
      className={`rounded-2xl border px-4 ${urgent ? "border-[#c98316] bg-[#fff6e3] pt-3 pb-1" : "border-[#d5e0de] bg-white py-3"}`}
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
  said,
  withYou = false,
  level,
  allSubjects,
}: {
  p: ParentProgress;
  /** What the page already says needs more teaching: not said again. */
  said?: readonly string[];
  withYou?: boolean;
  level?: 2 | 3;
  /** Said when one subject is chosen: this box is never filtered. */
  allSubjects?: string;
}) {
  if (heldForTeacher(p)) return null;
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
      <WhyFirst p={p} said={said} />
      {withYou && (
        <div data-testid="msg-you" className="mt-2 border-t border-zinc-200 pt-2">
          <H className="text-base font-bold">{w.youTitle}</H>
          <YouSay p={p} />
        </div>
      )}
    </Message>
  );
}

/** The teacher is asked about this very skill, so nothing is announced on it. */
const heldForTeacher = (p: ParentProgress) => p.next.kind === "offer" && !!p.next.withTeacher;

const youWords = (as: YouCan, p: ParentProgress) => {
  const you = "title" in as ? { ...as, title: displayTitle(as.title) } : as;
  return (
    shortYou(you, p.child.nickname, calmWords(p.language)) ??
    youText(you, p.child.nickname, progressWords(p.language))
  );
};

/** What comes next in one line, inside another card. */
export function NextLine({
  p,
  said,
}: {
  p: ParentProgress;
  /** What the page already says needs more teaching: not said again. */
  said?: readonly string[];
}) {
  if (heldForTeacher(p)) return null;
  const c = calmWords(p.language);
  const next = "title" in p.next ? { ...p.next, title: displayTitle(p.next.title) } : p.next;
  const day = (d: string) => shortDay(d, p.language);
  return (
    <div data-testid="msg-next" className="text-base">
      <p>
        <span
          aria-hidden="true"
          className="text-brand-teal-dark mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#d9ebe8] text-sm font-bold"
        >
          →
        </span>
        <strong>{c.next}</strong>{" "}
        {shortNext(next, p.child.nickname, c, day) ??
          nextText(next, p.child.nickname, progressWords(p.language), day)}
      </p>
      <WhyFirst p={p} said={said} />
    </div>
  );
}

/** What was hard, yet something else comes next: one line connects the two (M5). */
function WhyFirst({ p, said }: { p: ParentProgress; said?: readonly string[] }) {
  const why = whyNext(p, said);
  return (
    why && (
      <p className="text-sm text-zinc-700" data-testid="why-first">
        {why}
      </p>
    )
  );
}

/**
 * "Must I do anything?", where nothing is asked. "You do not need to do anything" stands alone: not
 * beside an idea, a topic that needs more teaching, or teaching that is still open (OQ327).
 */
function YouSay({ p }: { p: ParentProgress }) {
  if (p.youCan.kind !== "nothing") return <p className="text-base">{youWords(p.youCan, p)}</p>;
  return (
    <p className="text-base">
      <span
        aria-hidden="true"
        className="text-brand-teal-dark mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#d9ebe8] text-sm font-bold"
      >
        ✓
      </span>
      {progressWords(p.language).you.nothing}
    </p>
  );
}
export const YouLine = ({ p }: { p: ParentProgress }) => (
  <div data-testid="msg-you">
    <YouSay p={p} />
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

/** The children whose parent is asked something first; for the rest the order stays as it was. */
export const requestsFirst = <T,>(children: readonly T[], asks: (x: T) => boolean): T[] => [
  ...children.filter(asks),
  ...children.filter((x) => !asks(x)),
];

export function WhatYouCanDo({
  p,
  idPrefix,
  level,
  allSubjects,
  short = false,
}: {
  p: ParentProgress;
  idPrefix?: string;
  level?: 2 | 3;
  /** Between other children: where the teaching stands is on the page the link leads to. */
  short?: boolean;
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
    <Message
      id="you"
      idPrefix={idPrefix}
      title={asksParent(p) ? calmWords(p.language).needHelp : w.youTitle}
      urgent={asksParent(p)}
      level={level}
    >
      {allSubjects && <p className="text-sm text-zinc-700">{allSubjects}</p>}
      {all.map((you, i) => {
        // Skills one after the other lead to the same page: one link after the last of them.
        const link = linkFor(you);
        const more = all[i + 1]?.kind === you.kind;
        return (
          <div key={i} data-request={you.kind} className={i > 0 ? "mt-2" : undefined}>
            <p className="text-base">{youWords(you, p)}</p>
            {/* Why we ask: where the teaching stands, in the journey's words. */}
            {!short && you.kind === "asked" && you.status && (
              <p className="text-sm">{you.status}</p>
            )}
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
    <section className={card} aria-labelledby="taught" data-testid="taught">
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
            <Fold boxed title={w.taught(title, shortDate(r.taughtAt, p.language))}>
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
export function Answers({ counted, language }: { counted: Counted; language: ParentLanguage }) {
  const w = progressWords(language);
  return (
    <section className="flex flex-col gap-2" aria-labelledby="answers" data-testid="answers">
      <h2 id="answers" className="text-xl font-bold">
        {w.answers}
      </h2>
      <AnswerBars t={counted} language={language} />
      <BarKey language={language} />
      <Fold title={w.how} testId="answers-how">
        <p className="text-sm">{w.answersNote}</p>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
          {evidenceLines(counted, language).folded.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Fold>
    </section>
  );
}

/** Once on a page, and only where a number really is another one than before that day. */
export function CountedChange({ on, language }: { on: boolean; language: ParentLanguage }) {
  if (!on) return null;
  const { title, text } = countedChange(language);
  return (
    <Fold title={title} testId="counted-change">
      <p className="text-sm">{text}</p>
    </Fold>
  );
}

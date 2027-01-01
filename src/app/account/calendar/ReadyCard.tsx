import Link from "next/link";
import type { ReadyCard as Card } from "@/exams/ready";
import type { ReadyBrief } from "@/exams/ready-brief";
import { dayName, type Readiness } from "@/exams/readiness";
import type { Language } from "@/i18n/languages";
import { parentWords } from "@/i18n/parent";
import { stillToDo } from "@/i18n/parent/still-to-do";

/** Colours a parent can read at a glance; the word is always written too (never colour only). */
const TONE: Record<Readiness, string> = {
  ready: "bg-green-100 text-green-900",
  nearly: "bg-sky-100 text-sky-900",
  needs_work: "bg-amber-100 text-amber-900",
  not_started: "bg-zinc-100 text-zinc-800",
  too_early: "bg-zinc-100 text-zinc-800",
};

/** "Ready for Friday?" (Stage 47), for the parent. `full`: every topic; otherwise a summary. */
export function ReadyCard({
  card,
  today,
  full = false,
  short = false,
  brief,
  language = "en",
}: {
  card: Card;
  today: string;
  full?: boolean;
  /** One line and the link; the plan and the marks are on the card's own page. */
  short?: boolean;
  /** What goes well, what needs attention and what is not known yet, before the list. */
  brief?: ReadyBrief | null;
  language?: Language;
}) {
  const w = parentWords(language);
  const t = w.ready;
  const marks = (m: { got: number; of: number; waiting: number }) =>
    t.marks(m.got, m.of, m.waiting);
  const heading =
    card.day === today
      ? t.isToday(card.child.nickname, card.kind)
      : t.readyFor(card.child.nickname, dayName(card.day, today, language));
  // Said wherever the marks are (FD-0124): a parent's own marking counts, and is never hidden.
  const byParent = (
    [
      [t.check, card.check],
      [t.rehearsal, card.dressRehearsal],
    ] as const
  ).flatMap(([test, m]) => (m?.byParent ? [t.byParent(test, m.byParent, m.of)] : []));
  const left = stillToDo(card.topics, language, card);
  if (short)
    return (
      <Link
        href={`/account/calendar/event/${card.eventId}/ready`}
        className="flex min-h-12 flex-col justify-center rounded-lg border-2 border-zinc-300 p-3"
      >
        <strong className="text-base text-blue-700 underline">{heading}</strong>
        <span className="text-base text-zinc-700">
          {card.title} · {card.subjectName}
        </span>
        {left && <span className="text-base text-zinc-700">{left}</span>}
      </Link>
    );
  return (
    <article
      className="flex flex-col gap-2 rounded-lg border-2 border-zinc-300 p-3"
      aria-label={`${card.title}, ${card.subjectName}`}
    >
      <h3 className="text-lg font-bold">{heading}</h3>
      <p className="text-base">
        {w.kinds[card.kind]}: <strong>{card.title}</strong> · {card.subjectName}
      </p>
      {brief && (
        <dl className="flex flex-col gap-1 text-base" data-testid="ready-brief">
          {brief.lines.map((x) => (
            <div key={x.id}>
              <dt className="font-bold">{x.title}</dt>
              <dd>{x.text}</dd>
            </div>
          ))}
        </dl>
      )}
      {card.about.map((x) => (
        <p key={x} className="text-base">
          {x}
        </p>
      ))}
      {card.topics.length === 0 ? (
        card.about.length === 0 && <p className="text-base text-zinc-700">{t.noTopics}</p>
      ) : full ? (
        <ul className="flex flex-col gap-1">
          {card.topics.map((topic) => (
            <li key={topic.id} className="flex items-start justify-between gap-2 text-base">
              <span>
                {topic.title}
                {!topic.practise && <span className="block text-sm text-zinc-600">{t.book}</span>}
                {topic.parts && <span className="block text-sm text-zinc-600">{t.onlyParts}</span>}
                {topic.markedByParent && (
                  <span className="block text-sm text-zinc-600">{t.topicByParent}</span>
                )}
              </span>
              <span
                className={`shrink-0 rounded px-2 py-0.5 text-sm font-semibold ${TONE[topic.readiness]}`}
              >
                {t.words[topic.readiness]}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-base">{t.count(card.ready, card.topics.length)}</p>
      )}
      <p className="text-base">{card.sentence}</p>
      {brief && <p className="text-sm text-zinc-700">{brief.scope}</p>}
      {(card.check || card.dressRehearsal) && (
        <dl className="grid grid-cols-2 gap-x-3 text-base">
          {card.check && (
            <>
              <dt className="text-zinc-700">{t.check}</dt>
              <dd>{marks(card.check)}</dd>
            </>
          )}
          {card.dressRehearsal && (
            <>
              <dt className="text-zinc-700">{t.rehearsal}</dt>
              <dd>{marks(card.dressRehearsal)}</dd>
            </>
          )}
        </dl>
      )}
      {byParent.map((x) => (
        <p key={x} className="text-base text-zinc-700" data-testid="marked-by-parent">
          {x}
        </p>
      ))}
      {full && !!card.dressRehearsal?.metBefore && (
        <p className="text-base text-zinc-700">
          {t.metBefore(card.dressRehearsal.metBefore, card.child.nickname)}
        </p>
      )}
      {full && !!card.dressRehearsal?.notAlone && (
        <p className="text-base text-zinc-700">{t.notAlone(card.dressRehearsal.notAlone)}</p>
      )}
      {full && card.shortOfDays && (
        <p className="text-base">
          {t.short}{" "}
          <Link
            href={`/account/calendar/plan/${card.child.id}`}
            className="font-semibold text-blue-700 underline"
          >
            {t.addDay}
          </Link>
        </p>
      )}
      {!full && (
        <Link
          href={`/account/calendar/event/${card.eventId}/ready`}
          className="flex min-h-12 items-center font-semibold text-blue-700 underline"
        >
          {t.all}
        </Link>
      )}
    </article>
  );
}

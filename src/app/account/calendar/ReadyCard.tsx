import Link from "next/link";
import type { ReadyCard as Card } from "@/exams/ready";
import { dayName, READINESS_WORDS, type Readiness } from "@/exams/readiness";

/** Colours a parent can read at a glance; the word is always written too (never colour only). */
const TONE: Record<Readiness, string> = {
  ready: "bg-green-100 text-green-900",
  nearly: "bg-sky-100 text-sky-900",
  needs_work: "bg-amber-100 text-amber-900",
  not_started: "bg-zinc-100 text-zinc-800",
  too_early: "bg-zinc-100 text-zinc-800",
};

const marksWords = (m: { got: number; of: number; waiting: number }) =>
  `${m.got} out of ${m.of}${m.waiting > 0 ? ` (${m.waiting} still to check)` : ""}`;

/** "Ready for Friday?" (Stage 47), for the parent. `full`: every topic; otherwise a summary. */
export function ReadyCard({
  card,
  today,
  full = false,
}: {
  card: Card;
  today: string;
  full?: boolean;
}) {
  const when = dayName(card.day, today);
  const heading =
    when === "today"
      ? `${card.child.nickname}: the ${card.kind} is today`
      : `${card.child.nickname}: ready for ${when}?`;
  return (
    <article
      className="flex flex-col gap-2 rounded-lg border-2 border-zinc-300 p-3"
      aria-label={`${card.title}, ${card.subjectName}`}
    >
      <h3 className="text-lg font-bold">{heading}</h3>
      <p className="text-base">
        {card.kind === "exam" ? "Exam" : "Test"}: <strong>{card.title}</strong> · {card.subjectName}
      </p>
      {card.topics.length === 0 ? (
        <p className="text-base text-zinc-700">No topics ticked for this test yet.</p>
      ) : full ? (
        <ul className="flex flex-col gap-1">
          {card.topics.map((t) => (
            <li key={t.id} className="flex items-start justify-between gap-2 text-base">
              <span>
                {t.title}
                {!t.practise && (
                  <span className="block text-sm text-zinc-600">Revise from the school book</span>
                )}
              </span>
              <span
                className={`shrink-0 rounded px-2 py-0.5 text-sm font-semibold ${TONE[t.readiness]}`}
              >
                {READINESS_WORDS[t.readiness]}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-base">
          {card.ready} of {card.topics.length} {card.topics.length === 1 ? "topic" : "topics"} ready
        </p>
      )}
      <p className="text-base">{card.sentence}</p>
      {(card.check || card.dressRehearsal) && (
        <dl className="grid grid-cols-2 gap-x-3 text-base">
          {card.check && (
            <>
              <dt className="text-zinc-700">Where are we? check</dt>
              <dd>{marksWords(card.check)}</dd>
            </>
          )}
          {card.dressRehearsal && (
            <>
              <dt className="text-zinc-700">Dress rehearsal</dt>
              <dd>{marksWords(card.dressRehearsal)}</dd>
            </>
          )}
        </dl>
      )}
      {full && !!card.dressRehearsal?.metBefore && (
        <p className="text-base text-zinc-700">
          {card.dressRehearsal.metBefore} of the dress rehearsal marks{" "}
          {card.dressRehearsal.metBefore === 1 ? "was" : "were"} on questions {card.child.nickname}{" "}
          had seen before. They count in the mark, but not towards &quot;Ready&quot;.
        </p>
      )}
      {full && card.shortOfDays && (
        <p className="text-base">
          There are not enough study days left for every topic.{" "}
          <Link
            href={`/account/calendar/plan/${card.child.id}`}
            className="font-semibold text-blue-700 underline"
          >
            Add a study day
          </Link>
        </p>
      )}
      {!full && (
        <Link
          href={`/account/calendar/event/${card.eventId}/ready`}
          className="flex min-h-12 items-center font-semibold text-blue-700 underline"
        >
          See every topic and how to help tonight
        </Link>
      )}
    </article>
  );
}

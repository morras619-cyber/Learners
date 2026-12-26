/**
 * I4: a teaching journey on the parent's "What Wraggies knows" page. The words come from
 * src/learning/engine/parent-words.ts (draft wording, for the founder's approval). In Afrikaans
 * (OQ346) the box itself is already Afrikaans (parent-box-af.ts); `language` chooses the headings.
 */
import type { ParentJourneyBox } from "@/learning/engine/parent-boxes";
import { showsNothingToDo } from "@/learning/engine/parent-box-rules";
import type { ParentUpdate } from "@/learning/engine/b51/parent-update";
import type { ParentJourneyView, ParentLanguage } from "@/learning/engine/parent-words";
import { pageWords } from "./page-words";

const LABEL_STYLE: Record<ParentJourneyView["label"], string> = {
  Learning: "bg-sky-100 text-sky-950",
  Practising: "bg-sky-100 text-sky-950",
  Checking: "bg-amber-100 text-amber-950",
  Waiting: "bg-zinc-100 text-zinc-900",
  "Going over it": "bg-amber-100 text-amber-950",
  Finished: "bg-green-100 text-green-950",
  "Stopped early": "bg-zinc-100 text-zinc-900",
};

export type JourneyBoxProps = ParentJourneyBox;

/**
 * A-B51-3 (G5): the parent update of a "v4.3-b51" journey (draft wording, for the founder's,
 * parent-experience and language reviews). What was done is kept apart from what is planned;
 * no line says there is nothing for the parent to do (OQ327).
 */
function UpdateSection({ u }: { u: ParentUpdate }) {
  return (
    <section className="mt-2 rounded-lg bg-zinc-50 p-3" data-testid="journey-update">
      <p className="font-bold">{u.heading}</p>
      <p className="mt-1" data-testid="update-learning">
        {u.learning}
      </p>
      <p className="mt-2 font-semibold">{u.hard.title}</p>
      <p data-testid="update-hard">{u.hard.text}</p>
      <p className="mt-2 font-semibold">{u.did.title}</p>
      <ul className="list-disc pl-6" data-testid="update-did">
        {u.did.items.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ul>
      <p className="mt-2 font-semibold">{u.next.title}</p>
      <p data-testid="update-next" data-intended={u.next.intended}>
        {u.next.text}
      </p>
      <p className="mt-2 font-semibold">{u.change.title}</p>
      <p data-testid="update-change" data-word={u.change.word}>
        {u.change.text}
      </p>
      {u.request && (
        <div className="mt-2 rounded-lg bg-amber-50 p-3" data-testid="update-request">
          <p className="font-bold">{u.request.title}</p>
          <p>{u.request.tried}</p>
          <p className="mt-1 font-semibold">{u.request.ask}</p>
          <p className="mt-1 text-sm">{u.request.noRush}</p>
        </div>
      )}
    </section>
  );
}

/** Does this journey ask something of a grown-up? The same rule as on "How it is going". */
export const asksGrownUp = ({ update, view }: JourneyBoxProps) =>
  !!(update ? update.request : view.parentAsked);

/** Only the request itself: what a parent who is asked to help must see first (LE8.21). */
export function RequestFirst({
  j: { update, view, doTogether },
  name,
  language,
}: {
  j: JourneyBoxProps;
  /** The skill it is about. */
  name: string;
  language: ParentLanguage;
}) {
  const w = pageWords(language).journey;
  const ask = update?.request;
  return (
    <div className="rounded-lg border border-amber-600 bg-amber-50 p-3" data-testid="ask-first">
      <p className="text-sm font-semibold">{ask ? ask.title : w.askedTitle}</p>
      <h2 className="text-lg font-bold">{name}</h2>
      <p>{ask ? ask.ask : view.parentAsked}</p>
      {/* Where the teaching stands: "How it is going" only links here. */}
      <p className="mt-1 text-sm">{view.status}</p>
      {ask ? (
        <p className="mt-1 text-sm">{ask.noRush}</p>
      ) : (
        <p className="mt-1">
          <strong>{w.tryTogether}</strong> {doTogether}
        </p>
      )}
    </div>
  );
}

export function JourneyBox({
  mixUpText,
  noMixUp,
  doTogether,
  episode,
  view,
  headsUp,
  update,
  b51,
  closedAtRequest,
  language = "en",
}: JourneyBoxProps & { language?: ParentLanguage }) {
  const w = pageWords(language).journey;
  return (
    <div className="rounded-lg border-2 border-sky-600 p-3" data-testid="journey">
      <h4 className="font-bold">{w.heading(episode, mixUpText, !noMixUp)}</h4>
      {headsUp && (
        <div className="mt-2 rounded-lg bg-sky-50 p-3" data-testid="journey-heads-up">
          <p className="font-bold">{headsUp.title}</p>
          <p>{headsUp.text}</p>
          <p className="mt-1">{headsUp.doing}</p>
          {headsUp.optional && <p className="mt-1">{headsUp.optional}</p>}
          <p className="mt-1 text-sm text-zinc-700">{headsUp.after}</p>
        </div>
      )}
      <p className="mt-2 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-3 py-1 font-semibold ${LABEL_STYLE[view.label]}`}
          data-testid="journey-label"
        >
          {w.label[view.label]}
        </span>
      </p>
      <p className="mt-2" data-testid="journey-status">
        {view.status}
      </p>
      {view.steps && (
        // v4.5: what was seen, what was taught, the first sign after teaching, and what is
        // shown without help later: four separate lines, never one claim (founder, 22 Dec 2026).
        <ul className="mt-2 flex flex-col gap-1" data-testid="journey-steps">
          {[view.steps.observed, view.steps.taught, view.steps.initial, view.steps.lasting]
            .filter((x): x is string => !!x)
            .map((x, i) => (
              <li key={i}>{x}</li>
            ))}
        </ul>
      )}
      <p className="mt-1">
        <strong>{w.next}</strong> {view.next}
      </p>
      <p className="mt-1 text-sm text-zinc-700">{view.practice}</p>
      {update ? (
        // G5: the update replaces the old request block and the "nothing to do" line.
        <UpdateSection u={update} />
      ) : view.parentAsked ? (
        <div className="mt-2 rounded-lg bg-amber-50 p-3" data-testid="journey-parent-asked">
          <p className="font-bold">{w.askedTitle}</p>
          <p>{view.parentAsked}</p>
          <p className="mt-1">
            <strong>{w.tryTogether}</strong> {doTogether}
          </p>
          <p className="mt-1 text-sm">{w.askedTeacher}</p>
        </div>
      ) : !showsNothingToDo({ b51, closedAtRequest, update, view }) ? null : (
        // OQ327: never on a "v4.3-b51" journey (no review outcome there justifies it).
        <p className="mt-2 text-sm" data-testid="journey-nothing-to-do">
          {w.nothingToDo}
        </p>
      )}
      {view.timeline.length > 0 && (
        <details className="mt-2">
          <summary className="min-h-12 cursor-pointer py-3 font-semibold">{w.timeline}</summary>
          <ol className="flex list-decimal flex-col gap-1 pl-6" data-testid="journey-timeline">
            {view.timeline.map((t, i) => (
              <li key={i}>
                <span className="font-semibold">{t.on}:</span> {t.text}
              </li>
            ))}
          </ol>
        </details>
      )}
      {view.seenElsewhere.length > 0 && (
        <ul className="mt-2 list-disc pl-6 text-sm text-zinc-700">
          {view.seenElsewhere.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

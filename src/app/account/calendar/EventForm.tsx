"use client";

import { useActionState, useState } from "react";
import { Alert, Button, SecondaryButton } from "@/components/ui";
import type { EventFormState } from "./actions";

type Kind = "test" | "exam" | "project" | "homework" | "sport" | "school_event" | "other";
const KINDS: [Kind, string][] = [
  ["test", "Test"],
  ["exam", "Exam"],
  ["project", "Project or assignment"],
  ["homework", "Homework"],
  ["sport", "Sport"],
  ["school_event", "School event"],
  ["other", "Other"],
];
const SCHOOL: Kind[] = ["test", "exam", "project", "homework"];
const TOPICS: Kind[] = ["test", "exam"];
const REPEAT: Kind[] = ["sport", "school_event", "other"];

type Subject = {
  code: string;
  name: string;
  terms: { number: number; topics: { id: string; title: string }[] }[];
};
export type EventFormValues = {
  kind: Kind;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  repeatsWeeklyUntil: string;
  subjectCode: string;
  topicIds: string[];
  reminderDaysBefore: string;
  alsoFor?: string[];
};

const INPUT =
  "min-h-12 w-full rounded-lg border-2 border-zinc-400 bg-white px-3 text-base focus:border-blue-700 focus:outline-none";
const LABEL = "text-base font-semibold";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${id}-error`} className="text-sm font-semibold text-red-800">
      {message}
    </p>
  );
}

export function EventForm({
  action,
  initial,
  subjects,
  others = [],
  suggested,
  submitLabel,
  idPrefix,
}: {
  /** Different on each page, so field IDs never clash with an earlier page Next.js keeps hidden. */
  idPrefix: string;
  action: (prev: EventFormState, form: FormData) => Promise<EventFormState>;
  initial: EventFormValues;
  subjects: Subject[];
  /** The parent's other children, who can get the same sport or school event. */
  others?: { id: string; nickname: string }[];
  /** LE5.08: per subject, topics the school plan suggests (test-scope.ts). Not given: not shown. */
  suggested?: Record<string, string[]>;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  // After a mistake the form is drawn again with what was typed (sent back by the server).
  return (
    <Fields
      key={JSON.stringify(state ?? null)}
      state={state}
      formAction={formAction}
      pending={pending}
      initial={state?.values ?? initial}
      subjects={subjects}
      others={others}
      suggested={suggested}
      submitLabel={submitLabel}
      p={idPrefix}
    />
  );
}

function Fields({
  state,
  formAction,
  pending,
  initial,
  subjects,
  others,
  suggested,
  submitLabel,
  p,
}: {
  p: string;
  state: EventFormState;
  formAction: (form: FormData) => void;
  pending: boolean;
  initial: EventFormValues;
  subjects: Subject[];
  others: { id: string; nickname: string }[];
  suggested?: Record<string, string[]>;
  submitLabel: string;
}) {
  const [v, setV] = useState(initial);
  const [repeats, setRepeats] = useState(initial.repeatsWeeklyUntil !== "");
  const [alsoFor, setAlsoFor] = useState<string[]>(initial.alsoFor ?? []);
  const set = (k: keyof EventFormValues) => (e: { target: { value: string } }) =>
    setV({ ...v, [k]: e.target.value });
  const errors = state?.errors ?? {};
  const err = (k: string) =>
    errors[k] ? { "aria-invalid": true, "aria-describedby": `${p}-${k}-error` } : {};
  const subject = subjects.find((s) => s.code === v.subjectCode);
  const isSchool = SCHOOL.includes(v.kind);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      {Object.keys(errors).length > 0 && (
        <Alert kind="error">Please check the fields marked below.</Alert>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor={`${p}-kind`} className={LABEL}>
          What is it?
        </label>
        <select
          id={`${p}-kind`}
          name="kind"
          value={v.kind}
          className={INPUT}
          {...err("kind")}
          onChange={(e) => {
            const kind = e.target.value as Kind;
            setV({
              ...v,
              kind,
              subjectCode: SCHOOL.includes(kind) ? v.subjectCode : "",
              topicIds: TOPICS.includes(kind) ? v.topicIds : [],
            });
            if (!REPEAT.includes(kind)) setRepeats(false);
          }}
        >
          {KINDS.map(([k, name]) => (
            <option key={k} value={k}>
              {name}
            </option>
          ))}
        </select>
        <FieldError id={`${p}-kind`} message={errors.kind} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${p}-title`} className={LABEL}>
          Short name
        </label>
        <input
          id={`${p}-title`}
          name="title"
          value={v.title}
          onChange={set("title")}
          maxLength={60}
          className={INPUT}
          aria-describedby={`${p}-title-hint`}
          {...err("title")}
        />
        <p id={`${p}-title-hint`} className="text-sm text-zinc-600">
          Keep it short, for example &quot;Project A&quot; or &quot;Rugby&quot;. Don&apos;t add
          names, addresses or school names.
        </p>
        <FieldError id={`${p}-title`} message={errors.title} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${p}-date`} className={LABEL}>
          {v.kind === "project" || v.kind === "homework" ? "Hand in on" : "Date"}
        </label>
        <input
          id={`${p}-date`}
          name="date"
          type="date"
          value={v.date}
          onChange={set("date")}
          className={INPUT}
          {...err("date")}
        />
        <FieldError id={`${p}-date`} message={errors.date} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${p}-startTime`} className={LABEL}>
            Starts (optional)
          </label>
          <input
            id={`${p}-startTime`}
            name="startTime"
            type="time"
            value={v.startTime}
            onChange={set("startTime")}
            className={INPUT}
            {...err("startTime")}
          />
          <FieldError id={`${p}-startTime`} message={errors.startTime} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${p}-endTime`} className={LABEL}>
            Ends (optional)
          </label>
          <input
            id={`${p}-endTime`}
            name="endTime"
            type="time"
            value={v.endTime}
            onChange={set("endTime")}
            className={INPUT}
            {...err("endTime")}
          />
          <FieldError id={`${p}-endTime`} message={errors.endTime} />
        </div>
      </div>

      {REPEAT.includes(v.kind) && (
        <div className="flex flex-col gap-2">
          <label className="flex min-h-12 items-center gap-3 text-base">
            <input
              type="checkbox"
              name="repeats"
              checked={repeats}
              onChange={(e) => setRepeats(e.target.checked)}
              className="h-6 w-6"
            />
            Every week on the same day
          </label>
          {repeats && (
            <div className="flex flex-col gap-1">
              <label htmlFor={`${p}-repeatsWeeklyUntil`} className={LABEL}>
                Last week
              </label>
              <input
                id={`${p}-repeatsWeeklyUntil`}
                name="repeatsWeeklyUntil"
                type="date"
                value={v.repeatsWeeklyUntil}
                onChange={set("repeatsWeeklyUntil")}
                className={INPUT}
                {...err("repeatsWeeklyUntil")}
              />
              <p className="text-sm text-zinc-600">At most a year.</p>
            </div>
          )}
          <FieldError id={`${p}-repeatsWeeklyUntil`} message={errors.repeatsWeeklyUntil} />
        </div>
      )}

      {isSchool && (
        <div className="flex flex-col gap-1">
          <label htmlFor={`${p}-subjectCode`} className={LABEL}>
            Subject{TOPICS.includes(v.kind) ? "" : " (optional)"}
          </label>
          <select
            id={`${p}-subjectCode`}
            name="subjectCode"
            value={v.subjectCode}
            onChange={(e) => setV({ ...v, subjectCode: e.target.value, topicIds: [] })}
            className={INPUT}
            {...err("subjectCode")}
          >
            <option value="">Choose a subject</option>
            {subjects.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </select>
          <FieldError id={`${p}-subjectCode`} message={errors.subjectCode} />
        </div>
      )}

      {TOPICS.includes(v.kind) && subject && (
        <fieldset className="flex flex-col gap-2">
          <legend className={LABEL}>What will the {v.kind} cover? (optional)</legend>
          <p className="text-sm text-zinc-600">
            Tick the topics from the class notice. This helps plan revision later.
          </p>
          {suggested && (
            <TestScope
              kind={v.kind}
              ticked={v.topicIds.length}
              topics={subject.terms
                .flatMap((t) => t.topics)
                .filter((t) => suggested[subject.code]?.includes(t.id))}
              onTick={(topicIds) => setV({ ...v, topicIds })}
            />
          )}
          {subject.terms.map((term) => (
            <details
              key={term.number}
              className="rounded-lg border border-zinc-300 p-2"
              open={term.topics.some((t) => v.topicIds.includes(t.id))}
            >
              <summary className="flex min-h-12 cursor-pointer items-center font-semibold">
                Term {term.number}
                {(() => {
                  const n = term.topics.filter((t) => v.topicIds.includes(t.id)).length;
                  return n > 0 ? ` (${n} ticked)` : "";
                })()}
              </summary>
              <ul className="flex flex-col">
                {term.topics.map((t) => (
                  <li key={t.id}>
                    <label className="flex min-h-12 items-center gap-3 text-base">
                      <input
                        type="checkbox"
                        name="topicIds"
                        value={t.id}
                        className="h-6 w-6 shrink-0"
                        checked={v.topicIds.includes(t.id)}
                        onChange={(e) =>
                          setV({
                            ...v,
                            topicIds: e.target.checked
                              ? [...v.topicIds, t.id]
                              : v.topicIds.filter((x) => x !== t.id),
                          })
                        }
                      />
                      {t.title}
                    </label>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <FieldError id={`${p}-topicIds`} message={errors.topicIds} />
        </fieldset>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor={`${p}-reminderDaysBefore`} className={LABEL}>
          Remind us
        </label>
        <select
          id={`${p}-reminderDaysBefore`}
          name="reminderDaysBefore"
          value={v.reminderDaysBefore}
          onChange={set("reminderDaysBefore")}
          className={INPUT}
          {...err("reminderDaysBefore")}
        >
          <option value="">No reminder</option>
          <option value="1">1 day before</option>
          <option value="2">2 days before</option>
          <option value="7">A week before</option>
        </select>
        <p className="text-sm text-zinc-600">
          Shown in the app, on your account page and your child&apos;s home screen.
        </p>
        <FieldError id={`${p}-reminderDaysBefore`} message={errors.reminderDaysBefore} />
      </div>

      {others.length > 0 && !isSchool && (
        <fieldset className="flex flex-col gap-1">
          <legend className={LABEL}>Also add it for (optional)</legend>
          {others.map((o) => (
            <label key={o.id} className="flex min-h-12 items-center gap-3 text-base">
              <input
                type="checkbox"
                name="alsoFor"
                value={o.id}
                className="h-6 w-6"
                checked={alsoFor.includes(o.id)}
                onChange={(e) =>
                  setAlsoFor(
                    e.target.checked ? [...alsoFor, o.id] : alsoFor.filter((x) => x !== o.id),
                  )
                }
              />
              {o.nickname}
            </label>
          ))}
          <FieldError id={`${p}-alsoFor`} message={errors.alsoFor} />
        </fieldset>
      )}

      <Button type="submit" disabled={pending}>
        {submitLabel}
      </Button>
    </form>
  );
}

/**
 * LE5.08: whose scope it is. What the parent ticks is the parent's choice; what the school plan
 * suggests is only a suggestion until the parent ticks it and saves. Suggesting stores nothing.
 */
function TestScope({
  kind,
  ticked,
  topics,
  onTick,
}: {
  kind: Kind;
  ticked: number;
  topics: { id: string; title: string }[];
  onTick: (topicIds: string[]) => void;
}) {
  if (ticked > 0)
    return (
      <p className="text-base font-semibold" data-scope="chosen" role="status">
        You chose {ticked} topic{ticked === 1 ? "" : "s"}. Only the topics you tick and save are
        used.
      </p>
    );
  return (
    <>
      <p className="text-base" data-scope="unknown" role="status">
        We don&apos;t know yet what the {kind} covers. Until you choose, nothing is planned for it.
      </p>
      {/* An exam may cover more than one term: nothing is suggested until OQ374 is answered. */}
      {kind === "test" && topics.length > 0 && (
        <section
          className="flex flex-col gap-2 rounded-lg border-2 border-dashed border-zinc-500 p-3"
          data-testid="scope-suggestion"
        >
          <p className="font-semibold">A suggestion, not confirmed</p>
          <p className="text-sm text-zinc-700">
            From the school plan: the topics of the term the class is busy with, up to the topic
            marked &quot;in class now&quot;. The school decides what is in the test, so check the
            class notice first.
          </p>
          <ul className="list-disc pl-5 text-base">
            {topics.map((t) => (
              <li key={t.id}>{t.title}</li>
            ))}
          </ul>
          <SecondaryButton type="button" onClick={() => onTick(topics.map((t) => t.id))}>
            Tick these, then check them
          </SecondaryButton>
        </section>
      )}
    </>
  );
}

"use client";

import { useActionState, useState } from "react";
import { Alert, Button, SecondaryButton } from "@/components/ui";
import type { Language } from "@/i18n/languages";
import { inWords, parentWords } from "@/i18n/parent";
import type { EventFormState } from "./actions";
import { PartsOf, Works, type WorkValues } from "./CoverFields";

type Kind = "test" | "exam" | "project" | "homework" | "sport" | "school_event" | "other";
const KINDS: Kind[] = ["test", "exam", "project", "homework", "sport", "school_event", "other"];
const SCHOOL: Kind[] = ["test", "exam", "project", "homework"];
const TOPICS: Kind[] = ["test", "exam"];
const REPEAT: Kind[] = ["sport", "school_event", "other"];
const SCOPES = ["confirmed", "partly", "unknown"] as const;
const isLanguage = (code: string) => /^(ENG|AFR)(HL|FAL)$/.test(code);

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
  /** Not answered: "". */
  scope?: string;
  parts?: { topicId: string; id: string }[];
  works?: WorkValues[];
  reminderDaysBefore: string;
  alsoFor?: string[];
};

const INPUT =
  "min-h-12 w-full rounded-lg border-2 border-zinc-400 bg-white px-3 text-base focus:border-blue-700 focus:outline-none";
const LABEL = "text-base font-semibold";

/** Another subject or kind of event: nothing that was ticked before still holds. */
const NO_COVER = { topicIds: [], scope: "", parts: [], works: [] };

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
  coverFor,
  submitLabel,
  idPrefix,
  language = "en",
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
  /** #176: ask what the test covers more exactly, for this child. Not given: as before. */
  coverFor?: string;
  submitLabel: string;
  /** The parent's language (LE8.25). */
  language?: Language;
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
      coverFor={coverFor}
      submitLabel={submitLabel}
      p={idPrefix}
      language={language}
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
  coverFor,
  submitLabel,
  p,
  language,
}: {
  p: string;
  language: Language;
  state: EventFormState;
  formAction: (form: FormData) => void;
  pending: boolean;
  initial: EventFormValues;
  subjects: Subject[];
  others: { id: string; nickname: string }[];
  suggested?: Record<string, string[]>;
  coverFor?: string;
  submitLabel: string;
}) {
  const [v, setV] = useState(initial);
  const [repeats, setRepeats] = useState(initial.repeatsWeeklyUntil !== "");
  const [alsoFor, setAlsoFor] = useState<string[]>(initial.alsoFor ?? []);
  const set = (k: keyof EventFormValues) => (e: { target: { value: string } }) =>
    setV({ ...v, [k]: e.target.value });
  const w = parentWords(language);
  const t = w.event;
  const errors = Object.fromEntries(
    Object.entries(state?.errors ?? {}).map(([k, m]) => [k, m && inWords(m, language)]),
  );
  const err = (k: string) =>
    errors[k] ? { "aria-invalid": true, "aria-describedby": `${p}-${k}-error` } : {};
  const subject = subjects.find((s) => s.code === v.subjectCode);
  const isSchool = SCHOOL.includes(v.kind);
  const partsOf = (topicId: string) =>
    (v.parts ?? []).filter((x) => x.topicId === topicId).map((x) => x.id);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {state?.error && <Alert kind="error">{inWords(state.error, language)}</Alert>}
      {Object.keys(errors).length > 0 && <Alert kind="error">{t.checkFields}</Alert>}

      <div className="flex flex-col gap-1">
        <label htmlFor={`${p}-kind`} className={LABEL}>
          {t.what}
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
              ...(!TOPICS.includes(kind) && NO_COVER),
            });
            if (!REPEAT.includes(kind)) setRepeats(false);
          }}
        >
          {KINDS.map((k) => (
            <option key={k} value={k}>
              {w.kinds[k]}
            </option>
          ))}
        </select>
        <FieldError id={`${p}-kind`} message={errors.kind} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${p}-title`} className={LABEL}>
          {t.name}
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
          {t.nameHint}
        </p>
        <FieldError id={`${p}-title`} message={errors.title} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${p}-date`} className={LABEL}>
          {v.kind === "project" || v.kind === "homework" ? t.handIn : t.date}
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
            {t.starts}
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
            {t.ends}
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
            {t.weekly}
          </label>
          {repeats && (
            <div className="flex flex-col gap-1">
              <label htmlFor={`${p}-repeatsWeeklyUntil`} className={LABEL}>
                {t.lastWeek}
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
              <p className="text-sm text-zinc-600">{t.atMostYear}</p>
            </div>
          )}
          <FieldError id={`${p}-repeatsWeeklyUntil`} message={errors.repeatsWeeklyUntil} />
        </div>
      )}

      {isSchool && (
        <div className="flex flex-col gap-1">
          <label htmlFor={`${p}-subjectCode`} className={LABEL}>
            {t.subject}
            {TOPICS.includes(v.kind) ? "" : t.optional}
          </label>
          <select
            id={`${p}-subjectCode`}
            name="subjectCode"
            value={v.subjectCode}
            onChange={(e) => setV({ ...v, subjectCode: e.target.value, ...NO_COVER })}
            className={INPUT}
            {...err("subjectCode")}
          >
            <option value="">{t.chooseSubject}</option>
            {subjects.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </select>
          <FieldError id={`${p}-subjectCode`} message={errors.subjectCode} />
        </div>
      )}

      {coverFor && <input type="hidden" name="cover" value="shown" />}
      {coverFor && TOPICS.includes(v.kind) && subject && (
        <div className="flex flex-col gap-1">
          <label htmlFor={`${p}-scope`} className={LABEL}>
            {t.sure(v.kind as "test" | "exam")}
          </label>
          <select
            id={`${p}-scope`}
            name="scope"
            value={v.scope ?? ""}
            onChange={(e) =>
              setV({ ...v, ...(e.target.value === "unknown" && NO_COVER), scope: e.target.value })
            }
            className={INPUT}
            {...err("scope")}
          >
            <option value="">{t.notAnswered}</option>
            {SCOPES.map((x) => (
              <option key={x} value={x}>
                {t.scopes[x]}
              </option>
            ))}
          </select>
          {v.scope === "unknown" && <p className="text-base">{t.unknownPlan}</p>}
          <FieldError id={`${p}-scope`} message={errors.scope} />
        </div>
      )}

      {TOPICS.includes(v.kind) && subject && !(coverFor && v.scope === "unknown") && (
        <fieldset className="flex flex-col gap-2">
          <legend className={LABEL}>{t.cover(v.kind as "test" | "exam")}</legend>
          <p className="text-sm text-zinc-600">{t.tick}</p>
          {/* With a book filled in, something is planned already. */}
          {suggested && (v.topicIds.length > 0 || !v.works?.length) && (
            <TestScope
              kind={v.kind as "test" | "exam"}
              language={language}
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
                {w.term(term.number)}
                {(() => {
                  const n = term.topics.filter((t) => v.topicIds.includes(t.id)).length;
                  return n > 0 ? t.ticked(n) : "";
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
                            // Taking a topic away takes its parts away too.
                            parts: v.parts?.filter((x) => x.topicId !== t.id),
                          })
                        }
                      />
                      {t.title}
                    </label>
                    {coverFor && v.topicIds.includes(t.id) && (
                      <PartsOf
                        childId={coverFor}
                        topic={t}
                        chosen={partsOf(t.id)}
                        onChange={(ids) =>
                          setV({
                            ...v,
                            parts: [
                              ...(v.parts ?? []).filter((x) => x.topicId !== t.id),
                              ...ids.map((id) => ({ topicId: t.id, id })),
                            ],
                          })
                        }
                        language={language}
                      />
                    )}
                  </li>
                ))}
              </ul>
            </details>
          ))}
          {v.parts?.map((x) => (
            <input key={x.id} type="hidden" name="parts" value={`${x.topicId}:${x.id}`} />
          ))}
          <FieldError id={`${p}-topicIds`} message={errors.topicIds} />
        </fieldset>
      )}

      {coverFor &&
        TOPICS.includes(v.kind) &&
        isLanguage(v.subjectCode) &&
        v.scope !== "unknown" && (
          <Works
            works={v.works ?? []}
            onChange={(works) => setV({ ...v, works })}
            error={errors.works}
            p={p}
            language={language}
          />
        )}

      <div className="flex flex-col gap-1">
        <label htmlFor={`${p}-reminderDaysBefore`} className={LABEL}>
          {t.remind}
        </label>
        <select
          id={`${p}-reminderDaysBefore`}
          name="reminderDaysBefore"
          value={v.reminderDaysBefore}
          onChange={set("reminderDaysBefore")}
          className={INPUT}
          {...err("reminderDaysBefore")}
        >
          <option value="">{t.noReminder}</option>
          <option value="1">{t.before[1]}</option>
          <option value="2">{t.before[2]}</option>
          <option value="7">{t.before[7]}</option>
        </select>
        <p className="text-sm text-zinc-600">{t.remindHint}</p>
        <FieldError id={`${p}-reminderDaysBefore`} message={errors.reminderDaysBefore} />
      </div>

      {others.length > 0 && !isSchool && (
        <fieldset className="flex flex-col gap-1">
          <legend className={LABEL}>{t.also}</legend>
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
  language,
}: {
  language: Language;
  kind: "test" | "exam";
  ticked: number;
  topics: { id: string; title: string }[];
  onTick: (topicIds: string[]) => void;
}) {
  const w = parentWords(language).event;
  if (ticked > 0)
    return (
      <p className="text-base font-semibold" data-scope="chosen" role="status">
        {w.youChose(ticked)}
      </p>
    );
  return (
    <>
      <p className="text-base" data-scope="unknown" role="status">
        {w.unknown(kind)}
      </p>
      {/* An exam may cover more than one term: nothing is suggested until OQ374 is answered. */}
      {kind === "test" && topics.length > 0 && (
        <section
          className="flex flex-col gap-2 rounded-lg border-2 border-dashed border-zinc-500 p-3"
          data-testid="scope-suggestion"
        >
          <p className="font-semibold">{w.suggestion}</p>
          <p className="text-sm text-zinc-700">{w.suggestionHow}</p>
          <ul className="list-disc pl-5 text-base">
            {topics.map((t) => (
              <li key={t.id}>{t.title}</li>
            ))}
          </ul>
          <SecondaryButton type="button" onClick={() => onTick(topics.map((t) => t.id))}>
            {w.tickThese}
          </SecondaryButton>
        </section>
      )}
    </>
  );
}

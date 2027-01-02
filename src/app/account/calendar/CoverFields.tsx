"use client";

/**
 * What a test covers, more exactly (#176, steps 5 and 6): only some parts of a ticked topic, and
 * the prescribed books, stories, plays and poems of a language test. The server checks everything
 * again (src/lib/calendar.ts). There is no field for a book's text, a writer, a school or a note.
 */
import { useState } from "react";
import { SecondaryButton } from "@/components/ui";
import type { Language } from "@/i18n/languages";
import type { TopicPart } from "@/lib/calendar";
import { parentWords } from "@/i18n/parent";
import { topicPartsAction } from "./actions";

export type WorkValues = { kind: string; title: string; range: string; from: string; to: string };
const NEW_WORK: WorkValues = { kind: "novel", title: "", range: "all", from: "", to: "" };
const WORKS_MAX = 5;

const INPUT =
  "min-h-12 w-full rounded-lg border-2 border-zinc-400 bg-white px-3 text-base focus:border-blue-700 focus:outline-none";
const LABEL = "text-base font-semibold";

/** The lines of the school plan for one ticked topic, asked for only when they are opened. */
export function PartsOf({
  childId,
  topic,
  chosen,
  onChange,
  language,
}: {
  childId: string;
  topic: { id: string; title: string };
  chosen: string[];
  onChange: (ids: string[]) => void;
  language: Language;
}) {
  const w = parentWords(language).event;
  const [parts, setParts] = useState<TopicPart[] | "loading" | "failed" | null>(null);
  const open = async () => {
    if (parts !== null && parts !== "failed") return;
    setParts("loading");
    setParts((await topicPartsAction(childId, topic.id).catch(() => null)) ?? "failed");
  };
  return (
    <details
      className="mb-2 ml-9 rounded-lg border border-zinc-300 px-2"
      onToggle={(e) => e.currentTarget.open && open()}
    >
      <summary className="flex min-h-12 cursor-pointer items-center text-base">
        <span>
          {chosen.length > 0 ? w.partsTicked(chosen.length) : w.parts}
          <span className="sr-only"> {topic.title}</span>
        </span>
      </summary>
      <p className="text-sm text-zinc-600">{w.partsHint}</p>
      {parts === "loading" && <p className="min-h-12 text-base">...</p>}
      {parts === "failed" && (
        <p className="text-base" role="alert">
          {w.partsFailed}
        </p>
      )}
      {Array.isArray(parts) && (
        <ul className="flex flex-col pb-2">
          {parts.map((x, i) => (
            <li key={x.id}>
              {/* The plan's heading once, above the lines it belongs to. */}
              {x.under && x.under !== parts[i - 1]?.under && (
                <p className="pt-2 text-sm font-semibold text-zinc-700">{x.under}</p>
              )}
              <label className="flex min-h-12 items-center gap-3 text-base">
                <input
                  type="checkbox"
                  className="h-6 w-6 shrink-0"
                  checked={chosen.includes(x.id)}
                  onChange={(e) =>
                    onChange(
                      e.target.checked ? [...chosen, x.id] : chosen.filter((id) => id !== x.id),
                    )
                  }
                />
                {x.name}
              </label>
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}

export function Works({
  works,
  onChange,
  error,
  p,
  language,
}: {
  works: WorkValues[];
  onChange: (works: WorkValues[]) => void;
  error?: string;
  /** Different on each page, as in EventForm. */
  p: string;
  language: Language;
}) {
  const w = parentWords(language).event;
  return (
    <fieldset className="flex flex-col gap-3" data-testid="works">
      <legend className={LABEL}>
        {w.works}
        {w.optional}
      </legend>
      <p className="text-sm text-zinc-600">{w.worksHint}</p>
      {works.map((x, i) => {
        const set = (k: keyof WorkValues) => (e: { target: { value: string } }) =>
          onChange(works.map((y, j) => (j === i ? { ...y, [k]: e.target.value } : y)));
        const id = `${p}-work-${i}`;
        return (
          <fieldset key={i} className="flex flex-col gap-2 rounded-lg border-2 border-zinc-300 p-3">
            <legend className="px-1 text-base font-semibold">{w.work(i + 1)}</legend>
            <label htmlFor={`${id}-kind`} className={LABEL}>
              {w.workKind}
            </label>
            <select
              id={`${id}-kind`}
              name="workKind"
              value={x.kind}
              onChange={set("kind")}
              className={INPUT}
            >
              {Object.entries(w.workKinds).map(([k, name]) => (
                <option key={k} value={k}>
                  {name}
                </option>
              ))}
            </select>
            <label htmlFor={`${id}-title`} className={LABEL}>
              {w.workTitle}
            </label>
            <input
              id={`${id}-title`}
              name="workTitle"
              value={x.title}
              onChange={set("title")}
              maxLength={80}
              autoComplete="off"
              className={INPUT}
            />
            <label htmlFor={`${id}-range`} className={LABEL}>
              {w.workRange}
            </label>
            <select
              id={`${id}-range`}
              name="workRange"
              value={x.range}
              onChange={set("range")}
              className={INPUT}
            >
              {Object.entries(w.workRanges).map(([k, name]) => (
                <option key={k} value={k}>
                  {name}
                </option>
              ))}
            </select>
            {/* Always sent, so the five fields of every work stay in step. */}
            <div className={x.range === "all" ? "hidden" : "grid grid-cols-2 gap-3"}>
              {(["from", "to"] as const).map((k) => (
                <div key={k} className="flex flex-col gap-1">
                  <label htmlFor={`${id}-${k}`} className={LABEL}>
                    {k === "from" ? w.workFrom : w.workTo}
                  </label>
                  <input
                    id={`${id}-${k}`}
                    name={k === "from" ? "workFrom" : "workTo"}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={2000}
                    value={x[k]}
                    onChange={set(k)}
                    className={INPUT}
                  />
                </div>
              ))}
            </div>
            <SecondaryButton
              type="button"
              onClick={() => onChange(works.filter((_, j) => j !== i))}
            >
              {w.removeWork}
            </SecondaryButton>
          </fieldset>
        );
      })}
      {works.length < WORKS_MAX && (
        <SecondaryButton type="button" onClick={() => onChange([...works, NEW_WORK])}>
          {w.addWork}
        </SecondaryButton>
      )}
      {error && <p className="text-sm font-semibold text-red-800">{error}</p>}
    </fieldset>
  );
}

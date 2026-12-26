"use client";

/**
 * Homework Helper (LE6.03): the child picks what the question looks like and fills in its parts,
 * instead of typing a sum. In a word sum the child decides what happens, what we know and what must
 * be found; the app never reads the story itself. Big buttons, one part under the other.
 */
import { useId } from "react";
import sk from "@/components/sketch/sketch.module.css";
import { formText, type Form } from "@/homework/forms";
import type { HomeworkKindWords } from "@/i18n/homework-kinds";
import { StoryPicture } from "./StoryPicture";

/** Which form is open, which kind in it, and what is filled in. */
export type Picked = { form: string; kind: string | null; values: string[] };

export const pickedText = (p: Picked) => (p.kind ? formText(p.kind, p.values) : "");

const openForm = (f: Form): Picked => ({
  form: f.id,
  kind: f.pick ? null : f.kinds[0].id,
  values: f.kinds[0].fields.map(() => ""),
});

export function FormButtons({
  forms,
  k,
  moreKinds,
  onPick,
}: {
  forms: Form[];
  k: HomeworkKindWords;
  moreKinds: string;
  onPick: (p: Picked) => void;
}) {
  const id = useId();
  // A long list waits behind one button; the word sum, which is first, is always in view.
  const long = forms.length > 4;
  const [shown, rest] = long ? [forms.slice(0, 1), forms.slice(1)] : [forms, []];
  const button = (f: Form) => (
    <button key={f.id} type="button" className={sk.other} onClick={() => onPick(openForm(f))}>
      {f.name}
    </button>
  );
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-xl font-bold">
        {k.pickTitle}
      </h2>
      <div className={`grid gap-3 ${shown.length > 1 ? "grid-cols-2" : ""}`}>
        {shown.map(button)}
      </div>
      {rest.length > 0 && (
        <details className={sk.more}>
          <summary>{moreKinds}</summary>
          <div className="grid grid-cols-2 gap-3 pb-2">{rest.map(button)}</div>
        </details>
      )}
    </section>
  );
}

export function PickQuestion({
  form,
  picked,
  pictures,
  k,
  busy,
  sorry,
  onChange,
  onBack,
  onLook,
}: {
  form: Form;
  picked: Picked;
  /** Grades 1 to 3: a small picture beside each kind of word sum. */
  pictures: boolean;
  k: HomeworkKindWords;
  busy: boolean;
  sorry: string | null;
  onChange: (p: Picked) => void;
  onBack: () => void;
  onLook: () => void;
}) {
  const id = useId();
  const kind = form.kinds.find((x) => x.id === picked.kind);
  const set = (i: number, v: string) =>
    onChange({ ...picked, values: picked.values.map((old, j) => (j === i ? v : old)) });
  const choice = (label: string, options: { value: string; label: string }[], i: number) => (
    <fieldset key={label} className="flex flex-col gap-2">
      <legend className="pb-2 text-lg font-bold">{label}</legend>
      {options.map((o) => (
        <label
          key={o.value}
          className={`${sk.card} flex min-h-14 cursor-pointer items-center gap-3 text-lg font-bold`}
        >
          <input
            type="radio"
            name={`${id}-${i}`}
            className="size-6 shrink-0 accent-teal-800"
            checked={i < 0 ? picked.kind === o.value : picked.values[i] === o.value}
            onChange={() => {
              if (i >= 0) return set(i, o.value);
              const fields = form.kinds.find((x) => x.id === o.value)!.fields;
              onChange({ ...picked, kind: o.value, values: fields.map(() => "") });
            }}
          />
          {i < 0 && pictures && <StoryPicture kind={o.value} />}
          {o.label}
        </label>
      ))}
    </fieldset>
  );
  const story = form.id === "story";
  return (
    <form
      className="flex flex-col gap-4"
      data-testid="homework-pick"
      onSubmit={(e) => {
        e.preventDefault();
        onLook();
      }}
    >
      <h2 className="text-xl font-bold">{form.name}</h2>
      {form.pick &&
        choice(
          form.pick,
          form.kinds.map((x) => ({ value: x.id, label: x.name })),
          -1,
        )}
      {kind && (
        <>
          {story && <p className="text-lg font-bold">{k.know}</p>}
          {kind.fields.map((f, i) =>
            "options" in f ? (
              choice(f.label, f.options, i)
            ) : (
              <label key={f.label} className="flex flex-col gap-1 text-base font-bold">
                {f.label}
                <input
                  className={sk.answerInput}
                  inputMode={
                    f.keys === "whole" ? "numeric" : f.keys === "decimal" ? "decimal" : "text"
                  }
                  autoComplete="off"
                  maxLength={16}
                  value={picked.values[i]}
                  onChange={(e) => set(i, e.target.value)}
                />
              </label>
            ),
          )}
        </>
      )}
      <p
        role="status"
        className={sorry ? `${sk.card} text-lg font-bold` : ""}
        data-testid="homework-message"
      >
        {sorry}
      </p>
      {kind && (
        <button
          type="submit"
          className={sk.check}
          disabled={busy || picked.values.some((v) => !v.trim())}
        >
          {k.look}
        </button>
      )}
      <button type="button" className={sk.other} onClick={onBack}>
        {k.back}
      </button>
    </form>
  );
}

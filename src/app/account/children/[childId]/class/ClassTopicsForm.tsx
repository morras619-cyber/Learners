"use client";

import { useActionState } from "react";
import { Alert, Button } from "@/components/ui";
import type { Language } from "@/i18n/languages";
import { inWords, parentWords } from "@/i18n/parent";
import type { ClassTopicsState } from "./actions";

type Subject = {
  code: string;
  name: string;
  marked?: string;
  terms: { number: number; topics: { id: string; title: string; weeks: string }[] }[];
};

export function ClassTopicsForm({
  action,
  subjects,
  language = "en",
}: {
  action: (prev: ClassTopicsState, form: FormData) => Promise<ClassTopicsState>;
  subjects: Subject[];
  language?: Language;
}) {
  const w = parentWords(language);
  const t = w.class;
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state?.saved && <Alert kind="info">{t.saved}</Alert>}
      {state?.error && <Alert kind="error">{inWords(state.error, language)}</Alert>}
      {subjects.map((s) => (
        <div key={s.code} className="flex flex-col gap-1">
          <label htmlFor={`subject-${s.code}`} className="text-base font-semibold">
            {s.name}
          </label>
          <select
            id={`subject-${s.code}`}
            name={`subject:${s.code}`}
            defaultValue={s.marked ?? ""}
            className="min-h-12 w-full rounded-lg border-2 border-zinc-400 bg-white px-3 text-base"
          >
            <option value="">{t.none}</option>
            {s.terms.map((term) => (
              <optgroup key={term.number} label={w.term(term.number)}>
                {term.topics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.title} {t.weeks(topic.weeks)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      ))}
      <Button type="submit" disabled={pending}>
        {t.save}
      </Button>
    </form>
  );
}

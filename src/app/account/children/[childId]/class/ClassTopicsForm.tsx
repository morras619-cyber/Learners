"use client";

import { useActionState } from "react";
import { Alert, Button } from "@/components/ui";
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
}: {
  action: (prev: ClassTopicsState, form: FormData) => Promise<ClassTopicsState>;
  subjects: Subject[];
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state?.saved && <Alert kind="info">Saved.</Alert>}
      {state?.error && <Alert kind="error">{state.error}</Alert>}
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
            <option value="">Not chosen</option>
            {s.terms.map((term) => (
              <optgroup key={term.number} label={`Term ${term.number}`}>
                {term.topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} (Week{/^\d+$/.test(t.weeks) ? "" : "s"} {t.weeks})
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      ))}
      <Button type="submit" disabled={pending}>
        Save
      </Button>
    </form>
  );
}

"use client";

import { useActionState } from "react";
import { Alert, Button } from "@/components/ui";
import type { Language } from "@/i18n/languages";
import { inWords, parentWords } from "@/i18n/parent";
import type { StudyTimesState } from "./actions";

export function StudyTimesForm({
  action,
  initial,
  language = "en",
}: {
  action: (prev: StudyTimesState, form: FormData) => Promise<StudyTimesState>;
  initial: { weekdays: number[]; minutes: number; busyDaysOff: boolean };
  language?: Language;
}) {
  const t = parentWords(language).plan;
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    // Drawn again after saving, so the boxes show what is stored.
    <form action={formAction} className="flex flex-col gap-3" key={JSON.stringify(state ?? null)}>
      {state?.saved && <Alert kind="info">{t.saved}</Alert>}
      {state?.error && <Alert kind="error">{inWords(state.error, language)}</Alert>}
      <fieldset className="flex flex-col">
        <legend className="text-base font-semibold">{t.whichDays}</legend>
        {t.days.map((name, i) => (
          <label key={name} className="flex min-h-12 items-center gap-3 text-base">
            <input
              type="checkbox"
              name="weekdays"
              value={i + 1}
              defaultChecked={initial.weekdays.includes(i + 1)}
              className="h-6 w-6"
            />
            {name}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-col gap-1">
        <label htmlFor="study-minutes" className="text-base font-semibold">
          {t.howLong}
        </label>
        <select
          id="study-minutes"
          name="minutes"
          defaultValue={String(initial.minutes)}
          className="min-h-12 w-full rounded-lg border-2 border-zinc-400 bg-white px-3 text-base"
        >
          {[10, 15, 20, 25].map((m) => (
            <option key={m} value={m}>
              {t.minutes(m)}
            </option>
          ))}
        </select>
      </div>
      <label className="flex min-h-12 items-center gap-3 text-base">
        <input
          type="checkbox"
          name="busyDaysOff"
          defaultChecked={initial.busyDaysOff}
          className="h-6 w-6"
        />
        {t.busy}
      </label>
      <Button type="submit" disabled={pending}>
        {t.saveTimes}
      </Button>
    </form>
  );
}

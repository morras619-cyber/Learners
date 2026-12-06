"use client";

import { useActionState } from "react";
import { Alert, Button } from "@/components/ui";
import type { StudyTimesState } from "./actions";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function StudyTimesForm({
  action,
  initial,
}: {
  action: (prev: StudyTimesState, form: FormData) => Promise<StudyTimesState>;
  initial: { weekdays: number[]; minutes: number; busyDaysOff: boolean };
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    // Drawn again after saving, so the boxes show what is stored.
    <form action={formAction} className="flex flex-col gap-3" key={JSON.stringify(state ?? null)}>
      {state?.saved && <Alert kind="info">Study times saved. The plan has been updated.</Alert>}
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      <fieldset className="flex flex-col">
        <legend className="text-base font-semibold">Days your child can usually study</legend>
        {DAYS.map((name, i) => (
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
          How long each session
        </label>
        <select
          id="study-minutes"
          name="minutes"
          defaultValue={String(initial.minutes)}
          className="min-h-12 w-full rounded-lg border-2 border-zinc-400 bg-white px-3 text-base"
        >
          {[10, 15, 20, 25].map((m) => (
            <option key={m} value={m}>
              About {m} minutes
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
        No studying on days with sport or other events
      </label>
      <Button type="submit" disabled={pending}>
        Save study times
      </Button>
    </form>
  );
}

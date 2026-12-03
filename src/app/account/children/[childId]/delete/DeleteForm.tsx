"use client";

import { useActionState } from "react";
import { Alert, Field } from "@/components/ui";
import type { DeleteState } from "../../actions";

export function DeleteForm({
  nickname,
  action,
}: {
  nickname: string;
  action: (prev: DeleteState, form: FormData) => Promise<DeleteState>;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state?.message && <Alert kind="error">{state.message}</Alert>}
      <Field
        label={`Type ${nickname} to confirm`}
        id="confirmName"
        autoComplete="off"
        required
        maxLength={30}
        defaultValue={state?.typed}
        aria-invalid={state?.message ? true : undefined}
      />
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 rounded-lg bg-red-700 px-4 text-lg font-semibold text-white disabled:opacity-50"
      >
        {pending ? "Deleting..." : `Delete ${nickname} for good`}
      </button>
    </form>
  );
}

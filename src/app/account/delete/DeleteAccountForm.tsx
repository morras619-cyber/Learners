"use client";

import { useActionState } from "react";
import { Alert, Field } from "@/components/ui";
import { deleteAccountAction } from "../actions";

export function DeleteAccountForm() {
  const [state, formAction, pending] = useActionState(deleteAccountAction, undefined);
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state?.message && <Alert kind="error">{state.message}</Alert>}
      <Field
        label="Your password"
        id="password"
        type="password"
        autoComplete="current-password"
        required
      />
      <label className="flex items-start gap-3 text-base">
        <input type="checkbox" name="understand" className="mt-1 size-6 shrink-0" />
        <span>I understand this deletes my account and my children&apos;s data for good.</span>
      </label>
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 rounded-lg bg-red-700 px-4 text-lg font-semibold text-white disabled:opacity-50"
      >
        {pending ? "Deleting..." : "Delete my account"}
      </button>
    </form>
  );
}

"use client";

import { useActionState } from "react";
import { Alert, Button, Field, SecondaryButton } from "@/components/ui";
import type { PhoneSignInWords } from "@/i18n/parent/phone-sign-in";
import { logoutAction } from "../actions";
import { showPhoneCodeAction, type PhoneSignInState } from "./actions";

export function PhoneSignInForm({ request, t }: { request: string; t: PhoneSignInWords }) {
  const [state, action, pending] = useActionState<PhoneSignInState, FormData>(
    showPhoneCodeAction.bind(null, request),
    undefined,
  );
  if (state?.code)
    return (
      <div role="status" className="flex flex-col gap-3 text-base">
        <p className="font-semibold">{t.code}</p>
        <p
          className="text-center text-4xl font-bold tracking-widest"
          data-testid="phone-code"
          aria-label={state.code.split("").join(" ")}
        >
          {state.code}
        </p>
        <p>{t.type}</p>
        <Alert kind="info">{t.secret}</Alert>
        {state.loggedOut && <p className="text-sm text-zinc-700">{t.loggedOut}</p>}
      </div>
    );
  if (state?.problem === "gone")
    return (
      <>
        <Alert kind="error">{t.gone}</Alert>
        <LogOutHere t={t} />
      </>
    );
  return (
    <>
      <form action={action} className="flex flex-col gap-5" noValidate>
        {state?.problem && <Alert kind="error">{t[state.problem]}</Alert>}
        <p className="text-base">{t.start}</p>
        <Field
          label={t.password}
          id="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <label className="flex min-h-12 items-start gap-3 text-base">
          <input type="checkbox" name="stay" className="mt-1 size-6 shrink-0" />
          <span>
            {t.stay}
            <span className="block text-sm text-zinc-700">{t.stayHint}</span>
          </span>
        </label>
        <Button type="submit" disabled={pending}>
          {pending ? t.busy : t.show}
        </Button>
      </form>
      <p className="text-base">{t.notYou}</p>
      <LogOutHere t={t} />
    </>
  );
}

/** Logging in for the phone must not leave a shared browser logged in when nothing came of it. */
export function LogOutHere({ t }: { t: PhoneSignInWords }) {
  return (
    <form action={logoutAction}>
      <SecondaryButton type="submit">{t.logOut}</SecondaryButton>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert, Button } from "@/components/ui";
import { acceptConsentAction } from "../account/actions";

export function ConsentForm() {
  const [state, action, pending] = useActionState(acceptConsentAction, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      <label className="flex items-start gap-3 text-base">
        <input type="checkbox" name="acceptTerms" className="mt-1 size-6 shrink-0" />
        <span>
          I agree to the{" "}
          <Link href="/terms" className="text-blue-700 underline" target="_blank">
            Terms
          </Link>
          .
        </span>
      </label>
      <label className="flex items-start gap-3 text-base">
        <input type="checkbox" name="acceptPrivacy" className="mt-1 size-6 shrink-0" />
        <span>
          I have read the{" "}
          <Link href="/privacy" className="text-blue-700 underline" target="_blank">
            Privacy Notice
          </Link>{" "}
          and agree to Learners processing my information as it describes.
        </span>
      </label>
      <Button type="submit" disabled={pending}>
        Agree and continue
      </Button>
    </form>
  );
}

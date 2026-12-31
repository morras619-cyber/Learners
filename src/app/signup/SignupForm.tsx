"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Button, Field } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

const SERVER_PROBLEM = "Something went wrong on our side. Please try again later.";

const MESSAGES: Record<string, string> = {
  CONSENT_REQUIRED: "Please tick both boxes to agree to the Terms and the Privacy Notice.",
  PASSWORD_TOO_SHORT: "Your password needs at least 10 characters.",
  PASSWORD_TOO_LONG: "Your password can have at most 128 characters.",
  INVALID_EMAIL: "Please check your email address.",
  MADE_UP_ONLY:
    "This is a test version, so you cannot sign up with a real email address. No account was made and your email address was not saved.",
};

export function SignupForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const acceptTerms = form.get("acceptTerms") === "on";
    const acceptPrivacy = form.get("acceptPrivacy") === "on";
    if (!acceptTerms || !acceptPrivacy) return setError(MESSAGES.CONSENT_REQUIRED);
    if (password.length < 10) return setError(MESSAGES.PASSWORD_TOO_SHORT);

    setBusy(true);
    const { error } = await authClient.signUp.email({
      email,
      password,
      name: "",
      callbackURL: "/account",
      acceptTerms,
      acceptPrivacy,
    } as Parameters<typeof authClient.signUp.email>[0]);
    setBusy(false);
    if (error) {
      if (error.status === 429)
        return setError("Too many tries. Please wait a minute and try again.");
      // A problem on our side (e.g. the database is down) is not the visitor's fault.
      if (!error.status || error.status >= 500) return setError(SERVER_PROBLEM);
      // Opened at another address: the log-in page says so and links to the right one.
      if (error.code === "INVALID_ORIGIN")
        return router.replace("/login?notice=other_address&from=signup");
      return setError(MESSAGES[error.code ?? ""] ?? "Something went wrong. Please try again.");
    }
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <Alert kind="info">
        <p className="font-semibold">Check your email</p>
        <p>
          We sent a link to <strong>{sentTo}</strong>. Open it within 1 hour to confirm your email
          and finish signing up.
        </p>
      </Alert>
    );
  }

  return (
    <form method="post" onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {error && <Alert kind="error">{error}</Alert>}
      <Field label="Email" id="email" type="email" autoComplete="email" required />
      <Field
        label="Password"
        id="password"
        type={showPassword ? "text" : "password"}
        autoComplete="new-password"
        hint="At least 10 characters. A short sentence is easy to remember."
        required
        minLength={10}
        maxLength={128}
      />
      <label className="flex min-h-12 items-center gap-3 text-base">
        <input
          type="checkbox"
          className="size-6"
          checked={showPassword}
          onChange={(e) => setShowPassword(e.target.checked)}
        />
        Show password
      </label>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-base font-semibold">Your agreement</legend>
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
            and agree to Wraggies processing my information as it describes. I am the parent or
            legal guardian of the children I will add.
          </span>
        </label>
      </fieldset>
      <Button type="submit" disabled={busy}>
        {busy ? "Creating account..." : "Create account"}
      </Button>
      <p className="text-base">
        Already have an account?{" "}
        <Link href="/login" className="text-blue-700 underline">
          Log in
        </Link>
      </p>
    </form>
  );
}

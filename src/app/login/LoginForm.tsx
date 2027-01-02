"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Button, Field } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

const SERVER_PROBLEM = "Something went wrong on our side. Please try again later.";

/** Back to signing in on the phone app (#83), or the account. Only a request number, never an address. */
function afterLogin() {
  const request = new URLSearchParams(window.location.search).get("phone");
  return request && /^[A-Za-z0-9_-]{22}$/.test(request)
    ? `/account/phone-sign-in?request=${request}`
    : "/account";
}

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Admins with two-step login get a second step: a code from their authenticator app.
  const [needsCode, setNeedsCode] = useState(false);
  const [useBackup, setUseBackup] = useState(false);

  async function onCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const code = String(new FormData(e.currentTarget).get("code") ?? "").replace(/\s/g, "");
    setBusy(true);
    const { error } = useBackup
      ? await authClient.twoFactor.verifyBackupCode({ code })
      : await authClient.twoFactor.verifyTotp({ code });
    setBusy(false);
    if (error) {
      if (error.status === 429)
        return setError("Too many tries. Please wait a minute and try again.");
      return setError("That code did not work. Please try the newest code from your app.");
    }
    router.push(afterLogin());
    router.refresh();
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    const form = new FormData(e.currentTarget);
    setBusy(true);
    const { data, error } = await authClient.signIn.email({
      email: String(form.get("email") ?? "").trim(),
      password: String(form.get("password") ?? ""),
      callbackURL: afterLogin(),
    });
    setBusy(false);
    if (error) {
      if (error.code === "TOO_MANY_TRIES")
        return setError(
          "Too many wrong passwords for this email. Wait 15 minutes, or choose a new password with “Forgot password?”.",
        );
      if (error.status === 429)
        return setError("Too many tries. Please wait a minute and try again.");
      // A problem on our side (e.g. the database is down) is not the visitor's fault.
      if (!error.status || error.status >= 500) return setError(SERVER_PROBLEM);
      if (error.code === "EMAIL_NOT_VERIFIED") {
        return setInfo("Please confirm your email first. We have sent you a new link.");
      }
      // Opened at another address (a preview has several): the password was not even looked at.
      if (error.code === "INVALID_ORIGIN") return router.replace("/login?notice=other_address");
      if (error.code === "DEMO_CLOSED")
        return setError("The demo login is switched off on this test version.");
      if (error.code === "INVALID_EMAIL") return setError("Please check your email address.");
      // Any other refusal (e.g. the preview's own sign-in has run out) never reached the password.
      if (error.code !== "INVALID_EMAIL_OR_PASSWORD")
        return setError(
          "We could not check your password. Please close this page, open it again and log in.",
        );
      return setError("That email and password do not match. Please try again.");
    }
    if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) return setNeedsCode(true);
    router.push(afterLogin());
    router.refresh();
  }

  if (needsCode) {
    return (
      <form
        method="post"
        onSubmit={onCode}
        className="flex flex-col gap-5"
        noValidate
        key={String(useBackup)}
      >
        {error && <Alert kind="error">{error}</Alert>}
        <p className="text-base">
          {useBackup
            ? "Type one of your saved backup codes."
            : "Open your authenticator app and type the 6-digit code for Wraggies."}
        </p>
        <Field
          label={useBackup ? "Backup code" : "6-digit code"}
          id="code"
          inputMode={useBackup ? "text" : "numeric"}
          autoComplete="one-time-code"
          required
        />
        <Button type="submit" disabled={busy}>
          {busy ? "Checking..." : "Continue"}
        </Button>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setUseBackup(!useBackup);
          }}
          className="min-h-12 text-left text-base text-blue-700 underline"
        >
          {useBackup ? "Use a code from my app instead" : "Lost your phone? Use a backup code"}
        </button>
      </form>
    );
  }

  return (
    <form method="post" onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {error && <Alert kind="error">{error}</Alert>}
      {info && <Alert kind="info">{info}</Alert>}
      <Field label="Email" id="email" type="email" autoComplete="email" required />
      <Field
        label="Password"
        id="password"
        type="password"
        autoComplete="current-password"
        required
      />
      <Button type="submit" disabled={busy}>
        {busy ? "Logging in..." : "Log in"}
      </Button>
      <Link
        href="/forgot-password"
        className="flex min-h-12 items-center text-base text-blue-700 underline"
      >
        Forgot password?
      </Link>
      <p className="text-base">
        New here?{" "}
        <Link href="/signup" className="text-blue-700 underline">
          Create a parent account
        </Link>
      </p>
    </form>
  );
}

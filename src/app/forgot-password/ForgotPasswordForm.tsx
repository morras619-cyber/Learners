"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Button, Field } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

const SERVER_PROBLEM = "Something went wrong on our side. Please try again later.";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return setError("Please check your email address.");
    }
    setBusy(true);
    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: "/reset-password",
    });
    setBusy(false);
    if (error) {
      if (error.status === 429)
        return setError("Too many tries. Please wait a minute and try again.");
      if (!error.status || error.status >= 500) return setError(SERVER_PROBLEM);
      // Opened at another address: the log-in page says so and links to the right one.
      if (error.code === "INVALID_ORIGIN")
        return router.replace("/login?notice=other_address&from=forgot");
      // No reason given: not the app's own answer (a preview's own sign-in has run out).
      if (!error.code) return setError("Please close this page, open it again and try once more.");
      return setError("Please check your email address.");
    }
    setSent(true);
  }

  if (sent) {
    // The same message whether or not the address has an account (nobody can find out who
    // has one).
    return (
      <Alert kind="info">
        <p className="font-semibold">Check your email</p>
        <p>
          If there is a Wraggies account for that address, we have sent it a link. The link works
          once, for 1 hour. Nothing arrived? Check your spam folder, or try again in a few minutes.
        </p>
      </Alert>
    );
  }

  return (
    <form method="post" onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {error && <Alert kind="error">{error}</Alert>}
      <Field label="Email" id="email" type="email" autoComplete="email" required />
      <Button type="submit" disabled={busy}>
        {busy ? "Sending..." : "Send me a link"}
      </Button>
      <p className="text-base">
        Remembered it?{" "}
        <Link href="/login" className="text-blue-700 underline">
          Back to log in
        </Link>
      </p>
    </form>
  );
}

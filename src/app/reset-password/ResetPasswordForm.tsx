"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Button, Field } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

const SERVER_PROBLEM = "Something went wrong on our side. Please try again later.";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const newPassword = String(form.get("newPassword") ?? "");
    const again = String(form.get("confirmPassword") ?? "");
    if (newPassword.length < 10) return setError("Your password needs at least 10 characters.");
    if (newPassword.length > 128) return setError("Your password can have at most 128 characters.");
    if (newPassword !== again) return setError("The two passwords are not the same.");
    setBusy(true);
    const { error } = await authClient.resetPassword({ newPassword, token });
    setBusy(false);
    if (error) {
      if (error.status === 429)
        return setError("Too many tries. Please wait a minute and try again.");
      if (!error.status || error.status >= 500) return setError(SERVER_PROBLEM);
      if (error.code === "PASSWORD_LENGTH")
        return setError("Please choose a password of 10 to 128 characters.");
      return setExpired(true);
    }
    router.push("/login?notice=password_reset");
  }

  if (expired) {
    return (
      <>
        <Alert kind="error">
          This link has expired or was already used. Links work once, for 1 hour.
        </Alert>
        <Link href="/forgot-password" className="text-base text-blue-700 underline">
          Ask for a new link
        </Link>
      </>
    );
  }

  return (
    <form method="post" onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {error && <Alert kind="error">{error}</Alert>}
      <Field
        label="New password"
        id="newPassword"
        type={showPassword ? "text" : "password"}
        autoComplete="new-password"
        hint="At least 10 characters. A short sentence is easy to remember."
        required
        minLength={10}
        maxLength={128}
      />
      <Field
        label="Type it again"
        id="confirmPassword"
        type={showPassword ? "text" : "password"}
        autoComplete="new-password"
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
      <Button type="submit" disabled={busy}>
        {busy ? "Saving..." : "Save new password"}
      </Button>
      <p className="text-sm text-zinc-600">
        After saving, you are logged out on every device and can log in with the new password.
      </p>
    </form>
  );
}

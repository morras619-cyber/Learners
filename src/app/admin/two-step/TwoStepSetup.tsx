"use client";

import Link from "next/link";
import QRCode from "qrcode";
import { useState } from "react";
import { Alert, Button, Field } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

type Step =
  | { name: "password" }
  | { name: "scan"; qrSvg: string; key: string; backupCodes: string[] }
  | { name: "done"; backupCodes: string[] };

export function TwoStepSetup() {
  const [step, setStep] = useState<Step>({ name: "password" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function start(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const password = String(new FormData(e.currentTarget).get("password") ?? "");
    const { data, error } = await authClient.twoFactor.enable({ password });
    setBusy(false);
    if (error || !data || !("totpURI" in data) || !data.totpURI) {
      return setError(
        error?.status === 429
          ? "Too many tries. Please wait a minute."
          : "That password is not right.",
      );
    }
    const qrSvg = await QRCode.toString(data.totpURI, { type: "svg", margin: 1 });
    const key = new URL(data.totpURI).searchParams.get("secret") ?? "";
    setStep({ name: "scan", qrSvg, key, backupCodes: data.backupCodes ?? [] });
  }

  async function confirm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step.name !== "scan") return;
    setError(null);
    setBusy(true);
    const code = String(new FormData(e.currentTarget).get("code") ?? "").replace(/\s/g, "");
    const { error } = await authClient.twoFactor.verifyTotp({ code });
    setBusy(false);
    if (error)
      return setError(
        "That code did not work. Check the time on your phone and try the newest code.",
      );
    setStep({ name: "done", backupCodes: step.backupCodes });
  }

  if (step.name === "password") {
    return (
      <form onSubmit={start} className="flex flex-col gap-4" noValidate>
        {error && <Alert kind="error">{error}</Alert>}
        <Field
          label="Your password"
          id="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <Button type="submit" disabled={busy}>
          {busy ? "Starting..." : "Start set-up"}
        </Button>
      </form>
    );
  }

  if (step.name === "scan") {
    return (
      <form onSubmit={confirm} className="flex flex-col gap-4" noValidate>
        <p className="text-base">
          1. Open an authenticator app (for example Google Authenticator or Microsoft Authenticator)
          and scan this code:
        </p>
        {/* A QR code made in the browser (data URL): next/image does not apply. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:image/svg+xml;utf8,${encodeURIComponent(step.qrSvg)}`}
          alt="QR code for your authenticator app"
          width={200}
          height={200}
          className="self-center rounded border border-zinc-300"
        />
        <p className="text-sm">
          Cannot scan? Type this key into the app instead:{" "}
          <code className="rounded bg-zinc-100 px-1 break-all" data-testid="totp-key">
            {step.key}
          </code>
        </p>
        <p className="text-base">2. Type the 6-digit code the app shows:</p>
        {error && <Alert kind="error">{error}</Alert>}
        <Field
          label="6-digit code"
          id="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
        />
        <Button type="submit" disabled={busy}>
          {busy ? "Checking..." : "Turn on two-step login"}
        </Button>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Alert kind="info">
        Two-step login is on. From now on, logging in asks for a code from your app.
      </Alert>
      <p className="text-base font-semibold">
        Save these backup codes somewhere safe (not on this phone). Each one works once, if you lose
        your phone:
      </p>
      <ul className="grid grid-cols-2 gap-2 font-mono text-base" data-testid="backup-codes">
        {step.backupCodes.map((c) => (
          <li key={c} className="rounded bg-zinc-100 px-2 py-1 text-center">
            {c}
          </li>
        ))}
      </ul>
      <Link
        href="/admin"
        className="flex min-h-12 items-center justify-center rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white"
      >
        I have saved them - go to the admin area
      </Link>
    </div>
  );
}

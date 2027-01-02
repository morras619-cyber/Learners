/**
 * The friendly page shown when a page is missing or a server error happened (parent and
 * public pages). Calm words, the lion, a big "Go to the home page" button. Never shows error
 * details or a stack trace: only a short reference code that matches the server log line.
 *
 * No server-only code, so the client error pages can use it.
 */
import Link from "next/link";
import type { ReactNode } from "react";

export function ErrorScreen({
  title,
  message,
  code,
  homeHref = "/",
  homeLabel = "Go to the home page",
  retryLabel = "Try again",
  onRetry,
}: {
  title: ReactNode;
  message: ReactNode;
  code?: string;
  homeHref?: string;
  homeLabel?: string;
  retryLabel?: string;
  onRetry?: () => void;
}) {
  return (
    <main
      data-testid="error-screen"
      className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6 p-6 text-center"
    >
      {/* The Wraggies lion; decorative, the heading carries the meaning. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/mascot/lion-head-192.webp"
        alt=""
        width={192}
        height={192}
        // Every page carries this screen along unseen; the picture is fetched only when it shows.
        loading="lazy"
        aria-hidden
        className="h-28 w-28 object-contain"
        data-testid="mascot"
      />
      <h1 className="text-brand-teal text-3xl font-bold">{title}</h1>
      <p className="text-lg">{message}</p>
      <div className="flex w-full flex-col gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-12 rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white hover:bg-blue-800"
          >
            {retryLabel}
          </button>
        )}
        <Link
          href={homeHref}
          className={`flex min-h-12 items-center justify-center rounded-lg px-4 text-lg font-semibold ${
            onRetry ? "border-2 border-zinc-400" : "bg-blue-700 text-white"
          }`}
        >
          {homeLabel}
        </Link>
      </div>
      {code && (
        <p className="text-sm text-zinc-600">
          If this keeps happening, tell us this code: <span className="font-mono">{code}</span>
        </p>
      )}
    </main>
  );
}

/** The reference code of an error from the server (Next.js's digest), if it has one. */
export function errorCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("digest" in error)) return undefined;
  const digest = String((error as { digest: unknown }).digest);
  return /^[A-Za-z0-9_-]{1,64}$/.test(digest) ? digest : undefined;
}

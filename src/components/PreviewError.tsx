/**
 * Server errors on the preview (founder, 11 December 2026): on a hosted preview Next.js hides a
 * server error behind a number ("ERROR 2868965310"), and the real message is only in the host's
 * logs. Outside production this shows the message on the page instead, so a tester can send a
 * screenshot. Production keeps the plain error page and never shows details.
 */
import { unstable_rethrow } from "next/navigation";
import type { ReactNode } from "react";
import { getConfig } from "@/lib/config";
import { PreviewError } from "./PreviewErrorBox";

/** The error as text, with anything that looks like a database address taken out. */
export function previewErrorText(err: unknown): string {
  const text =
    err instanceof Error
      ? [`${err.name}: ${err.message}`, ...(err.stack ?? "").split("\n").slice(1, 9)].join("\n")
      : String(err);
  return text.replace(/\b[a-z][a-z0-9+.-]*:\/\/[^\s'"`]+/gi, "[address hidden]");
}

/** Runs a page's server work; outside production a crash shows its message instead. */
export async function ErrorOnPreview({ render }: { render: () => Promise<ReactNode> }) {
  try {
    return await render();
  } catch (err) {
    unstable_rethrow(err); // redirects and "not found" are not errors
    if (getConfig().isProduction) throw err;
    console.error(err);
    return <PreviewError text={previewErrorText(err)} />;
  }
}

"use client"; // error pages must be client components (Next.js)

import "./globals.css";
import { ErrorScreen, errorCode } from "@/components/ErrorScreen";

/**
 * The last safety net: the whole app (even its outer frame) failed. It replaces the root
 * layout, so it brings its own <html> and <body>. Fonts fall back to the system font here.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en-ZA" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <title>Something went wrong - Wraggies</title>
        <ErrorScreen
          title="Something went wrong on our side"
          message="Sorry about that. Please try again in a moment."
          code={errorCode(error)}
          onRetry={retry}
        />
      </body>
    </html>
  );
}

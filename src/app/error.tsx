"use client"; // error pages must be client components (Next.js)

import { useEffect } from "react";
import { ErrorScreen, errorCode } from "@/components/ErrorScreen";

/**
 * A page broke while loading. The server has already written the details to its log
 * (src/instrumentation.ts); here the visitor sees only calm words and a reference code.
 */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const code = errorCode(error);
  useEffect(() => {
    // Only the reference code, never the message: it stays on this device's console.
    console.error("Page error", code ?? "(in the browser)");
  }, [code]);
  return (
    <ErrorScreen
      title="Something went wrong on our side"
      message="Sorry about that. Please try again in a moment."
      code={code}
      onRetry={retry}
    />
  );
}

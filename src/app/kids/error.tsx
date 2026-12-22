"use client"; // error pages must be client components (Next.js)

import { useEffect } from "react";
import { errorCode } from "@/components/ErrorScreen";
import { KidsErrorScreen } from "@/components/kids/KidsErrorScreen";

/**
 * A child's screen broke. The child sees the lion, "It's not your fault" and a big "Go home"
 * button, in English and Afrikaans (this page cannot know which child is learning). Details are
 * only in the server log.
 */
export default function KidsError({ error, retry }: { error: unknown; retry: () => void }) {
  const code = errorCode(error);
  useEffect(() => {
    console.error("Page error", code ?? "(in the browser)");
  }, [code]);
  return <KidsErrorScreen kind="error" lang="both" code={code} onRetry={retry} />;
}

"use client"; // error pages must be client components (Next.js)

import { useEffect, useSyncExternalStore } from "react";
import { errorCode } from "@/components/ErrorScreen";
import { KidsErrorScreen } from "@/components/kids/KidsErrorScreen";
import { SketchErrorScreen } from "@/components/sketch/SketchErrorScreen";

const never = () => () => undefined;
/** The layout says in the page which look it has (src/app/kids/layout.tsx). */
const softMint = () => document.querySelector('[data-learner-look="soft-mint"]') !== null;

/**
 * A child's screen broke. The child sees "It's not your fault" and a big "Go home" button, in
 * English and Afrikaans (this page cannot know which child is learning, so the Soft Mint look shows
 * the logo and nobody's buddy; the old look keeps its lion). Details are only in the server log.
 */
export default function KidsError({ error, retry }: { error: unknown; retry: () => void }) {
  const code = errorCode(error);
  useEffect(() => {
    console.error("Page error", code ?? "(in the browser)");
  }, [code]);
  const Screen = useSyncExternalStore(never, softMint, () => false)
    ? SketchErrorScreen
    : KidsErrorScreen;
  return <Screen kind="error" lang="both" code={code} onRetry={retry} />;
}

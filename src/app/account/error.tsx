"use client"; // error pages must be client components (Next.js)

import { useEffect } from "react";
import { ErrorScreen, errorCode } from "@/components/ErrorScreen";
import { smallPageWords } from "@/i18n/parent/small-pages";

/**
 * A parent's page broke. This page cannot read which language the parent chose, so it says it in
 * both, as the children's error page does. Details are only in the server's log.
 */
export default function ParentError({ error, retry }: { error: unknown; retry: () => void }) {
  const code = errorCode(error);
  useEffect(() => {
    console.error("Page error", code ?? "(in the browser)");
  }, [code]);
  const [en, af] = [smallPageWords("en"), smallPageWords("af")];
  const both = (key: "broke" | "brokeText") => (
    <>
      {en[key]}
      <span lang="af-ZA" className="mt-1 block">
        {af[key]}
      </span>
    </>
  );
  return (
    <ErrorScreen
      title={both("broke")}
      message={both("brokeText")}
      code={code}
      homeLabel={`${en.home} / ${af.home}`}
      retryLabel={`${en.again} / ${af.again}`}
      onRetry={retry}
    />
  );
}

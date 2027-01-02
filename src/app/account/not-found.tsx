import type { Metadata } from "next";
import { Suspense } from "react";
import { ErrorScreen } from "@/components/ErrorScreen";
import { InLanguage } from "@/components/ParentLanguage";
import { ParentLoading } from "@/components/parent/ParentPage";
import { smallPageWords } from "@/i18n/parent/small-pages";
import { parentLanguage } from "@/lib/parent-language";

export const metadata: Metadata = { title: "Wraggies" };

/** A parent's page that is not there (or is not theirs), in the parent's own language. */
async function Lost() {
  const language = await parentLanguage();
  const w = smallPageWords(language);
  return (
    <InLanguage language={language}>
      <ErrorScreen title={w.lost} message={w.lostText} homeLabel={w.home} />
    </InLanguage>
  );
}

export default function ParentNotFound() {
  return (
    <Suspense fallback={<ParentLoading />}>
      <Lost />
    </Suspense>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { KidsErrorScreen } from "@/components/kids/KidsErrorScreen";
import { getLearnerDb } from "@/db/learner-db";
import { getChildToken } from "@/lib/child-session";
import { findLearnerSession } from "@/lib/family-device";
import { toLanguage } from "@/i18n/languages";

export const metadata: Metadata = { title: "Page not found - Wraggies" };

/** In the signed-in child's language; English and Afrikaans when no child is signed in. */
async function InChildLanguage() {
  const session = await findLearnerSession(getLearnerDb(), await getChildToken()).catch(() => null);
  return (
    <KidsErrorScreen
      kind="not-found"
      lang={session ? toLanguage(session.learner.language) : "both"}
    />
  );
}

export default function KidsNotFound() {
  return (
    <Suspense fallback={<KidsErrorScreen kind="not-found" lang="both" />}>
      <InChildLanguage />
    </Suspense>
  );
}

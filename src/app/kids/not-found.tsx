import type { Metadata } from "next";
import { Suspense } from "react";
import { KidsErrorScreen } from "@/components/kids/KidsErrorScreen";
import { getLearnerDb } from "@/db/learner-db";
import { getChildToken } from "@/lib/child-session";
import { findLearnerSession } from "@/lib/family-device";
import { toLanguage } from "@/i18n/languages";
import { SketchErrorScreen } from "@/components/sketch/SketchErrorScreen";
import { getConfig } from "@/lib/config";
import { gradeGroup } from "@/lib/grade-group";
import css from "./KidsWaiting.module.css";

export const metadata: Metadata = { title: "Page not found - Wraggies" };

/** In the signed-in child's language; English and Afrikaans when no child is signed in. */
async function InChildLanguage() {
  const session = await findLearnerSession(getLearnerDb(), await getChildToken()).catch(() => null);
  const lang = session ? toLanguage(session.learner.language) : "both";
  return getConfig().intelligentHome ? (
    <SketchErrorScreen
      kind="not-found"
      lang={lang}
      avatar={session?.learner.avatarKey}
      grades={session ? gradeGroup(session.learner.gradeNumber) : undefined}
    />
  ) : (
    <KidsErrorScreen kind="not-found" lang={lang} />
  );
}

export default function KidsNotFound() {
  return (
    <Suspense
      fallback={
        // Prepared before we know the child: with the Soft Mint look, nobody's lion meanwhile.
        <div className={css.oldLook}>
          <KidsErrorScreen kind="not-found" lang="both" />
        </div>
      }
    >
      <InChildLanguage />
    </Suspense>
  );
}

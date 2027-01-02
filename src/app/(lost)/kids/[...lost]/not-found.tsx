import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import NotFound from "@/app/not-found";
import KidsNotFound from "@/app/kids/not-found";
import { getConfig } from "@/lib/config";

export const metadata: Metadata = { title: "Page not found - Wraggies" };

/** The switch is read when the page is asked for, never when the app is built. */
async function InTheLook() {
  await connection();
  return getConfig().intelligentHome ? (
    <>
      <span hidden data-learner-look="soft-mint" />
      <KidsNotFound />
    </>
  ) : (
    <NotFound />
  );
}

/**
 * With the intelligent homepage switch (INTELLIGENT_HOME) on, the children's own "not found" page.
 * Off: the same page as for any other unknown address, as it always was.
 */
export default function LostKidsNotFound() {
  return (
    <Suspense fallback={<NotFound />}>
      <InTheLook />
    </Suspense>
  );
}

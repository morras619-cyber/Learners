import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { getConfig } from "@/lib/config";

/** Children's pages link the "Wraggies Kids" home-screen app (Stage 41). */
export const metadata: Metadata = {
  applicationName: "Wraggies Kids",
  manifest: "/kids/app.webmanifest",
};

/**
 * Says in the page itself which look it has (INTELLIGENT_HOME), when the page is asked for, never
 * when the app is built. The error page runs only in the browser and cannot read the switch; the
 * waiting words between two pages are prepared at build time. Both look for this mark. With the
 * switch off there is none, and both are as before.
 */
async function LookMark() {
  await connection();
  return getConfig().intelligentHome ? <span hidden data-learner-look="soft-mint" /> : null;
}

export default function KidsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <LookMark />
      </Suspense>
      {children}
    </>
  );
}

/**
 * Which look a parent's page has (INTELLIGENT_HOME) is chosen when the page is asked for, never
 * when the app is built: a page prepared with one look and finished with the other makes the
 * browser draw it all again. Only the waiting screen is prepared.
 */
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { Page } from "@/components/ui";
import { getConfig } from "@/lib/config";
import { ParentWaiting } from "./ParentPage";

async function Now({ page }: { page: () => ReactNode }) {
  await connection();
  return page();
}

export function ChosenNow({ page }: { page: () => ReactNode }) {
  const waiting = getConfig().intelligentHome ? (
    <ParentWaiting />
  ) : (
    <Page title="Wraggies">
      <p>
        Loading... <span lang="af-ZA">Laai tans...</span>
      </p>
    </Page>
  );
  return (
    <Suspense fallback={waiting}>
      <Now page={page} />
    </Suspense>
  );
}

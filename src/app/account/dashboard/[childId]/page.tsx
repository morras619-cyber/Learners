/**
 * Parent Dashboard V1.0 (issue #67, WP10), behind PARENT_DASHBOARD. Only the parent who signed in,
 * and only their own child: another family's child, or the switch off, is "not found".
 */
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ParentWaiting } from "@/components/parent/ParentPage";
import { loadDashboard } from "@/dashboard/v1/load";
import { getDb } from "@/db/client";
import { dashboardWords } from "@/i18n/parent/dashboard-v1";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { DashboardScreen } from "./DashboardScreen";
import "./dashboard.css";

export const generateMetadata = async () => ({
  title: `${dashboardWords(await parentLanguage()).pageTitle} - Wraggies`,
});

async function Dashboard({ params }: { params: Promise<{ childId: string }> }) {
  await connection();
  const { parentDashboard, allowDraftContent, teachingEngine } = getConfig();
  if (!parentDashboard) notFound();
  const parent = await requireParent();
  const { childId } = await params;
  const data = await loadDashboard(getDb(), parent.userId, childId, {
    language: await parentLanguage(),
    allowDraftContent,
    teachingEngine,
  }).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e; // the parent area's own error page; never old or made-up numbers
  });
  // Another child is another screen: nothing chosen or opened for the first one stays.
  return <DashboardScreen key={data.child.id} data={data} />;
}

export default function DashboardPage({ params }: PageProps<"/account/dashboard/[childId]">) {
  return (
    <Suspense fallback={<ParentWaiting />}>
      <Dashboard params={params} />
    </Suspense>
  );
}

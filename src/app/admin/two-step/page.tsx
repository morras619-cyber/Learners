import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Page } from "@/components/ui";
import { requireAdminRole } from "@/lib/session";
import { TwoStepSetup } from "./TwoStepSetup";

export const metadata: Metadata = { title: "Set up two-step login - Learners" };

async function Setup() {
  const admin = await requireAdminRole();
  if (admin.twoFactorEnabled) redirect("/admin");
  return <TwoStepSetup />;
}

export default function TwoStepPage() {
  return (
    <Page title="Set up two-step login">
      <p className="text-base">
        Admins can change what children see, so the admin area needs a second step when you log in:
        a 6-digit code from an app on your phone. Parents do not need this.
      </p>
      <Suspense fallback={<p>Loading...</p>}>
        <Setup />
      </Suspense>
    </Page>
  );
}

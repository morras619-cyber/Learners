import type { Metadata } from "next";
import { Suspense } from "react";
import { Page } from "@/components/ui";
import { requireSignedIn } from "@/lib/session";
import { ConsentForm } from "./ConsentForm";

export const metadata: Metadata = { title: "Your agreement - Learners" };

async function Gate() {
  await requireSignedIn();
  return <ConsentForm />;
}

export default function ConsentPage() {
  return (
    <Page title="Before you continue">
      <p className="text-base">
        To use Learners you need to agree to the current Terms and Privacy Notice.
      </p>
      <Suspense fallback={<p>Loading...</p>}>
        <Gate />
      </Suspense>
    </Page>
  );
}

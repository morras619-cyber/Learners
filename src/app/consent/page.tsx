import { ParentLoading } from "@/components/parent/ParentPage";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Page } from "@/components/ui";
import { requireSignedIn } from "@/lib/session";
import { ConsentForm } from "./ConsentForm";

export const metadata: Metadata = { title: "Your agreement - Wraggies" };

async function Gate() {
  await requireSignedIn();
  return <ConsentForm />;
}

export default function ConsentPage() {
  return (
    <Page title="Before you continue">
      <p className="text-base">
        To use Wraggies you need to agree to the current Terms and Privacy Notice.
      </p>
      <Suspense fallback={<ParentLoading />}>
        <Gate />
      </Suspense>
      <p className="text-base">
        Do not want to continue?{" "}
        <Link href="/account/delete" className="text-red-800 underline">
          Delete my account and my children&apos;s data
        </Link>
      </p>
    </Page>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Page } from "@/components/ui";
import { requireParent } from "@/lib/session";
import { addChildAction } from "../actions";
import { ChildForm } from "../ChildForm";

export const metadata: Metadata = { title: "Add a child - Learners" };

async function Gate() {
  await requireParent();
  return <ChildForm action={addChildAction} mode="new" />;
}

export default function NewChildPage() {
  return (
    <Page title="Add a child">
      <p className="text-base">
        We only ask for what we need: a nickname, grade, picture and PIN. No surname, photo, school
        or birthday.
      </p>
      <Suspense fallback={<p>Loading...</p>}>
        <Gate />
      </Suspense>
      <Link href="/account" className="text-blue-700 underline">
        Back to your account
      </Link>
    </Page>
  );
}

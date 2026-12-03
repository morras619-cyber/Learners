import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Alert, Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { ChildNotFoundError, getChild } from "@/lib/learners";
import { requireParent } from "@/lib/session";
import { resetPinAction, updateChildAction } from "../../actions";
import { ChildForm, ResetPinForm } from "../../ChildForm";

export const metadata: Metadata = { title: "Child profile - Learners" };

async function EditChild({ params }: { params: Promise<{ childId: string }> }) {
  const parent = await requireParent();
  const { childId } = await params;
  // Only this parent's own children can be opened; anything else is "not found".
  const child = await getChild(getDb(), parent.userId, childId).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  const locked = child.pinLockedUntil && child.pinLockedUntil > new Date();
  return (
    <>
      <ChildForm action={updateChildAction.bind(null, child.id)} mode="edit" initial={child} />
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Change PIN</h2>
        {locked && (
          <Alert kind="error">
            {child.nickname}&apos;s profile is locked after too many wrong PINs. Set a new PIN to
            unlock it now, or wait 15 minutes.
          </Alert>
        )}
        <ResetPinForm action={resetPinAction.bind(null, child.id)} />
      </section>
    </>
  );
}

async function BackLink({ params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params;
  return (
    <Link href={`/account/children/${childId}`} className="min-h-12 text-blue-700 underline">
      Back to progress
    </Link>
  );
}

export default function ChildPage({ params }: PageProps<"/account/children/[childId]/edit">) {
  return (
    <Page title="Child profile">
      <Suspense fallback={<p>Loading...</p>}>
        <EditChild params={params} />
      </Suspense>
      <Suspense>
        <BackLink params={params} />
      </Suspense>
    </Page>
  );
}

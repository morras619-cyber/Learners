import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { ChildNotFoundError, getChild } from "@/lib/learners";
import { requireParent } from "@/lib/session";
import { deleteChildAction } from "../../actions";
import { DeleteForm } from "./DeleteForm";

export const metadata: Metadata = { title: "Delete child profile - Learners" };

async function ConfirmDelete({ params }: { params: Promise<{ childId: string }> }) {
  const parent = await requireParent();
  const { childId } = await params;
  // Only this parent's own children; anything else is "not found".
  const child = await getChild(getDb(), parent.userId, childId).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  return (
    <>
      <p className="text-base">
        This permanently deletes <strong>{child.nickname}</strong>&apos;s profile and everything
        linked to it: every practice session and answer, progress, XP and log-ins. It cannot be
        undone.
      </p>
      <p className="text-base">
        You may want to{" "}
        <Link href={`/account/children/${child.id}`} className="text-blue-700 underline">
          download {child.nickname}&apos;s data
        </Link>{" "}
        first.
      </p>
      <p className="text-sm text-zinc-700">
        We keep a record that you gave consent for this child (dates and notice version, without the
        child&apos;s name), as proof of consent.
      </p>
      <DeleteForm nickname={child.nickname} action={deleteChildAction.bind(null, child.id)} />
      <Link href={`/account/children/${child.id}`} className="min-h-12 text-blue-700 underline">
        Cancel
      </Link>
    </>
  );
}

export default function DeleteChildPage({
  params,
}: PageProps<"/account/children/[childId]/delete">) {
  return (
    <Page title="Delete child profile">
      <Suspense fallback={<p>Loading...</p>}>
        <ConfirmDelete params={params} />
      </Suspense>
    </Page>
  );
}

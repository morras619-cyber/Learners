import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { listChildren } from "@/lib/learners";
import { requireParent } from "@/lib/session";
import { LinkPhoneForm } from "../LinkPhoneForm";

export const metadata: Metadata = { title: "Link a child's phone - Learners" };

async function Panel() {
  const parent = await requireParent();
  const kids = await listChildren(getDb(), parent.userId);
  if (kids.length === 0) redirect("/account");
  return (
    <>
      <p className="text-base">
        Your child can use Learners on their own phone without your email or password. You show a
        one-time code here; their phone shows only the children you choose, and each child still
        types their PIN.
      </p>
      <LinkPhoneForm kids={kids.map((k) => ({ id: k.id, nickname: k.nickname }))} />
    </>
  );
}

export default function LinkPhonePage() {
  return (
    <Page title="Link a child's phone">
      <Suspense fallback={<p className="text-base">Loading...</p>}>
        <Panel />
      </Suspense>
    </Page>
  );
}

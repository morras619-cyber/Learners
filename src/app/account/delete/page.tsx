import { ParentLoading } from "@/components/parent/ParentPage";
import Link from "next/link";
import { Suspense } from "react";
import { EnglishOnly, ParentText, parentTitle } from "@/components/ParentLanguage";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { smallPageWords } from "@/i18n/parent/small-pages";
import { listChildren } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireSignedIn } from "@/lib/session";
import { DeleteAccountForm } from "./DeleteAccountForm";

export const generateMetadata = () => parentTitle((_, l) => smallPageWords(l).deleteAccount);

async function ConfirmDeleteAccount() {
  // Signed in is enough: someone who withdrew consent must still be able to delete.
  const parent = await requireSignedIn();
  const children = await listChildren(getDb(), parent.userId);
  return (
    <EnglishOnly language={await parentLanguage()}>
      <p className="text-base">This permanently deletes:</p>
      <ul className="flex list-disc flex-col gap-1 pl-6 text-base">
        <li>
          your account (<strong>{parent.email}</strong>) and your log-in
        </li>
        {children.length > 0 && (
          <li>
            your children&apos;s profiles ({children.map((c) => c.nickname).join(", ")}) and all
            their practice, progress and XP
          </li>
        )}
        <li>your consent records and family devices</li>
      </ul>
      <p className="text-base">
        It cannot be undone. You may want to download each child&apos;s data first, from their
        Progress page.
      </p>
      <p className="text-sm text-zinc-700">
        We keep only a security log that records that an account was deleted, using a random ID (no
        email or names).
      </p>
      <DeleteAccountForm />
    </EnglishOnly>
  );
}

export default function DeleteAccountPage() {
  return (
    <Page title={<ParentText of={(_, l) => smallPageWords(l).deleteAccount} />}>
      <Suspense fallback={<ParentLoading />}>
        <ConfirmDeleteAccount />
      </Suspense>
      <Link href="/account" className="min-h-12 text-blue-700 underline">
        <ParentText of={(_, l) => smallPageWords(l).cancel} />
      </Link>
    </Page>
  );
}

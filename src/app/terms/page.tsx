import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner, Page } from "@/components/ui";
import { TERMS_VERSION } from "@/legal/versions";

export const metadata: Metadata = { title: "Terms (draft) - Learners" };

export default function TermsPage() {
  return (
    <Page title="Terms">
      <DraftLegalBanner />
      <p className="text-sm text-zinc-600">Version: {TERMS_VERSION}</p>
      <div className="flex flex-col gap-4 text-base">
        <p>
          This is a placeholder. Real terms (subscription, payment, cancellation, acceptable use)
          must be written and reviewed before launch.
        </p>
        <ul className="list-disc pl-6">
          <li>Accounts are for parents and guardians aged 18 or older.</li>
          <li>You are responsible for the children you add to your account.</li>
          <li>
            Practice content is checked against CAPS and approved by Wraggies; anything still in
            draft is marked as a prototype. Review by practising teachers is ongoing: the content is
            not yet teacher-reviewed.
          </li>
        </ul>
      </div>
      <Link href="/" className="text-blue-700 underline">
        Back to home
      </Link>
    </Page>
  );
}

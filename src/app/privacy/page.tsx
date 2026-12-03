import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner, Page } from "@/components/ui";
import { PRIVACY_NOTICE_VERSION } from "@/legal/versions";

export const metadata: Metadata = { title: "Privacy Notice (draft) - Learners" };

export default function PrivacyPage() {
  return (
    <Page title="Privacy Notice">
      <DraftLegalBanner />
      <p className="text-sm text-zinc-600">Version: {PRIVACY_NOTICE_VERSION}</p>
      <div className="flex flex-col gap-4 text-base">
        <p>
          This is a placeholder written by the developer to describe what the app does today. It is
          not legal advice and has not been reviewed.
        </p>
        <h2 className="text-xl font-bold">What we collect about you (the parent)</h2>
        <p>
          Your email address, a scrambled (hashed) form of your password, when you agreed to these
          documents, and a log of sign-ins and important account actions. We do not store your name,
          IP address or browser details with your sign-in.
        </p>
        <h2 className="text-xl font-bold">What we collect about your child</h2>
        <p>
          Only a nickname, grade, chosen picture (avatar), a scrambled PIN, and their practice
          answers and progress. No surname, photo, school, address or ID number.
        </p>
        <h2 className="text-xl font-bold">Why</h2>
        <p>To run your account, let your child practise, and show you their progress.</p>
        <h2 className="text-xl font-bold">Who we share it with</h2>
        <p>
          Nobody for advertising. No third-party trackers or analytics. Our hosting and email
          providers process data only to run the service.
        </p>
        <h2 className="text-xl font-bold">Your rights</h2>
        <p>
          You can withdraw consent from your account page. Exporting and deleting your child&apos;s
          data are being added in a later build stage.
        </p>
        <p className="text-sm text-zinc-600">
          A full list of every stored field is kept in the project&apos;s data inventory.
        </p>
      </div>
      <Link href="/" className="text-blue-700 underline">
        Back to home
      </Link>
    </Page>
  );
}

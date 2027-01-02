import type { Metadata } from "next";
import { PreviewNotice } from "@/components/PreviewNotice";
import { Page } from "@/components/ui";
import { SignupForm } from "./SignupForm";

export const metadata: Metadata = { title: "Create a parent account - Wraggies" };

export default function SignupPage() {
  return (
    <Page title="Create a parent account">
      <PreviewNotice />
      <p className="text-base">
        Parents and guardians sign up here. Children do not need an email address: you add them
        after you sign up.
      </p>
      <SignupForm />
    </Page>
  );
}

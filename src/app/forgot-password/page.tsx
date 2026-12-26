import type { Metadata } from "next";
import { Page } from "@/components/ui";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot password - Wraggies" };

export default function ForgotPasswordPage() {
  return (
    <Page title="Forgot your password?">
      <p className="text-base">
        Type the email address you use for Wraggies. We will email you a link to choose a new
        password.
      </p>
      <ForgotPasswordForm />
    </Page>
  );
}

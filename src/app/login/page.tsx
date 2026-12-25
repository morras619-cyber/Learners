import type { Metadata } from "next";
import { Suspense } from "react";
import { Alert, Page } from "@/components/ui";
import { getConfig } from "@/lib/config";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Log in - Wraggies" };

const NOTICES: Record<string, string> = {
  verify_error: "That confirmation link has expired or was already used. Log in to get a new one.",
  withdrawn: "Your consent has been withdrawn and you have been logged out.",
  logged_out: "You have been logged out.",
  password_reset: "Your new password is saved. Please log in with it.",
  account_deleted: "Your account and your children's data have been deleted.",
};

async function Notice({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  if (notice === "other_address") {
    const home = getConfig().appUrl;
    return (
      <Alert kind="error">
        You cannot log in at this address. Your password was not checked. Please log in here:{" "}
        <a href={`${home}/login`} className="break-all underline">
          {home}/login
        </a>
      </Alert>
    );
  }
  const text = notice ? NOTICES[notice] : undefined;
  return text ? <Alert kind="info">{text}</Alert> : null;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Page title="Parent log in">
      <Suspense fallback={null}>
        <Notice searchParams={searchParams as Promise<{ notice?: string }>} />
      </Suspense>
      <LoginForm />
    </Page>
  );
}

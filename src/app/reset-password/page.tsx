import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Alert, Page } from "@/components/ui";
import { ResetTokenSchema } from "@/lib/auth-schemas";
import { ResetPasswordForm } from "./ResetPasswordForm";

// The link's secret is in this page's address: never pass it on to another site.
export const metadata: Metadata = {
  title: "Choose a new password - Learners",
  referrer: "no-referrer",
};

async function FormOrProblem({ searchParams }: { searchParams: Promise<{ token?: unknown }> }) {
  const parsed = ResetTokenSchema.safeParse((await searchParams).token);
  if (parsed.success) return <ResetPasswordForm token={parsed.data} />;
  return (
    <>
      <Alert kind="error">
        This link is not complete. Please open the link from the email again, or ask for a new one.
      </Alert>
      <Link href="/forgot-password" className="text-base text-blue-700 underline">
        Ask for a new link
      </Link>
    </>
  );
}

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <Page title="Choose a new password">
      <Suspense fallback={null}>
        <FormOrProblem searchParams={searchParams as Promise<{ token?: unknown }>} />
      </Suspense>
    </Page>
  );
}

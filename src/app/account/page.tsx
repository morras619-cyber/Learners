import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Page, SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import { listAccountConsents } from "@/lib/consent";
import { requireParent } from "@/lib/session";
import { logoutAction, withdrawConsentAction } from "./actions";

export const metadata: Metadata = { title: "Your account - Learners" };

const CONSENT_NAMES: Record<string, string> = {
  terms_of_service: "Terms",
  privacy_notice: "Privacy Notice",
  child_data_processing: "Child's data",
};

const formatDate = (d: Date) =>
  d.toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" });

async function AccountPanel({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  // A failed email-confirmation link lands here with ?error=...
  if ((await searchParams).error) redirect("/login?notice=verify_error");
  const parent = await requireParent();
  const consents = await listAccountConsents(getDb(), parent.userId);

  return (
    <>
      <p className="text-base">
        Signed in as <strong>{parent.email}</strong>
      </p>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">Your children</h2>
        <p className="text-base text-zinc-700">Adding children comes in the next build stage.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">What you agreed to</h2>
        <ul className="flex flex-col gap-2">
          {consents.map((c) => (
            <li key={c.id} className="rounded-lg border border-zinc-300 p-3 text-base">
              <strong>{CONSENT_NAMES[c.type] ?? c.type}</strong> ({c.documentVersion})<br />
              Agreed {formatDate(c.givenAt)}
              {c.withdrawnAt && <> - withdrawn {formatDate(c.withdrawnAt)}</>}
            </li>
          ))}
        </ul>
        <form action={withdrawConsentAction}>
          <SecondaryButton type="submit">Withdraw my consent and log out</SecondaryButton>
        </form>
        <p className="text-sm text-zinc-600">
          You will not be able to use Learners until you agree again. Deleting your data is added in
          a later build stage.
        </p>
      </section>

      <form action={logoutAction}>
        <SecondaryButton type="submit">Log out</SecondaryButton>
      </form>
    </>
  );
}

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <Page title="Your account">
      <Suspense fallback={<p className="text-base">Loading...</p>}>
        <AccountPanel searchParams={searchParams as Promise<{ error?: string }>} />
      </Suspense>
    </Page>
  );
}

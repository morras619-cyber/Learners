import { ParentLoading } from "@/components/parent/ParentPage";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { InLanguage } from "@/components/ParentLanguage";
import { Alert, Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { phoneSignInWords } from "@/i18n/parent/phone-sign-in";
import { parentAreaOn } from "@/lib/mobile-parent-api";
import { parentLanguage } from "@/lib/parent-language";
import { parentPhoneWaiting, RequestSchema } from "@/lib/parent-phone";
import { getParentSession, requireParent } from "@/lib/session";
import { LogOutHere, PhoneSignInForm } from "./PhoneSignInForm";

export const metadata: Metadata = { title: "Wraggies" };

type Search = Promise<{ request?: string | string[] }>;

/** #83: opened by the phone app in the phone's own browser. Off with MOBILE_PARENT_AREA. */
async function Gate({ searchParams }: { searchParams: Search }) {
  const asked = RequestSchema.safeParse((await searchParams).request);
  if (!parentAreaOn()) notFound();
  if (asked.success && !(await getParentSession())) redirect(`/login?phone=${asked.data}`);
  const parent = await requireParent();
  const language = await parentLanguage();
  const t = phoneSignInWords(language);
  const waiting =
    parent.role === "parent" && asked.success && (await parentPhoneWaiting(getDb(), asked.data));
  return (
    <InLanguage language={language}>
      <h2 className="text-xl font-bold">{t.title}</h2>
      {waiting ? (
        <PhoneSignInForm request={asked.data} t={t} />
      ) : (
        <>
          <Alert kind="error">{t.gone}</Alert>
          <LogOutHere t={t} />
        </>
      )}
    </InLanguage>
  );
}

export default function PhoneSignInPage({ searchParams }: PageProps<"/account/phone-sign-in">) {
  return (
    <Page title="Wraggies">
      <Suspense fallback={<ParentLoading />}>
        <Gate searchParams={searchParams as Search} />
      </Suspense>
    </Page>
  );
}

import Link from "next/link";
import { Suspense } from "react";
import { InLanguage, ParentText, parentTitle } from "@/components/ParentLanguage";
import { Page } from "@/components/ui";
import { childFormWords } from "@/i18n/parent/child-form";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { addChildAction } from "../actions";
import { ChildForm } from "../ChildForm";

export const generateMetadata = () => parentTitle((w) => w.titles.addChild);

async function Gate() {
  await requireParent();
  const language = await parentLanguage();
  return (
    <InLanguage language={language}>
      <p className="text-base">{childFormWords(language).intro}</p>
      <ChildForm action={addChildAction} mode="new" language={language} />
    </InLanguage>
  );
}

export default function NewChildPage() {
  return (
    <Page title={<ParentText of={(w) => w.titles.addChild} />}>
      <Suspense fallback={<p>Loading...</p>}>
        <Gate />
      </Suspense>
      <Link href="/account" className="text-blue-700 underline">
        <ParentText of={(w) => w.backToAccount} />
      </Link>
    </Page>
  );
}

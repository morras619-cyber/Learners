import { ParentLoading } from "@/components/parent/ParentPage";
import Link from "next/link";
import { Suspense } from "react";
import { InLanguage, ParentText, parentTitle } from "@/components/ParentLanguage";
import { PreviewNotice } from "@/components/PreviewNotice";
import { Page } from "@/components/ui";
import { parentWords } from "@/i18n/parent";
import { WHAT_WE_ASK } from "@/i18n/parent/child-form";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { addChildAction } from "../actions";
import { ChildForm } from "../ChildForm";

export const generateMetadata = () => parentTitle((w) => w.titles.addChild);

async function Gate() {
  await requireParent();
  const language = await parentLanguage();
  const { englishOnly } = parentWords(language);
  return (
    <InLanguage language={language}>
      <PreviewNotice af={language === "af"} />
      {englishOnly && <p className="text-sm text-zinc-700">{englishOnly}</p>}
      <p className="text-base">
        {englishOnly ? <span lang="en-ZA">{WHAT_WE_ASK}</span> : WHAT_WE_ASK}
      </p>
      <ChildForm action={addChildAction} mode="new" language={language} />
    </InLanguage>
  );
}

export default function NewChildPage() {
  return (
    <Page title={<ParentText of={(w) => w.titles.addChild} />}>
      <Suspense fallback={<ParentLoading />}>
        <Gate />
      </Suspense>
      <Link href="/account" className="text-blue-700 underline">
        <ParentText of={(w) => w.backToAccount} />
      </Link>
    </Page>
  );
}

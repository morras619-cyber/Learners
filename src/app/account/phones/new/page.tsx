import { ParentLoading } from "@/components/parent/ParentPage";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { InLanguage, ParentText, parentTitle } from "@/components/ParentLanguage";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { linkPhoneWords } from "@/i18n/parent/link-phone";
import { listChildren } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { LinkPhoneForm } from "../LinkPhoneForm";

export const generateMetadata = () => parentTitle((w) => w.titles.linkPhone);

async function Panel() {
  const parent = await requireParent();
  const kids = await listChildren(getDb(), parent.userId);
  if (kids.length === 0) redirect("/account");
  const language = await parentLanguage();
  return (
    <InLanguage language={language}>
      <p className="text-base">{linkPhoneWords(language).intro}</p>
      <LinkPhoneForm
        kids={kids.map((k) => ({ id: k.id, nickname: k.nickname }))}
        language={language}
      />
    </InLanguage>
  );
}

export default function LinkPhonePage() {
  return (
    <Page title={<ParentText of={(w) => w.titles.linkPhone} />}>
      <Suspense fallback={<ParentLoading />}>
        <Panel />
      </Suspense>
    </Page>
  );
}

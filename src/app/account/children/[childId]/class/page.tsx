import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { InLanguage, ParentText, parentTitle } from "@/components/ParentLanguage";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { parentWords } from "@/i18n/parent";
import { classTopicChoices } from "@/lib/class-topics";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { saveClassTopicsAction } from "./actions";
import { ClassTopicsForm } from "./ClassTopicsForm";

export const generateMetadata = () => parentTitle((w) => w.class.title);

async function ClassTopics({ params }: { params: Promise<{ childId: string }> }) {
  const parent = await requireParent();
  const { childId } = await params;
  const language = await parentLanguage();
  const t = parentWords(language).class;
  // Only this parent's own children; anything else is "not found".
  const data = await classTopicChoices(
    getDb(),
    parent.userId,
    childId,
    getConfig().allowDraftContent,
    language,
  ).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  return (
    <InLanguage language={language}>
      {data.showsDraft && <PrototypeBanner language={language} />}
      <p className="text-base">{t.intro(data.child.nickname)}</p>
      <ClassTopicsForm
        action={saveClassTopicsAction.bind(null, data.child.id)}
        subjects={data.subjects}
        language={language}
      />
      <Link
        href={`/account/children/${data.child.id}`}
        className="min-h-12 text-blue-700 underline"
      >
        {t.back}
      </Link>
    </InLanguage>
  );
}

export default function ClassTopicsPage({ params }: { params: Promise<{ childId: string }> }) {
  return (
    <Page title={<ParentText of={(w) => w.class.title} />}>
      <Suspense fallback={<p>Loading...</p>}>
        <ClassTopics params={params} />
      </Suspense>
    </Page>
  );
}

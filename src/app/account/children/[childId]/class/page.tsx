import { ParentLoading } from "@/components/parent/ParentPage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { InLanguage, ParentText, parentTitle } from "@/components/ParentLanguage";
import { displayTitle } from "@/components/kids/title";
import { Page } from "@/components/ui";
import { namesForParent } from "@/curriculum/browse";
import { getDb } from "@/db/client";
import type { Language } from "@/i18n/languages";
import { parentTopicName } from "@/i18n/topic-names-for-parents";
import { parentWords } from "@/i18n/parent";
import { classTopicChoices } from "@/lib/class-topics";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { saveClassTopicsAction } from "./actions";
import { ClassTopicsForm } from "./ClassTopicsForm";

export const generateMetadata = () => parentTitle((w) => w.class.title);

type Choices = Awaited<ReturnType<typeof classTopicChoices>>;
/**
 * For an Afrikaans parent: a topic without an Afrikaans name in the curriculum gets the friendly
 * name their child reads, where there is one. `english`: some still have only their English name.
 */
async function inParentWords({ child, subjects }: Choices, language: Language) {
  if (language === "en") return { subjects, english: false };
  const ids = subjects.flatMap((s) => s.terms.flatMap((t) => t.topics.map((x) => x.id)));
  const { allowDraftContent } = getConfig();
  const { topics: named } = await namesForParent(getDb(), ids, { language, allowDraftContent });
  const friendly = parentTopicName({ gradeNumber: child.gradeNumber, language });
  let english = false;
  const mine = subjects.map((s) => ({
    ...s,
    terms: s.terms.map((t) => ({
      ...t,
      topics: t.topics.map((x) => {
        // A language subject keeps the names of its own language.
        if (named.has(x.id) || /^(ENG|AFR)/.test(s.code)) return x;
        const title = friendly(x.title);
        const same = title === displayTitle(x.title.trim().replace(/\s+/g, " "));
        english ||= same;
        return { ...x, title };
      }),
    })),
  }));
  return { subjects: mine, english };
}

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
  const shown = await inParentWords(data, language);
  return (
    <InLanguage language={language}>
      {data.showsDraft && <PrototypeBanner language={language} />}
      <p className="text-base">{t.intro(data.child.nickname)}</p>
      {shown.english && <p className="text-sm text-zinc-700">{t.englishNames}</p>}
      <ClassTopicsForm
        action={saveClassTopicsAction.bind(null, data.child.id)}
        subjects={shown.subjects}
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
      <Suspense fallback={<ParentLoading />}>
        <ClassTopics params={params} />
      </Suspense>
    </Page>
  );
}

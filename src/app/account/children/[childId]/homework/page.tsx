import { ParentLoading } from "@/components/parent/ParentPage";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ParentLanguageSwitch } from "@/components/ParentLanguage";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { familiesFor } from "@/homework/families";
import { homeworkKindsFor } from "@/i18n/homework-kinds";
import { homeworkParentFor } from "@/i18n/homework-parent";
import { htmlLang } from "@/i18n/languages";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError, getChild } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { calmWords } from "../progress/calm-words";
import { Fold } from "../progress/Fold";
import { linkButton } from "../progress/ProgressParts";

type Props = { params: Promise<{ childId: string }> };

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${homeworkParentFor(await parentLanguage()).title} - Wraggies` };
}

/**
 * LE6.25: how the Homework Helper works, for a parent. Only words about the app, never about the
 * child: nothing the child typed is kept, so there is nothing to show. Same switches as the helper.
 */
async function HomeworkForParents({ params }: Props) {
  const parent = await requireParent();
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome || !allowDraftContent) notFound();
  const { childId } = await params;
  // Only this parent's own children; anything else is "not found".
  const child = await getChild(getDb(), parent.userId, childId).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  const language = await parentLanguage();
  const w = homeworkParentFor(language);
  const names = homeworkKindsFor(language).about;
  // Some kinds share one plain name; say it once.
  const kinds = [...new Set(familiesFor(child.gradeNumber).map((f) => names[f]))];
  const list = (items: readonly string[]) => (
    <ul className="flex list-disc flex-col gap-2 pl-6 text-base">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
  return (
    <Page title={w.title} lang={htmlLang(language)}>
      <ParentLanguageSwitch language={language} back={`/account/children/${child.id}/homework`} />
      {/* The methods and words are drafts until a teacher has reviewed them. */}
      <PrototypeBanner language={language} />
      <p className="text-base">{w.intro(child.nickname)}</p>
      {/* The three promises that matter most stay in sight; the rest opens with a tap. */}
      <section className="flex flex-col gap-2" aria-labelledby="not">
        <h2 id="not" className="text-xl font-bold">
          {w.notTitle}
        </h2>
        {list(w.not.slice(0, 3))}
        <Fold title={calmWords(language).more}>{list(w.not.slice(3))}</Fold>
      </section>
      <div className="flex flex-col gap-2">
        <Fold boxed title={w.howTitle}>
          {list(w.how)}
        </Fold>
        <Fold boxed title={w.kindsTitle(child.gradeNumber)}>
          {list(kinds)}
          <p>{w.kindsNote}</p>
        </Fold>
        <Fold boxed title={w.waitTitle}>
          <p>{w.wait}</p>
        </Fold>
        <Fold boxed title={w.helpTitle}>
          <p>{w.help}</p>
        </Fold>
      </div>
      <Link href={`/account/children/${child.id}`} className={linkButton}>
        {w.back(child.nickname)}
      </Link>
    </Page>
  );
}

export default function HomeworkForParentsPage(props: Props) {
  return (
    <Suspense
      fallback={
        <Page title="Wraggies">
          <ParentLoading />
        </Page>
      }
    >
      <HomeworkForParents {...props} />
    </Suspense>
  );
}

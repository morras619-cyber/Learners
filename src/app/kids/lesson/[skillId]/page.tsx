import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { lessonFor } from "@/diagnosis/checkup";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { KidsPage } from "../../KidsPage";
import { LessonSteps } from "./LessonSteps";
import { ActivityHeader } from "@/components/kids/ui";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { messagesFor } from "@/i18n";

export const metadata: Metadata = { title: "Lesson - Learners" };

async function Lesson({
  params,
  searchParams,
}: {
  params: Promise<{ skillId: string }>;
  searchParams: Promise<{ way?: string | string[] }>;
}) {
  const { learner } = await requireChild();
  const { skillId } = await params;
  // ?way=2 is "Learn it another way" (a second, different explanation).
  const way = (await searchParams).way === "2" ? 2 : 1;
  const lesson = await lessonFor(getDb(), learner, skillId, getConfig().allowDraftContent, way);
  if (!lesson) notFound();
  const { allowDraftContent } = getConfig();
  const topic = await topicForLearner(
    getDb(),
    lesson.topicId,
    learnerOptions(learner, allowDraftContent),
  );
  const m = messagesFor(learner.language);
  return (
    <div lang={htmlLang(learner.language)} className="contents">
      <ActivityHeader
        subject={topic?.subject.name}
        subjectCode={topic?.subject.code}
        closeHref={`/kids/topics/${lesson.topicId}`}
        closeLabel={m.dx.ui.backToTopic}
      />
      {lesson.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      <div lang={lesson.english ? "en" : undefined} className="contents">
        <LessonSteps
          skillId={lesson.skillId}
          title={lesson.title}
          steps={lesson.steps}
          language={lesson.english ? "en" : learner.language}
          explanation={lesson.explanation === 2 ? 2 : 1}
        />
      </div>
    </div>
  );
}

export default function LessonPage({ params, searchParams }: PageProps<"/kids/lesson/[skillId]">) {
  return (
    <KidsPage compact>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Lesson params={params} searchParams={searchParams} />
      </Suspense>
    </KidsPage>
  );
}

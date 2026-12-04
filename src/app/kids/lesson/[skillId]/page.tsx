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
  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {lesson.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      <div lang={lesson.english ? "en" : undefined} className="contents">
        <LessonSteps
          skillId={lesson.skillId}
          title={lesson.title}
          backHref={`/kids/topics/${lesson.topicId}`}
          steps={lesson.steps}
          language={lesson.english ? "en" : learner.language}
        />
      </div>
    </div>
  );
}

export default function LessonPage({ params, searchParams }: PageProps<"/kids/lesson/[skillId]">) {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Lesson params={params} searchParams={searchParams} />
      </Suspense>
    </KidsPage>
  );
}

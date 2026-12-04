import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { lessonFor } from "@/diagnosis/checkup";
import { messagesFor } from "@/i18n";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { KidsPage } from "../../KidsPage";
import { LessonSteps } from "./LessonSteps";

export const metadata: Metadata = { title: "Lesson - Learners" };

async function Lesson({ params }: { params: Promise<{ skillId: string }> }) {
  const { learner } = await requireChild();
  const { skillId } = await params;
  const lesson = await lessonFor(getDb(), learner, skillId, getConfig().allowDraftContent);
  if (!lesson) notFound();
  const dx = messagesFor(learner.language).dx.ui;
  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {lesson.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      <h1 className="w-full text-2xl font-bold">
        <span aria-hidden>📖</span> {lesson.title}
      </h1>
      <div lang={lesson.english ? "en" : undefined} className="contents">
        <LessonSteps
          skillId={lesson.skillId}
          steps={lesson.steps}
          language={lesson.english ? "en" : learner.language}
        />
      </div>
      <Link
        href={`/kids/topics/${lesson.topicId}`}
        className="flex min-h-12 items-center text-xl font-semibold underline"
      >
        {dx.backToTopic}
      </Link>
    </div>
  );
}

export default function LessonPage({ params }: PageProps<"/kids/lesson/[skillId]">) {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Lesson params={params} />
      </Suspense>
    </KidsPage>
  );
}

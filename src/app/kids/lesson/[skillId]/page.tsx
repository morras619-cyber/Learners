import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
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
import { sittingView } from "@/learning/engine/sitting";
import { finishJourneyLessonAction, stopJourneyAction } from "../../journey/actions";
import { lessonAllowed, lessonWay } from "@/learning/engine/b51/guard";

export const metadata: Metadata = { title: "Lesson - Wraggies" };

async function Lesson({
  params,
  searchParams,
}: {
  params: Promise<{ skillId: string }>;
  searchParams: Promise<{ way?: string | string[]; journey?: string | string[] }>;
}) {
  const { learner } = await requireChild();
  const { skillId } = await params;
  const query = await searchParams;
  // I3: the lesson of a teaching sitting. Only the explanation the engine asked for is shown,
  // and finishing it moves the sitting on (never the topic's own lesson step).
  const sitting =
    typeof query.journey === "string" && getConfig().teachingEngine
      ? await sittingView(getDb(), learner.id, query.journey)
      : null;
  if (typeof query.journey === "string") {
    if (!sitting || sitting.lessonSkillId !== skillId) notFound();
    // A sitting the child stopped today asks nothing more (as on the journey page).
    if (sitting.stopped) redirect(`/kids/topics/${sitting.topicId}`);
    // The lesson is already finished (e.g. the page re-rendered after "I've got it!"):
    // carry on with the sitting rather than showing a dead end.
    if (!sitting.lesson) redirect(`/kids/journey/${sitting.sessionId}`);
  }
  // ?way=2 is "Learn it another way" (a second, different explanation).
  const asked = sitting?.lesson ?? ((query.way === "2" ? 2 : 1) as 1 | 2);
  // A-B51-3 (G6; off unless B51_SLICE1): outside a sitting, never an explanation that failed for
  // this child (the other one if it has not; otherwise not available). A sitting's lesson is
  // the engine's own, which already leaves failed explanations out.
  const way = sitting ? asked : await lessonWay(getDb(), learner.id, skillId, asked);
  if (way === null) notFound();
  const lesson = await lessonFor(getDb(), learner, skillId, getConfig().allowDraftContent, way);
  if (!lesson) notFound();
  if (!sitting && !(await lessonAllowed(getDb(), learner.id, skillId, lesson.explanation)))
    notFound();
  // Never the quiet fallback to the first explanation in a sitting ("B helped" needs B).
  if (sitting && lesson.explanation !== way) notFound();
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
        // Closing a sitting's lesson stops the sitting for today, as closing its questions does
        // ("v4.3-b51" journeys only).
        closeAction={
          sitting?.canStop
            ? stopJourneyAction.bind(null, sitting.topicId, sitting.sessionId)
            : undefined
        }
      />
      {lesson.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      <div lang={lesson.english ? "en" : undefined} className="contents">
        <LessonSteps
          skillId={lesson.skillId}
          title={lesson.title}
          steps={lesson.steps}
          language={lesson.english ? "en" : learner.language}
          explanation={lesson.explanation === 2 ? 2 : 1}
          finishAction={
            sitting
              ? finishJourneyLessonAction.bind(null, sitting.sessionId, lesson.explanation)
              : undefined
          }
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

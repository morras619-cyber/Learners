import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getLearnerDb } from "@/db/learner-db";
import { requireChild } from "@/lib/child-session";
import { buddyOf } from "@/lib/calm-rewards";
import { getConfig } from "@/lib/config";
import { gradeGroup } from "@/lib/grade-group";
import { lessonFor } from "@/diagnosis/checkup";
import { onlyRepeats } from "@/diagnosis/held-steps";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { KidsPage } from "../../KidsPage";
import { LessonSteps } from "./LessonSteps";
import { ActivityHeader } from "@/components/kids/ui";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { messagesFor } from "@/i18n";
import { sittingView } from "@/learning/engine/sitting";
import { finishJourneyLessonAction, stopJourneyAction } from "../../journey/actions";
import { Buddy } from "@/components/kids/Buddy";
import mint from "@/components/kids/mint.module.css";
import { CalmSketchLook } from "@/components/sketch/QuestionLook";
import { SketchPage } from "@/components/sketch/SketchPage";
import { SketchActivityTop } from "@/components/sketch/Teaching";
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
      ? await sittingView(getLearnerDb(), learner.id, query.journey)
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
  const way = sitting ? asked : await lessonWay(getLearnerDb(), learner.id, skillId, asked);
  if (way === null) notFound();
  const lesson = await lessonFor(
    getLearnerDb(),
    learner,
    skillId,
    getConfig().allowDraftContent,
    way,
  );
  if (!lesson) notFound();
  // #114: "another way" is held back, so its address leads to the topic, where practice waits.
  if (!sitting && (await onlyRepeats(getLearnerDb(), skillId, asked, lesson)))
    redirect(`/kids/topics/${lesson.topicId}`);
  if (!sitting && !(await lessonAllowed(getLearnerDb(), learner.id, skillId, lesson.explanation)))
    // #114: "another way" is held back and the first one did not help: back to the topic, where
    // practice waits. Any other lesson that is not for this child stays not found.
    return way === 2 && lesson.explanation === 1
      ? redirect(`/kids/topics/${lesson.topicId}`)
      : notFound();
  // Never the quiet fallback to the first explanation in a sitting ("B helped" needs B). #114: a
  // sitting begun before its lesson was held waits, so the child goes back to the topic.
  if (sitting && lesson.explanation !== way) redirect(`/kids/topics/${sitting.topicId}?resting=1`);
  const { allowDraftContent } = getConfig();
  const topic = await topicForLearner(
    getLearnerDb(),
    lesson.topicId,
    learnerOptions(learner, allowDraftContent),
  );
  const m = messagesFor(learner.language);
  // The calm Sketchbook look with the intelligent homepage switch (founder, 24 December 2026):
  // the child's own buddy teaches. Chosen per request, inside the streamed part.
  const sketch = getConfig().intelligentHome;
  const closeHref = `/kids/topics/${lesson.topicId}`;
  // Closing a sitting's lesson stops the sitting for today, as closing its questions does
  // ("v4.3-b51" journeys only), in both looks.
  const closeAction = sitting?.canStop
    ? stopJourneyAction.bind(null, sitting.topicId, sitting.sessionId)
    : undefined;
  const steps = (
    <div lang={lesson.english ? "en" : undefined} className="contents">
      <LessonSteps
        teacher={sketch ? <Buddy {...buddyOf(learner)} mood="happy" size="md" /> : undefined}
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
  );
  if (sketch)
    return (
      <SketchPage calm grades={gradeGroup(learner.gradeNumber)}>
        <CalmSketchLook grades={gradeGroup(learner.gradeNumber)}>
          <div lang={htmlLang(learner.language)} className="contents">
            {lesson.showsDraft && (
              <div className={mint.notice}>
                <PrototypeBanner language={toLanguage(learner.language)} />
              </div>
            )}
            <SketchActivityTop
              closeHref={closeHref}
              closeLabel={m.dx.ui.backToTopic}
              closeAction={closeAction}
              subjectName={topic?.subject.name}
              subjectCode={topic?.subject.code}
            />
            <div className="mx-auto flex w-full max-w-5xl flex-col">{steps}</div>
          </div>
        </CalmSketchLook>
      </SketchPage>
    );
  return (
    <KidsPage compact>
      <div lang={htmlLang(learner.language)} className="contents">
        <ActivityHeader
          subject={topic?.subject.name}
          subjectCode={topic?.subject.code}
          closeHref={closeHref}
          closeLabel={m.dx.ui.backToTopic}
          closeAction={closeAction}
        />
        {lesson.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
        {steps}
      </div>
    </KidsPage>
  );
}

export default function LessonPage({ params, searchParams }: PageProps<"/kids/lesson/[skillId]">) {
  // The frame (calm Sketchbook or the old one) is chosen per request, inside the stream.
  return (
    <Suspense fallback={<p className="p-6 text-xl">Loading...</p>}>
      <Lesson params={params} searchParams={searchParams} />
    </Suspense>
  );
}

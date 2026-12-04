import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getDb } from "@/db/client";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { hasPracticeQuestions } from "@/practice/session";
import { topicContent } from "@/diagnosis/checkup";
import { CheckupPanel } from "../../checkup/CheckupPanel";
import { KidsPage } from "../../KidsPage";
import { startPracticeAction } from "../../practice/actions";
import { markInClassAction, unmarkInClassAction } from "../actions";
import { classTopicIds } from "@/lib/class-topics";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { messagesFor } from "@/i18n";
import { BackButton, BTN_PRIMARY, cardClass, HelperBubble, TopBar } from "@/components/kids/ui";

export const metadata: Metadata = { title: "Topic - Learners" };

async function Topic({ params }: { params: Promise<{ topicId: string }> }) {
  const { learner } = await requireChild();
  const { topicId } = await params;
  const t = messagesFor(learner.language).kids;
  const { allowDraftContent } = getConfig();
  // Only topics for the child's own grade, in the active curriculum, with a visible status.
  const topic = await topicForLearner(getDb(), topicId, learnerOptions(learner, allowDraftContent));
  if (!topic) notFound();
  const canPractise = await hasPracticeQuestions(getDb(), learner, topic.id, allowDraftContent);
  const hasCheckup = !!(await topicContent(getDb(), learner, topic.id, allowDraftContent));
  const inClass = (await classTopicIds(getDb(), learner.id)).get(topic.subject.code) === topic.id;
  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {topic.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      <TopBar back={<BackButton href={`/kids/subjects/${topic.subject.code}`} label={t.back} />}>
        <p className="flex-1 text-left text-lg font-semibold text-zinc-600">
          {topic.subject.name} · {t.term(topic.term.number)}
        </p>
      </TopBar>
      <h1 className="text-3xl font-extrabold">{topic.title}</h1>
      {canPractise ? (
        <form action={startPracticeAction.bind(null, topic.id)} className="w-full">
          <button type="submit" className={`${BTN_PRIMARY} min-h-20`}>
            {t.startPractice}
          </button>
        </form>
      ) : (
        !hasCheckup && <HelperBubble>{t.noQuestions}</HelperBubble>
      )}
      {hasCheckup && <CheckupPanel learner={learner} topicId={topic.id} />}
      {inClass ? (
        <form
          action={unmarkInClassAction.bind(null, topic.id)}
          className="flex w-full flex-col items-center gap-2 rounded-3xl border-2 border-b-[6px] border-green-500 bg-white p-3"
        >
          <p className="text-2xl font-bold">
            <span aria-hidden>📌</span> {t.inClassNow}
          </p>
          <button
            type="submit"
            className="text-brand-teal min-h-12 text-lg font-semibold underline"
          >
            {t.unmarkInClass}
          </button>
        </form>
      ) : (
        <form action={markInClassAction.bind(null, topic.id)} className="w-full">
          <button type="submit" className={`${cardClass("green")} justify-center`}>
            <span aria-hidden>📌</span> {t.markInClass}
          </button>
        </form>
      )}
      <details className="w-full rounded-3xl border-2 border-zinc-200 bg-white p-3 text-left">
        <summary className="min-h-12 cursor-pointer py-3 text-base font-semibold">
          {t.forGrownUps}
        </summary>
        <ul className="flex list-disc flex-col gap-1 pl-6 text-base">
          {topic.objectives.map((o) => (
            <li
              key={o.id}
              lang={o.english ? "en-ZA" : o.afrikaans ? "af" : undefined}
              className="whitespace-pre-line"
            >
              {o.text}
            </li>
          ))}
        </ul>
        {topic.objectives.some((o) => o.english) && t.stillEnglish && (
          <p className="mt-2 text-sm text-zinc-700">{t.stillEnglish}</p>
        )}
      </details>
    </div>
  );
}

export default function TopicPage({ params }: PageProps<"/kids/topics/[topicId]">) {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Topic params={params} />
      </Suspense>
    </KidsPage>
  );
}

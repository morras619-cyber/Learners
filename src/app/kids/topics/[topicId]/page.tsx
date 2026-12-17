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
import {
  BackButton,
  BTN_PRIMARY,
  cardClass,
  HelperBubble,
  IconTile,
  SOFT_SHADOW,
  TopBar,
} from "@/components/kids/ui";
import { PinIcon, SubjectIcon } from "@/components/kids/icons";
import { displayTitle } from "@/components/kids/title";
import { ActivityCard } from "@/components/kids/ActivityCard";
import { topicOffers } from "@/practice/activities";
import { startMasteryAction, startPuzzlesAction } from "../../practice/actions";

export const metadata: Metadata = { title: "Topic - Learners" };

async function Topic({ params }: { params: Promise<{ topicId: string }> }) {
  const { learner } = await requireChild();
  const { topicId } = await params;
  const m = messagesFor(learner.language);
  const t = m.kids;
  const a = m.activity;
  const { allowDraftContent } = getConfig();
  // Only topics for the child's own grade, in the active curriculum, with a visible status.
  const topic = await topicForLearner(getDb(), topicId, learnerOptions(learner, allowDraftContent));
  if (!topic) notFound();
  const canPractise = await hasPracticeQuestions(getDb(), learner, topic.id, allowDraftContent);
  const hasCheckup = !!(await topicContent(getDb(), learner, topic.id, allowDraftContent));
  const inClass = (await classTopicIds(getDb(), learner.id)).get(topic.subject.code) === topic.id;
  const offers = await topicOffers(getDb(), learner, topic.id, { allowDraftContent });
  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {topic.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      <TopBar back={<BackButton href={`/kids/subjects/${topic.subject.code}`} label={t.back} />}>
        <p className="flex flex-1 items-center gap-2 text-left text-lg font-bold text-zinc-600">
          <SubjectIcon code={topic.subject.code} className="h-8 w-8" />
          {topic.subject.name} · {t.term(topic.term.number)}
        </p>
      </TopBar>
      <h1 className="text-brand-teal w-full text-left text-4xl leading-tight font-black">
        {displayTitle(topic.title)}
      </h1>
      {offers.star && (
        <p
          data-testid="mastery-star"
          className="flex w-full items-center gap-2 text-left text-xl font-extrabold text-[#8a4b00]"
        >
          <span aria-hidden className="text-3xl text-[#ffc83d]">
            ★
          </span>
          {a.starLabel}
        </p>
      )}
      {canPractise ? (
        <form action={startPracticeAction.bind(null, topic.id)} className="w-full">
          <button type="submit" className={`${BTN_PRIMARY} min-h-20`}>
            {t.startPractice}
          </button>
        </form>
      ) : (
        !hasCheckup && <HelperBubble>{t.noQuestions}</HelperBubble>
      )}
      {(offers.mastery || offers.puzzle || offers.masteryTriedToday) && (
        <section className="flex w-full flex-col gap-3">
          <h2 className="text-left text-xl font-extrabold text-[#1b2540]">{a.moreWays}</h2>
          {offers.mastery && (
            <ActivityCard
              kind="mastery"
              title={a.mastery}
              about={a.masteryAbout}
              action={startMasteryAction.bind(null, topic.id)}
            />
          )}
          {offers.masteryTriedToday && !offers.star && (
            <HelperBubble>{a.masteryTomorrow}</HelperBubble>
          )}
          {offers.puzzle && (
            <ActivityCard
              kind="puzzle"
              title={a.puzzle}
              about={a.puzzleAbout}
              action={startPuzzlesAction.bind(null, topic.id)}
            />
          )}
        </section>
      )}
      {hasCheckup && <CheckupPanel learner={learner} topicId={topic.id} />}
      {inClass ? (
        <form
          action={unmarkInClassAction.bind(null, topic.id)}
          className={`flex w-full flex-col items-center gap-1 rounded-[24px] bg-white p-3 ring-2 ring-green-500/70 ${SOFT_SHADOW}`}
        >
          <p className="flex items-center gap-2 text-2xl font-extrabold">
            <PinIcon className="h-7 w-7" /> {t.inClassNow}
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
          <button type="submit" className={cardClass()}>
            <IconTile tone="coral">
              <PinIcon className="h-8 w-8" />
            </IconTile>
            <span className="flex-1">{t.markInClass}</span>
          </button>
        </form>
      )}
      <details className="w-full rounded-[24px] bg-white/70 px-4 py-1 text-left ring-1 ring-black/5">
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

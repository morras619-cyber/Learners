import { ReadToMe } from "@/components/kids/ReadToMe";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getLearnerDb } from "@/db/learner-db";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { gradeGroup } from "@/lib/grade-group";
import { ownPracticeToday } from "@/practice/todays-holds";
import { topicContent } from "@/diagnosis/checkup";
import { CheckupPanel } from "../../checkup/CheckupPanel";
import { KidsPage } from "../../KidsPage";
import { KidsWaiting } from "../../KidsWaiting";
import {
  startInvitedAction,
  startPracticeAction,
  startWithLessonAction,
} from "../../practice/actions";
import { markInClassAction, unmarkInClassAction } from "../actions";
import { classTopicIds } from "@/lib/class-topics";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { messagesFor } from "@/i18n";
import { childPageWordsFor } from "@/i18n/child-pages";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import {
  BackButton,
  BTN_PRIMARY,
  BTN_QUIET,
  cardClass,
  HelperBubble,
  IconTile,
  SOFT_SHADOW,
  TopBar,
} from "@/components/kids/ui";
import { PinIcon, SubjectIcon } from "@/components/kids/icons";
import { childTopicName } from "@/lib/topic-name";
import { ActivityCard, ActivityNote } from "@/components/kids/ActivityCard";
import { SketchHead, SketchPage, SketchTop } from "@/components/sketch/SketchPage";
import sk from "@/components/sketch/sketch.module.css";
import { lessonFirstMessagesFor } from "@/i18n/lesson-first";
import { lessonFirstOffer } from "@/practice/lesson-first";
import { freshCheckHere, topicHelp } from "@/learning/planner/home";
import { checkRunning } from "@/learning/planner/skill-check";
import { openStudyTopicAction } from "../../home/actions";
import { journeyMessagesFor } from "@/i18n/journey";
import { topicOffers } from "@/practice/activities";
import { restedOpts } from "../../practice/rested-opts";
import { startMasteryAction, startPuzzlesAction } from "../../practice/actions";

export const metadata: Metadata = { title: "Topic - Wraggies" };

async function Topic({
  params,
  searchParams,
}: Pick<PageProps<"/kids/topics/[topicId]">, "params" | "searchParams">) {
  const { learner, deviceId } = await requireChild();
  const topicName = childTopicName(learner);
  const { topicId } = await params;
  const m = messagesFor(learner.language);
  const t = m.kids;
  const a = m.activity;
  const { allowDraftContent } = getConfig();
  // Only topics for the child's own grade, in the active curriculum, with a visible status.
  const topic = await topicForLearner(
    getLearnerDb(),
    topicId,
    learnerOptions(learner, allowDraftContent),
  );
  if (!topic) notFound();
  // #98: without a skill the child stopped for today; the rest of the topic stays open.
  const today = await ownPracticeToday(getLearnerDb(), learner, topic.id, { allowDraftContent });
  const canPractise = today.practice;
  // Said only when needed: nothing else is left here, or a round of this topic had to wait.
  const resting =
    today.resting || (await searchParams).resting === "1"
      ? childProgressMessagesFor(learner.language).resting
      : null;
  const hasCheckup = !!(await topicContent(getLearnerDb(), learner, topic.id, allowDraftContent));
  // Here by the app's own invitation: the round leaves out what waits for its later questions.
  const start = (await searchParams).invited === "1" ? startInvitedAction : startPracticeAction;
  const inClass =
    (await classTopicIds(getLearnerDb(), learner.id)).get(topic.subject.code) === topic.id;
  const rested = await restedOpts(learner, topic.id);
  // Half-way a check nothing here follows its answers: no line about a lesson, no challenge.
  const running = await checkRunning(getLearnerDb(), learner.id, topic.id);
  const challenges = await topicOffers(getLearnerDb(), learner, topic.id, rested);
  const offers = {
    ...challenges,
    mastery: challenges.mastery && !running,
    puzzle: today.puzzles,
  };
  // Only a choice: beside "Start practice", with a line where a lesson is likely to help.
  const lesson = canPractise && (await lessonFirstOffer(getLearnerDb(), learner, topic.id, rested));
  const advised = lesson && lesson.advised && !running;
  const lf = lessonFirstMessagesFor(learner.language);
  // FD-0098: when the planner has help here, the same button says which way it begins.
  const help =
    canPractise && getConfig().intelligentHome
      ? await topicHelp(getLearnerDb(), deviceId, learner, topic.id, { allowDraftContent })
      : null;
  // #176, E3: after a practice test, a few new questions on what was not right there.
  const fresh =
    canPractise && !help && getConfig().intelligentHome
      ? await freshCheckHere(getLearnerDb(), deviceId, learner, topic, { allowDraftContent })
      : null;
  const grownUp = help && !help.way;
  const subjectPage = `/kids/subjects/${topic.subject.code}`;
  const draft = topic.showsDraft && toLanguage(learner.language);
  const grownUps = (
    <details
      lang={htmlLang(learner.language)}
      className={
        getConfig().intelligentHome
          ? sk.more
          : "w-full rounded-[24px] bg-white/70 px-4 py-1 text-left ring-1 ring-black/5"
      }
    >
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
      {topic.awaitsWording && t.stillEnglish && (
        <p className="mt-2 text-sm text-zinc-700">{t.stillEnglish}</p>
      )}
    </details>
  );
  // The Sketchbook look (founder, 24 December 2026: one platform, one look), with the
  // intelligent homepage switch. The same choices and actions; the main one on a taped note,
  // the other ways to practise as pinned sticky notes.
  if (getConfig().intelligentHome)
    return (
      <SketchPage grades={gradeGroup(learner.gradeNumber)} draft={draft} after={grownUps}>
        <div lang={htmlLang(learner.language)} className="contents">
          <SketchTop href={subjectPage} label={t.back} draft={draft} />
          <SketchHead
            eyebrow={
              <p className={sk.eyebrow}>
                <SubjectIcon code={topic.subject.code} className="h-7 w-7" />
                <span>
                  {topic.subject.name} · {t.term(topic.term.number)}
                </span>
              </p>
            }
            title={topicName(topic.title)}
            avatar={learner.avatarKey}
          >
            {offers.star && (
              <p data-testid="mastery-star" className={sk.eyebrow}>
                <span aria-hidden className="text-3xl text-[#e0a100]">
                  ★
                </span>
                {a.starLabel}
              </p>
            )}
          </SketchHead>
          {resting && (
            <p role="status" data-testid="resting" className={`${sk.card} text-lg font-bold`}>
              {resting}
            </p>
          )}
          {resting && <ReadToMe text={resting} language={learner.language} part="mascot" />}
          {canPractise ? (
            <section className={`${sk.taped} ${sk.ways}`}>
              {grownUp && (
                <p data-testid="with-grown-up" className={sk.tapedLine}>
                  {journeyMessagesFor(learner.language).finishedGrownUp}
                </p>
              )}
              {help?.way && (
                <form action={startWithLessonAction.bind(null, topic.id)}>
                  <p className={sk.tapedLine}>{help.words.title}</p>
                  <button type="submit" data-testid="help-offer" className={sk.go}>
                    {help.words.action} <span aria-hidden="true">→</span>
                  </button>
                </form>
              )}
              {fresh && (
                <form action={openStudyTopicAction.bind(null, topic.id)}>
                  <p className={sk.tapedLine}>{fresh.title}</p>
                  <button type="submit" data-testid="fresh-check" className={sk.go}>
                    {fresh.action} <span aria-hidden="true">→</span>
                  </button>
                </form>
              )}
              <form action={start.bind(null, topic.id)}>
                <button type="submit" className={help?.way || fresh ? sk.other : sk.go}>
                  {t.startPractice} <span aria-hidden="true">→</span>
                </button>
              </form>
              {lesson && !help?.way && (
                <form action={startWithLessonAction.bind(null, topic.id)}>
                  {advised && <p className={sk.about}>{lf.seeHow}</p>}
                  <button
                    type="submit"
                    data-testid="lesson-first"
                    className={advised ? sk.other : sk.textButton}
                  >
                    {lf.showFirst}
                  </button>
                </form>
              )}
            </section>
          ) : (
            (!hasCheckup || today.resting) && (
              <section className={sk.taped}>
                {!today.resting && <p className={sk.tapedLine}>{t.noQuestions}</p>}
                <p className={sk.choices}>
                  <Link href={subjectPage} className={sk.go}>
                    {childPageWordsFor(learner.language).otherTopic}
                  </Link>
                </p>
              </section>
            )
          )}
          {(offers.mastery || offers.puzzle || offers.masteryTriedToday) && (
            <section>
              <h2 className={sk.heading}>
                <mark>{a.moreWays}</mark>
              </h2>
              {offers.masteryTriedToday && !offers.star && (
                <p className={sk.card}>{a.masteryTomorrow}</p>
              )}
              {(offers.mastery || offers.puzzle) && (
                <ul className={sk.grid}>
                  {offers.mastery && (
                    <li>
                      <ActivityNote
                        index={5}
                        kind="mastery"
                        title={a.mastery}
                        about={a.masteryAbout}
                        action={startMasteryAction.bind(null, topic.id)}
                      />
                    </li>
                  )}
                  {offers.puzzle && (
                    <li>
                      <ActivityNote
                        index={0}
                        kind="puzzle"
                        title={a.puzzle}
                        about={a.puzzleAbout}
                        action={startPuzzlesAction.bind(null, topic.id)}
                      />
                    </li>
                  )}
                </ul>
              )}
            </section>
          )}
          {hasCheckup && <CheckupPanel learner={learner} topicId={topic.id} />}
          {inClass ? (
            <form
              action={unmarkInClassAction.bind(null, topic.id)}
              className={`${sk.card} ${sk.ways}`}
            >
              <p className={sk.eyebrow}>
                <PinIcon className="h-7 w-7" /> {t.inClassNow}
              </p>
              <button type="submit" className={sk.other}>
                {t.unmarkInClass}
              </button>
            </form>
          ) : (
            <form action={markInClassAction.bind(null, topic.id)} className={sk.ways}>
              <button type="submit" className={sk.other}>
                <PinIcon className="h-7 w-7" /> {t.markInClass}
              </button>
            </form>
          )}
        </div>
      </SketchPage>
    );
  return (
    <KidsPage>
      <div lang={htmlLang(learner.language)} className="contents">
        {topic.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
        <TopBar back={<BackButton href={`/kids/subjects/${topic.subject.code}`} label={t.back} />}>
          <p className="flex flex-1 items-center gap-2 text-left text-lg font-bold text-zinc-600">
            <SubjectIcon code={topic.subject.code} className="h-8 w-8" />
            {topic.subject.name} · {t.term(topic.term.number)}
          </p>
        </TopBar>
        <h1 className="text-brand-teal w-full text-left text-4xl leading-tight font-black">
          {topicName(topic.title)}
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
        {resting && <HelperBubble readIn={learner.language}>{resting}</HelperBubble>}
        {canPractise ? (
          <form action={startPracticeAction.bind(null, topic.id)} className="w-full">
            <button type="submit" className={`${BTN_PRIMARY} min-h-20`}>
              {t.startPractice}
            </button>
          </form>
        ) : (
          !hasCheckup &&
          !today.resting && <HelperBubble readIn={learner.language}>{t.noQuestions}</HelperBubble>
        )}
        {lesson && (
          <form action={startWithLessonAction.bind(null, topic.id)} className="w-full">
            {advised && <p className="mb-2 text-lg font-bold">{lf.seeHow}</p>}
            <button type="submit" data-testid="lesson-first" className={BTN_QUIET}>
              {lf.showFirst}
            </button>
          </form>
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
              <HelperBubble readIn={learner.language}>{a.masteryTomorrow}</HelperBubble>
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
        {grownUps}
      </div>
    </KidsPage>
  );
}

export default function TopicPage({ params, searchParams }: PageProps<"/kids/topics/[topicId]">) {
  // The frame (the Sketchbook look or the old one) is chosen per request, inside the
  // streamed part, so the prebuilt page shell never depends on the switch.
  return (
    <Suspense fallback={<KidsWaiting />}>
      <Topic params={params} searchParams={searchParams} />
    </Suspense>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { Buddy } from "@/components/kids/Buddy";
import { SoundToggle } from "@/components/kids/SoundToggle";
import { newlyUnlocked, nextUnlock } from "@/lib/outfits";
import { hasPracticeQuestions, practiceView, totalXp } from "@/practice/session";
import { roundInMission } from "@/missions/mission";
import { firstMoveFor, hasDraftLesson, ownQuestionSteps } from "@/practice/show-me-how";
import { wordLessonOffered } from "@/practice/words/open";
import { XP_DAILY_CAP } from "@/practice/xp";
import { KidsPage } from "../../KidsPage";
import { startPracticeAction, startPuzzlesAction, startQuickAction } from "../actions";
import { restedOpts } from "../rested-opts";
import { practiseAgainAfterGameAction } from "../../world/pizza/actions";
import { QuestionCard } from "./QuestionCard";
import {
  ActivityHeader,
  BTN_PRIMARY,
  BTN_QUIET,
  cardClass,
  FinishCard,
} from "@/components/kids/ui";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { buddyOf } from "@/lib/calm-rewards";
import { getConfig } from "@/lib/config";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { messagesFor, type Messages } from "@/i18n";
import { homeMessagesFor } from "@/i18n/home";
import { gradeGroup } from "@/lib/grade-group";
import { journeyMessagesFor } from "@/i18n/journey";
import { sessionEndMessagesFor } from "@/i18n/session-end";
import { subjectInvitation, topicHelp } from "@/learning/planner/home";
import { underHalf } from "@/learning/went";
import { justStarted } from "@/practice/just-started";
import { opensWithLesson } from "@/practice/lesson-first";
import { mendRound } from "@/practice/mend-round";
import { topicsWorkedOn } from "@/practice/session-end";
import { childTopicName } from "@/lib/topic-name";
import { CalmSketchLook } from "@/components/sketch/QuestionLook";
import { SketchPage } from "@/components/sketch/SketchPage";
import { SketchActivityTop } from "@/components/sketch/Teaching";
import { Visit } from "@/components/sketch/Visit";
import sk from "@/components/sketch/sketch.module.css";

export const metadata: Metadata = { title: "Practice - Wraggies" };

/** Is there anything to practise on this topic that the Brain does not rest or hold today? */
async function somethingLeft(learner: Parameters<typeof restedOpts>[0], topicId: string) {
  const { allowDraftContent, resting, heldObjectives } = await restedOpts(learner, topicId);
  if (resting?.has(topicId)) return false;
  return hasPracticeQuestions(getDb(), learner, topicId, allowDraftContent, heldObjectives);
}

async function Practice({ params }: { params: Promise<{ sessionId: string }> }) {
  const { learner, deviceId } = await requireChild();
  const topicName = childTopicName(learner);
  const { sessionId } = await params;
  // Only this child's own sessions; anything else is "not found".
  await mendRound(getDb(), learner.id, sessionId);
  const view = await practiceView(getDb(), learner.id, sessionId);
  if (!view) notFound();
  // Opened again on the second question: the first one's steps teach how, as they did before.
  const help =
    view.help?.step === "twin"
      ? {
          ...view.help,
          first: await ownQuestionSteps(
            getDb(),
            learner.id,
            { sessionId, index: view.index },
            view.help.first,
            { drafts: getConfig().allowDraftContent },
          ),
        }
      : view.help;
  const lessons = { drafts: getConfig().allowDraftContent };
  // Opened again after a first mistake: the same tip as before.
  const firstMove =
    getConfig().intelligentHome && view.help?.step === "again"
      ? await firstMoveFor(getDb(), learner.id, sessionId, lessons)
      : null;
  // Calm: only a real lesson opens by itself on a new topic. The old steps wait for a tap.
  const startWithTutor =
    view.startWithTutor &&
    (!getConfig().intelligentHome ||
      (await hasDraftLesson(getDb(), learner.id, sessionId, lessons)));
  // "Show me first" on the topic's page: the child asked for the lesson.
  const lessonFirst = await opensWithLesson(getDb(), learner.id, sessionId);
  const wordLesson =
    !!view.current &&
    (await wordLessonOffered(getDb(), learner.id, sessionId, {
      drafts: getConfig().allowDraftContent,
    }));
  const m = messagesFor(learner.language);
  const t = m.kids;
  const buddy = buddyOf(learner);

  const opts = learnerOptions(learner, getConfig().allowDraftContent);
  const topic = await topicForLearner(getDb(), view.topic.id, opts);
  // A finished round that did a step of today's adventure leads back to it.
  // With the intelligent homepage there is no mission screen to go back to: the board leads.
  const inMission =
    !view.current &&
    !getConfig().intelligentHome &&
    (await roundInMission(getDb(), learner.id, view.sessionId));
  const a = m.activity;
  const activity = view.activity;
  // Quick and memory challenges can mix topics: they belong to the subject.
  const mixed = activity === "quick" || activity === "memory";
  const subjectHref = `/kids/subjects/${view.topic.subject.code}`;
  const passed =
    activity === "mastery" && view.passMark !== null && view.correctCount >= view.passMark;
  // Fewer than half right: "Good try!", how many were answered, and no celebration.
  const short = underHalf(view.correctCount, view.total);
  const j = journeyMessagesFor(learner.language);
  const finishTitle =
    activity === "mastery"
      ? passed
        ? a.masteryPassed
        : a.masteryNotYet
      : activity === "memory"
        ? a.memoryDone(view.correctCount)
        : activity === "puzzle"
          ? a.puzzlesDone
          : short
            ? j.goodTry
            : t.greatWork;
  const score = short ? j.answered(view.total) : t.youGot(view.correctCount, view.total);
  const celebrate = !short && (activity !== "mastery" || passed);
  const again =
    activity === "quick"
      ? { action: startQuickAction.bind(null, view.topic.subject.code), label: a.anotherQuick }
      : activity === "puzzle"
        ? { action: startPuzzlesAction.bind(null, view.topic.id), label: a.morePuzzles }
        : activity === "memory"
          ? null
          : getConfig().intelligentHome && view.fromGame
            ? !view.current && (await somethingLeft(learner, view.topic.id))
              ? {
                  action: practiseAgainAfterGameAction.bind(null, view.topic.id),
                  label: t.practiseAgain,
                }
              : null
            : { action: startPracticeAction.bind(null, view.topic.id), label: t.practiseAgain };

  const closeHref =
    activity === "game_check"
      ? "/kids/world/pizza"
      : mixed
        ? subjectHref
        : `/kids/topics/${view.topic.id}`;
  // The calm Sketchbook look (founder, 24 December 2026) with the intelligent homepage switch:
  // the same question, answers and marking, on quiet paper with nothing moving.
  const sketch = getConfig().intelligentHome;
  const grades = gradeGroup(learner.gradeNumber);
  const primary = sketch ? sk.go : BTN_PRIMARY;
  const quiet = sketch ? `${sk.other} w-full` : BTN_QUIET;
  // LE1.06, LE2.13: the end says what was worked on and that stopping is fine. Going on is at most
  // one step from the shared planner (its rests and rules), said last and never pushed.
  const end = sessionEndMessagesFor(learner.language);
  const done = sketch && !view.current;
  const worked = done ? await topicsWorkedOn(getDb(), learner.id, view.sessionId, opts) : [];
  const next = done
    ? await subjectInvitation(
        getDb(),
        deviceId,
        learner,
        view.topic.subject.code,
        homeMessagesFor(learner.language),
        {
          allowDraftContent: getConfig().allowDraftContent,
          topicIds: worked.map((t) => t.id),
        },
      )
    : null;
  // FD-0098: every way of helping was tried here, so it says calmly who can help now.
  const withGrownUp =
    done &&
    activity === "round" &&
    short &&
    (
      await topicHelp(getDb(), deviceId, learner, view.topic.id, {
        allowDraftContent: getConfig().allowDraftContent,
      })
    )?.way === null;
  const finishLines = [
    ...(withGrownUp ? [j.finishedGrownUp] : []),
    // Stage 49a: answers put right after help, apart from the first-try score.
    ...(view.rightWithHelp > 0
      ? [(sketch && short ? end.withHelp : m.help.rightWithHelp)(view.rightWithHelp)]
      : []),
    // LE1.09: the new experience has no XP line at all, so no line about its limit either.
    ...(view.xpEarned > 0 || sketch ? [] : [t.dailyCapReached(XP_DAILY_CAP)]),
  ];
  const unlocks =
    !view.current &&
    !sketch &&
    (await Unlocks({ learnerId: learner.id, earned: view.xpEarned, m }));
  const finishActions = (
    <>
      {unlocks}
      {inMission && (
        <Link href={`/kids/mission?after=${view.sessionId}`} className={primary}>
          {m.mission.backToAdventure}
        </Link>
      )}
      {passed && (
        <p
          data-testid="mastery-star"
          className="flex items-center gap-2 text-2xl font-extrabold text-[#8a4b00]"
        >
          <span aria-hidden className="text-4xl text-[#ffc83d]">
            ★
          </span>
          {a.starLabel}
        </p>
      )}
      {done && (
        <Link href="/kids/home" className={primary}>
          {end.stop}
        </Link>
      )}
      {next && (
        <div data-testid="next-step" className="flex w-full flex-col items-center gap-2">
          <p className="text-lg font-semibold text-zinc-700">
            {end.ifMore} {next.mission}
          </p>
          <Link href={next.target} className={quiet}>
            {next.action}
          </Link>
        </div>
      )}
      {done ? (
        // Calm: one main action and at most one other: the planner's step, else this round again,
        // else the subject. The cross at the top still leads to the topic or subject.
        !next && (
          <div className={sk.quietLinks}>
            {again ? (
              <form action={again.action}>
                <button type="submit">{again.label}</button>
              </form>
            ) : (
              <Link href={subjectHref}>{mixed ? a.backToSubject : t.chooseAnotherTopic}</Link>
            )}
          </div>
        )
      ) : (
        <>
          {again && (
            <form action={again.action} className="w-full">
              <button type="submit" className={inMission ? quiet : primary}>
                {again.label}
              </button>
            </form>
          )}
          <Link href={subjectHref} className={again ? quiet : primary}>
            {mixed ? a.backToSubject : t.chooseAnotherTopic}
          </Link>
          <SoundToggle language={learner.language} />
        </>
      )}
    </>
  );
  const fresh = view.index === 0 && (await justStarted(getDb(), learner.id, view.sessionId));
  const question = view.current && (
    <QuestionCard
      // The help step too: after a lost reply the page comes back with help the card did not have.
      key={`${view.index}-${view.help?.step ?? ""}`}
      sessionId={view.sessionId}
      index={view.index}
      total={view.total}
      type={view.current.type}
      prompt={view.current.prompt}
      tap={view.current.tap}
      choices={view.current.choices}
      visual={view.current.visual}
      level={view.current.level}
      buddy={buddy}
      language={learner.language}
      startWithTutor={startWithTutor || lessonFirst}
      firstMove={firstMove}
      noHints={view.noHints}
      grade={learner.gradeNumber}
      help={help}
      justStarted={fresh}
      wordLesson={wordLesson}
    />
  );
  const activityName =
    activity === "round"
      ? null
      : activity === "game_check"
        ? // The Pizza Shop's check (founder, 18 December 2026); the word lists are frozen.
          learner.language === "af"
          ? "Pizzawinkel-toets"
          : "Pizza Shop check"
        : a[activity];
  const activityLabel = activityName && view.current && (
    <p
      data-testid="activity"
      className="rounded-full bg-[#efedfd] px-4 py-1 text-lg font-extrabold text-[#2d2670] ring-1 ring-[#8b80e8]/40"
    >
      {activityName}
    </p>
  );
  if (sketch)
    return (
      <SketchPage calm grades={grades}>
        <CalmSketchLook grades={grades}>
          <div lang={htmlLang(learner.language)} className="contents">
            {view.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
            <SketchActivityTop
              closeHref={closeHref}
              closeLabel={t.close}
              subjectName={topic?.subject.name}
              subjectCode={view.topic.subject.code}
              progress={view.current ? t.questionOf(view.index + 1, view.total) : undefined}
            />
            <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4">
              {/* The child chose this a tap ago: its name is the page's heading for screen readers. */}
              {view.current && (
                <h1 className="sr-only" data-testid="activity-heading">
                  {[activityName, topic?.subject.name].filter(Boolean).join(", ")}
                </h1>
              )}
              {question ? (
                <Visit index={view.index}>{question}</Visit>
              ) : (
                // The end of the round on a taped note: the score and what next.
                <section
                  className={`${sk.taped} flex w-full flex-col items-center gap-3 text-center`}
                >
                  <Buddy
                    {...buddy}
                    mood={celebrate && grades !== "senior" ? "happy" : "idle"}
                    size={grades === "senior" ? "sm" : "md"}
                  />
                  <p className="text-3xl font-black">{finishTitle}</p>
                  <h1 className="text-2xl font-extrabold text-[#1b2540]">{score}</h1>
                  {worked.length > 0 && (
                    <p data-testid="worked-on" className="text-lg font-semibold text-zinc-700">
                      {end.workedOn} {worked.map((t) => topicName(t.title)).join("; ")}
                    </p>
                  )}
                  {finishLines.map((l) => (
                    <p key={l} className="text-xl font-semibold text-zinc-700">
                      {l}
                    </p>
                  ))}
                  <p data-testid="good-stop" className="text-lg font-semibold text-zinc-700">
                    {end.goodStop}
                  </p>
                  <div className="mt-2 flex w-full flex-col gap-3">{finishActions}</div>
                </section>
              )}
              {done && <SoundToggle language={learner.language} />}
            </div>
          </div>
        </CalmSketchLook>
      </SketchPage>
    );
  return (
    <KidsPage compact>
      <div lang={htmlLang(learner.language)} className="contents">
        <ActivityHeader
          subject={topic?.subject.name}
          subjectCode={view.topic.subject.code}
          closeHref={closeHref}
          closeLabel={t.close}
        />
        {view.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
        {activityLabel}
        {question ?? (
          <FinishCard
            title={finishTitle}
            heading={score}
            confetti={celebrate}
            lines={finishLines}
            earnedLabel={t.youEarned}
            xpEarned={view.xpEarned}
            buddy={<Buddy {...buddy} mood={celebrate ? "happy" : "idle"} size="md" />}
          >
            {finishActions}
          </FinishCard>
        )}
      </div>
    </KidsPage>
  );
}

/** "New!" for anything this session's XP unlocked, or how far the next item is. */
async function Unlocks({
  learnerId,
  earned,
  m,
}: {
  learnerId: string;
  earned: number;
  m: Messages;
}) {
  const name = (key: string) => m.names[key] ?? key;
  const xp = await totalXp(getDb(), learnerId);
  const unlocked = newlyUnlocked(xp - earned, xp);
  const next = nextUnlock(xp);
  if (unlocked.length > 0) {
    return (
      <Link
        href="/kids/dress-up"
        className={`${cardClass("lavender")} flex-col justify-center text-center`}
      >
        <span>{m.kids.unlockedNew(unlocked.map((u) => name(u.key)).join(", "))}</span>
        <span className="text-lg underline">{m.kids.dressUpAnimal}</span>
      </Link>
    );
  }
  if (!next) return null;
  return (
    <p className="text-lg text-zinc-700">{m.kids.moreXpToUnlock(next.xp - xp, name(next.key))}</p>
  );
}

export default function PracticePage({ params }: PageProps<"/kids/practice/[sessionId]">) {
  // The frame (calm Sketchbook or the old one) is chosen per request, inside the streamed
  // part, so the prebuilt page shell never depends on the switch.
  return (
    <Suspense fallback={<p className="p-6 text-xl">Loading...</p>}>
      <Practice params={params} />
    </Suspense>
  );
}

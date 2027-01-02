import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getLearnerDb } from "@/db/learner-db";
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
import {
  startLookAgainAction,
  startPracticeAction,
  startPuzzlesAction,
  startQuickAction,
} from "../actions";
import { restedOpts } from "../rested-opts";
import { practiseAgainAfterGameAction } from "../../world/pizza/actions";
import { QuestionCard } from "./QuestionCard";
import {
  ActivityHeader,
  BTN_PRIMARY,
  BTN_QUIET,
  cardClass,
  FinishCard,
  FractionText,
} from "@/components/kids/ui";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { buddyOf } from "@/lib/calm-rewards";
import { getConfig } from "@/lib/config";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { messagesFor, type Messages } from "@/i18n";
import { homeMessagesFor } from "@/i18n/home";
import { gradeGroup } from "@/lib/grade-group";
import { journeyMessagesFor } from "@/i18n/journey";
import { roundLengthLine } from "@/i18n/round-length";
import { sessionEndMessagesFor } from "@/i18n/session-end";
import { linkOf, subjectInvitation, topicHelp } from "@/learning/planner/home";
import { skillCheckEnd } from "@/learning/planner/skill-check";
import { atTheEnd, onYourOwnLine } from "@/i18n/skill-step";
import { explainedNow, saysNothingYet } from "@/practice/explained-at-end";
import { underHalf } from "@/learning/went";
import { justStarted } from "@/practice/just-started";
import { opensWithLesson } from "@/practice/lesson-first";
import { roundWords } from "@/practice/look-again";
import { roundEnding } from "@/practice/round-ending";
import { openRound } from "@/practice/open-round";
import { topicsWorkedOn } from "@/practice/session-end";
import { improvedIn } from "@/evidence/child";
import { ownPracticeToday, waitsToday } from "@/practice/todays-holds";
import { childTopicName } from "@/lib/topic-name";
import { CalmSketchLook } from "@/components/sketch/QuestionLook";
import { SketchPage } from "@/components/sketch/SketchPage";
import { SketchActivityTop } from "@/components/sketch/Teaching";
import { Visit } from "@/components/sketch/Visit";
import mint from "@/components/kids/mint.module.css";
import sk from "@/components/sketch/sketch.module.css";

export const metadata: Metadata = { title: "Practice - Wraggies" };

/** Is there anything to practise on this topic that the Brain does not rest or hold today? */
async function somethingLeft(learner: Parameters<typeof restedOpts>[0], topicId: string) {
  const { allowDraftContent, resting, heldObjectives } = await restedOpts(learner, topicId);
  if (resting?.has(topicId)) return false;
  return hasPracticeQuestions(getLearnerDb(), learner, topicId, allowDraftContent, heldObjectives);
}

async function Practice({ params }: { params: Promise<{ sessionId: string }> }) {
  const { learner, deviceId } = await requireChild();
  const topicName = childTopicName(learner);
  const { sessionId } = await params;
  // #98: it still asks what the child stopped today, so it waits; the topic's page says so.
  // (#114: a question no child may be asked any more is taken out here, before it is read.)
  const waits = await waitsToday(getLearnerDb(), learner, sessionId);
  if (waits) redirect(`/kids/topics/${waits}?resting=1`);
  // Only this child's own sessions; anything else is "not found".
  await openRound(getLearnerDb(), learner.id, sessionId);
  const view = await practiceView(getLearnerDb(), learner.id, sessionId);
  if (!view) notFound();
  // Opened again on the second question: the first one's steps teach how, as they did before.
  const help =
    view.help?.step === "twin"
      ? {
          ...view.help,
          first: await ownQuestionSteps(
            getLearnerDb(),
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
      ? await firstMoveFor(getLearnerDb(), learner.id, sessionId, lessons)
      : null;
  // Calm: only a real lesson opens by itself on a new topic. The old steps wait for a tap.
  const startWithTutor =
    view.startWithTutor &&
    (!getConfig().intelligentHome ||
      (await hasDraftLesson(getLearnerDb(), learner.id, sessionId, lessons)));
  // "Show me first" on the topic's page: the child asked for the lesson.
  const lessonFirst = await opensWithLesson(getLearnerDb(), learner.id, sessionId);
  const wordLesson =
    !!view.current &&
    (await wordLessonOffered(getLearnerDb(), learner.id, sessionId, {
      drafts: getConfig().allowDraftContent,
      pictures: true,
    }));
  const m = messagesFor(learner.language);
  const t = m.kids;
  const buddy = buddyOf(learner);

  const opts = learnerOptions(learner, getConfig().allowDraftContent);
  const topic = await topicForLearner(getLearnerDb(), view.topic.id, opts);
  // A finished round that did a step of today's adventure leads back to it.
  // With the intelligent homepage there is no mission screen to go back to: the board leads.
  const inMission =
    !view.current &&
    !getConfig().intelligentHome &&
    (await roundInMission(getLearnerDb(), learner.id, view.sessionId));
  const a = m.activity;
  const activity = view.activity;
  // Quick and memory challenges can mix topics: they belong to the subject.
  const mixed = activity === "quick" || activity === "memory";
  const subjectHref = `/kids/subjects/${view.topic.subject.code}`;
  // A challenge that lost questions on the way is not the whole one: no star, and no "not yet".
  const wholeMastery = activity === "mastery" && !view.shorter;
  const passed = wholeMastery && view.passMark !== null && view.correctCount >= view.passMark;
  const lengthNote = roundLengthLine(learner.language, {
    ...view,
    completed: view.completed && !view.help,
  });
  // Fewer than half right: "Good try!", how many were answered, and no celebration.
  const short = underHalf(view.correctCount, view.total);
  const j = journeyMessagesFor(learner.language);
  // The shared skill step: how many were done alone; never that something is remembered.
  const skillEnd = view.completed
    ? await skillCheckEnd(getLearnerDb(), learner, view.sessionId)
    : null;
  const alone = onYourOwnLine(learner.language, skillEnd?.right);
  const answersAtEnd = (await saysNothingYet(getLearnerDb(), learner.id, view.sessionId))
    ? atTheEnd(learner.language)
    : null;
  // Said for the first time now: what was right, and how each of the others is done.
  const explained = skillEnd ? await explainedNow(getLearnerDb(), learner.id, view.sessionId) : [];
  const [plain, strong] = getConfig().intelligentHome
    ? [mint.soft, mint.words]
    : ["text-zinc-700", "text-[#1b2540]"];
  const explanations = explained.length > 0 && answersAtEnd && (
    <section data-testid="explained-at-end" className={`w-full text-left text-lg ${plain}`}>
      <h2 className={`text-xl font-extrabold ${strong}`}>{answersAtEnd.title}</h2>
      <ol className="mt-2 flex flex-col gap-3">
        {explained.map((x) => (
          <li key={x.index} data-right={x.correct}>
            <p className={`font-extrabold ${strong}`}>
              {x.index + 1}. <FractionText text={x.prompt} />
            </p>
            <p>
              <span aria-hidden>{x.correct ? "✓ " : ""}</span>
              <FractionText text={m.help.youSaid(x.given)} />
            </p>
            {!x.correct && (
              <>
                <p className={`font-bold ${strong}`}>
                  {t.rightAnswerWas} <FractionText text={x.correctAnswer} />
                </p>
                <p>{x.workedStep}</p>
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
  const finishTitle = wholeMastery
    ? passed
      ? a.masteryPassed
      : a.masteryNotYet
    : activity === "memory" && !skillEnd
      ? a.memoryDone(view.correctCount)
      : activity === "puzzle"
        ? a.puzzlesDone
        : short
          ? j.goodTry
          : t.greatWork;
  const score = short ? j.answered(view.total) : t.youGot(view.correctCount, view.total);
  const celebrate = !short && (!wholeMastery || passed);
  // #98: "again" only where something is left today, without what the child stopped.
  const left =
    !view.current && !mixed
      ? await ownPracticeToday(getLearnerDb(), learner, view.topic.id, {
          allowDraftContent: getConfig().allowDraftContent,
        })
      : null;
  const again =
    activity === "quick"
      ? { action: startQuickAction.bind(null, view.topic.subject.code), label: a.anotherQuick }
      : activity === "puzzle"
        ? left?.puzzles
          ? { action: startPuzzlesAction.bind(null, view.topic.id), label: a.morePuzzles }
          : null
        : activity === "memory"
          ? null
          : getConfig().intelligentHome && view.fromGame
            ? !view.current && (await somethingLeft(learner, view.topic.id))
              ? {
                  action: practiseAgainAfterGameAction.bind(null, view.topic.id),
                  label: t.practiseAgain,
                }
              : null
            : left && !left.practice
              ? null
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
  const worked = done ? await topicsWorkedOn(getLearnerDb(), learner.id, view.sessionId, opts) : [];
  const next = done
    ? await subjectInvitation(
        getLearnerDb(),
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
      await topicHelp(getLearnerDb(), deviceId, learner, view.topic.id, {
        allowDraftContent: getConfig().allowDraftContent,
      })
    )?.way === null;
  // #86: after a round that went well, carrying on and stopping are two equal buttons; after a stop,
  // a rest or few right answers "Stop for now" comes first.
  const equal =
    done &&
    (await roundEnding(
      getLearnerDb(),
      learner,
      {
        correctCount: view.correctCount,
        total: view.total,
        topicIds: worked.map((t) => t.id),
      },
      { allowDraftContent: getConfig().allowDraftContent },
    )) === "choose";
  // Personal, in one line each: what the child did alone, and which lesson may help next.
  const words = done
    ? await roundWords(getLearnerDb(), learner, view.sessionId, {
        allowDraftContent: getConfig().allowDraftContent,
      })
    : null;
  // #117: "getting better" only where the one reader of evidence says so (the phone does the same).
  const better = done && (await improvedIn(getLearnerDb(), learner.id, view.sessionId)).length > 0;
  const finishLines = [
    ...(lengthNote ? [lengthNote] : []),
    ...(better ? [end.better] : []),
    ...(withGrownUp ? [j.finishedGrownUp] : []),
    // Stage 49a: answers put right after help, apart from the first-try score.
    ...(view.rightWithHelp > 0
      ? [(sketch && short ? end.withHelp : m.help.rightWithHelp)(view.rightWithHelp)]
      : []),
    ...(alone ? [alone] : words?.managed ? [end.managed(words.managed)] : []),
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
          className={`flex items-center gap-2 text-2xl font-extrabold ${sketch ? mint.words : "text-[#8a4b00]"}`}
        >
          <span aria-hidden className={`text-4xl ${sketch ? mint.star : "text-[#ffc83d]"}`}>
            ★
          </span>
          {a.starLabel}
        </p>
      )}
      {equal && (
        <>
          {next && (
            <p data-testid="next-step" className={`text-lg font-semibold ${mint.words}`}>
              {next.mission}
            </p>
          )}
          <div data-testid="carry-on-or-stop" className="grid grid-cols-2 gap-3">
            {next ? (
              <Link href={linkOf(next)} className={quiet}>
                {end.carryOn}
              </Link>
            ) : again ? (
              <form action={again.action}>
                <button type="submit" className={quiet}>
                  {again.label}
                </button>
              </form>
            ) : (
              <Link href={subjectHref} className={quiet}>
                {mixed ? a.backToSubject : t.chooseAnotherTopic}
              </Link>
            )}
            <Link href="/kids/home" className={quiet}>
              {end.stop}
            </Link>
          </div>
        </>
      )}
      {done && !equal && (
        <Link href="/kids/home" className={primary}>
          {end.stop}
        </Link>
      )}
      {next && !equal && (
        <div data-testid="next-step" className="flex w-full flex-col items-center gap-2">
          <p className={`text-lg font-semibold ${mint.words}`}>
            {end.ifMore} {next.mission}
          </p>
          <Link href={linkOf(next)} className={quiet}>
            {next.action}
          </Link>
        </div>
      )}
      {words?.again && (
        <form
          action={startLookAgainAction.bind(null, view.sessionId)}
          data-testid="look-again"
          className={sk.quietLinks}
        >
          <p className={`text-lg font-semibold ${mint.words}`}>{end.mayHelp}</p>
          <button type="submit">{end.lookAgain(words.again)}</button>
        </form>
      )}
      {done ? (
        // Calm: stopping and at most one other: the planner's step, else this round again, else the
        // subject. The cross at the top still leads to the topic or subject.
        !next &&
        !equal && (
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
  const fresh = view.index === 0 && (await justStarted(getLearnerDb(), learner.id, view.sessionId));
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
  const lengthLine = view.current && lengthNote && (
    <p
      data-testid="round-length"
      className={`text-center text-lg font-semibold ${sketch ? mint.words : "text-zinc-700"}`}
    >
      {lengthNote}
    </p>
  );
  if (sketch)
    return (
      <SketchPage calm grades={grades}>
        <CalmSketchLook grades={grades}>
          <div lang={htmlLang(learner.language)} className="contents">
            {view.showsDraft && (
              <div className={mint.notice}>
                <PrototypeBanner language={toLanguage(learner.language)} />
              </div>
            )}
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
              {lengthLine}
              {view.current && answersAtEnd && (
                <p className={`text-center text-lg font-semibold ${mint.words}`}>
                  {answersAtEnd.later}
                </p>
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
                  <h1 className={`text-2xl ${mint.name} ${mint.words}`}>{score}</h1>
                  {worked.length > 0 && (
                    <p data-testid="worked-on" className={`text-lg font-semibold ${mint.words}`}>
                      {end.workedOn} {worked.map((t) => topicName(t.title)).join("; ")}
                    </p>
                  )}
                  {finishLines.map((l) => (
                    <p key={l} className={`text-xl font-semibold ${mint.words}`}>
                      {l}
                    </p>
                  ))}
                  {explanations}
                  <p data-testid="good-stop" className={`text-lg font-semibold ${mint.words}`}>
                    {equal ? end.choose : end.goodStop}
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
        {lengthLine}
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
            {explanations}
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
  const xp = await totalXp(getLearnerDb(), learnerId);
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

/**
 * The native app's Learning Centre (Phase 4, founder priority 12 December 2026).
 *
 * Every function here makes exactly the service calls the website's child pages make, with the
 * same learner options, and only reshapes the result as JSON:
 * - subjects:      /kids/home               (subjectsForGrade)
 * - subject page:  /kids/subjects/[code]    (topicsForSubject, classTopicIds, subjectOffers,
 *                                            masteryStars)
 * - topic page:    /kids/topics/[topicId]   (topicForLearner, ownPracticeToday,
 *                                            topicContent, classTopicIds, topicOffers)
 *
 * So grade, Home Language and First Additional Language, Grade 7 Creative Arts choices, the
 * active curriculum version, approval status and the child's language are decided once, on the
 * server, by the same code for both apps. Nothing here adds or removes a curriculum rule.
 */
import { distinctTitles } from "@/components/kids/title";
import { childTopicName } from "./topic-name";
import { lessonFirstOffer } from "@/practice/lesson-first";
import type { Db } from "@/db/client";
import {
  learnerOptions,
  subjectsForGrade,
  topicForLearner,
  topicsForSubject,
} from "@/curriculum/browse";
import { topicContent } from "@/diagnosis/checkup";
import { messagesFor } from "@/i18n";
import { childPageWordsFor } from "@/i18n/child-pages";
import { classTopicIds } from "@/lib/class-topics";
import { challengeRests } from "@/learning/planner/practice-rests";
import { getConfig } from "@/lib/config";
import { inviterFor } from "@/lib/inviter";
import { journeyMessagesFor } from "@/i18n/journey";
import { freshCheckHere, topicHelp } from "@/learning/planner/home";
import { skillOf } from "@/learning/planner/plan";
import { checkRunning, skillStepOn } from "@/learning/planner/skill-check";
import { phoneSubjectStep } from "@/lib/mobile-tutor";
import { masteryStars, subjectOffers, topicOffers } from "@/practice/activities";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { ownPracticeToday } from "@/practice/todays-holds";
import { subjectLayout, topicsWithWork } from "@/practice/topics-with-work";

/**
 * #67 gap 13: with the intelligent homepage switch the phone also shows the challenges, left out
 * where the Brain rests a topic today. Null with the switch off: the phone then shows none, and
 * the older `offers` and `activities` stay exactly as they were.
 */
async function restsFor(
  db: Db,
  learner: MobileLearner,
  on: Parameters<typeof challengeRests>[2],
  allowDraftContent: boolean,
) {
  return getConfig().intelligentHome
    ? challengeRests(db, learner, on, { allowDraftContent })
    : null;
}

/** The signed-in child, exactly as findLearnerSession returns it for both apps. */
export type MobileLearner = {
  id: string;
  gradeNumber: number;
  language: string;
  homeLanguage: string;
  artForms: string[];
};

/** The subjects this child takes, in the child's language (the website's home page list). */
export async function mobileSubjects(db: Db, learner: MobileLearner, allowDraftContent: boolean) {
  const { subjects, showsDraft } = await subjectsForGrade(
    db,
    learnerOptions(learner, allowDraftContent),
  );
  return {
    version: 1,
    gradeNumber: learner.gradeNumber,
    subjects: subjects.map((s) => ({ code: s.code, name: s.name })),
    showsDraft,
  };
}

/** What the Sketchbook subject page needs besides the topics: its order and the website's words. */
function subjectPage(
  learner: MobileLearner,
  {
    openTerm,
    classCard,
    classOnly,
  }: Omit<ReturnType<typeof subjectLayout>, "classOnly"> & {
    classOnly: { title: string }[];
  },
) {
  const m = messagesFor(learner.language);
  const w = childPageWordsFor(learner.language);
  const topicName = childTopicName(learner);
  return {
    openTerm,
    classCard,
    classOnly: [...new Set(classOnly.map((t) => topicName(t.title)))],
    words: {
      inClassNow: m.kids.inClassNow,
      carryOn: m.kids.continueBtn,
      none: w.noneInSubject,
      classOnly: w.classOnly,
      classOnlyWhy: w.classOnlyWhy,
    },
  };
}

/**
 * One subject's terms and topics, with the in-class pin, offers and stars; null if not taken.
 * With the intelligent homepage switch, also the planner's one `invitation` in this subject (the
 * website's subject page); `deviceId` is the child's own signed-in phone.
 */
export async function mobileSubject(
  db: Db,
  learner: MobileLearner,
  code: string,
  allowDraftContent: boolean,
  deviceId?: string,
  keeps?: boolean,
) {
  const data = await topicsForSubject(db, code, learnerOptions(learner, allowDraftContent));
  if (!data) return null;
  const marked = (await classTopicIds(db, learner.id)).get(data.subject.code) ?? null;
  const allTopics = data.terms.flatMap((term) => term.topics);
  const offers = await subjectOffers(db, learner, data.subject.code, { allowDraftContent });
  const rests = await restsFor(db, learner, { subjectCode: data.subject.code }, allowDraftContent);
  const challenges =
    rests && rests.resting.size + rests.heldObjectives.size > 0
      ? await subjectOffers(db, learner, data.subject.code, { allowDraftContent, ...rests })
      : offers;
  const invitation = deviceId
    ? await phoneSubjectStep(db, { deviceId, learner, keeps }, data.subject.code, {
        inviter: inviterFor(learner),
      })
    : null;
  const stars = await masteryStars(
    db,
    learner.id,
    allTopics.map((t) => t.id),
  );
  // As on the website's subject page: only topics with something to do (with the switch).
  const work = getConfig().intelligentHome
    ? await topicsWithWork(
        db,
        learner,
        allTopics.map((t) => t.id),
        allowDraftContent,
      )
    : null;
  const layout =
    work &&
    subjectLayout(data.terms, work, marked, {
      topicId: invitation && "topicId" in invitation.step ? invitation.step.topicId : undefined,
      opensTopic: invitation?.step.kind === "topic",
    });
  const terms = layout?.terms ?? data.terms;
  return {
    version: 1,
    subject: { code: data.subject.code, name: data.subject.name },
    inClassTopicId: terms.some((x) => x.topics.some((t) => t.id === marked)) ? marked : null,
    offers: { quick: offers.quick, memory: offers.memory },
    ...(rests && { challenges: { quick: challenges.quick, memory: challenges.memory } }),
    ...(invitation && { invitation }),
    ...(layout && { page: subjectPage(learner, layout) }),
    terms: terms.map((term) => {
      // As on the website: two topics of one term never stand there under one name.
      const names = distinctTitles(term.topics, childTopicName(learner));
      return {
        number: term.number,
        topics: term.topics.map((t) => ({
          id: t.id,
          title: names.get(t.id)!,
          weeks: t.weeks,
          inClass: t.id === marked,
          star: stars.has(t.id),
        })),
      };
    }),
    showsDraft: data.showsDraft,
  };
}

/**
 * The shared skill step on a topic's own page, in the website's words: the questions that are ready
 * now, or that a grown-up can help once every way of explaining was used. Only for a build that can
 * do such a round; nothing with SKILL_STEP off.
 */
async function skillHere(
  db: Db,
  deviceId: string,
  learner: MobileLearner,
  topic: { id: string; subject: { code: string } },
  allowDraftContent: boolean,
) {
  const opts = { allowDraftContent };
  if (!skillStepOn(opts)) return null;
  const help = await topicHelp(db, deviceId, learner, topic.id, opts);
  if (help)
    return help.way ? null : { grownUp: journeyMessagesFor(learner.language).finishedGrownUp };
  const step = await freshCheckHere(db, deviceId, learner, topic, opts);
  return step && skillOf(step.activity)
    ? { fresh: { title: step.title, action: step.action } }
    : null;
}

/** One topic: objectives and the activities available; null if this child may not see it. */
export async function mobileTopic(
  db: Db,
  learner: MobileLearner,
  topicId: string,
  allowDraftContent: boolean,
  phone?: { deviceId: string; keeps: boolean },
) {
  const topic = await topicForLearner(db, topicId, learnerOptions(learner, allowDraftContent));
  if (!topic) return null;
  // #98: without a skill the child stopped for today; the rest of the topic stays open.
  const today = await ownPracticeToday(db, learner, topic.id, { allowDraftContent });
  const hasCheckup = !!(await topicContent(db, learner, topic.id, allowDraftContent));
  const inClass = (await classTopicIds(db, learner.id)).get(topic.subject.code) === topic.id;
  const offers = await topicOffers(db, learner, topic.id, { allowDraftContent });
  const rests = await restsFor(db, learner, { topicId: topic.id }, allowDraftContent);
  const rested =
    rests && (await topicOffers(db, learner, topic.id, { allowDraftContent, ...rests }));
  // "Show me first", as on the website's topic page.
  const offered =
    today.practice &&
    (await lessonFirstOffer(db, learner, topic.id, { allowDraftContent, ...rests }));
  // Half-way a check nothing here follows its answers: no line about a lesson, no challenge.
  const running = await checkRunning(db, learner.id, topic.id);
  const lessonFirst = offered && { advised: offered.advised && !running };
  const skill =
    phone?.keeps && today.practice
      ? await skillHere(db, phone.deviceId, learner, topic, allowDraftContent)
      : null;
  return {
    version: 1,
    topic: {
      id: topic.id,
      title: childTopicName(learner)(topic.title),
      subject: topic.subject,
      term: topic.term.number,
    },
    objectives: topic.objectives.map((o) => ({
      id: o.id,
      concept: o.concept,
      text: o.text,
      /** No official wording in the child's language yet, so the English is shown. */
      shownInEnglish: o.english,
      /** The wording is Afrikaans (for the screen reader's language). */
      afrikaans: o.afrikaans,
    })),
    activities: {
      practice: today.practice,
      checkup: hasCheckup,
      mastery: offers.mastery && !running,
      masteryTriedToday: offers.masteryTriedToday,
      puzzles: offers.puzzle && today.puzzles,
    },
    ...(rested && {
      challenges: {
        mastery: rested.mastery && !running,
        masteryTriedToday: offers.masteryTriedToday,
      },
    }),
    ...(lessonFirst && { lessonFirst }),
    ...skill,
    // Only when nothing else is left to practise here today (the website's own words).
    ...(today.resting && { resting: childProgressMessagesFor(learner.language).resting }),
    star: offers.star,
    inClass,
    showsDraft: topic.showsDraft,
  };
}

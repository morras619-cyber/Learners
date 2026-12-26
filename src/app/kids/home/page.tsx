import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ErrorOnPreview } from "@/components/PreviewError";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getLearnerDb } from "@/db/learner-db";
import {
  classTopicsForLearner,
  learnerOptions,
  subjectsForGrade,
  topicForLearner,
} from "@/curriculum/browse";
import { SoundToggle } from "@/components/kids/SoundToggle";
import { getDeviceToken, requireChild } from "@/lib/child-session";
import { findDevice } from "@/lib/family-device";
import { deviceMayNotify } from "@/lib/push";
import { PushButton } from "@/components/PushButton";
import { addDevicePhoneAction } from "../../account/notifications/actions";
import { getConfig } from "@/lib/config";
import { switchChildAction } from "../actions";
import { openInvitationAction } from "./actions";
import { totalXp } from "@/practice/session";
import { Horizon } from "./Horizon";
import { Sketchbook } from "./Sketchbook";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { homeworkMessagesFor } from "@/i18n/homework";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { messagesFor } from "@/i18n";
import { checkupTopicIds, topicDiagnosis } from "@/diagnosis/report";
import { BTN_PRIMARY, cardClass, IconTile, SOFT_SHADOW, type Accent } from "@/components/kids/ui";
import {
  ArrowRight,
  BookIcon,
  Check,
  Chevron,
  ClipboardIcon,
  FlagIcon,
  PinIcon,
  StarIcon,
  SubjectIcon,
} from "@/components/kids/icons";
import { FractionPies } from "@/components/kids/FractionPies";
import { BACKGROUNDS, HATS, nextUnlock } from "@/lib/outfits";
import type { ReactNode } from "react";
import { distinctTitles } from "@/components/kids/title";
import { childTopicName } from "@/lib/topic-name";
import { addDays, childCalendar, isReminderDue, todayInSA } from "@/lib/calendar";
import { EventCard, whenWords } from "../calendar/EventCard";
import { todaysSession } from "@/lib/study";
import { missionsOn, todaysMission, type MissionView } from "@/missions/mission";
import { journeyCards, type JourneyCard } from "@/learning/engine/sitting";
import { journeyMessagesFor } from "@/i18n/journey";
import { JourneyCardItem } from "../journey/JourneyCardItem";
import { notOpenYet } from "@/i18n/not-open-yet";
import { homeMessagesFor } from "@/i18n/home";
import type { HomeMessages } from "@/i18n/home-en";
import { pizzaGameReady } from "@/games/pizza/payload";
import { invitationLibrary } from "@/i18n/invitations";
import { gradeGroup } from "@/lib/grade-group";
import { inviterFor } from "@/lib/inviter";
import { boardFor, homeInvitation } from "@/learning/planner/home";

export const metadata: Metadata = { title: "Your subjects - Wraggies" };

/** Morning, afternoon or evening in South Africa. */
function greeting(t: ReturnType<typeof messagesFor>["kids"]) {
  const hour = Number(
    new Intl.DateTimeFormat("en-ZA", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: "Africa/Johannesburg",
    }).format(new Date()),
  );
  return hour < 12 ? t.goodMorning : hour < 17 ? t.goodAfternoon : t.goodEvening;
}

type Learner = Awaited<ReturnType<typeof requireChild>>["learner"];
type Item = { topicId: string; title: string; subjectName: string; subjectCode: string };

/** The planner's board, and (#67 gap 11) the button that opens its activity directly. */
async function invitedBoard(deviceId: string, learner: Learner, h: HomeMessages) {
  const { board, activity } = await homeInvitation(getLearnerDb(), deviceId, learner, h, {
    allowDraftContent: getConfig().allowDraftContent,
    inviter: inviterFor(learner),
  });
  return {
    ...board,
    ...(activity && { open: openInvitationAction.bind(null, activity.topicId) }),
  };
}

async function ChildHome() {
  const { learner, deviceId } = await requireChild();
  const topicName = childTopicName(learner);
  const m = messagesFor(learner.language);
  // A-PLN-2 (#38): the intelligent homepage, off unless INTELLIGENT_HOME is set (never in
  // production). Off, every line below behaves exactly as before.
  const intelligent = getConfig().intelligentHome;
  const h = homeMessagesFor(learner.language);
  const t = m.kids;
  // LE1.08: the grade group's own look; its words only where the draft library may be shown.
  const grades = gradeGroup(learner.gradeNumber);
  const words =
    grades !== "middle" && inviterFor(learner)
      ? invitationLibrary(learner.language).page[grades]
      : h.sketch;
  // The intelligent homepage shows no XP line (#60 roadmap), so it does not read it.
  const xp = intelligent ? 0 : await totalXp(getLearnerDb(), learner.id);
  const opts = learnerOptions(learner, getConfig().allowDraftContent);
  const { subjects, showsDraft } = await subjectsForGrade(getLearnerDb(), opts);
  const inClass = await classTopicsForLearner(getLearnerDb(), learner.id, opts);
  const nextSteps = await nextStepTopics(learner);
  // I3 (founder decision after the I3 report): the child's active teaching journeys, so they
  // need not remember which topic page to open. Empty when the TEACHING_ENGINE switch is off.
  const journeys = await activeJourneys(learner);
  // The one big "carry on" card: a check-up topic with a next step, else a topic from class.
  // With the intelligent homepage, the board gives the one invitation, so this card is not
  // shown; its topic stays in the lists below (direct choice is never lost).
  const hero: Item | undefined = intelligent
    ? undefined
    : (nextSteps[0] ??
      (inClass[0] && {
        topicId: inClass[0].topicId,
        title: inClass[0].title,
        subjectName: inClass[0].subjectName,
        subjectCode: inClass[0].subjectCode,
      }));
  const moreSteps = intelligent ? nextSteps : nextSteps.slice(1);
  // Two "Time" topics of one subject never stand here under one name.
  const stepName = (i: Item) =>
    distinctTitles(
      moreSteps
        .filter((x) => x.subjectCode === i.subjectCode)
        .map((x) => ({ id: x.topicId, title: x.title })),
      topicName,
    ).get(i.topicId)!;
  const moreInClass = inClass.filter((c) => c.topicId !== hero?.topicId);
  // The calendar: reminders that are due, else what is on in the next 3 days (at most 3).
  const today = todayInSA();
  const week = await childCalendar(getLearnerDb(), learner.id, today, addDays(today, 7));
  const due = week.filter((e) => isReminderDue(e, today));
  // Only the old home has a study card; with the switch on, study lives in My Calendar.
  const { session: study, rounds } = intelligent
    ? { session: null, rounds: 0 }
    : await todaysSession(getLearnerDb(), learner, {
        allowDraftContent: getConfig().allowDraftContent,
      });
  // Today's adventure (Stage 32); with missions off (null), Today's session as before. With the
  // intelligent homepage the board is the one invitation (LE2.02, LE2.12; spec decision 5), so
  // no mission is planned or stored: a parent never sees a mission the child was not offered.
  // The parent's daily-mission setting is still read, because it governs the invitation.
  const missionsAllowed = intelligent ? await missionsOn(getLearnerDb(), learner.id) : false;
  const mission = intelligent
    ? null
    : await todaysMission(getLearnerDb(), learner, {
        allowDraftContent: getConfig().allowDraftContent,
      });
  const board: Awaited<ReturnType<typeof invitedBoard>> = missionsAllowed
    ? await invitedBoard(deviceId, learner, h)
    : boardFor(null, null, h);
  const showMission = mission !== null && mission.steps.length > 0;
  const soon = (due.length > 0 ? due : week.filter((e) => e.day <= addDays(today, 2))).slice(0, 3);
  // Stage 47: the parent switched on the daily reminder for this phone; the child allows it.
  const device = await findDevice(getLearnerDb(), await getDeviceToken());
  const mayNotify = device ? await deviceMayNotify(getLearnerDb(), device.id) : null;
  const pushKey = getConfig().push?.publicKey;

  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {intelligent ? (
        // The Sketchbook look (founder approval, 24 December 2026), with the same planner
        // board and destinations as before. Founder decision 5 (#38 comment 8037029768): the
        // parent's daily-mission setting also governs the invitation. Missions off =
        // the honest plain choice, never a suggestion the parent switched off.
        <Sketchbook
          avatar={learner.avatarKey}
          buddyName={buddyName(m, learner.avatarKey)}
          greeting={t.hi(learner.nickname)}
          grades={grades}
          grade={t.grade(learner.gradeNumber)}
          {...board}
          subject={
            grades === "young" && board.subject
              ? {
                  name: board.subject.name,
                  icon: <SubjectIcon code={board.subject.code} className="h-11 w-11" />,
                }
              : undefined
          }
          calendar={due.length ? m.calendar.dontForget : m.calendar.comingUp}
          calendarDue={due.length > 0}
          warning={showsDraft && m.prototype}
          prototype={h.sketch.prototype}
          homeName={h.sketch.homeName}
          logoAlt={h.sketch.logoAlt}
          pinned={words.pinned}
          le2={destinations(
            h,
            getConfig().pizzaShop && (await pizzaGameReady()),
            childProgressMessagesFor(learner.language).note,
            // Draft help: only where drafts may be shown (the page itself checks the same).
            getConfig().allowDraftContent ? homeworkMessagesFor(learner.language).note : null,
            notOpenYet(learner.language),
            board.mascot?.other,
          )}
          subjects={subjects.map((s) => ({
            code: s.code,
            name: s.name,
            icon: <SubjectIcon code={s.code} className="h-12 w-12" />,
          }))}
          subjectsTitle={t.whatToLearn}
          noSubjects={t.nothingForGrade}
          banner={showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
          account={
            <form action={switchChildAction}>
              <button type="submit">{t.logOut}</button>
            </form>
          }
        />
      ) : (
        <Horizon
          af={toLanguage(learner.language) === "af"}
          avatar={learner.avatarKey}
          greeting={t.hi(learner.nickname)}
          grade={t.grade(learner.gradeNumber)}
          {...missionBoard(mission, showMission, m, greeting(t))}
          calendar={due.length ? m.calendar.dontForget : m.calendar.comingUp}
          warning={showsDraft && m.prototype}
          pizzaShop={getConfig().pizzaShop}
          account={
            <form action={switchChildAction}>
              <button type="submit">{t.logOut}</button>
            </form>
          }
        />
      )}
      {/* Everything below the Horizon scene. The scene already holds the greeting, grade,
          mission, calendar, clubhouse (dress-up) and Log out, so they are not repeated here.
          The Sketchbook home is the whole page (founder, 24 December 2026: "We have the main
          page and that's it"), so none of this is shown with the switch on. */}
      {!intelligent && (
        <div
          id="profile"
          className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 p-6 text-center text-zinc-900"
        >
          {showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}

          {pushKey && mayNotify && !mayNotify.subscribed && (
            <div
              className={`flex w-full flex-col gap-3 rounded-[24px] bg-white p-4 text-left ring-1 ring-black/5 ${SOFT_SHADOW}`}
            >
              <p className="text-xl font-bold">{t.notify.title}</p>
              <PushButton
                publicKey={pushKey}
                save={addDevicePhoneAction}
                className={BTN_PRIMARY}
                labels={{ ...t.notify, turnOn: t.notify.allow }}
              />
            </div>
          )}

          <XpCard xp={xp} m={m} />

          {/* The study card of the old home only. The intelligent homepage has none (FD-0079,
            open question 331 b): the whole session is in My Calendar (#67 Q7-b). */}
          {study && !showMission && (
            <Link href="/kids/study" className={cardClass(study.done ? "green" : "yellow")}>
              <IconTile tone="yellow">
                {study.done ? (
                  <Check className="text-brand-teal h-9 w-9" />
                ) : (
                  <BookIcon className="h-9 w-9" />
                )}
              </IconTile>
              <span className="flex-1">
                <span className="block text-base font-semibold text-zinc-500">
                  {study.test.subject.name}
                </span>
                {m.study.title}
                <span className="block text-base font-semibold text-zinc-600">
                  {study.kind === "test_day"
                    ? m.study.goodLuck
                    : study.done
                      ? m.study.done
                      : study.bookOnly
                        ? m.study.book
                        : m.study.rounds(Math.min(study.roundsDone, rounds), rounds)}
                </span>
              </span>
              <Chevron className="h-6 w-6 text-zinc-400" />
            </Link>
          )}

          {soon.length > 0 && (
            <section className="flex w-full flex-col gap-3 text-left" aria-labelledby="soon">
              <h2 id="soon" className="text-xl font-extrabold text-[#1b2540]">
                {due.length > 0 ? m.calendar.dontForget : m.calendar.comingUp}
              </h2>
              <ul className="flex flex-col gap-3">
                {soon.map((e) => (
                  <li key={`${e.id}-${e.day}`}>
                    <EventCard
                      event={e}
                      m={m}
                      subjectName={subjects.find((s) => s.code === e.subject?.code)?.name}
                      when={whenWords(e.day, today, m.calendar)}
                      back="/kids/home"
                      toCalendar={m.calendar.title}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {journeys.length > 0 && (
            <section
              className={`flex w-full flex-col gap-4 rounded-[28px] bg-white p-4 text-left ring-1 ring-black/5 ${SOFT_SHADOW}`}
              aria-labelledby="home-journeys"
              data-testid="home-journeys"
            >
              <h2 id="home-journeys" className="text-xl font-extrabold text-[#1b2540]">
                {journeyMessagesFor(learner.language).homeTitle}
              </h2>
              {journeys.map((x) => (
                <JourneyCardItem
                  key={x.card.skillId}
                  card={x.card}
                  topicId={x.topicId}
                  topicName={x.topicName}
                  returnTo="/kids/home"
                  language={toLanguage(learner.language)}
                />
              ))}
            </section>
          )}

          {hero && (
            <section className="flex w-full flex-col gap-3 text-left">
              <h2 className="text-xl font-extrabold text-[#1b2540]">{t.continueLearning}</h2>
              <Link
                href={`/kids/topics/${hero.topicId}`}
                className="to-brand-teal relative flex min-h-40 w-full items-center overflow-hidden rounded-[28px] bg-gradient-to-br from-[#1a7a72] p-5 text-white shadow-[0_18px_30px_-16px_rgba(11,63,59,0.8)] transition active:scale-[0.99]"
              >
                <span className="relative z-10 flex max-w-[62%] flex-col items-start gap-1">
                  <span className="text-base font-bold text-white/80">{hero.subjectName}</span>
                  <span className="text-2xl leading-tight font-black">{topicName(hero.title)}</span>
                  <span className="text-brand-teal mt-3 flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 text-lg font-extrabold shadow-md">
                    {t.continueBtn} <ArrowRight className="h-5 w-5" />
                  </span>
                </span>
                <FractionPies className="absolute -right-3 bottom-2 h-32 w-36" />
              </Link>
            </section>
          )}

          {moreInClass.length > 0 && (
            <ListSection title={t.inClassNow} icon={<PinIcon className="h-7 w-7" />}>
              {moreInClass.map((c) => (
                <TopicRow
                  key={c.topicId}
                  item={{ ...c, title: topicName(c.title) }}
                  accent="green"
                />
              ))}
            </ListSection>
          )}

          {moreSteps.length > 0 && (
            <ListSection title={m.dx.ui.nextSteps} icon={<ClipboardIcon className="h-7 w-7" />}>
              {moreSteps.map((i) => (
                <TopicRow key={i.topicId} item={{ ...i, title: stepName(i) }} />
              ))}
            </ListSection>
          )}

          <section id="subjects" className="flex w-full flex-col gap-3 text-left">
            <h2 className="text-xl font-extrabold text-[#1b2540]">{t.whatToLearn}</h2>
            {subjects.length === 0 ? (
              <p className="rounded-2xl bg-amber-100 p-4 text-xl">{t.nothingForGrade}</p>
            ) : (
              <ul className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
                {subjects.map((s) => (
                  <li key={s.id} className="flex">
                    <Link
                      href={`/kids/subjects/${s.code}`}
                      className={`flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-[24px] bg-white p-3 text-center text-lg leading-tight font-extrabold text-[#1b2540] ring-1 ring-black/5 transition active:scale-[0.98] ${SOFT_SHADOW}`}
                    >
                      <SubjectIcon code={s.code} className="h-14 w-14" />
                      <span>{s.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <Link href="/kids/quick" className={cardClass()}>
            <IconTile tone="coral">
              <FlagIcon className="h-9 w-9" />
            </IconTile>
            <span className="flex-1">
              {m.activity.quick}
              <span className="block text-base font-semibold text-zinc-600">
                {m.activity.quickAbout}
              </span>
            </span>
            <Chevron className="h-6 w-6 text-zinc-400" />
          </Link>

          <SoundToggle language={learner.language} />
        </div>
      )}
    </div>
  );
}

/**
 * The six LE2 destinations for the intelligent homepage, in the board's tile order, mapped to
 * the routes that exist today (docs/specs/intelligent-homepage.md). null: not built yet, so the
 * tile shows an honest notice instead of a dead link or a pretend screen.
 */
function destinations(
  h: HomeMessages,
  pizzaShop: boolean,
  progressNote: string,
  homeworkNote: string | null,
  later: ReturnType<typeof notOpenYet>,
  other: { short: string; name: string } = h.somethingElse,
) {
  const d = h.destinations;
  const n = h.sketch.notes;
  const world = pizzaShop ? "/kids/world/pizza" : null;
  return {
    labels: [d.learn, d.exams, d.homework, d.world, d.calendar, d.progress],
    links: [
      "#subjects",
      "/kids/exams",
      homeworkNote ? "/kids/homework" : null,
      world,
      "/kids/calendar",
      "/kids/progress",
    ],
    // The calendar note shows its own line (Coming up / Don't forget) instead of "".
    notes: [n.learn, n.exams, homeworkNote ?? n.soon, world ? n.world : n.soon, "", progressNote],
    somethingElse: { label: other.short, name: other.name },
    notReady: h.notReady,
    later,
    close: h.close,
  };
}

/**
 * The Horizon mission board: Today's adventure (steps, about how long, how many are done) and
 * its one button, or, with no adventure today, the time-of-day welcome and the subject list.
 */
function missionBoard(
  mission: MissionView | null,
  showMission: boolean,
  m: ReturnType<typeof messagesFor>,
  welcome: string,
) {
  if (!mission || !showMission)
    return {
      title: welcome,
      mission: m.kids.readyToLearn,
      action: m.kids.whatToLearn,
      target: "#subjects",
    };
  const t = m.mission;
  const n = mission.steps.length;
  const done = mission.steps.filter((s) => s.done).length;
  const started = done > 0 || mission.steps.some((s) => s.progress);
  return {
    title: mission.done ? t.end.title : t.title,
    mission: `${started ? t.doneOf(done, n) : t.steps(n)} · ${t.about(mission.minutes)}`,
    action: mission.done ? t.end.whatYouDid : started ? t.carryOn : t.letsGo,
    target: "/kids/mission",
  };
}

/** XP so far and how close the next dress-up item is (cosmetic only). */
function XpCard({ xp, m }: { xp: number; m: ReturnType<typeof messagesFor> }) {
  const t = m.kids;
  const next = nextUnlock(xp);
  const prev = [...HATS, ...BACKGROUNDS]
    .filter((i) => i.xp <= xp)
    .reduce((top, i) => Math.max(top, i.xp), 0);
  const share = next ? (xp - prev) / Math.max(1, next.xp - prev) : 1;
  return (
    <div
      className={`w-full rounded-[24px] bg-white p-4 text-left ring-1 ring-black/5 ${SOFT_SHADOW}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-lg font-extrabold text-[#1b2540]">{t.yourProgress}</span>
        <span className="flex items-center gap-1 text-lg font-extrabold text-[#1b2540]">
          <StarIcon className="h-6 w-6" />
          <span aria-label={`${xp} XP`}>{xp} XP</span>
        </span>
      </div>
      <div className="mt-3 h-3.5 w-full overflow-hidden rounded-full bg-[#ece6d8]" aria-hidden>
        <div
          className="bg-brand-teal h-full rounded-full"
          style={{ width: `${Math.max(4, share * 100)}%` }}
        />
      </div>
      <p className="mt-2 text-base font-semibold text-zinc-600">
        {next ? t.nextUnlockAt(m.names[next.key] ?? next.key, next.xp) : t.allUnlocked}
      </p>
    </div>
  );
}

function ListSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex w-full flex-col gap-3 text-left">
      <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#1b2540]">
        {icon} {title}
      </h2>
      <ul className="flex flex-col gap-3">{children}</ul>
    </section>
  );
}

function TopicRow({ item, accent }: { item: Item; accent?: Accent }) {
  return (
    <li>
      <Link href={`/kids/topics/${item.topicId}`} className={cardClass(accent)}>
        <IconTile>
          <SubjectIcon code={item.subjectCode} className="h-9 w-9" />
        </IconTile>
        <span className="flex-1">
          <span className="block text-base font-semibold text-zinc-500">{item.subjectName}</span>
          {item.title}
        </span>
        <Chevron className="h-6 w-6 text-zinc-400" />
      </Link>
    </li>
  );
}

/** The child's teaching journeys that are not finished, on every check-up topic (I3). */
async function activeJourneys(learner: Learner) {
  const db = getLearnerDb();
  const { allowDraftContent } = getConfig();
  const out: { card: JourneyCard; topicId: string; topicName?: string }[] = [];
  for (const id of await checkupTopicIds(db, learner, allowDraftContent)) {
    const cards = (await journeyCards(db, learner, id)).filter((c) => c.state !== "finished");
    if (!cards.length) continue;
    const topic = await topicForLearner(db, id, learnerOptions(learner, allowDraftContent));
    for (const card of cards)
      out.push({
        card,
        topicId: id,
        topicName: topic ? childTopicName(learner)(topic.title) : undefined,
      });
  }
  return out;
}

/** Check-up topics where the child has something to do next. */
async function nextStepTopics(learner: Learner): Promise<Item[]> {
  const db = getLearnerDb();
  const { allowDraftContent } = getConfig();
  const items: Item[] = [];
  for (const id of await checkupTopicIds(db, learner, allowDraftContent)) {
    const d = await topicDiagnosis(db, learner, id, { allowDraftContent });
    const hasNext = d?.plans.some((p) => p.steps.some((s) => s.status === "next"));
    if (!d || !hasNext) continue;
    const topic = await topicForLearner(db, id, learnerOptions(learner, allowDraftContent));
    if (topic)
      items.push({
        topicId: id,
        title: topic.title,
        subjectName: topic.subject.name,
        subjectCode: topic.subject.code,
      });
  }
  return items;
}

export default function KidsHomePage() {
  return (
    <main className="bg-brand-cream w-full">
      <Suspense fallback={<p className="text-xl">...</p>}>
        <ErrorOnPreview render={() => ChildHome()} />
      </Suspense>
    </main>
  );
}

/** The buddy's name from the catalogue (Lion, Zebra, ...), or nothing for an unknown key. */
function buddyName(m: ReturnType<typeof messagesFor>, key: string) {
  const names = m.names as Record<string, string>;
  return Object.hasOwn(names, key) ? names[key] : "";
}

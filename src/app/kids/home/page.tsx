import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ErrorOnPreview } from "@/components/PreviewError";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getDb } from "@/db/client";
import {
  classTopicsForLearner,
  learnerOptions,
  subjectsForGrade,
  topicForLearner,
} from "@/curriculum/browse";
import { Buddy } from "@/components/kids/Buddy";
import { SoundToggle } from "@/components/kids/SoundToggle";
import { getDeviceToken, requireChild } from "@/lib/child-session";
import { findDevice } from "@/lib/family-device";
import { deviceMayNotify } from "@/lib/push";
import { PushButton } from "@/components/PushButton";
import { addDevicePhoneAction } from "../../account/notifications/actions";
import { getConfig } from "@/lib/config";
import { switchChildAction } from "../actions";
import { totalXp } from "@/practice/session";
import { Horizon } from "./Horizon";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { messagesFor } from "@/i18n";
import { checkupTopicIds, topicDiagnosis } from "@/diagnosis/report";
import {
  BTN_PRIMARY,
  BTN_QUIET,
  cardClass,
  IconTile,
  SOFT_SHADOW,
  type Accent,
} from "@/components/kids/ui";
import {
  ArrowRight,
  BookIcon,
  Check,
  Chevron,
  ClipboardIcon,
  FlagIcon,
  Logo,
  PinIcon,
  ShirtIcon,
  StarIcon,
  SubjectIcon,
} from "@/components/kids/icons";
import { FractionPies } from "@/components/kids/FractionPies";
import { BACKGROUNDS, HATS, nextUnlock } from "@/lib/outfits";
import type { ReactNode } from "react";
import { displayTitle } from "@/components/kids/title";
import { addDays, childCalendar, isReminderDue, todayInSA } from "@/lib/calendar";
import { EventCard, whenWords } from "../calendar/EventCard";
import { todaysSession } from "@/lib/study";
import { todaysMission, type MissionView } from "@/missions/mission";
import { journeyCards, type JourneyCard } from "@/learning/engine/sitting";
import { journeyMessagesFor } from "@/i18n/journey";
import { JourneyCardItem } from "../journey/JourneyCardItem";

export const metadata: Metadata = { title: "Your subjects - Learners" };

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

async function ChildHome() {
  const { learner } = await requireChild();
  const m = messagesFor(learner.language);
  const t = m.kids;
  const xp = await totalXp(getDb(), learner.id);
  const opts = learnerOptions(learner, getConfig().allowDraftContent);
  const { subjects, showsDraft } = await subjectsForGrade(getDb(), opts);
  const inClass = await classTopicsForLearner(getDb(), learner.id, opts);
  const nextSteps = await nextStepTopics(learner);
  // I3 (founder decision after the I3 report): the child's active teaching journeys, so they
  // need not remember which topic page to open. Empty when the TEACHING_ENGINE switch is off.
  const journeys = await activeJourneys(learner);
  // The one big "carry on" card: a check-up topic with a next step, else a topic from class.
  const hero: Item | undefined =
    nextSteps[0] ??
    (inClass[0] && {
      topicId: inClass[0].topicId,
      title: inClass[0].title,
      subjectName: inClass[0].subjectName,
      subjectCode: inClass[0].subjectCode,
    });
  const moreSteps = nextSteps.slice(1);
  const moreInClass = inClass.filter((c) => c.topicId !== hero?.topicId);
  // The calendar: reminders that are due, else what is on in the next 3 days (at most 3).
  const today = todayInSA();
  const week = await childCalendar(getDb(), learner.id, today, addDays(today, 7));
  const due = week.filter((e) => isReminderDue(e, today));
  const { session: study, rounds } = await todaysSession(getDb(), learner, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  // Today's adventure (Stage 32); with missions off (null), Today's session as before.
  const mission = await todaysMission(getDb(), learner, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  const showMission = mission !== null && mission.steps.length > 0;
  const soon = (due.length > 0 ? due : week.filter((e) => e.day <= addDays(today, 2))).slice(0, 3);
  // Stage 47: the parent switched on the daily reminder for this phone; the child allows it.
  const device = await findDevice(getDb(), await getDeviceToken());
  const mayNotify = device ? await deviceMayNotify(getDb(), device.id) : null;
  const pushKey = getConfig().push?.publicKey;

  return (
    <div lang={htmlLang(learner.language)} className="contents">
      <Horizon
        af={toLanguage(learner.language) === "af"}
        avatar={learner.avatarKey}
        greeting={t.hi(learner.nickname)}
        grade={t.grade(learner.gradeNumber)}
        mission={
          showMission
            ? m.mission.steps(mission.steps.length) + " · " + m.mission.about(mission.minutes)
            : t.readyToLearn
        }
        action={
          showMission ? (mission.done ? m.mission.end.title : m.mission.letsGo) : t.whatToLearn
        }
        target={showMission ? "/kids/mission" : "#subjects"}
        calendar={due.length ? m.calendar.dontForget : m.calendar.comingUp}
        warning={showsDraft && m.prototype}
        account={
          <form action={switchChildAction}>
            <button type="submit">{t.logOut}</button>
          </form>
        }
      />
      <div
        id="profile"
        className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 p-6 text-center text-zinc-900"
      >
        {showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}

        <header className="flex w-full items-center gap-2">
          <Logo className="mr-auto" />
          <span className="flex min-h-11 items-center gap-1 rounded-full bg-[#fff1d6] px-3 text-lg font-extrabold text-[#8a4b00] ring-1 ring-[#ffb84d]/40">
            <StarIcon className="h-6 w-6" />
            <span aria-label={`${xp} XP`}>{xp} XP</span>
          </span>
          <Link
            href="/kids/dress-up"
            aria-label={t.dressUp}
            className={`rounded-full bg-white p-0.5 ring-2 ring-white ${SOFT_SHADOW}`}
          >
            <Buddy
              avatarKey={learner.avatarKey}
              hat={learner.outfitHat}
              background={learner.outfitBackground}
              size="xs"
            />
          </Link>
        </header>

        <div className="flex w-full flex-col items-start text-left">
          <p className="flex w-full items-center justify-between gap-2 text-lg font-bold text-zinc-600">
            {greeting(t)}
            <span className="text-brand-teal rounded-full bg-[#dcefe9] px-3 py-1 text-base font-extrabold">
              {t.grade(learner.gradeNumber)}
            </span>
          </p>
          <h1 className="text-brand-teal text-4xl font-black tracking-tight">
            {t.hi(learner.nickname)}
          </h1>
          <p className="text-2xl leading-tight font-extrabold text-[#1b2540]">{t.readyToLearn}</p>
        </div>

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

        {showMission && (
          <MissionCard
            mission={mission}
            m={m}
            buddy={
              <Buddy
                avatarKey={learner.avatarKey}
                hat={learner.outfitHat}
                background={learner.outfitBackground}
                mood={mission.done ? "happy" : "idle"}
                size="sm"
              />
            }
          />
        )}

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
                <span className="text-2xl leading-tight font-black">
                  {displayTitle(hero.title)}
                </span>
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
              <TopicRow key={c.topicId} item={c} accent="green" />
            ))}
          </ListSection>
        )}

        {moreSteps.length > 0 && (
          <ListSection title={m.dx.ui.nextSteps} icon={<ClipboardIcon className="h-7 w-7" />}>
            {moreSteps.map((i) => (
              <TopicRow key={i.topicId} item={i} />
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

        <Link href="/kids/calendar" className={cardClass("yellow")}>
          <IconTile tone="yellow">
            <ClipboardIcon className="h-9 w-9" />
          </IconTile>
          <span className="flex-1">{m.calendar.open}</span>
          <Chevron className="h-6 w-6 text-zinc-400" />
        </Link>
        <Link href="/kids/dress-up" className={cardClass("lavender")}>
          <IconTile tone="lavender">
            <ShirtIcon className="h-9 w-9" />
          </IconTile>
          <span className="flex-1">{t.dressUp}</span>
          <Chevron className="h-6 w-6 text-zinc-400" />
        </Link>
        <SoundToggle language={learner.language} />
        <form action={switchChildAction} className="w-full">
          <button type="submit" className={BTN_QUIET}>
            {t.logOut}
          </button>
        </form>
      </div>
    </div>
  );
}

/** "Today's adventure": the steps, about how long, how many are done. */
function MissionCard({
  mission,
  m,
  buddy,
}: {
  mission: MissionView;
  m: ReturnType<typeof messagesFor>;
  buddy: ReactNode;
}) {
  const t = m.mission;
  const done = mission.steps.filter((s) => s.done).length;
  const started = done > 0 || mission.steps.some((s) => s.progress);
  return (
    <Link
      href="/kids/mission"
      className={`flex w-full flex-col gap-3 rounded-[28px] p-5 text-left ring-1 transition active:scale-[0.99] ${SOFT_SHADOW} ${
        mission.done ? "bg-[#e3f6f3] ring-[#2a9d8f]/30" : "bg-[#fff1d6] ring-[#ffb84d]/40"
      }`}
    >
      <span className="flex items-center gap-3">
        <span className="shrink-0">{buddy}</span>
        <span className="flex-1">
          <span className="block text-2xl leading-tight font-black text-[#1b2540]">
            {mission.done ? t.end.title : t.title}
          </span>
          <span className="block text-lg font-bold text-zinc-600">
            {t.steps(mission.steps.length)} · {t.about(mission.minutes)}
          </span>
          <span className="block text-lg font-bold text-zinc-600">
            {t.doneOf(done, mission.steps.length)}
          </span>
        </span>
      </span>
      {!mission.done && (
        <span className="bg-brand-teal flex min-h-14 items-center justify-center gap-2 rounded-[22px] text-2xl font-extrabold text-white">
          {started ? t.carryOn : t.letsGo} <ArrowRight className="h-6 w-6" />
        </span>
      )}
    </Link>
  );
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
          {xp} XP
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
          {displayTitle(item.title)}
        </span>
        <Chevron className="h-6 w-6 text-zinc-400" />
      </Link>
    </li>
  );
}

/** The child's teaching journeys that are not finished, on every check-up topic (I3). */
async function activeJourneys(learner: Learner) {
  const db = getDb();
  const { allowDraftContent } = getConfig();
  const out: { card: JourneyCard; topicId: string; topicName?: string }[] = [];
  for (const id of await checkupTopicIds(db, learner, allowDraftContent)) {
    const cards = (await journeyCards(db, learner, id)).filter((c) => c.state !== "finished");
    if (!cards.length) continue;
    const topic = await topicForLearner(db, id, learnerOptions(learner, allowDraftContent));
    for (const card of cards)
      out.push({ card, topicId: id, topicName: topic ? displayTitle(topic.title) : undefined });
  }
  return out;
}

/** Check-up topics where the child has something to do next. */
async function nextStepTopics(learner: Learner): Promise<Item[]> {
  const db = getDb();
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
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <ErrorOnPreview render={() => ChildHome()} />
      </Suspense>
    </main>
  );
}

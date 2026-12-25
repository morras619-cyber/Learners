import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Buddy } from "@/components/kids/Buddy";
import { BookIcon, Check, ClipboardIcon, StarIcon, SubjectIcon } from "@/components/kids/icons";
import { displayTitle } from "@/components/kids/title";
import {
  BackButton,
  BTN_CHECK,
  BTN_PRIMARY,
  BTN_QUIET,
  FinishCard,
  HelperBubble,
  IconTile,
  SOFT_SHADOW,
  TopBar,
} from "@/components/kids/ui";
import { getDb } from "@/db/client";
import { messagesFor, type Messages } from "@/i18n";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { nextUnlock } from "@/lib/outfits";
import {
  missionEnd,
  stepReaction,
  todaysMission,
  type MissionView,
  type Reaction,
} from "@/missions/mission";
import { totalXp } from "@/practice/session";
import { KidsPage } from "../KidsPage";
import { bookStepDoneAction, startStepAction, swapStepAction } from "./actions";

export const metadata: Metadata = { title: "Today's adventure - Wraggies" };

type Step = MissionView["steps"][number];

const REACTION_LINE = {
  finished: "finished",
  better: "better",
  level_up: "levelUp",
  tricky: "tricky",
} as const satisfies Record<Reaction, keyof Messages["mission"]["lines"]>;

function StepIcon({ step }: { step: Step }) {
  if (step.done) return <Check className="text-brand-teal h-9 w-9" />;
  if (step.kind === "book") return <BookIcon className="h-9 w-9" />;
  if (step.kind === "fix") return <ClipboardIcon className="h-9 w-9" />;
  return <SubjectIcon code={step.topic.subjectCode} className="h-9 w-9" />;
}

function StepCard({ step, next, m }: { step: Step; next: boolean; m: Messages }) {
  const t = m.mission;
  const size =
    step.size !== null ? t.questions(step.size) : t.about(step.minutes).replace(/^a/, "A");
  return (
    <li
      className={`flex w-full flex-col gap-3 rounded-[24px] p-4 text-left ring-1 ${SOFT_SHADOW} ${
        step.done ? "bg-[#e3f6f3] ring-[#2a9d8f]/30" : "bg-white ring-black/5"
      }`}
    >
      <div className="flex items-center gap-3">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1b2540] text-lg font-black text-white"
          aria-hidden
        >
          {step.index + 1}
        </span>
        <IconTile tone={step.done ? "mint" : step.kind === "book" ? "yellow" : "mint"}>
          <StepIcon step={step} />
        </IconTile>
        <span className="flex-1">
          <span className="block text-base font-bold text-zinc-500">{t.kinds[step.kind]}</span>
          <span className="block text-xl leading-tight font-extrabold text-[#1b2540]">
            {displayTitle(step.topic.title)}
          </span>
          <span className="block text-base font-semibold text-zinc-600">
            {step.done ? t.done : size}
          </span>
        </span>
      </div>
      {!step.done &&
        (step.kind === "book" ? (
          <>
            <p className="text-lg font-semibold text-zinc-700">{t.bookHint}</p>
            <form action={bookStepDoneAction.bind(null, step.index)}>
              <button type="submit" className={BTN_CHECK}>
                {m.study.didIt}
              </button>
            </form>
          </>
        ) : (
          <form action={startStepAction.bind(null, step.index)}>
            <button
              type="submit"
              className={next ? BTN_PRIMARY : BTN_QUIET}
              aria-label={`${step.progress ? t.carryOn : t.start}: ${t.stepName(t.kinds[step.kind], displayTitle(step.topic.title))}`}
            >
              {step.progress && step.size
                ? t.carryOnAt(step.progress.answered, step.size)
                : t.start}
            </button>
          </form>
        ))}
      {step.kind === "get_ready" && (
        // The study plan's own view (the test, its topics, the rounds done) is still there.
        <Link
          href="/kids/study"
          className="text-brand-teal flex min-h-12 w-full items-center justify-center text-lg font-bold underline"
        >
          {m.study.title}
        </Link>
      )}
      {step.canSwap && (
        <form action={swapStepAction.bind(null, step.index)}>
          <button
            type="submit"
            className="text-brand-teal min-h-12 w-full rounded-[18px] text-lg font-bold underline"
            aria-label={`${t.somethingElse}: ${displayTitle(step.topic.title)}`}
          >
            {t.somethingElse}
          </button>
        </form>
      )}
    </li>
  );
}

async function Mission({ searchParams }: { searchParams: Promise<{ after?: string }> }) {
  const { learner } = await requireChild();
  // With the intelligent homepage the board is the one invitation (spec decision 5, FD-0077):
  // no second list of recommendations, so the mission screen sends the child to the board.
  if (getConfig().intelligentHome) redirect("/kids/home");
  const opts = { allowDraftContent: getConfig().allowDraftContent };
  const view = await todaysMission(getDb(), learner, opts);
  // Missions turned off by the parent: the home screen has Today's session instead.
  if (!view) redirect("/kids/home");
  const m = messagesFor(learner.language);
  const t = m.mission;
  const buddy = {
    avatarKey: learner.avatarKey,
    hat: learner.outfitHat,
    background: learner.outfitBackground,
  };
  const { after } = await searchParams;
  const reaction = await stepReaction(getDb(), learner.id, after);

  if (view.done) {
    const end = await missionEnd(getDb(), learner, opts);
    const xp = await totalXp(getDb(), learner.id);
    const next = nextUnlock(xp);
    return (
      <div lang={htmlLang(learner.language)} className="contents">
        {view.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
        <FinishCard
          title={t.end.title}
          lines={end?.reachedDailyCap ? [t.end.capped] : []}
          earnedLabel={t.end.earned}
          xpEarned={(end?.xp ?? 0) + (end?.bonus ?? 0)}
          buddy={<Buddy {...buddy} mood="cheering" size="md" />}
        >
          {end && end.bonus > 0 && (
            <p className="flex items-center justify-center gap-1 text-lg font-extrabold text-[#8a4b00]">
              <StarIcon className="h-6 w-6" /> {t.end.bonus(end.bonus)}
            </p>
          )}
          <section className="flex w-full flex-col gap-2 text-left" aria-labelledby="did">
            <h2 id="did" className="text-xl font-extrabold text-[#1b2540]">
              {t.end.whatYouDid}
            </h2>
            <ul className="flex flex-col gap-2">
              {view.steps.map((s) => (
                <li key={s.index} className="flex items-center gap-2 text-lg font-semibold">
                  <Check className="text-brand-teal h-6 w-6 shrink-0" />
                  {t.stepName(
                    s.activity === "memory" ? m.activity.memory : t.kinds[s.kind],
                    displayTitle(s.topic.title),
                  )}
                </li>
              ))}
            </ul>
          </section>
          {end && end.topics.length > 0 && (
            <section className="flex w-full flex-col gap-2 text-left" aria-labelledby="practised">
              <h2 id="practised" className="text-xl font-extrabold text-[#1b2540]">
                {t.end.practised}
              </h2>
              <p className="text-lg font-semibold text-zinc-700">
                {end.topics.map((x) => displayTitle(x.title)).join(", ")}
              </p>
            </section>
          )}
          {end?.levelUps.map((l) => (
            <p key={l.topicId} className="text-brand-teal text-lg font-extrabold">
              {t.end.levelUp(displayTitle(l.title))}
            </p>
          ))}
          {next && (
            <Link href="/kids/dress-up" className={BTN_QUIET}>
              {m.kids.moreXpToUnlock(next.xp - xp, m.names[next.key] ?? next.key)}
            </Link>
          )}
          <Link href="/kids/home" className={BTN_PRIMARY}>
            {t.end.home}
          </Link>
        </FinishCard>
      </div>
    );
  }

  const firstOpen = view.steps.find((s) => !s.done)?.index;
  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {view.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      <TopBar back={<BackButton href="/kids/home" label={m.kids.back} />}>
        <h1 className="flex-1 text-left text-3xl leading-tight font-black text-[#1b2540]">
          {t.title}
        </h1>
      </TopBar>
      <HelperBubble character={<Buddy {...buddy} mood={reaction ? "happy" : "idle"} size="sm" />}>
        {view.steps.length === 0
          ? t.noneToday
          : reaction
            ? t.lines[REACTION_LINE[reaction]]
            : t.intro}
      </HelperBubble>
      {view.steps.length > 0 && (
        <>
          <p className="w-full text-left text-lg font-bold text-zinc-600">
            {t.steps(view.steps.length)} · {t.about(view.minutes)} ·{" "}
            {t.doneOf(view.steps.filter((s) => s.done).length, view.steps.length)}
          </p>
          <ul className="flex w-full flex-col gap-4">
            {view.steps.map((s) => (
              <StepCard
                key={`${s.index}-${s.topic.id}`}
                step={s}
                next={s.index === firstOpen}
                m={m}
              />
            ))}
          </ul>
        </>
      )}
      {view.steps.length === 0 && (
        <Link href="/kids/home" className={BTN_QUIET}>
          {m.kids.back}
        </Link>
      )}
    </div>
  );
}

export default function MissionPage({ searchParams }: PageProps<"/kids/mission">) {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Mission searchParams={searchParams as Promise<{ after?: string }>} />
      </Suspense>
    </KidsPage>
  );
}

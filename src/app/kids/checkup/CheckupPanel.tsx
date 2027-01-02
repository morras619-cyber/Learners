import { getLearnerDb } from "@/db/learner-db";
import { getConfig } from "@/lib/config";
import { messagesFor } from "@/i18n";
import { toLanguage } from "@/i18n/languages";
import { journeyMessagesFor } from "@/i18n/journey";
import { checkupRests } from "@/diagnosis/checkup-today";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { restingMessagesFor } from "@/i18n/resting";
import { childSteps } from "@/diagnosis/child-steps";
import type { OpenPlan } from "@/diagnosis/held-steps";
import type { StepKind } from "@/diagnosis/report";
import { heldLessonMessagesFor } from "@/i18n/held-lesson";
import { startCheckupAction, startStepAction } from "./actions";
import { JourneyCardItem } from "../journey/JourneyCardItem";
import mint from "@/components/kids/mint.module.css";
import sk from "@/components/sketch/sketch.module.css";
import { BTN_PRIMARY, BTN_QUIET, IconTile, SOFT_SHADOW, type Tone } from "@/components/kids/ui";
import {
  BookIcon,
  BulbIcon,
  Check,
  Chevron,
  FlagIcon,
  PencilIcon,
  TargetIcon,
} from "@/components/kids/icons";

const STEP_ICON: Record<StepKind, typeof BookIcon> = {
  lesson: BookIcon,
  guided: BulbIcon,
  independent: PencilIcon,
  retest: FlagIcon,
};
const STEP_TONE: Record<StepKind, Tone> = {
  lesson: "sky",
  guided: "lavender",
  independent: "yellow",
  retest: "mint",
};

/**
 * A topic's check-up button and the child's next steps for it. Nothing (null) when the topic
 * has no check-up. Children never see labels such as "needs help": only what to do next.
 */
export async function CheckupPanel({
  learner,
  topicId,
  showTitle,
}: {
  learner: Parameters<typeof checkupRests>[1];
  topicId: string;
  /** Show the topic name (on the home page, where several topics could be listed). */
  showTitle?: string;
}) {
  const steps = await childSteps(getLearnerDb(), learner, topicId, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (!steps) return null;
  const { d, cards, plans, stepsWait } = steps;
  // #95: without a skill that rests or was stopped today; the rest is asked as always.
  const rests = await checkupRests(getLearnerDb(), learner, topicId, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  const language = toLanguage(learner.language);
  const sketch = getConfig().intelligentHome;
  const soft = sketch ? mint.soft : "text-zinc-600";
  const t = messagesFor(language).dx.ui;
  const j = journeyMessagesFor(language);
  const stepLabel = (kind: StepKind, status: string, explanation: 1 | 2) =>
    kind === "lesson"
      ? explanation === 2
        ? t.learnOtherWay
        : t.stepLesson
      : kind === "guided"
        ? t.stepGuided
        : kind === "independent"
          ? t.stepIndependent
          : status === "tomorrow"
            ? t.stepRetestTomorrow
            : t.stepRetest;

  // A short, kind note on why this round (Stage 24d). Never "you failed" or a label.
  const whyNote = (p: OpenPlan) =>
    p.lessonHeld
      ? heldLessonMessagesFor(language).why
      : p.why === "once_more"
        ? t.whyOnceMore
        : p.why === "another_way"
          ? t.whyAnotherWay
          : p.why === "fell_back"
            ? t.whyFellBack
            : p.why === "go_back" && p.stepBackFor
              ? t.whyGoBack(language === "af" ? p.stepBackFor.childNameAf : p.stepBackFor.childName)
              : null;

  const hasNext =
    plans.some((p) => p.steps.some((s) => s.status === "next")) ||
    cards.some((c) => c.state !== "wait" && c.state !== "finished");

  return (
    <section
      className={
        sketch
          ? `${sk.card} flex w-full flex-col gap-4 text-left`
          : `flex w-full flex-col gap-4 rounded-[28px] bg-white p-4 text-left ring-1 ring-black/5 ${SOFT_SHADOW}`
      }
      aria-labelledby={`checkup-${topicId}`}
    >
      <div className="flex items-center gap-3">
        <IconTile tone="coral">
          <TargetIcon className="h-9 w-9" />
        </IconTile>
        <h2
          id={`checkup-${topicId}`}
          className={sketch ? `text-xl ${mint.name}` : "text-2xl font-black text-[#1b2540]"}
        >
          {t.checkupTitle}
          {showTitle && <span className="block text-lg font-semibold">{showTitle}</span>}
        </h2>
      </div>
      {d.checkups.dailyLimit && !d.checkups.unfinished ? (
        <p className={`text-lg font-semibold ${soft}`} data-testid="daily-limit">
          {j.dailyLimit}
        </p>
      ) : d.checkups.doneToday && !d.checkups.unfinished ? (
        <p className={`text-lg font-semibold ${soft}`}>{t.checkupDoneToday}</p>
      ) : !rests.left ? (
        <p className={`text-lg font-semibold ${soft}`} data-testid="checkup-rests">
          {childProgressMessagesFor(language).resting}
        </p>
      ) : (
        <>
          {d.checkups.finished === 0 && !d.checkups.unfinished && (
            <p className={`text-lg ${sketch ? mint.soft : "text-zinc-700"}`}>{t.checkupIntro}</p>
          )}
          {rests.resting && (
            <p
              className={`text-lg ${sketch ? mint.soft : "text-zinc-700"}`}
              data-testid="checkup-skips"
            >
              {restingMessagesFor(language).skipped}
            </p>
          )}
          <form action={startCheckupAction.bind(null, topicId)} className="w-full">
            <button type="submit" className={sketch ? sk.other : hasNext ? BTN_QUIET : BTN_PRIMARY}>
              {d.checkups.unfinished ? t.continueCheckup : t.startCheckup}
            </button>
          </form>
        </>
      )}

      {cards.length > 0 && (
        <div className="flex flex-col gap-3" data-testid="journey-cards">
          <h3 className={`text-xl font-extrabold ${sketch ? "" : "text-[#1b2540]"}`}>{j.title}</h3>
          {cards.map((c) => (
            <JourneyCardItem key={c.skillId} card={c} topicId={topicId} language={language} />
          ))}
        </div>
      )}

      {plans.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className={`text-xl font-extrabold ${sketch ? "" : "text-[#1b2540]"}`}>
            {t.nextSteps}
          </h3>
          {/* A check-up is still open, so the line above did not say it. */}
          {stepsWait && d.checkups.unfinished && (
            <p className={`text-lg font-semibold ${soft}`} data-testid="daily-limit">
              {j.dailyLimit}
            </p>
          )}
          {plans.map((p) => (
            <div key={p.skillId} className="flex flex-col gap-2">
              <p className={`text-lg font-bold ${soft}`}>
                {language === "af" ? p.childNameAf : p.childName}
              </p>
              {whyNote(p) && (
                <p
                  className={`px-3 py-2 text-lg font-semibold ${sketch ? mint.tip : "rounded-2xl bg-[#fff6df] text-[#1b2540]"}`}
                >
                  {whyNote(p)}
                </p>
              )}
              <ol className="relative flex flex-col gap-2">
                <span
                  className={`absolute top-7 bottom-7 left-7 w-1 -translate-x-1/2 rounded-full ${sketch ? mint.joined : "bg-[#ece6d8]"}`}
                  aria-hidden
                />
                {/* At the daily limit nothing more is offered here, as on the phone (#99). */}
                {p.steps.map((s) => {
                  const Icon = STEP_ICON[s.kind];
                  const label = stepLabel(s.kind, s.status, p.explanation);
                  const tile = (
                    <span className="relative">
                      <IconTile tone={STEP_TONE[s.kind]}>
                        <Icon className="h-8 w-8" />
                      </IconTile>
                      {s.status === "done" && (
                        <span
                          className={`absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full text-white ring-2 ring-white ${sketch ? mint.ink : "bg-green-500"}`}
                        >
                          <Check className="h-4 w-4" />
                        </span>
                      )}
                    </span>
                  );
                  return (
                    <li key={s.kind} className="relative">
                      {s.status === "next" && !stepsWait ? (
                        <form action={startStepAction.bind(null, topicId, p.skillId, s.kind)}>
                          <button
                            type="submit"
                            className={
                              sketch
                                ? `flex min-h-16 w-full items-center gap-3 pr-3 text-left text-xl font-extrabold active:scale-[0.99] ${mint.go}`
                                : `ring-brand-teal flex min-h-16 w-full items-center gap-3 rounded-[22px] bg-white pr-3 text-left text-xl font-extrabold text-[#1b2540] ring-2 transition active:scale-[0.99] ${SOFT_SHADOW}`
                            }
                          >
                            {tile}
                            <span className="flex-1">{label}</span>
                            <span
                              className={`flex h-10 w-10 items-center justify-center rounded-full ${sketch ? mint.goArrow : "bg-brand-teal text-white"}`}
                            >
                              <Chevron className="h-6 w-6" />
                            </span>
                          </button>
                        </form>
                      ) : (
                        <p
                          className={`flex min-h-16 items-center gap-3 text-lg font-bold ${
                            sketch
                              ? mint.soft
                              : s.status === "done"
                                ? "text-zinc-700"
                                : "text-zinc-600"
                          }`}
                        >
                          {tile}
                          {label}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

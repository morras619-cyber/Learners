import { getDb } from "@/db/client";
import { getConfig } from "@/lib/config";
import { messagesFor } from "@/i18n";
import { toLanguage } from "@/i18n/languages";
import type { Learner } from "@/diagnosis/checkup";
import { topicDiagnosis, type StepKind } from "@/diagnosis/report";
import { startCheckupAction, startStepAction } from "./actions";
import { BTN_DONE, BTN_PRIMARY } from "@/components/kids/ui";

const STEP_EMOJI: Record<StepKind, string> = {
  lesson: "📖",
  guided: "💡",
  independent: "✏️",
  retest: "🏁",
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
  learner: Learner;
  topicId: string;
  /** Show the topic name (on the home page, where several topics could be listed). */
  showTitle?: string;
}) {
  const d = await topicDiagnosis(getDb(), learner, topicId, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (!d) return null;
  const language = toLanguage(learner.language);
  const t = messagesFor(language).dx.ui;
  const stepLabel = (kind: StepKind, status: string) =>
    kind === "lesson"
      ? t.stepLesson
      : kind === "guided"
        ? t.stepGuided
        : kind === "independent"
          ? t.stepIndependent
          : status === "tomorrow"
            ? t.stepRetestTomorrow
            : t.stepRetest;

  return (
    <section
      className="border-brand-mint flex w-full flex-col gap-3 rounded-3xl border-2 border-b-[6px] bg-white p-4 text-left shadow-sm"
      aria-labelledby={`checkup-${topicId}`}
    >
      <h2 id={`checkup-${topicId}`} className="text-brand-teal text-2xl font-extrabold">
        <span aria-hidden>🔍</span> {t.checkupTitle}
        {showTitle && <span className="block text-lg font-semibold">{showTitle}</span>}
      </h2>
      {d.checkups.doneToday && !d.checkups.unfinished ? (
        <p className="text-xl">{t.checkupDoneToday}</p>
      ) : (
        <>
          {d.checkups.finished === 0 && !d.checkups.unfinished && (
            <p className="text-lg">{t.checkupIntro}</p>
          )}
          <form action={startCheckupAction.bind(null, topicId)} className="w-full">
            <button type="submit" className={BTN_DONE}>
              {d.checkups.unfinished ? t.continueCheckup : t.startCheckup}
            </button>
          </form>
        </>
      )}

      {d.plans.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className="text-xl font-extrabold">{t.nextSteps}</h3>
          {d.plans.map((p) => (
            <div key={p.skillId} className="flex flex-col gap-2">
              <p className="text-lg font-semibold">
                {language === "af" ? p.childNameAf : p.childName}
              </p>
              <ol className="flex flex-col gap-2">
                {p.steps.map((s) => (
                  <li key={s.kind}>
                    {s.status === "next" ? (
                      <form action={startStepAction.bind(null, topicId, p.skillId, s.kind)}>
                        <button type="submit" className={`${BTN_PRIMARY} justify-start text-xl`}>
                          <span aria-hidden>{STEP_EMOJI[s.kind]}</span>
                          {stepLabel(s.kind, s.status)}
                        </button>
                      </form>
                    ) : (
                      <p
                        className={`flex min-h-12 items-center gap-3 rounded-3xl border-2 px-4 text-lg font-semibold ${
                          s.status === "done"
                            ? "border-green-400 bg-green-50 text-green-950"
                            : "border-zinc-200 bg-zinc-50 text-zinc-700"
                        }`}
                      >
                        <span aria-hidden>{s.status === "done" ? "✅" : STEP_EMOJI[s.kind]}</span>
                        {stepLabel(s.kind, s.status)}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

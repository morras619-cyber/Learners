import { IconTile, SOFT_SHADOW } from "@/components/kids/ui";
import { BookIcon, Chevron, PencilIcon } from "@/components/kids/icons";
import mint from "@/components/kids/mint.module.css";
import { journeyMessagesFor } from "@/i18n/journey";
import type { Language } from "@/i18n/languages";
import { formatStoredDay } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import type { JourneyCard } from "@/learning/engine/sitting";
import { startExtraPracticeAction, startJourneyAction } from "./actions";
import { PreviewDayButton } from "./PreviewDayButton";

const BUTTON =
  "flex min-h-16 w-full items-center gap-3 pr-3 text-left text-xl font-extrabold transition active:scale-[0.99]";

/**
 * One teaching-journey card (I3): the skill, a short line, and what the child can do now. Used on
 * the topic page and on the home page. "Practise more" (founder decision after the I3 report)
 * appears once today's journey sitting is done: extra practice, never evidence.
 */
export function JourneyCardItem({
  card,
  topicId,
  language,
  topicName,
  returnTo,
}: {
  card: JourneyCard;
  topicId: string;
  language: Language;
  /** On the home page: the topic the skill belongs to. */
  topicName?: string;
  /** The page this card is on (the topic page unless given), for the preview's day control. */
  returnTo?: string;
}) {
  const j = journeyMessagesFor(language);
  // Soft Mint with the intelligent homepage switch, as on the topic page around it.
  const sketch = getConfig().intelligentHome;
  const button = `${BUTTON} ${sketch ? mint.go : `ring-brand-teal rounded-[22px] bg-white text-[#1b2540] ring-2 ${SOFT_SHADOW}`}`;
  const arrow = `flex h-10 w-10 items-center justify-center rounded-full ${sketch ? mint.goArrow : "bg-brand-teal text-white"}`;
  const line =
    card.state === "wait" && card.pause
      ? card.pause === "daily-limit"
        ? j.dailyLimit
        : card.pause === "earlier-first"
          ? j.earlierFirst
          : j.restFirst
      : card.state === "wait" && card.on
        ? card.memoryCheck
          ? j.memoryOn(formatStoredDay(card.on, language))
          : j.waitTomorrow
        : card.state === "finished"
          ? card.finished === "alone"
            ? j.finishedAlone
            : card.finished === "grown-up"
              ? j.finishedGrownUp
              : j.finishedNotYet
          : null;
  const go = card.state === "start" || card.state === "resume" || card.state === "ready";
  return (
    <div className="flex flex-col gap-2" data-state={card.state}>
      <p className={`text-lg font-bold ${sketch ? mint.soft : "text-zinc-600"}`}>
        {language === "af" ? card.childNameAf : card.childName}
        {topicName && <span className="block text-base font-semibold">{topicName}</span>}
      </p>
      {line && (
        <p
          className={`px-3 py-2 text-lg font-semibold ${sketch ? mint.tip : "rounded-2xl bg-[#fff6df] text-[#1b2540]"}`}
        >
          {line}
        </p>
      )}
      {go && (
        <form action={startJourneyAction.bind(null, topicId, card.skillId)}>
          <button type="submit" className={button}>
            <IconTile tone="sky">
              <BookIcon className="h-8 w-8" />
            </IconTile>
            <span className="flex-1">
              {card.state === "start" ? j.start : card.state === "resume" ? j.resume : j.ready}
            </span>
            <span className={arrow}>
              <Chevron className="h-6 w-6" />
            </span>
          </button>
        </form>
      )}
      {card.state === "wait" && !card.pause && !card.stopped && !card.practiceStopped && (
        <form action={startExtraPracticeAction.bind(null, topicId, card.skillId)}>
          <button type="submit" className={button}>
            <IconTile tone="yellow">
              <PencilIcon className="h-8 w-8" />
            </IconTile>
            <span className="flex-1">{j.practiseMore}</span>
            <span className={arrow}>
              <Chevron className="h-6 w-6" />
            </span>
          </button>
        </form>
      )}
      {card.state === "wait" && (
        <PreviewDayButton returnTo={returnTo ?? `/kids/topics/${topicId}`} language={language} />
      )}
    </div>
  );
}

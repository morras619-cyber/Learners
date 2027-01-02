"use client";

/**
 * "Show me how" for hand-written questions (DRAFT, src/practice/words): Wraggies thinks aloud about
 * a fresh example, and the child tries it out. Tapping a word puts it in the sentence and Wraggies
 * says why it fits or not. Nothing is marked, counted or stored, and "Next" is never locked: a
 * child may look without trying.
 */
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { toLanguage } from "@/i18n/languages";
import { useEffect, useRef, useState } from "react";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import type { StepView, WordLessonView } from "@/practice/words/open";
import { BIG_FOOT, SCREEN, useWordsFirst } from "./big-letters";
import { ArrowRight, BulbIcon, Close } from "./icons";
import { Guide } from "./Guide";
import { usePracticeLook } from "./practice-look";
import { ReadToMe } from "./ReadToMe";
import { Clue, Gap, JudgeAct, WordAct } from "./WordAct";
import { useWindowFocus } from "./window-focus";

/**
 * One line on the board; [square brackets] light up a part. On a very short phone (under 600 px) the
 * lesson is a little smaller, so that a step fits above the buttons.
 */
function BoardLine({ text, longest }: { text: string; longest: number }) {
  return (
    <p
      className={
        longest > 34
          ? "text-xl leading-snug font-bold [@media(max-height:600px)]:text-lg [@media(max-height:600px)]:leading-tight"
          : longest > 16
            ? "text-2xl font-extrabold [@media(max-height:600px)]:text-xl [@media(max-height:600px)]:leading-tight"
            : "text-3xl font-extrabold"
      }
    >
      {text.split(/(\[[^\]]*\])/).map((part, i) =>
        part.startsWith("[") ? (
          <mark key={i} className="rounded-lg bg-yellow-200 px-1 text-zinc-950">
            {part.slice(1, -1)}
          </mark>
        ) : (
          <Gap key={i} text={part} />
        ),
      )}
    </p>
  );
}

export function WordTutor({
  lesson,
  avatarKey,
  language,
  onWay,
  onClose,
}: {
  lesson: WordLessonView;
  /** The child's own buddy, who explains in the Soft Mint look. */
  avatarKey: string;
  /** The child's own language, for the buttons. The lesson is in the language of the question. */
  language: string;
  /** The child changed to the other way of explaining (true), or back (false). */
  onWay?: (second: boolean) => void;
  onClose: () => void;
}) {
  const ui = messagesFor(language).tutorUi;
  const look = usePracticeLook();
  const howTo = howToMessagesFor(language);
  const [second, setSecond] = useState(false);
  const steps: StepView[] = second && lesson.another ? lesson.another : lesson.steps;
  const [i, setI] = useState(0);
  const [round, setRound] = useState(0);
  /** What Wraggies says about the last tap, and whether the child has found one that fits. */
  const [reply, setReply] = useState<string | null>(null);
  const [found, setFound] = useState(false);
  /** Counts the taps, so the same reply is said again when the same card is tapped again. */
  const [taps, setTaps] = useState(0);
  const nextRef = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useWindowFocus(box);
  const foot = useRef<HTMLDivElement>(null);
  const says = useRef<HTMLDivElement>(null);
  useWordsFirst(`${round}-${taps}`, says, foot);
  const tapped = (said: string, done: boolean) => {
    setReply(said);
    setTaps((n) => n + 1);
    if (!done) return;
    setFound(true);
    // Where the last thing to tap has gone, the way on gets the focus.
    if (step.act?.kind === "order" || (step.act?.kind === "judge" && step.act.buttons.length > 0))
      nextRef.current?.focus({ preventScroll: true });
  };
  const step = steps[i];
  // The small text stays in sight while the child weighs the answers against it.
  const read =
    step.act?.kind === "try" &&
    steps
      .slice(0, i)
      .flatMap((s) => (s.act?.kind === "text" ? [s.act.cards] : []))
      .at(0);
  const last = i === steps.length - 1;
  const ready = !step.act || found;

  /** Another step starts with nothing tapped. */
  const go = (to: number) => {
    setI(to);
    setReply(null);
    setFound(false);
    setRound((r) => r + 1);
  };
  useEffect(() => {
    // Something to try comes first; otherwise the way on.
    if (!steps[i].act) nextRef.current?.focus({ preventScroll: true });
  }, [i, steps]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="word-tutor-title"
      data-testid="word-tutor"
      ref={box}
      className={`fixed inset-0 z-50 flex items-start justify-center overflow-y-auto backdrop-blur-[2px] sm:p-2 ${SCREEN} ${look.over}`}
    >
      <div
        className={`flex h-fit min-h-full w-full max-w-md flex-col gap-2 overflow-clip shadow-2xl [@media(max-height:600px)]:gap-1 ${look.mint ? "sm:rounded-2xl" : "sm:rounded-[32px]"} ${look.window}`}
      >
        <div
          className={`flex items-start justify-between gap-2 px-4 py-3 [@media(max-height:600px)]:py-1.5 ${look.head}`}
        >
          <div className="text-left">
            <h2 id="word-tutor-title" className="flex items-center gap-2 text-2xl font-black">
              <BulbIcon className="h-7 w-7" /> {ui.title}
            </h2>
            <p
              className={`text-lg leading-snug [@media(max-height:600px)]:leading-tight ${look.headSoft}`}
            >
              {!lesson.own && `${ui.example}: `}
              <span lang={lesson.language} className={`font-extrabold ${look.headWords}`}>
                <Gap text={lesson.prompt} />
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.close}
            className={`flex h-12 w-12 shrink-0 items-center justify-center ${look.close}`}
          >
            <Close className="h-6 w-6" />
          </button>
        </div>

        <div
          className={`flex flex-1 flex-col gap-2 px-4 [@media(max-height:600px)]:gap-1 ${look.body}`}
        >
          <div
            ref={says}
            className={`flex scroll-mt-1 items-center ${look.mint ? "gap-2" : "gap-1"}`}
          >
            <Guide avatarKey={avatarKey} happy={last} className="h-14 w-14 shrink-0 self-end" />
            {/* The live region stays; only its words change, so each reply is read out. */}
            <div aria-live="polite" aria-atomic lang={lesson.language} className="min-w-0 flex-1">
              <p
                key={`${round}-${taps}`}
                data-testid="tutor-says"
                className={`tutor-pop p-3 text-left text-xl leading-snug font-semibold [@media(max-height:600px)]:py-2 [@media(max-height:600px)]:text-lg [@media(max-height:600px)]:leading-tight ${look.says}`}
              >
                {reply ?? step.say}
              </p>
            </div>
          </div>
          <ReadToMe text={reply ?? step.say} language={lesson.language} part="lesson" />

          {(step.show || step.emoji) && (
            <div
              lang={lesson.language}
              data-testid="word-board"
              className={`flex flex-col items-center justify-center text-center ${look.words} ${step.act ? "gap-0.5 px-3 py-2" : "min-h-32 gap-3 p-4 [@media(max-height:600px)]:min-h-0 [@media(max-height:600px)]:gap-2 [@media(max-height:600px)]:px-3 [@media(max-height:600px)]:py-2"} ${look.board}`}
            >
              {step.emoji && (
                <span aria-hidden className="text-6xl leading-none">
                  {step.emoji}
                </span>
              )}
              {step.show?.map((line) => (
                <BoardLine
                  key={line}
                  text={line}
                  longest={step.act ? 99 : Math.max(...step.show!.map((l) => l.length))}
                />
              ))}
            </div>
          )}
          {step.clue && (
            <div lang={lesson.language}>
              <Clue text={step.clue} />
            </div>
          )}
          {read && (
            <p
              lang={lesson.language}
              className={`px-3 py-2 text-lg leading-snug font-semibold ${look.mint ? look.paper : "rounded-[20px] bg-white/70 text-[#1b2540] ring-1 ring-black/5"}`}
            >
              {read.map((c) => c.text).join(" ")}
            </p>
          )}
          {step.act && (
            <div lang={lesson.language}>
              {step.act.kind === "judge" ? (
                <JudgeAct key={round} act={step.act} onTap={tapped} />
              ) : (
                <WordAct key={round} act={step.act} onTap={tapped} />
              )}
            </div>
          )}

          {/* One screen only: nothing to count. */}
          <div className={steps.length > 1 ? "mt-auto flex flex-col gap-1" : "hidden"}>
            <p className="text-right text-base font-extrabold" data-testid="tutor-step">
              {ui.stepOf(i + 1, steps.length)}
            </p>
            <div className="flex h-2.5 gap-1" aria-hidden>
              {steps.map((_, k) => (
                <span
                  key={k}
                  className={`flex-1 rounded-full ${k <= i ? look.stepOn : look.stepOffTutor}`}
                />
              ))}
            </div>
          </div>

          {last && ready && lesson.another && (
            <button
              type="button"
              onClick={() => {
                onWay?.(!second);
                setSecond(!second);
                go(0);
              }}
              className={`${look.quiet} ${steps.length > 1 ? "" : "mt-auto"}`}
            >
              {second ? howTo.firstWay : howTo.anotherWay}
            </button>
          )}
          {/* Always in sight, but for very big letters: a long step scrolls behind the buttons. */}
          <div
            ref={foot}
            className={`sticky bottom-0 z-10 -mx-4 grid ${BIG_FOOT} grid-cols-2 gap-3 px-4 pt-1 pb-1 ${look.foot} ${steps.length > 1 || (ready && lesson.another) ? "" : "mt-auto"}`}
          >
            <button
              type="button"
              onClick={() => go(last ? 0 : i - 1)}
              disabled={i === 0 && !(last && found)}
              className={look.quiet}
            >
              {last ? ui.again : ui.back}
            </button>
            {last ? (
              <button
                ref={nextRef}
                type="button"
                onClick={onClose}
                className={ready ? look.done : look.quiet}
              >
                {ui.done}
              </button>
            ) : (
              <button
                ref={nextRef}
                type="button"
                onClick={() => go(i + 1)}
                data-ready={ready || undefined}
                className={`${ready ? look.main : look.quiet} gap-2! px-2! whitespace-nowrap`}
              >
                {ui.next} <ArrowRight className="h-6 w-6 shrink-0" />
              </button>
            )}
          </div>
        </div>
        {/* This window covers the page's own notice. */}
        <div className={look.notice}>
          <PrototypeBanner language={toLanguage(language)} compact />
        </div>
      </div>
    </div>
  );
}

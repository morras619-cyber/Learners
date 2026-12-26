"use client";

/**
 * "Show me how" for hand-written questions (DRAFT, src/practice/words): Wraggies thinks aloud about
 * a fresh example, and the child tries it out. Tapping a word puts it in the sentence and Wraggies
 * says why it fits or not. Nothing is marked, counted or stored, and "Next" is never locked: a
 * child may look without trying.
 */
import { useEffect, useRef, useState } from "react";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import type { StepView, WordLessonView } from "@/practice/words/open";
import { ArrowRight, BulbIcon, Close } from "./icons";
import { BTN_DONE, BTN_PRIMARY, BTN_QUIET, Mascot, SOFT_SHADOW } from "./ui";
import { WordAct } from "./WordAct";

/** One line on the board; [square brackets] light up a part. */
function BoardLine({ text, longest }: { text: string; longest: number }) {
  return (
    <p
      className={
        longest > 34
          ? "text-xl font-bold"
          : longest > 16
            ? "text-2xl font-extrabold"
            : "text-3xl font-extrabold"
      }
    >
      {text.split(/(\[[^\]]*\])/).map((part, i) =>
        part.startsWith("[") ? (
          <mark key={i} className="rounded-lg bg-yellow-200 px-1 text-zinc-950">
            {part.slice(1, -1)}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </p>
  );
}

export function WordTutor({
  lesson,
  language,
  onClose,
}: {
  lesson: WordLessonView;
  /** The child's own language, for the buttons. The lesson is in the language of the question. */
  language: string;
  onClose: () => void;
}) {
  const ui = messagesFor(language).tutorUi;
  const howTo = howToMessagesFor(language);
  const [second, setSecond] = useState(false);
  const steps: StepView[] = second && lesson.another ? lesson.another : lesson.steps;
  const [i, setI] = useState(0);
  const [round, setRound] = useState(0);
  /** What Wraggies says about the last tap, and whether the child has found one that fits. */
  const [reply, setReply] = useState<string | null>(null);
  const [found, setFound] = useState(false);
  const nextRef = useRef<HTMLButtonElement>(null);
  const step = steps[i];
  // The small text stays in sight while the child weighs the answers against it.
  const read = step.act?.kind === "try" && steps.slice(0, i).find((s) => s.act?.kind === "text");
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
    if (!steps[i].act) nextRef.current?.focus();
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
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#0b3f3b]/60 backdrop-blur-[2px] sm:p-2"
    >
      <div className="bg-brand-cream flex h-fit min-h-full w-full max-w-md flex-col gap-2 overflow-clip shadow-2xl sm:rounded-[32px]">
        <div className="bg-brand-teal flex items-start justify-between gap-2 px-4 py-3 text-white">
          <div className="text-left">
            <h2 id="word-tutor-title" className="flex items-center gap-2 text-2xl font-black">
              <BulbIcon className="h-7 w-7" /> {ui.title}
            </h2>
            <p className="text-lg leading-snug text-white/85">
              {ui.example}:{" "}
              <span lang={lesson.language} className="font-extrabold text-white">
                {lesson.prompt}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.close}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/30 active:bg-white/20"
          >
            <Close className="h-6 w-6" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-2 bg-inherit px-4">
          <div className="flex items-center gap-1">
            <Mascot className="h-14 w-14 shrink-0 self-end" />
            {/* The live region stays; only its words change, so each reply is read out. */}
            <div aria-live="polite" aria-atomic lang={lesson.language} className="min-w-0 flex-1">
              <p
                key={`${round}-${reply}`}
                data-testid="tutor-says"
                className={`tutor-pop rounded-[24px] bg-white p-3 text-left text-xl leading-snug font-semibold text-[#1b2540] ring-1 ring-black/5 ${SOFT_SHADOW}`}
              >
                {reply ?? step.say}
              </p>
            </div>
          </div>

          {(step.show || step.emoji) && (
            <div
              lang={lesson.language}
              data-testid="word-board"
              className={`flex min-h-32 flex-col items-center justify-center gap-3 rounded-[28px] bg-white p-4 text-center text-[#1b2540] ring-1 ring-black/5 ${SOFT_SHADOW}`}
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
                  longest={Math.max(...step.show!.map((l) => l.length))}
                />
              ))}
            </div>
          )}
          {read && (
            <p
              lang={lesson.language}
              className="rounded-[20px] bg-white/70 px-3 py-2 text-lg leading-snug font-semibold text-[#1b2540] ring-1 ring-black/5"
            >
              {read.act!.cards.map((c) => c.text).join(" ")}
            </p>
          )}
          {step.act && (
            <div lang={lesson.language}>
              <WordAct
                key={round}
                act={step.act}
                onTap={(said, done) => {
                  setReply(said);
                  if (done) setFound(true);
                }}
              />
            </div>
          )}

          <div className="mt-auto flex flex-col gap-1">
            <p className="text-right text-base font-extrabold" data-testid="tutor-step">
              {ui.stepOf(i + 1, steps.length)}
            </p>
            <div className="flex h-2.5 gap-1" aria-hidden>
              {steps.map((_, k) => (
                <span
                  key={k}
                  className={`flex-1 rounded-full ${k <= i ? "bg-brand-teal" : "bg-[#e6e0d2]"}`}
                />
              ))}
            </div>
          </div>

          {last && lesson.another && (
            <button
              type="button"
              onClick={() => {
                setSecond((x) => !x);
                go(0);
              }}
              className={BTN_QUIET}
            >
              {second ? howTo.firstWay : howTo.anotherWay}
            </button>
          )}
          {/* Always in sight: a long step scrolls behind the buttons. */}
          <div className="sticky bottom-0 z-10 -mx-4 grid grid-cols-2 gap-3 bg-inherit px-4 pt-1 pb-3">
            <button
              type="button"
              onClick={() => go(last ? 0 : i - 1)}
              disabled={i === 0}
              className={BTN_QUIET}
            >
              {last ? ui.again : ui.back}
            </button>
            {last ? (
              <button ref={nextRef} type="button" onClick={onClose} className={BTN_DONE}>
                {ui.done}
              </button>
            ) : (
              <button
                ref={nextRef}
                type="button"
                onClick={() => go(i + 1)}
                data-ready={ready || undefined}
                className={`${ready ? BTN_PRIMARY : BTN_QUIET} gap-2! px-2! whitespace-nowrap`}
              >
                {ui.next} <ArrowRight className="h-6 w-6 shrink-0" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

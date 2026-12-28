"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AnswerWait, connectionLost, useSend } from "@/components/kids/AnswerWait";
import { ExplainFirst } from "@/components/kids/ExplainFirst";
import { intoView, startHere, useNewQuestion } from "@/components/kids/into-view";
import { playRight, playTryAgain } from "@/components/kids/sounds";
import { workedSteps } from "@/components/kids/worked-steps";
import { helpEndMessagesFor } from "@/i18n/help-end";
import { messagesFor } from "@/i18n";
import { kindEndMessagesFor } from "@/i18n/kind-end";
import { questionCalmFor } from "@/i18n/question-calm";
import { fractionPadFor } from "@/i18n/fraction-pad";
import { shortReason } from "@/i18n/reason-short";
import { reasonMessagesFor } from "@/i18n/reason";
import type { ReasonCode } from "@/learning/fractions-ideas";
import type {
  DxAnswerResult,
  DxExplained,
  DxHelpResult,
  DxHelpView,
  DxKind,
  DxScreenQuestion,
} from "@/diagnosis/checkup";
import { dxAnswerAction, dxHelpAction, dxReasonAction } from "../actions";
import { padRoom } from "../pad-room";
import { Visual } from "@/components/kids/Visual";
import { useQuestionLook } from "@/components/sketch/QuestionLook";
import { ModeTag } from "@/components/sketch/Teaching";
import { showsSupported } from "@/components/sketch/supported";
import { homeMessagesFor } from "@/i18n/home";
import {
  BTN_CHECK,
  BTN_PRIMARY,
  BTN_QUIET,
  CHOICE,
  Chip,
  FractionText,
  HelperBubble,
  SOFT_SHADOW,
  StatusRow,
  SavedNote,
  XpBadge,
} from "@/components/kids/ui";
import { ArrowDown, Backspace, BulbIcon, Check, Chevron } from "@/components/kids/icons";

type Props = {
  sessionId: string;
  /** "journey": a teaching sitting (I3), whose length the engine decides as it goes. */
  kind: DxKind | "journey";
  index: number;
  /** Null when the number of questions is not known in advance (a teaching sitting, a check-up). */
  total: number | null;
  question: DxScreenQuestion;
  language: string;
  grade: number;
  /** The child's XP, or null to show none (LE1.09: the intelligent homepage). */
  xp: number | null;
  /** Stage 49a: help still open on this question (after a reload). */
  help?: DxHelpView | null;
  /** A teaching sitting's own server actions (I3); the check-up's by default. */
  answerAction?: typeof dxAnswerAction;
  helpAction?: typeof dxHelpAction;
  /** Decision 271: saves the reason a child chose (only check-ups ever ask). */
  reasonAction?: typeof dxReasonAction;
  /** Show right or wrong after this question (default: in practice only). */
  showFeedback?: boolean;
  /** Something to look at again while answering (a sitting's worked example), after the answers. */
  aside?: ReactNode;
};

type Done = Extract<DxAnswerResult, { ok: true }> & { notSure: boolean };
/** How the help ended (Stage 49a). */
type HelpDone = {
  outcome: Extract<DxHelpResult, { ok: true }>["outcome"];
  explained: DxExplained;
  finished: boolean;
};

/** One box of the fraction answer, filled with the number pad. Tap a box to choose it. */
function Box({
  label,
  value,
  active,
  onSelect,
}: {
  label: string;
  value: string;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`${label}: ${value || "-"}`}
      aria-pressed={active}
      className={`flex min-h-12 w-24 items-center justify-center rounded-2xl bg-white text-4xl font-extrabold ${
        active ? "ring-brand-teal shadow-md ring-4" : "ring-2 ring-[#d9d4ec]"
      }`}
    >
      {/* An empty box says what goes in it, so no line of instructions is needed. */}
      {value || (
        <span className="px-1 text-base leading-tight font-semibold text-zinc-600">{label}</span>
      )}
      {active && value && (
        <span className="bg-brand-teal ml-0.5 h-9 w-1 animate-pulse" aria-hidden />
      )}
    </button>
  );
}

function NumberPad({
  onKey,
  deleteLabel,
  next,
}: {
  onKey: (key: string) => void;
  deleteLabel: string;
  /** The "next box" key (fraction answers only). */
  next?: { label: string; disabled: boolean; onPress: () => void };
}) {
  // Two rows, so the question, the keys and Check fit on a small phone together. The narrowest
  // phones get five keys a row, so that every key stays big enough to tap (48px).
  const keys = ["1", "2", "3", "4", "5", "delete", "6", "7", "8", "9", "0"];
  const look = useQuestionLook();
  return (
    <div
      className="grid w-full grid-cols-5 gap-1.5 min-[360px]:grid-cols-6"
      data-testid="number-pad"
    >
      {keys.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => onKey(k)}
          aria-label={k === "delete" ? deleteLabel : k}
          className={
            look
              ? k === "delete"
                ? `${look.keyDelete} order-last min-[360px]:order-none`
                : look.key
              : `flex min-h-14 items-center justify-center rounded-[18px] text-3xl font-extrabold text-[#1b2540] shadow-[0_4px_0_#d9d4ec] ring-1 ring-[#d9d4ec] transition active:translate-y-0.5 active:shadow-[0_1px_0_#d9d4ec] ${
                  k === "delete" ? "order-last bg-[#f3f1fb] min-[360px]:order-none" : "bg-white"
                }`
          }
        >
          {k === "delete" ? <Backspace className="h-8 w-8" /> : k}
        </button>
      ))}
      {next && (
        <button
          type="button"
          onClick={next.onPress}
          disabled={next.disabled}
          aria-label={next.label}
          className="bg-brand-teal flex min-h-14 items-center justify-center rounded-[18px] text-white shadow-[0_4px_0_#0b3f3b] transition active:translate-y-0.5 active:shadow-[0_1px_0_#0b3f3b] disabled:bg-zinc-200 disabled:text-zinc-400 disabled:shadow-none"
        >
          <ArrowDown className="h-7 w-7" />
        </button>
      )}
    </div>
  );
}

type Field = "whole" | "top" | "bottom";
/** Where the child starts typing: at the whole number when the question itself has mixed numbers. */
const firstField = (q: DxScreenQuestion): Field =>
  q.type !== "fraction" || (q.allowWhole && /\d[ \u00a0]\d+\/\d/.test(q.prompt)) ? "whole" : "top";

/**
 * A check-up or practice question. In a check-up or "show what you learnt" the child is never
 * told right or wrong (we are finding out, not marking); in practice they see the worked step.
 */
export function DxCard({
  sessionId,
  kind,
  index,
  total,
  question: own,
  language,
  grade,
  xp,
  answerAction = dxAnswerAction,
  helpAction = dxHelpAction,
  reasonAction = dxReasonAction,
  ...props
}: Props) {
  const m = messagesFor(language);
  const why = reasonMessagesFor(language);
  const w = kindEndMessagesFor(language);
  const t = m.kids;
  const dx = m.dx.ui;
  const router = useRouter();
  // The calm Sketchbook look, inside <CalmSketchLook>; null keeps the old look.
  const look = useQuestionLook();
  const { pending, lost, send: sending, moveOn } = useSend();
  /** The next question, or this one as the server has it. */
  const refresh = () => moveOn(() => router.refresh());
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  // Stage 49a: the open help step, the question on screen (a twin during help), how help ended.
  const [help, setHelp] = useState<DxHelpView | null>(props.help ?? null);
  const [asked, setQuestion] = useState<DxScreenQuestion>(
    props.help?.step === "twin" ? props.help.twin : own,
  );
  // Calm: after a second mistake first only how it works; the new question when the child is ready.
  const [ready, setReady] = useState(false);
  const explaining = look && help?.step === "twin" && !ready ? help.first : null;
  const question = explaining ? own : asked;
  const start = useNewQuestion(
    ready ? 1 : 0,
    !!look && (ready || (!help && (index > 0 || !!props.aside))),
  );
  const [helpDone, setHelpDone] = useState<HelpDone | null>(null);
  // Decision 271: the reason question after a flagged check-up answer, and what the child did.
  const [reasonGiven, setReasonGiven] = useState<"chosen" | "skipped" | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [values, setValues] = useState<Record<Field, string>>({ whole: "", top: "", bottom: "" });
  const isFraction = question.type === "fraction";
  const [field, setField] = useState<Field>(firstField(question));
  // The whole-number box is there from the start wherever a whole number can be (part of) the
  // answer: 3 1/5 + 1 4/5 is 5. Every question of such a kind has it, so it gives nothing away.
  const order: Field[] = question.allowWhole ? ["whole", "top", "bottom"] : ["top", "bottom"];
  const nextField = order[order.indexOf(field) + 1];
  const pad = fractionPadFor(language);
  const typeAFraction = question.allowWhole ? pad.which : dx.typeAFraction;

  /** Stage 49a: show the next help step, with a fresh answer area. */
  function openHelp(h: DxHelpView) {
    setHelp(h);
    setShowHint(false);
    setValues({ whole: "", top: "", bottom: "" });
    const q = h.step === "twin" ? h.twin : own;
    setField(firstField(q));
    setQuestion(q);
  }

  function handleHelp(r: DxHelpResult) {
    if (!r.ok) {
      if (r.reason === "not_a_number") setMessage(t.typeANumber);
      else if (r.reason === "not_a_fraction") setMessage(typeAFraction);
      else refresh();
      return;
    }
    if (r.outcome === "twin" && r.help) {
      playTryAgain();
      openHelp(r.help);
      return;
    }
    setHelp(null);
    setHelpDone({ outcome: r.outcome, explained: r.explained, finished: r.finished });
    if (r.outcome === "got_it" || r.outcome === "twin_right") playRight();
    else if (r.outcome !== "shown") playTryAgain();
  }

  /** Decision 271: a reason chosen, or Skip (null). Saved or not, the check-up carries on. */
  function chooseReason(code: ReasonCode | null) {
    if (pending || reasonGiven) return;
    setReasonGiven(code ? "chosen" : "skipped");
    sending(async () => {
      await reasonAction({ sessionId, index, code }).catch((e) => {
        if (!connectionLost(e)) throw e;
      });
    });
  }

  /** "Show me the answer": the help ends at once. */
  function giveUp() {
    if (pending || !help) return;
    const resend = lost;
    sending(async () => {
      handleHelp(await helpAction({ sessionId, index, step: help.step, gaveUp: true, resend }));
    });
  }

  function send(answer: string, notSure = false) {
    if (pending || done || helpDone) return;
    setMessage(null);
    const resend = lost;
    sending(async () => {
      if (help) {
        handleHelp(await helpAction({ sessionId, index, step: help.step, answer, resend }));
        return;
      }
      const r = await answerAction({
        sessionId,
        index,
        answer,
        notSure,
        hintShown: showHint,
        resend,
      });
      if (r.ok && r.help) {
        // Not quite: help, then another try (Stage 49a). The answer stays a secret for now.
        playTryAgain();
        openHelp(r.help);
      } else if (r.ok) {
        setDone({ ...r, notSure });
        if (r.feedback) {
          if (r.feedback.correct) playRight();
          else playTryAgain();
        }
      } else if (r.reason === "not_a_number") setMessage(t.typeANumber);
      else if (r.reason === "not_a_fraction") setMessage(typeAFraction);
      else refresh();
    });
  }

  function pressKey(key: string) {
    setMessage(null);
    setValues((v) => {
      const cur = v[field];
      const next =
        key === "delete" ? cur.slice(0, -1) : cur.length < padRoom(question.type) ? cur + key : cur;
      return { ...v, [field]: next };
    });
  }

  function fractionAnswer() {
    const { whole, top, bottom } = values;
    if (!top && !bottom) return whole;
    const f = `${top}/${bottom}`;
    return whole ? `${whole} ${f}` : f;
  }

  const practice = props.showFeedback ?? (kind === "guided" || kind === "independent");
  const answering = !done && !helpDone && !explaining;
  const ruledOut = help?.step === "again" ? help.ruledOut : [];
  const h = m.help;
  const helpRight = helpDone?.outcome === "got_it" || helpDone?.outcome === "twin_right";
  // FD-0077: an "on my own" step that gave a hint or help says so: this answer is now supported.
  // Looks only; what is recorded is decided on the server (hintShown, the help steps).
  const supported = showsSupported(look?.tone, {
    hint: showHint,
    help: help !== null,
    helpEnded: helpDone !== null,
  });
  /** Why, after the answer. Calm: never the answer a second time. */
  const how = (e: { correctAnswer: string; workedStep: string }) =>
    look ? workedSteps(e.workedStep, e.correctAnswer) : [e.workedStep];
  const canSend =
    question.type === "fraction"
      ? values.top !== "" || values.bottom !== "" || values.whole !== ""
      : values.whole !== "";

  const checkButton = (
    <button
      type="submit"
      disabled={pending || !canSend}
      className={`${look?.check ?? BTN_CHECK} ${question.type === "fraction" ? "!px-2 !text-lg !leading-tight" : ""}`}
    >
      {question.type !== "fraction" && (
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#21a03a]">
          <Check className="h-6 w-6" />
        </span>
      )}
      {t.checkAnswer}
    </button>
  );

  return (
    <div className="flex w-full flex-col items-center gap-4">
      {/* Calm: the page says "Question 2 of 5" at the top, and nothing else counts. */}
      {look ? null : total === null ? (
        <div className="flex w-full items-center justify-between gap-2">
          <Chip className="text-brand-teal bg-[#dcefe9]">{t.grade(grade)}</Chip>
          {kind === "checkup" && (
            <p className="text-lg font-bold text-zinc-600">
              {questionCalmFor(language).question(index + 1)}
            </p>
          )}
          {xp !== null && <XpBadge xp={xp} label={`${xp} XP`} />}
        </div>
      ) : (
        <StatusRow
          grade={t.grade(grade)}
          done={index + (done || helpDone ? 1 : 0)}
          total={total}
          text={t.questionOf(index + 1, total)}
          label={t.progress}
          xp={xp ?? undefined}
        />
      )}
      {supported && (
        <ModeTag tone="help" testId="now-supported">
          {homeMessagesFor(language).withHelpNow}
        </ModeTag>
      )}

      {/* Stage 49a: before a twin, the first question explained. */}
      {!look && help?.step === "twin" && answering && (
        <div
          data-testid="help-explained"
          className={`w-full rounded-[24px] bg-white p-4 text-left text-xl text-zinc-900 ring-2 ring-[#8b80e8]/60 ${SOFT_SHADOW}`}
        >
          <p className="text-2xl font-extrabold text-[#2d2670]">{h.hereIsHow}</p>
          <p className="mt-2 font-bold" data-testid="right-answer">
            {t.rightAnswerWas} <FractionText text={help.first.correctAnswer} />
          </p>
          {help.first.mixUp && (
            <p className="mt-2 flex items-start gap-2 rounded-2xl bg-[#fff1d6] p-3 font-semibold">
              <BulbIcon className="h-7 w-7 shrink-0" />
              <span>
                {dx.mixUpTitle} <FractionText text={help.first.mixUp} />
              </span>
            </p>
          )}
          <p className="mt-2">
            <FractionText text={help.first.workedStep} />
          </p>
          <p className="mt-4 text-2xl font-extrabold text-[#16756e]" data-testid="now-you">
            {h.nowYou}
          </p>
        </div>
      )}

      {look ? (
        // Calm: the question on a still taped note, the child's own buddy beside it.
        <div className={look.question}>
          <p ref={start} tabIndex={-1} className={look.questionText} data-testid="prompt">
            <FractionText text={question.prompt} />
          </p>
          {look.teacher && <div className="shrink-0">{look.teacher}</div>}
        </div>
      ) : (
        <HelperBubble big testId="prompt">
          <FractionText text={question.prompt} />
        </HelperBubble>
      )}

      {question.visual &&
        (look ? (
          <div className={look.board} data-testid="question-board">
            <Visual visual={question.visual} language={language} />
          </div>
        ) : (
          <Visual visual={question.visual} language={language} />
        ))}

      {explaining && (
        <ExplainFirst
          answer={explaining.correctAnswer}
          workedStep={explaining.workedStep}
          mixUp={explaining.mixUp && `${dx.mixUpTitle} ${explaining.mixUp}`}
          language={language}
          onReady={() => setReady(true)}
        />
      )}

      {/* Stage 49a: not quite. What the mix-up was (or a hint), then the same question again. */}
      {help?.step === "again" && answering && (
        <div
          role="status"
          data-testid="help-again"
          ref={look ? startHere : undefined}
          tabIndex={-1}
          className="w-full scroll-mt-32 rounded-[22px] bg-[#fff8e1] p-4 text-center text-xl font-semibold text-[#5c4300] ring-2 ring-[#ffc83d]"
        >
          <p className="text-2xl font-extrabold">{h.notQuite}</p>
          {help.given && (
            <p className="mt-1">
              <FractionText text={h.youSaid(help.given)} />
            </p>
          )}
          <p data-testid="hint" className="mt-2 flex items-start justify-center gap-2 text-left">
            <BulbIcon className="h-8 w-8 shrink-0" />
            <span>
              <FractionText text={help.hint} />
            </span>
          </p>
        </div>
      )}

      {answering && question.hint && help?.step !== "again" && (
        <div className="w-full">
          {showHint ? (
            <p
              ref={look ? intoView : undefined}
              className="flex scroll-my-4 items-start gap-2 rounded-[22px] bg-[#efedfd] p-3 text-left text-xl text-[#3d3480] ring-1 ring-[#8b80e8]/40"
              data-testid="hint"
            >
              <BulbIcon className="h-8 w-8 shrink-0" />
              <span>
                <FractionText text={question.hint} />
              </span>
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className={
                look
                  ? `${look.help} mx-auto`
                  : "mx-auto flex min-h-12 items-center gap-2 rounded-full bg-[#e4e0fb] pr-4 pl-3 text-xl font-extrabold text-[#2d2670] ring-2 ring-[#8b80e8]/60 transition active:scale-95"
              }
            >
              <BulbIcon className="h-8 w-8" /> {t.needHint}
              {!look && <Chevron className="h-5 w-5" />}
            </button>
          )}
        </div>
      )}

      {answering && question.type === "multiple_choice" && (
        <div
          className={`grid w-full gap-3 ${
            question.choices?.every((c) => c.label.length <= 7) ? "grid-cols-2" : "grid-cols-1"
          }`}
          data-testid="choices"
        >
          {question.choices?.map((c) => {
            // Stage 49a: the choice already tried is greyed out for the second try.
            const tried = ruledOut.includes(c.key);
            return (
              <button
                key={c.key}
                type="button"
                disabled={pending || tried}
                data-tried={tried || undefined}
                onClick={() => send(c.key)}
                className={`${look ? `${look.choice} text-2xl` : CHOICE} ${tried ? "line-through opacity-40" : ""}`}
              >
                <FractionText text={c.label} />
                {tried && <span className="sr-only"> ({h.alreadyTried})</span>}
              </button>
            );
          })}
        </div>
      )}

      {answering && question.type !== "multiple_choice" && (
        <form
          className="flex w-full flex-col items-center gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(question.type === "fraction" ? fractionAnswer() : values.whole);
          }}
        >
          {question.type === "fraction" ? (
            <div className="flex w-full items-center justify-center gap-3">
              <div className="flex items-center gap-3" data-testid="fraction-input">
                {question.allowWhole && (
                  <Box
                    label={pad.whole}
                    value={values.whole}
                    active={field === "whole"}
                    onSelect={() => setField("whole")}
                  />
                )}
                <div className="flex flex-col items-center gap-1.5">
                  <Box
                    label={dx.topBox}
                    value={values.top}
                    active={field === "top"}
                    onSelect={() => setField("top")}
                  />
                  <div className="h-1.5 w-24 rounded-full bg-[#1b2540]" aria-hidden />
                  <Box
                    label={dx.bottomBox}
                    value={values.bottom}
                    active={field === "bottom"}
                    onSelect={() => setField("bottom")}
                  />
                </div>
              </div>
              {/* Beside the boxes: on a small phone it stays on the screen with the keys. */}
              <div className="min-w-0 flex-1">{checkButton}</div>
            </div>
          ) : (
            <p
              className="ring-brand-teal min-h-16 w-full rounded-[20px] bg-white text-center text-4xl leading-[4rem] font-extrabold ring-4"
              data-testid="typed"
              aria-live="polite"
            >
              {values.whole || <span className="text-zinc-300">?</span>}
            </p>
          )}
          <NumberPad
            onKey={pressKey}
            deleteLabel={t.deleteKey}
            next={
              isFraction
                ? {
                    label: dx.nextBox,
                    disabled: !nextField,
                    onPress: () => nextField && setField(nextField),
                  }
                : undefined
            }
          />
          {question.type !== "fraction" && checkButton}
          {!help && (
            <button
              type="button"
              disabled={pending}
              onClick={() => send("?", true)}
              className={look?.help ?? BTN_QUIET}
            >
              {dx.notSure}
            </button>
          )}
        </form>
      )}

      {answering && !help && question.type === "multiple_choice" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => send("?", true)}
          className={look?.help ?? BTN_QUIET}
        >
          {dx.notSure}
        </button>
      )}

      {answering && props.aside}

      {help && answering && (
        <button
          type="button"
          onClick={giveUp}
          disabled={pending}
          data-testid="show-answer"
          className="min-h-12 rounded-full px-4 text-lg font-bold text-[#2d2670] underline underline-offset-4 disabled:opacity-60"
        >
          {h.showAnswer}
        </button>
      )}

      {message && (
        <p role="alert" className="text-xl font-semibold text-red-800">
          {message}
        </p>
      )}

      {done && (
        <div className="flex w-full flex-col gap-4" role="status">
          {practice && done.feedback ? (
            <div
              data-result={done.feedback.correct ? "right" : "wrong"}
              className={`rounded-[24px] bg-white p-4 text-left text-xl text-zinc-900 ring-2 ${SOFT_SHADOW} ${
                done.feedback.correct ? "ring-green-500" : "ring-brand-coral"
              }`}
            >
              <p className="flex items-center gap-2 text-2xl font-extrabold">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${
                    done.feedback.correct ? "bg-green-500" : "bg-brand-coral"
                  }`}
                  aria-hidden
                >
                  {done.feedback.correct ? <Check className="h-6 w-6" /> : "!"}
                </span>
                <span>
                  {done.feedback.correct
                    ? t.praise[index % t.praise.length]
                    : `${t.encourage[index % t.encourage.length]} ${t.theAnswerIs(done.feedback.correctAnswer)}`}
                </span>
              </p>
              {done.feedback.mixUp && (
                <p
                  className="mt-3 flex items-start gap-2 rounded-2xl bg-[#fff1d6] p-3 font-semibold"
                  data-testid="mix-up"
                >
                  <BulbIcon className="h-7 w-7 shrink-0" />
                  <span>
                    {dx.mixUpTitle} <FractionText text={done.feedback.mixUp} />
                  </span>
                </p>
              )}
              {how(done.feedback).map((s, i) => (
                <p key={i} className="mt-2">
                  <FractionText text={s} />
                </p>
              ))}
            </div>
          ) : done.reasonAsk && !reasonGiven ? null : (
            <p
              className={`rounded-[24px] bg-white p-4 text-2xl font-bold ring-1 ring-black/5 ${SOFT_SHADOW}`}
              data-result="saved"
            >
              {done.notSure ? dx.savedNotSure : done.finished ? w.lastSaved : dx.saved}
            </p>
          )}
          {/* One question on one phone screen: short answers in two columns (reason-short.ts). */}
          {done.reasonAsk && !reasonGiven ? (
            <div
              data-testid="reason-ask"
              className={`grid w-full grid-cols-2 gap-3 rounded-[24px] bg-[#efedfd] p-4 ring-2 ring-[#8b80e8]/60 ${SOFT_SHADOW}`}
            >
              <p className="col-span-2 text-2xl font-extrabold text-[#2d2670]">{why.title}</p>
              {done.reasonAsk.choices.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  disabled={pending}
                  data-reason={c.code}
                  onClick={() => chooseReason(c.code)}
                  className={`${look?.choice ?? CHOICE} min-h-14 px-3 text-left text-lg leading-tight`}
                >
                  {shortReason(language, c)}
                </button>
              ))}
              <button
                type="button"
                disabled={pending}
                data-testid="reason-skip"
                onClick={() => chooseReason(null)}
                className={`${BTN_QUIET} min-h-14`}
              >
                {why.skip}
              </button>
            </div>
          ) : (
            <>
              {reasonGiven === "chosen" && (
                <p
                  className="text-center text-xl font-bold text-[#2d2670]"
                  data-testid="reason-thanks"
                >
                  {why.thanks}
                </p>
              )}
              <button
                type="button"
                autoFocus
                onClick={refresh}
                className={look?.next ?? BTN_PRIMARY}
              >
                {/* No results follow a check-up, so none are promised. */}
                {done.finished ? (kind === "checkup" ? w.finish : t.seeResults) : t.next}
              </button>
            </>
          )}
        </div>
      )}
      {helpDone && (
        <div className="flex w-full flex-col gap-4" role="status">
          <div
            data-result={helpRight ? "right" : "wrong"}
            data-outcome={helpDone.outcome}
            className={`rounded-[24px] bg-white p-4 text-left text-xl text-zinc-900 ring-2 ${SOFT_SHADOW} ${
              helpRight ? "ring-green-500" : "ring-brand-coral"
            }`}
          >
            <p className="flex items-center gap-2 text-2xl font-extrabold">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${
                  helpRight ? "bg-green-500" : "bg-brand-coral"
                }`}
                aria-hidden
              >
                {helpRight ? <Check className="h-6 w-6" /> : "!"}
              </span>
              <span>
                {helpDone.outcome === "got_it"
                  ? h.gotIt
                  : helpDone.outcome === "twin_right"
                    ? h.twinRight
                    : helpDone.outcome === "shown"
                      ? h.shown
                      : helpEndMessagesFor(language).stillNotRight}
              </span>
            </p>
            {!helpRight && (
              <p className="mt-2 font-bold" data-testid="right-answer">
                {t.rightAnswerWas} <FractionText text={helpDone.explained.correctAnswer} />
              </p>
            )}
            {helpDone.explained.mixUp && (
              <p
                className="mt-3 flex items-start gap-2 rounded-2xl bg-[#fff1d6] p-3 font-semibold"
                data-testid="mix-up"
              >
                <BulbIcon className="h-7 w-7 shrink-0" />
                <span>
                  {dx.mixUpTitle} <FractionText text={helpDone.explained.mixUp} />
                </span>
              </p>
            )}
            {how(helpDone.explained).map((s, i) => (
              <p key={i} className="mt-2">
                <FractionText text={s} />
              </p>
            ))}
          </div>
          <button type="button" autoFocus onClick={refresh} className={look?.next ?? BTN_PRIMARY}>
            {helpDone.finished ? t.seeResults : t.next}
          </button>
        </div>
      )}
      {/* Calm: only said when an answer could not be sent (AnswerWait). */}
      {!look && <SavedNote text={t.progressSaved} />}
      <AnswerWait pending={pending} lost={answering && lost} language={language} />
    </div>
  );
}

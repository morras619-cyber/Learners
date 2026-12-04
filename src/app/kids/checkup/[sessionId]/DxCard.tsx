"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { playRight, playTryAgain } from "@/components/kids/sounds";
import { messagesFor } from "@/i18n";
import type { DxAnswerResult, DxKind, DxScreenQuestion } from "@/diagnosis/checkup";
import { dxAnswerAction } from "../actions";
import { Visual } from "@/components/kids/Visual";
import { keepMixedTogether } from "@/diagnosis/fractions";

type Props = {
  sessionId: string;
  kind: DxKind;
  index: number;
  total: number;
  question: DxScreenQuestion;
  language: string;
};

type Done = Extract<DxAnswerResult, { ok: true }> & { notSure: boolean };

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
      className={`flex min-h-14 w-24 items-center justify-center rounded-2xl text-4xl font-bold ${
        active ? "border-4 border-blue-600 bg-blue-50" : "border-2 border-zinc-400 bg-white"
      }`}
    >
      {value}
      {active && <span className="ml-0.5 h-9 w-1 animate-pulse bg-blue-600" aria-hidden />}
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
  const keys = ["1", "2", "3", "delete", "4", "5", "6", "0", "7", "8", "9"];
  return (
    <div className="grid w-full grid-cols-4 gap-2" data-testid="number-pad">
      {keys.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => onKey(k)}
          aria-label={k === "delete" ? deleteLabel : k}
          className={`min-h-12 rounded-2xl text-3xl font-bold active:scale-95 ${
            k === "delete" ? "bg-zinc-200" : "bg-blue-100 text-blue-950"
          }`}
        >
          {k === "delete" ? "⌫" : k}
        </button>
      ))}
      {next && (
        <button
          type="button"
          onClick={next.onPress}
          disabled={next.disabled}
          aria-label={next.label}
          className="min-h-12 rounded-2xl bg-blue-600 text-3xl font-bold text-white active:scale-95 disabled:bg-zinc-200 disabled:text-zinc-400"
        >
          ⬇
        </button>
      )}
    </div>
  );
}

type Field = "whole" | "top" | "bottom";

/**
 * A check-up or practice question. In a check-up or "show what you learnt" the child is never
 * told right or wrong (we are finding out, not marking); in practice they see the worked step.
 */
export function DxCard({ sessionId, kind, index, total, question, language }: Props) {
  const m = messagesFor(language);
  const t = m.kids;
  const dx = m.dx.ui;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [values, setValues] = useState<Record<Field, string>>({ whole: "", top: "", bottom: "" });
  const isFraction = question.type === "fraction";
  const [field, setField] = useState<Field>(isFraction ? "top" : "whole");
  // The whole-number box (as in 2 3/4) is shown only when the child asks for it.
  const [showWhole, setShowWhole] = useState(false);
  const order: Field[] = showWhole ? ["whole", "top", "bottom"] : ["top", "bottom"];
  const nextField = order[order.indexOf(field) + 1];

  function toggleWhole() {
    if (showWhole) {
      setValues((v) => ({ ...v, whole: "" }));
      if (field === "whole") setField("top");
    } else setField("whole");
    setShowWhole(!showWhole);
  }

  function send(answer: string, notSure = false) {
    if (pending || done) return;
    setMessage(null);
    startTransition(async () => {
      const r = await dxAnswerAction({ sessionId, index, answer, notSure });
      if (r.ok) {
        setDone({ ...r, notSure });
        if (r.feedback) {
          if (r.feedback.correct) playRight();
          else playTryAgain();
        }
      } else if (r.reason === "not_a_number") setMessage(t.typeANumber);
      else if (r.reason === "not_a_fraction") setMessage(dx.typeAFraction);
      else router.refresh();
    });
  }

  function pressKey(key: string) {
    setMessage(null);
    setValues((v) => {
      const cur = v[field];
      const next = key === "delete" ? cur.slice(0, -1) : cur.length < 4 ? cur + key : cur;
      return { ...v, [field]: next };
    });
  }

  function fractionAnswer() {
    const { whole, top, bottom } = values;
    if (!top && !bottom) return whole;
    const f = `${top}/${bottom}`;
    return whole ? `${whole} ${f}` : f;
  }

  const practice = kind === "guided" || kind === "independent";
  const canSend =
    question.type === "fraction"
      ? values.top !== "" || values.bottom !== "" || values.whole !== ""
      : values.whole !== "";

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="flex w-full items-center gap-3">
        <p className="shrink-0 text-base text-zinc-700">{t.questionOf(index + 1, total)}</p>
        <div
          className="h-3 flex-1 overflow-hidden rounded-full bg-zinc-200"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={index}
          aria-label={t.progress}
        >
          <div
            className="h-full bg-teal-500 transition-all"
            style={{ width: `${((index + (done ? 1 : 0)) / total) * 100}%` }}
          />
        </div>
      </div>

      <p className="text-3xl font-bold whitespace-pre-line" data-testid="prompt">
        {keepMixedTogether(question.prompt)}
      </p>

      {question.visual && <Visual visual={question.visual} language={language} />}

      {!done && question.hint && (
        <div className="w-full">
          {showHint ? (
            <p className="rounded-2xl bg-violet-50 p-3 text-xl text-violet-950" data-testid="hint">
              <span aria-hidden>💡</span> {question.hint}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className="min-h-12 rounded-full border-4 border-violet-300 bg-violet-50 px-4 text-xl font-bold text-violet-900"
            >
              <span aria-hidden>💡</span> {dx.hint}
            </button>
          )}
        </div>
      )}

      {!done && question.type === "multiple_choice" && (
        <div className="grid w-full grid-cols-1 gap-3" data-testid="choices">
          {question.choices?.map((c) => (
            <button
              key={c.key}
              type="button"
              disabled={pending}
              onClick={() => send(c.key)}
              className="min-h-16 rounded-2xl border-4 border-blue-300 bg-blue-50 p-2 text-2xl font-bold active:scale-95 disabled:opacity-50"
            >
              {keepMixedTogether(c.label)}
            </button>
          ))}
        </div>
      )}

      {!done && question.type !== "multiple_choice" && (
        <form
          className="flex w-full flex-col items-center gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(question.type === "fraction" ? fractionAnswer() : values.whole);
          }}
        >
          {question.type === "fraction" ? (
            <>
              <p className="text-base text-zinc-700">{dx.fractionHelp}</p>
              <div className="flex items-center gap-3" data-testid="fraction-input">
                {showWhole ? (
                  <div className="flex flex-col items-center gap-1">
                    <Box
                      label={dx.wholeBox}
                      value={values.whole}
                      active={field === "whole"}
                      onSelect={() => setField("whole")}
                    />
                    <button
                      type="button"
                      onClick={toggleWhole}
                      className="min-h-12 px-2 text-base font-semibold text-blue-800 underline"
                    >
                      {dx.removeWhole}
                    </button>
                  </div>
                ) : (
                  question.allowWhole && (
                    <button
                      type="button"
                      onClick={toggleWhole}
                      className="min-h-14 w-24 rounded-2xl border-2 border-dashed border-blue-400 px-1 text-base leading-tight font-semibold text-blue-800"
                    >
                      {dx.addWhole}
                    </button>
                  )
                )}
                <div className="flex flex-col items-center gap-1">
                  <Box
                    label={dx.topBox}
                    value={values.top}
                    active={field === "top"}
                    onSelect={() => setField("top")}
                  />
                  <div className="h-1 w-24 rounded bg-zinc-800" aria-hidden />
                  <Box
                    label={dx.bottomBox}
                    value={values.bottom}
                    active={field === "bottom"}
                    onSelect={() => setField("bottom")}
                  />
                </div>
              </div>
            </>
          ) : (
            <p
              className="min-h-14 w-full rounded-2xl border-4 border-zinc-400 text-center text-4xl font-bold"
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
          <div className="grid w-full grid-cols-2 gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => send("?", true)}
              className="min-h-14 rounded-2xl border-4 border-zinc-300 px-1 text-lg leading-tight font-bold disabled:opacity-50"
            >
              {dx.notSure}
            </button>
            <button
              type="submit"
              disabled={pending || !canSend}
              className="min-h-14 rounded-2xl bg-green-600 text-2xl font-bold text-white disabled:opacity-50"
            >
              {t.check}
            </button>
          </div>
        </form>
      )}

      {!done && question.type === "multiple_choice" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => send("?", true)}
          className="min-h-14 w-full rounded-2xl border-4 border-zinc-300 text-xl font-bold disabled:opacity-50"
        >
          {dx.notSure}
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
              className={`rounded-2xl p-4 text-left text-xl ${
                done.feedback.correct
                  ? "bg-green-100 text-green-950"
                  : "bg-amber-100 text-amber-950"
              }`}
            >
              <p className="text-2xl font-bold">
                {done.feedback.correct
                  ? `✅ ${t.praise[index % t.praise.length]}`
                  : `${t.encourage[index % t.encourage.length]} ${t.theAnswerIs(done.feedback.correctAnswer)}`}
              </p>
              {done.feedback.mixUp && (
                <p className="mt-2 font-semibold" data-testid="mix-up">
                  💡 {dx.mixUpTitle} {keepMixedTogether(done.feedback.mixUp)}
                </p>
              )}
              <p className="mt-2">{keepMixedTogether(done.feedback.workedStep)}</p>
            </div>
          ) : (
            <p className="rounded-2xl bg-teal-50 p-4 text-2xl font-bold" data-result="saved">
              {done.notSure ? dx.savedNotSure : dx.saved}
            </p>
          )}
          <button
            type="button"
            autoFocus
            onClick={() => router.refresh()}
            className="min-h-16 rounded-2xl bg-blue-700 text-2xl font-bold text-white"
          >
            {done.finished ? t.seeResults : t.next}
          </button>
        </div>
      )}
    </div>
  );
}

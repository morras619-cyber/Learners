"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnswerWait, useSend } from "@/components/kids/AnswerWait";
import { ChoiceText } from "@/components/kids/ChoiceText";
import { useNewQuestion } from "@/components/kids/into-view";
import { calmChoices, choiceColumns } from "@/components/kids/choice-columns";
import { Check } from "@/components/kids/icons";
import { BTN_CHECK, CHOICE, FractionText, HelperBubble, StatusRow } from "@/components/kids/ui";
import { usePracticeLook } from "@/components/kids/practice-look";
import { Visual } from "@/components/kids/Visual";
import { useQuestionLook } from "@/components/sketch/QuestionLook";
import { messagesFor } from "@/i18n";
import type { Visual as VisualData } from "@/practice/visuals";
import type { TapView } from "@/questions/formats";
import type { WrittenView } from "@/questions/written";
import { NumberPad } from "../../practice/[sessionId]/QuestionCard";
import { TapAnswer } from "../../practice/[sessionId]/TapAnswer";
import { testAnswerAction } from "../actions";

type Props = {
  testId: string;
  index: number;
  /** Which screen of the test this is: goes back with the answer. */
  screen: number;
  total: number;
  type: "numeric" | "multiple_choice" | "tap" | "written";
  prompt: string;
  tap: TapView | null;
  /** Written answers (Stage 46): typed, or on paper. */
  written: WrittenView | null;
  choices?: string[];
  visual: VisualData | null;
  language: string;
  grade: number;
};

/**
 * One question of a practice test. Like the real test: no hints, no "right" or "wrong" until
 * the end. The answer is sent and the next question comes straight away.
 */
export function TestQuestion(props: Props) {
  const { testId, index, total, type, prompt, choices, visual } = props;
  const m = messagesFor(props.language);
  const t = m.kids;
  const router = useRouter();
  // The calm Sketchbook look with the intelligent homepage switch: only looks change; the
  // buddy stays still and neutral, and nothing hints at an answer (FD-0077, LE4.19).
  const look = useQuestionLook();
  const part = usePracticeLook();
  const start = useNewQuestion(0, !!look && index > 0);
  const story = props.tap?.passage ?? props.written?.passage;
  const [typed, setTyped] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const { pending, lost, send: sending, moveOn } = useSend();
  /** Busy until the next question is here. */
  const refresh = () => moveOn(() => router.refresh());
  const shownAt = useRef<number | null>(null);
  useEffect(() => {
    shownAt.current = performance.now();
  }, []);

  function send(answer: string) {
    if (pending) return;
    setMessage(null);
    sending(async () => {
      const r = await testAnswerAction({
        testId,
        index,
        screen: props.screen,
        answer,
        timeTakenMs: shownAt.current === null ? undefined : performance.now() - shownAt.current,
      });
      if (r.ok) refresh();
      else if (r.reason === "not_a_number") setMessage(t.typeANumber);
      else if (r.reason === "cannot_mark") setMessage(t.finishFirst);
      else if (r.line) setMessage(r.line);
      else if (r.reason in m.test.typed)
        setMessage(m.test.typed[r.reason as keyof typeof m.test.typed]);
      else refresh();
    });
  }

  function pressKey(key: string) {
    setMessage(null);
    setTyped((x) => (key === "delete" ? x.slice(0, -1) : x.length < 7 ? x + key : x));
  }
  const last = index === total - 1;
  const notes = look && calmChoices(choices);

  return (
    <div
      className="flex w-full flex-col items-center gap-3"
      data-format={props.tap?.format ?? props.written?.format}
    >
      {/* Calm: the page says "Question 2 of 5" at the top, and nothing else counts. */}
      {!look && (
        <StatusRow
          grade={t.grade(props.grade)}
          done={index}
          total={total}
          text={t.questionOf(index + 1, total)}
          label={t.progress}
        />
      )}

      {story && (
        <article
          data-testid="passage"
          aria-labelledby="passage-title"
          className={`w-full p-4 text-left text-xl leading-relaxed ${part.passage}`}
        >
          <h2
            id="passage-title"
            ref={story ? start : undefined}
            tabIndex={-1}
            className="mb-2 text-2xl font-extrabold"
          >
            {story.title}
          </h2>
          {story.text.split(/\n\s*\n/).map((para, i) => (
            <p key={i} className="mb-3 whitespace-pre-line last:mb-0">
              {para}
            </p>
          ))}
        </article>
      )}

      {look ? (
        <div className={look.question}>
          <p
            ref={story ? undefined : start}
            tabIndex={-1}
            className={`${look.questionText} ${part.words}`}
            data-testid="prompt"
          >
            {type === "tap" ? <span>{prompt}</span> : <FractionText text={prompt} />}
          </p>
          {look.teacher && <div className="shrink-0">{look.teacher}</div>}
        </div>
      ) : (
        <HelperBubble big testId="prompt">
          {type === "tap" ? <span>{prompt}</span> : <FractionText text={prompt} />}
        </HelperBubble>
      )}

      {visual && <Visual visual={visual} language={props.language} />}

      {props.written && (
        <WrittenAnswer
          view={props.written}
          pending={pending}
          last={last}
          onSend={send}
          onTyping={() => setMessage(null)}
          m={m}
        />
      )}

      {props.tap && <TapAnswer tap={props.tap} pending={pending} onSend={send} t={t} />}

      {type === "numeric" && (
        <form
          className="flex w-full flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(typed);
          }}
        >
          <label htmlFor="answer" className="sr-only">
            {t.yourAnswer}
          </label>
          <input
            id="answer"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            inputMode="none"
            autoComplete="off"
            maxLength={12}
            autoFocus
            placeholder="?"
            className={
              (look && `${look.input} ${part.words}`) ??
              "ring-brand-teal min-h-16 w-full rounded-[20px] bg-white text-center text-4xl font-extrabold ring-4 outline-none placeholder:text-zinc-300"
            }
          />
          <NumberPad onKey={pressKey} deleteLabel={t.deleteKey} />
          <button
            type="submit"
            disabled={pending || typed.trim() === ""}
            className={(look && `${look.check} ${part.act}`) ?? BTN_CHECK}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full bg-white ${look ? "shrink-0 text-[#105b56]" : "text-[#21a03a]"}`}
            >
              <Check className="h-6 w-6" />
            </span>
            {last ? m.test.finish : m.test.next}
          </button>
        </form>
      )}

      {type === "multiple_choice" && (
        <div
          className={`grid w-full gap-3 ${notes?.columns ?? choiceColumns(choices)}`}
          data-testid="choices"
        >
          {choices?.map((c, i) => (
            <button
              key={c}
              type="button"
              disabled={pending}
              onClick={() => send(String(i))}
              className={`${look?.choice ?? CHOICE} ${part.words} ${notes?.words ?? "text-3xl"}`}
            >
              <ChoiceText text={c} />
            </button>
          ))}
        </div>
      )}

      {message && (
        <p role="alert" className="text-xl font-semibold text-red-800">
          {message}
        </p>
      )}
      <AnswerWait pending={pending} lost={lost} language={props.language} />
    </div>
  );
}

/**
 * A written answer (Stage 46): a big text box with the phone's own keyboard (auto-correct and
 * spelling suggestions off, so the phone does not do the spelling), or, for an answer on paper,
 * a card and a "done" button. Nothing is marked here; the server checks the length and the
 * characters again.
 */
function WrittenAnswer({
  view,
  pending,
  last,
  onSend,
  onTyping,
  m,
}: {
  view: WrittenView;
  pending: boolean;
  last: boolean;
  onSend: (answer: string) => void;
  onTyping: () => void;
  m: ReturnType<typeof messagesFor>;
}) {
  const look = useQuestionLook();
  const part = usePracticeLook();
  const [text, setText] = useState("");
  const next = last ? m.test.finish : m.test.next;
  if (view.format === "on_paper") {
    return (
      <div className="flex w-full flex-col gap-3">
        <p
          data-testid="on-paper"
          className={`p-4 text-xl font-semibold ${part.mint ? part.wait : "rounded-[20px] bg-amber-50 text-[#1b2540] ring-1 ring-amber-200"}`}
        >
          {m.test.onPaperNow} ({m.test.worth(view.marks)})
        </p>
        <button
          type="button"
          disabled={pending}
          onClick={() => onSend("")}
          className={(look && `${look.check} ${part.act}`) ?? BTN_CHECK}
        >
          {m.test.wroteOnPaper}
        </button>
      </div>
    );
  }
  const left = view.maxLength - [...text].length;
  const oneLine = view.format === "type_word";
  const common = {
    id: "written-answer",
    value: text,
    onChange: (e: { target: { value: string } }) => {
      onTyping();
      setText(e.target.value);
    },
    maxLength: view.maxLength,
    autoComplete: "off",
    autoCorrect: "off",
    autoCapitalize: "off",
    spellCheck: false,
    lang: view.language === "af" ? "af" : "en",
    "aria-describedby": "letters-left",
    className: `w-full p-4 text-2xl font-semibold ${part.mint ? part.typed : "ring-brand-teal rounded-[20px] bg-white text-[#1b2540] ring-4 outline-none"}`,
  };
  return (
    <form
      className="flex w-full flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSend(text);
      }}
    >
      <label htmlFor="written-answer" className={`text-xl font-bold ${part.words}`}>
        {m.test.yourAnswerHere} ({m.test.worth(view.marks)})
      </label>
      {oneLine ? (
        <input {...common} type="text" className={`${common.className} min-h-16`} />
      ) : (
        <textarea {...common} rows={view.format === "written" ? 4 : 2} />
      )}
      <p
        id="letters-left"
        className={`text-right text-lg ${part.mint ? part.soft : "text-zinc-600"}`}
      >
        {m.test.lettersLeft(Math.max(0, left))}
      </p>
      <button
        type="submit"
        disabled={pending || text.trim() === ""}
        className={(look && `${look.check} ${part.act}`) ?? BTN_CHECK}
      >
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-full bg-white ${look ? "shrink-0 text-[#105b56]" : "text-[#21a03a]"}`}
        >
          <Check className="h-6 w-6" />
        </span>
        {next}
      </button>
    </form>
  );
}

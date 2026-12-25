"use client";

/**
 * The Homework Helper's one screen (LE6): type a sum, say it is the right one, see one like it with
 * other numbers, then work out your own. The right answer is never sent here. Nothing is kept: a
 * reload starts again.
 */
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { Tutor, type TutorBuddy } from "@/components/kids/Tutor";
import { displayTitle } from "@/components/kids/title";
import { FractionText } from "@/components/kids/ui";
import sk from "@/components/sketch/sketch.module.css";
import type { MarkResult, Refusal } from "@/homework/child";
import type { AnswerKind } from "@/homework/help";
import { MAX_INPUT } from "@/homework/read";
import { homeworkMessagesFor, type HomeworkMessages } from "@/i18n/homework";
import { homeworkNextFor, wayOn } from "@/i18n/homework-next";
import type { Step } from "@/practice/tutor";
import {
  answerAction,
  exampleAction,
  freshAction,
  practiceTopicAction,
  readSumAction,
} from "./actions";

/** The signs a phone's number keyboard may not have, for the grades that use them. */
const signsFor = (grade: number, of: string) => [
  "+",
  "−",
  ...(grade >= 2 ? ["×"] : []),
  ...(grade >= 3 ? ["÷"] : []),
  ...(grade >= 4 ? ["/", ` ${of} `] : []),
  ...(grade >= 6 ? ["%", ","] : []),
];

const refusal = (why: Refusal, h: HomeworkMessages) =>
  why === "later_grade"
    ? h.laterGrade
    : why === "check_open"
      ? h.checkOpen
      : why === "in_practice"
        ? h.inPractice
        : h.problem[why];

type Marked = Extract<MarkResult, { ok: true }>;
type Example = { prompt: string; steps: Step[] };

export function HomeworkDesk({
  language,
  grade,
  buddy,
}: {
  language: string;
  grade: number;
  buddy: TutorBuddy;
}) {
  const h = homeworkMessagesFor(language);
  const n = homeworkNextFor(language);
  const [text, setText] = useState("");
  const [sorry, setSorry] = useState<string | null>(null);
  /** Where the child can go when the app cannot help with this sum. */
  const [way, setWay] = useState<ReturnType<typeof wayOn>>(null);
  /** A fresh sum, tried without an example first (LE6.17). Never kept, never counted. */
  const [alone, setAlone] = useState(false);
  const [noFresh, setNoFresh] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  /** The sum as the app read it, waiting for the child's yes. */
  const [read, setRead] = useState<{ shown: string; answer: AnswerKind } | null>(null);
  const [helping, setHelping] = useState(false);
  const [example, setExample] = useState<Example | null>(null);
  const [parts, setParts] = useState(["", "", ""]);
  const [marked, setMarked] = useState<Marked | null>(null);
  const [tries, setTries] = useState(0);
  const [topic, setTopic] = useState<{ id: string; title: string } | null>(null);
  const [busy, start] = useTransition();
  const box = useRef<HTMLInputElement>(null);

  const again = () => {
    setRead(null);
    setHelping(false);
    setExample(null);
    setParts(["", "", ""]);
    setMarked(null);
    setTries(0);
    setTopic(null);
    setSorry(null);
    setWay(null);
    setAlone(false);
    setNoFresh(false);
  };
  const refused = (why: Refusal) => {
    again();
    setSorry(refusal(why, h));
    setWay(wayOn(why, n));
  };
  const sign = (s: string) => {
    const el = box.current;
    const [from, to] = [el?.selectionStart ?? text.length, el?.selectionEnd ?? text.length];
    setText((text.slice(0, from) + s + text.slice(to)).slice(0, MAX_INPUT));
    setSorry(null);
    setWay(null);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(from + s.length, from + s.length);
    });
  };
  const look = () =>
    start(async () => {
      setSorry(null);
      const r = await readSumAction(text);
      if (r.ok) setRead({ shown: r.shown, answer: r.answer });
      else refused(r.why);
    });
  const show = () =>
    start(async () => {
      const r = await exampleAction(text);
      if (!r.ok) return refused(r.why);
      setHelping(true);
      setAlone(false);
      setSeen((s) => [...s, r.prompt].slice(-50));
      setExample({ prompt: r.prompt, steps: r.steps });
      if (!topic) setTopic(await practiceTopicAction(text));
    });
  const tryNew = () =>
    start(async () => {
      const r = await freshAction({ sum: text, seen: [...seen, read!.shown].slice(-50) });
      if (!r) return setNoFresh(true);
      if (!r.ok) return refused(r.why);
      setText(r.sum);
      setSeen((s) => [...s, r.shown].slice(-50));
      setRead({ shown: r.shown, answer: r.answer });
      setParts(["", "", ""]);
      setMarked(null);
      setTries(0);
      setAlone(true);
    });

  const [a, b, c] = parts.map((p) => p.trim());
  const answer =
    read?.answer === "fraction"
      ? [a, b || c ? `${b}/${c}` : ""].filter(Boolean).join(" ")
      : read?.answer === "remainder"
        ? b
          ? `${a} r ${b}`
          : a
        : a;
  const check = () =>
    start(async () => {
      const r = await answerAction({ sum: text, answer, tries });
      if (!r.ok) return refused(r.why);
      setMarked(r);
      if (r.status === "wrong") setTries(tries + 1);
    });
  const finished = marked?.status === "right" || (marked?.status === "wrong" && marked.last);

  const field = (i: number, label: string, size = "") => (
    <label className={`flex flex-col gap-1 text-base font-bold ${size}`}>
      {label}
      <input
        className={sk.answerInput}
        inputMode={read?.answer === "decimal" ? "decimal" : "numeric"}
        autoComplete="off"
        maxLength={11}
        value={parts[i]}
        onChange={(e) => {
          setParts(parts.map((p, k) => (k === i ? e.target.value : p)));
          setMarked(null);
        }}
      />
    </label>
  );

  if (!read)
    return (
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          look();
        }}
      >
        <label className="flex flex-col gap-2 text-xl font-bold">
          {h.ask}
          <input
            ref={box}
            className={sk.answerInput}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            inputMode="decimal"
            maxLength={MAX_INPUT}
            value={text}
            aria-describedby={sorry ? "homework-sorry" : undefined}
            onChange={(e) => {
              setText(e.target.value);
              setSorry(null);
              setWay(null);
            }}
          />
        </label>
        <div role="group" aria-label={h.extraKeys} className="grid grid-cols-4 gap-2">
          {signsFor(grade, h.of).map((s) => (
            <button key={s} type="button" className={sk.key} onClick={() => sign(s)}>
              {s.trim()}
            </button>
          ))}
        </div>
        <p
          id="homework-sorry"
          role="status"
          className={sorry ? `${sk.card} text-lg font-bold` : ""}
          data-testid="homework-message"
        >
          {sorry}
        </p>
        {way && (
          <div className="flex flex-col gap-2" data-testid="homework-way-on">
            <p className="text-base font-semibold">{n.wayOn}</p>
            <Link className={sk.other} href={way.href}>
              {way.say}
            </Link>
          </div>
        )}
        <button type="submit" className={sk.check} disabled={busy}>
          {h.read}
        </button>
      </form>
    );

  if (!helping)
    return (
      <section aria-labelledby="is-this" className="flex flex-col gap-4">
        <h2 id="is-this" className="text-xl font-bold">
          {h.isThis}
        </h2>
        <p className={`${sk.card} text-center text-4xl font-black`} data-testid="homework-sum">
          <FractionText text={read.shown} />
        </p>
        <div className={sk.choices}>
          <button type="button" className={sk.go} onClick={show} disabled={busy}>
            {h.yes}
          </button>
          <button type="button" className={sk.other} onClick={again} disabled={busy}>
            {h.no}
          </button>
        </div>
      </section>
    );

  return (
    <section aria-labelledby="your-turn" className="flex flex-col gap-4">
      <h2 id="your-turn" className="text-xl font-bold">
        {alone ? n.alone : h.yourTurn}
      </h2>
      <p className={`${sk.card} text-center text-4xl font-black`} data-testid="homework-sum">
        <FractionText text={read.shown} />
      </p>
      {!finished && (
        <>
          <p className="text-base font-semibold">{alone ? n.aloneNote : h.exampleWhy}</p>
          {/* Alone first; help is there again as soon as the child has had a try. */}
          {(!alone || tries > 0) && (
            <button type="button" className={sk.other} onClick={show} disabled={busy}>
              {alone ? n.showOne : h.showAnother}
            </button>
          )}
        </>
      )}
      {!finished && (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            check();
          }}
        >
          {read.answer === "fraction" ? (
            <div className="grid grid-cols-3 gap-2">
              {field(0, h.whole)}
              {field(1, h.top)}
              {field(2, h.bottom)}
            </div>
          ) : read.answer === "remainder" ? (
            <div className="grid grid-cols-2 gap-2">
              {field(0, h.answer)}
              {field(1, h.leftOver)}
            </div>
          ) : (
            field(0, h.answer)
          )}
          <button type="submit" className={sk.check} disabled={busy || answer === ""}>
            {h.check}
          </button>
        </form>
      )}
      <div role="status" data-testid="homework-feedback">
        {marked && (
          <div className={`${sk.card} flex flex-col gap-2 text-lg font-bold`}>
            <p>
              <FractionText text={marked.say} />
            </p>
            {alone && marked.status === "right" && tries === 0 && <p>{n.didAlone}</p>}
            {marked.status === "wrong" && marked.show && (
              <p className="text-2xl whitespace-pre-line">
                <FractionText text={marked.show} />
              </p>
            )}
          </div>
        )}
      </div>
      {finished && (
        <div className={sk.choices}>
          {marked.status === "right" && !alone && !noFresh && (
            <button type="button" className={sk.go} onClick={tryNew} disabled={busy}>
              {n.tryNew}
            </button>
          )}
          <button
            type="button"
            className={marked.status === "right" && !alone && !noFresh ? sk.other : sk.go}
            onClick={() => {
              again();
              setText("");
            }}
          >
            {h.another}
          </button>
          {topic ? (
            <Link className={sk.other} href={`/kids/topics/${topic.id}`}>
              {h.practise}: {displayTitle(topic.title)}
            </Link>
          ) : (
            <Link className={sk.other} href="/kids/subjects/MATH">
              {n.topics}
            </Link>
          )}
        </div>
      )}
      {example && (
        <Tutor
          heading={h.exampleTitle}
          prompt={example.prompt}
          steps={example.steps}
          buddy={buddy}
          language={language}
          onClose={() => setExample(null)}
        />
      )}
    </section>
  );
}

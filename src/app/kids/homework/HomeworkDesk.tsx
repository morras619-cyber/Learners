"use client";

/**
 * The Homework Helper's one screen (LE6): type a sum (or pick its parts), say it is the right one, see one like it with
 * other numbers, then work out your own. The right answer is never sent here. Nothing is kept: a
 * reload starts again. Two sums of one kind that went wrong are noticed here only (visit.ts).
 */
import Link from "next/link";
import { useRef, useState } from "react";
import { AnswerWait, useSend } from "@/components/kids/AnswerWait";
import { Tutor, type TutorBuddy } from "@/components/kids/Tutor";
import { topicNameFor } from "@/i18n/young-topics";
import { FractionText } from "@/components/kids/ui";
import sk from "@/components/sketch/sketch.module.css";
import type { LessonOffer, MarkResult, Refusal } from "@/homework/child";
import { formsFor } from "@/homework/forms";
import type { AnswerKind } from "@/homework/help";
import { MAX_INPUT } from "@/homework/read";
import { signGroups, signsFor } from "@/homework/signs";
import { childPageWordsFor } from "@/i18n/child-pages";
import { gradeGroup } from "@/lib/grade-group";
import { isRepeat, wrongTry, type Visit } from "@/homework/visit";
import { homeworkMessagesFor, type HomeworkMessages } from "@/i18n/homework";
import { homeworkKindsFor } from "@/i18n/homework-kinds";
import { homeworkNextFor, wayOn } from "@/i18n/homework-next";
import type { Step } from "@/practice/tutor";
import {
  answerAction,
  exampleAction,
  freshAction,
  lessonAction,
  openDoorAction,
  practiceTopicAction,
  readSumAction,
} from "./actions";
import { startStepAction } from "../checkup/actions";
import { FormButtons, PickQuestion, pickedText, type Picked } from "./PickQuestion";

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

/** Short sums large; a question in words smaller, on its own lines. */
const sumSize = (shown: string) =>
  /[\n?]/.test(shown) || shown.length > 24 ? "text-2xl whitespace-pre-line" : "text-4xl";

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
  const k = homeworkKindsFor(language);
  const w = childPageWordsFor(language);
  /** What is in the typing box, and the parts the child picked instead of typing. */
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<Picked | null>(null);
  /** The question we are busy with, as the server reads it. */
  const [sum, setSum] = useState("");
  const [sorry, setSorry] = useState<string | null>(null);
  /** Where the child can go when the app cannot help with this sum. */
  const [way, setWay] = useState<ReturnType<typeof wayOn>>(null);
  /** The button back to what is still open, when it can be finished now (open-check.ts). */
  const [finishIt, setFinishIt] = useState(false);
  /** A fresh sum, tried without an example first (LE6.17). Never kept, never counted. */
  const [alone, setAlone] = useState(false);
  const [noFresh, setNoFresh] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  /** The sum as the app read it, waiting for the child's yes. */
  const [read, setRead] = useState<{ shown: string; answer: AnswerKind; kind: string } | null>(
    null,
  );
  const [helping, setHelping] = useState(false);
  const [example, setExample] = useState<Example | null>(null);
  const [parts, setParts] = useState(["", "", ""]);
  /** The sign the child picks: which sum fits the story, or < = >. */
  const [chosen, setChosen] = useState("");
  const [marked, setMarked] = useState<Marked | null>(null);
  const [tries, setTries] = useState(0);
  const [topic, setTopic] = useState<{ id: string; title: string } | null>(null);
  const [lesson, setLesson] = useState<LessonOffer | null>(null);
  const [visit, setVisit] = useState<Visit>({});
  const { pending: busy, lost, send: start, clear } = useSend();
  const box = useRef<HTMLInputElement>(null);

  const again = () => {
    clear();
    setRead(null);
    setHelping(false);
    setExample(null);
    setParts(["", "", ""]);
    setChosen("");
    setMarked(null);
    setTries(0);
    setTopic(null);
    setLesson(null);
    setSorry(null);
    setWay(null);
    setAlone(false);
    setNoFresh(false);
  };
  const refused = async (why: Refusal) => {
    const door = why === "check_open" ? await openDoorAction() : null;
    again();
    setFinishIt(door !== null);
    setSorry(door ? door.say : refusal(why, h));
    setWay(door ? { href: door.href, say: door.label } : wayOn(why, n));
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
  const signs = signGroups(grade, h.of);
  const signKey = (s: string) => (
    <button key={s} type="button" className={sk.key} onClick={() => sign(s)}>
      {s.trim()}
    </button>
  );
  const look = (question: string) =>
    start(async () => {
      setSorry(null);
      setSum(question);
      const r = await readSumAction(question);
      if (r.ok) setRead({ shown: r.shown, answer: r.answer, kind: r.kind });
      else await refused(r.why);
    });
  const show = () =>
    start(async () => {
      const r = await exampleAction(sum);
      if (!r.ok) return refused(r.why);
      setHelping(true);
      setAlone(false);
      setSeen((s) => [...s, r.prompt].slice(-50));
      setExample({ prompt: r.prompt, steps: r.steps });
      if (!topic) setTopic(await practiceTopicAction(sum));
      if (!lesson) setLesson(await lessonAction(sum));
    });
  const tryNew = () =>
    start(async () => {
      const r = await freshAction({ sum, seen: [...seen, read!.shown].slice(-50) });
      if (!r) return setNoFresh(true);
      if (!r.ok) return refused(r.why);
      setSum(r.sum);
      setSeen((s) => [...s, r.shown].slice(-50));
      setRead({ shown: r.shown, answer: r.answer, kind: read!.kind });
      setParts(["", "", ""]);
      setChosen("");
      setMarked(null);
      setTries(0);
      setAlone(true);
    });

  const [a, b, c] = parts.map((p) => p.trim());
  const withLeftOver = b ? `${a} r ${b}` : a;
  /** What the child's boxes and buttons say, as one answer. */
  const answer = (() => {
    switch (read?.answer) {
      case "fraction":
        return [a, b || c ? `${b}/${c}` : ""].filter(Boolean).join(" ");
      case "remainder":
        return withLeftOver;
      case "compare":
        return chosen;
      case "story":
        return chosen && a ? `${chosen} ${chosen === "÷" ? withLeftOver : a}` : "";
      default:
        return a;
    }
  })();
  const check = () =>
    start(async () => {
      const r = await answerAction({ sum, answer, tries });
      if (!r.ok) return refused(r.why);
      setMarked(r);
      if (r.status !== "wrong") return;
      setTries(tries + 1);
      setVisit((v) => wrongTry(v, read!.kind, sum));
    });
  const repeat = marked?.status === "wrong" && read !== null && isRepeat(visit, read.kind);
  const finished = marked?.status === "right" || (marked?.status === "wrong" && marked.last);

  const field = (i: number, label: string, size = "") => (
    <label className={`flex flex-col gap-1 text-base font-bold ${size}`}>
      {label}
      <input
        className={sk.answerInput}
        inputMode={read?.answer === "decimal" ? "decimal" : "numeric"}
        autoComplete="off"
        maxLength={16}
        value={parts[i]}
        onChange={(e) => {
          const typed = e.target.value;
          // A minus sign always goes in front, wherever the cursor was.
          const value =
            read?.answer === "integer" && /[-−]/.test(typed)
              ? `−${typed.replace(/[-−]/g, "")}`
              : typed;
          setParts(parts.map((p, j) => (j === i ? value : p)));
          setMarked(null);
        }}
      />
    </label>
  );

  /** One sign out of a few, as big buttons. */
  const signChoice = (label: string, signs: string[]) => (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <p className="text-base font-bold">{label}</p>
      <div className="grid grid-cols-4 gap-2">
        {signs.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={chosen === s}
            className={`${sk.key} ${chosen === s ? "outline-4 outline-offset-2 outline-teal-800" : ""}`}
            onClick={() => {
              setChosen(s);
              setMarked(null);
            }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
  const forms = formsFor(grade, language);
  const form = picked && forms.find((f) => f.id === picked.form);
  const wayOnCard = way && (
    <div className="flex flex-col gap-2" data-testid="homework-way-on">
      {!finishIt && <p className="text-base font-semibold">{n.wayOn}</p>}
      <Link className={finishIt ? sk.go : sk.other} href={way.href}>
        {way.say}
      </Link>
    </div>
  );

  if (!read && picked && form)
    return (
      <div className="flex flex-col gap-4">
        <PickQuestion
          form={form}
          picked={picked}
          pictures={gradeGroup(grade) === "young"}
          k={k}
          busy={busy}
          sorry={sorry}
          onChange={(p) => {
            setPicked(p);
            setSorry(null);
            setWay(null);
          }}
          onBack={() => {
            setPicked(null);
            setSorry(null);
            setWay(null);
          }}
          onLook={() => look(pickedText(picked))}
        />
        <AnswerWait pending={busy} lost={lost} language={language} />
        {wayOnCard}
      </div>
    );

  if (!read)
    return (
      <div className="flex flex-col gap-6">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            look(text);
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
            {signs.first.map(signKey)}
          </div>
          {signs.more.length > 0 && (
            <details className={sk.more}>
              <summary>{w.moreSigns}</summary>
              <div role="group" aria-label={w.moreSigns} className="grid grid-cols-4 gap-2 pb-2">
                {signs.more.map(signKey)}
              </div>
            </details>
          )}
          <p
            id="homework-sorry"
            role="status"
            className={sorry ? `${sk.card} text-lg font-bold` : ""}
            data-testid="homework-message"
          >
            {sorry}
          </p>
          {wayOnCard}
          <button type="submit" className={sk.check} disabled={busy}>
            {h.read}
          </button>
          <AnswerWait pending={busy} lost={lost} language={language} />
        </form>
        <FormButtons
          forms={forms}
          k={k}
          moreKinds={w.moreKinds}
          onPick={(p) => {
            setPicked(p);
            setSorry(null);
            setWay(null);
          }}
        />
      </div>
    );

  if (!helping)
    return (
      <section aria-labelledby="is-this" className="flex flex-col gap-4">
        <h2 id="is-this" className="text-xl font-bold">
          {picked ? k.isThis : h.isThis}
        </h2>
        <p
          className={`${sk.card} text-center ${sumSize(read.shown)} font-black`}
          data-testid="homework-sum"
        >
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
        <AnswerWait pending={busy} lost={lost} language={language} />
      </section>
    );

  return (
    <section aria-labelledby="your-turn" className="flex flex-col gap-4">
      <h2 id="your-turn" className="text-xl font-bold">
        {alone ? n.alone : h.yourTurn}
      </h2>
      <p
        className={`${sk.card} text-center ${sumSize(read.shown)} font-black`}
        data-testid="homework-sum"
      >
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
          ) : read.answer === "compare" ? (
            signChoice(k.choose, ["<", "=", ">"])
          ) : read.answer === "story" ? (
            <>
              {signChoice(
                k.which,
                ["+", "−", "×", "÷"].filter((s) => signsFor(grade, h.of).includes(s)),
              )}
              <div className="grid grid-cols-2 gap-2">
                {field(0, h.answer)}
                {/* Sharing may leave something over: the box is there for every sharing sum. */}
                {chosen === "÷" && field(1, h.leftOver)}
              </div>
            </>
          ) : read.answer === "integer" ? (
            <div className="grid grid-cols-[4rem_1fr] items-end gap-2">
              <button
                type="button"
                className={`${sk.key} min-h-16`}
                aria-label={k.minus}
                aria-pressed={/^[-−]/.test(parts[0])}
                onClick={() => {
                  const now = parts[0].trim();
                  setParts([/^[-−]/.test(now) ? now.slice(1) : `−${now}`, "", ""]);
                  setMarked(null);
                }}
              >
                −
              </button>
              {field(0, h.answer)}
            </div>
          ) : (
            field(0, h.answer)
          )}
          <button type="submit" className={sk.check} disabled={busy || answer === ""}>
            {h.check}
          </button>
        </form>
      )}
      <AnswerWait pending={busy} lost={lost} language={language} />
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
      {/* The same kind went wrong more than once this visit; only this open screen knows (LE6.18). */}
      {repeat && (topic || lesson) && (
        <div
          className={`${sk.card} flex flex-col gap-3 text-lg font-bold`}
          data-testid="homework-repeat"
        >
          <p>{k.repeat}</p>
          {topic && !finished && (
            <Link className={sk.other} href={`/kids/topics/${topic.id}`}>
              {h.practise}: {topicNameFor({ gradeNumber: grade, language })(topic.title)}
            </Link>
          )}
        </div>
      )}
      {/* The app's own lesson for this, when the child's plan has it next (LE6.12). */}
      {lesson && (marked?.status === "wrong" || finished) && (
        <button
          type="button"
          className={sk.other}
          disabled={busy}
          onClick={() => start(() => startStepAction(lesson.topicId, lesson.skillId, "lesson"))}
        >
          {k.lesson}: {lesson.title}
        </button>
      )}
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
              setPicked(null);
            }}
          >
            {h.another}
          </button>
          {topic ? (
            <Link className={sk.other} href={`/kids/topics/${topic.id}`}>
              {h.practise}: {topicNameFor({ gradeNumber: grade, language })(topic.title)}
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

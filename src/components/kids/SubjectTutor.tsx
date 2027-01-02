"use client";

/**
 * "Show me how" for the subjects outside maths and languages (DRAFT, src/practice/subjects). The child
 * runs a circuit or reads a drawn map: decides, sees what happens, hears why, and does a new one alone.
 * It looks and works like TutorDo.tsx: one bubble, one board, one thing to do.
 *
 * Nothing a child does here is sent, stored or marked. A wrong tap says what to look at; after a second
 * one the lesson shows and explains it. "Show me" does the step for the child, so there is always a
 * way on. Grade 7: no character.
 */
import { useEffect, useRef, useState } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { messagesFor } from "@/i18n";
import { doItMessagesFor } from "@/i18n/do-it";
import { howToMessagesFor } from "@/i18n/how-to";
import { toLanguage } from "@/i18n/languages";
import { sceneLines } from "@/practice/subjects/in-words";
import { next, type TownScene } from "@/practice/subjects/town";
import type { Do, Scene, Spot, SubjectStep } from "@/practice/subjects/types";
import { AF } from "@/practice/subjects/words-af";
import { EN } from "@/practice/subjects/words-en";
import type { WordLessonView } from "@/practice/words/open";
import { ArrowLeft, ArrowRight, Close } from "./icons";
import { Sheet } from "./MoneyPics";
import { ScenePic, sizeOf, spotOf } from "./SubjectPics";
import { BIG_BUTTON, BIG_FOOT, SCREEN, useWordsFirst } from "./big-letters";
import { Guide } from "./Guide";
import { usePracticeLook } from "./practice-look";
import { useWindowFocus } from "./window-focus";

/** A small phone: everything a little closer together, still 48 px to tap. */
const SHORT = "[@media(max-height:700px)]:min-h-12! [@media(max-height:700px)]:text-xl!";
const KEY = "min-h-12 px-3 py-1.5 leading-snug font-bold";
const KEY_OLD = "active:translate-y-0.5 disabled:active:translate-y-0";

/**
 * A phone on its side (at most 430 px high): the window is wider, and what there is to choose stands
 * beside the picture instead of under it, so every answer is in sight together with the picture.
 * On every other screen nothing of this applies. The width is in text sizes (540 px at the usual size):
 * with large text there is no room for two columns, and the answers stay under the picture.
 */
const SIDE_WINDOW = "[@media((max-height:430px)_and_(min-width:33.75rem))]:max-w-2xl";
const SIDE_BY_SIDE =
  "[@media((max-height:430px)_and_(min-width:33.75rem))]:grid [@media((max-height:430px)_and_(min-width:33.75rem))]:flex-1 [@media((max-height:430px)_and_(min-width:33.75rem))]:grid-cols-2 [@media((max-height:430px)_and_(min-width:33.75rem))]:grid-rows-[1fr_auto] [@media((max-height:430px)_and_(min-width:33.75rem))]:gap-x-2";
const SIDE_ANSWERS =
  "[@media((max-height:430px)_and_(min-width:33.75rem))]:col-start-2 [@media((max-height:430px)_and_(min-width:33.75rem))]:row-span-2 [@media((max-height:430px)_and_(min-width:33.75rem))]:row-start-1 [@media((max-height:430px)_and_(min-width:33.75rem))]:content-start";

const SIDE_WORDS =
  "[@media((max-height:430px)_and_(min-width:33.75rem))]:min-w-0 [@media((max-height:430px)_and_(min-width:33.75rem))]:flex-1";
const SIDE_BAR = "[@media((max-height:430px)_and_(min-width:33.75rem))]:flex-none";
/** Then the part of the lesson stands before the words, not above them. */
const SIDE_LINE =
  "[@media((max-height:430px)_and_(min-width:33.75rem))]:flex [@media((max-height:430px)_and_(min-width:33.75rem))]:items-center [@media((max-height:430px)_and_(min-width:33.75rem))]:gap-3";
const SIDE_PART =
  "[@media((max-height:430px)_and_(min-width:33.75rem))]:w-36 [@media((max-height:430px)_and_(min-width:33.75rem))]:shrink-0 [@media((max-height:430px)_and_(min-width:33.75rem))]:flex-col [@media((max-height:430px)_and_(min-width:33.75rem))]:items-stretch [@media((max-height:430px)_and_(min-width:33.75rem))]:gap-1";

type Subject = NonNullable<WordLessonView["subject"]>;
type Walked = { at: string; trail: string[] };

export function SubjectTutor({
  lesson,
  avatarKey,
  language,
  onWay,
  onClose,
}: {
  lesson: WordLessonView & { subject: Subject };
  /** The child's own buddy, who explains in the Soft Mint look. */
  avatarKey: string;
  /** The child's own language, for the buttons. The lesson is in the language of the question. */
  language: string;
  /** The child changed to the other way of explaining (true), or back (false). */
  onWay?: (second: boolean) => void;
  onClose: () => void;
}) {
  const { subject, language: lang } = lesson;
  const ui = messagesFor(language).tutorUi;
  const look = usePracticeLook();
  const key = `${KEY} ${look.cardFlat} ${look.mint ? "" : KEY_OLD}`;
  const words = doItMessagesFor(language);
  const howTo = howToMessagesFor(language);
  const own = lang === "af" ? AF : EN;
  const older = subject.grade >= 7;

  const [second, setSecond] = useState(false);
  const steps: SubjectStep[] = second && subject.another ? subject.another : subject.steps;
  const [i, setI] = useState(0);
  const [done, setDone] = useState(false);
  const [reply, setReply] = useState<string | null>(null);
  const [tried, setTried] = useState<string[]>([]);
  /** The guess before the test; how far along the places; where on the map. */
  const [guess, setGuess] = useState<number | null>(null);
  const [frame, setFrame] = useState(0);
  const [walked, setWalked] = useState<Walked | null>(null);
  /** Counts what was said, so the same words are read out again. */
  const [said, setSaid] = useState(0);

  const step = steps[i];
  const act: Do | undefined = step.do;
  const last = i === steps.length - 1;
  const doing = !!act && !done;
  const lastFrame = act?.kind === "trace" ? act.frames[act.frames.length - 1] : undefined;

  const nextRef = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useWindowFocus(box);
  const foot = useRef<HTMLDivElement>(null);
  const says = useRef<HTMLDivElement>(null);
  useWordsFirst(`${second}-${i}-${said}-${done}`, says, foot);
  // The keyboard goes where the work is: the first thing to tap, then the way on.
  useEffect(() => {
    if (!doing) nextRef.current?.focus({ preventScroll: true });
    else
      card.current
        ?.querySelector<HTMLButtonElement>("[data-act]:not(:disabled)")
        ?.focus({ preventScroll: true });
  }, [i, doing, second]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function go(to: number, way = second) {
    if (way !== second) onWay?.(way);
    setSecond(way);
    setI(to);
    setDone(false);
    setReply(null);
    setTried([]);
    setGuess(null);
    setFrame(0);
    setWalked(null);
  }
  const say = (text: string | null) => {
    setReply(text);
    setSaid((n) => n + 1);
  };
  function finish(text: string | null = null) {
    setDone(true);
    say(text);
  }
  /** Not this one: say what to look at. The second time, show it and explain. */
  function no(id: string, why: string) {
    if (tried.length > 0 && !tried.includes(id)) return finish();
    setTried((t) => [...t, id]);
    say(why);
  }
  function tapSpot(s: Spot) {
    if (act?.kind === "spots") return s.id === act.right ? finish() : no(s.id, s.reply);
    if (act?.kind !== "trace") return;
    const now = act.frames[frame];
    if (s.id !== now.tap) return say(s.reply);
    setFrame(frame + 1);
    if (frame + 1 === act.frames.length) finish(now.say);
    else say(now.say);
  }
  function walk(dir: "N" | "E" | "S" | "W") {
    if (act?.kind !== "walk" || step.scene?.kind !== "town") return;
    const from = walked ?? { at: step.scene.walker!, trail: step.scene.trail ?? [] };
    const to = next(from.at, dir);
    if (!to) return say(act.edge);
    setWalked({ at: to, trail: [...from.trail, to] });
    if (to === act.goal) finish();
    else say(act.at[to]);
  }

  const bubble = reply ?? (done ? (step.say ?? lastFrame?.say ?? step.ask) : step.ask);
  const scene: Scene | undefined = !step.scene
    ? undefined
    : act?.kind === "trace" && (done || frame > 0)
      ? done
        ? lastFrame!.scene
        : act.frames[frame - 1].scene
      : done
        ? (step.after ?? step.scene)
        : walked
          ? { ...(step.scene as TownScene), walker: walked.at, trail: walked.trail }
          : step.scene;
  const spots = doing && (act.kind === "spots" || act.kind === "trace") ? act.spots : [];
  /** A card that already lies on the line of time or in the food chain cannot be tapped again. */
  const gone =
    act?.kind === "trace" && (scene?.kind === "time" || scene?.kind === "food")
      ? act.frames.slice(0, frame)
      : [];
  const part = !act ? words.you : step.alone ? own.alone : words.together;
  const note = (done ? step.note?.after : undefined) ?? step.note?.always;
  const options = act?.kind === "pick" || act?.kind === "guess" ? act.options : null;
  const short = !!options && Math.max(...options.map((o) => o.text.length)) <= 14;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="subject-tutor-title"
      data-testid="subject-tutor"
      ref={box}
      data-kind={subject.kind}
      className={`fixed inset-0 z-50 flex justify-center overflow-y-auto ${SCREEN} ${look.over}`}
    >
      <div
        ref={card}
        className={`flex h-fit min-h-dvh w-full max-w-md flex-col ${SIDE_WINDOW} ${older ? look.windowOlder : look.window}`}
      >
        <div className={`flex items-center gap-2 px-4 py-1.5 ${look.head}`}>
          <h2 id="subject-tutor-title" className="min-w-0 flex-1 text-left leading-tight">
            <span
              className={`block text-base font-bold ${look.headSoft} ${act ? "[@media(max-height:600px)]:sr-only" : ""}`}
            >
              <span className="sr-only">{ui.title} </span>
              {act ? ui.example : ui.yourQuestion}
              <span className="sr-only">: </span>
            </span>
            {act && (
              <span lang={lang} className="block text-xl font-extrabold">
                {subject.prompt}
              </span>
            )}
          </h2>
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
          className={`flex flex-1 flex-col gap-2 px-3 pt-1.5 max-[350px]:px-1.5 [@media(max-height:600px)]:gap-1 ${look.body}`}
        >
          <div className={`contents ${SIDE_LINE}`}>
            <div className={`flex items-center gap-3 ${SIDE_PART}`}>
              <p className={`text-base font-extrabold ${look.words}`} data-testid="tutor-part">
                {part}
              </p>
              <div className={`flex h-2 flex-1 gap-1 ${SIDE_BAR}`} aria-hidden>
                {steps.map((_, k) => (
                  <span
                    key={k}
                    className={`flex-1 rounded-full ${k <= i ? look.stepOn : look.stepOff}`}
                  />
                ))}
              </div>
              <p className="sr-only" data-testid="tutor-step">
                {ui.stepOf(i + 1, steps.length)}
              </p>
            </div>

            <div
              ref={says}
              className={`flex scroll-mt-1 items-center ${look.mint ? "gap-2" : "gap-1"} ${SIDE_WORDS}`}
            >
              {!older && (
                <Guide
                  avatarKey={avatarKey}
                  happy={last}
                  className="h-14 w-14 shrink-0 [@media(max-height:700px)]:h-12 [@media(max-height:700px)]:w-12"
                />
              )}
              <div aria-live="polite" aria-atomic lang={lang} className="min-w-0 flex-1">
                <p
                  key={`${second}-${i}-${said}-${done}`}
                  data-testid="tutor-says"
                  data-state={done ? "say" : tried.length > 0 ? "look-again" : "ask"}
                  className={`text-left text-lg leading-snug font-bold [@media(max-height:600px)]:text-base ${
                    older
                      ? `px-3 py-2 ${look.strip}`
                      : `tutor-pop rounded-[20px] px-3 py-2 ${look.saying(!done && tried.length > 0)}`
                  }`}
                >
                  {bubble}
                </p>
                {scene && (
                  <p className="sr-only" data-testid="tutor-picture-words">
                    {sceneLines(scene, lang).join(" ")}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div
            className={`contents ${options || (act?.kind === "walk" && doing) ? SIDE_BY_SIDE : ""}`}
          >
            {scene ? (
              <Board scene={scene} lang={lang} older={older}>
                {spots.map((s) => {
                  if (gone.some((f) => f.tap === s.id)) return null;
                  const box = spotOf(scene, s.id);
                  const { w, h } = sizeOf(scene);
                  const off = tried.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      data-act
                      data-spot={s.id}
                      aria-label={s.label}
                      onClick={() => tapSpot(s)}
                      className={`absolute rounded-xl focus-visible:outline-4 focus-visible:outline-[#5b4fcf] active:bg-yellow-200/50 ${
                        off
                          ? "border-[3px] border-[#c2410c]"
                          : box.quiet
                            ? ""
                            : "border-2 border-dashed border-[#5b4fcf]/60"
                      }`}
                      style={{
                        left: `${(box.x / w) * 100}%`,
                        top: `${(box.y / h) * 100}%`,
                        width: `${(box.w / w) * 100}%`,
                        height: `${(box.h / h) * 100}%`,
                      }}
                    />
                  );
                })}
              </Board>
            ) : (
              <div
                lang={lang}
                data-testid="own-question"
                className={`flex flex-1 flex-col justify-center gap-2 p-4 ${look.words} ${look.scene(older)}`}
              >
                <p
                  className={`text-center leading-snug font-extrabold ${subject.question.length > 90 ? "text-lg" : "text-2xl"}`}
                >
                  {subject.question}
                </p>
                {subject.choices.length > 0 && (
                  <ul className="flex flex-col gap-1.5 [@media(max-height:600px)]:hidden">
                    {subject.choices.map((c) => (
                      <li
                        key={c}
                        className={`px-3 py-1.5 text-center text-base leading-snug font-bold ${look.shown}`}
                      >
                        {c}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {note && (
              <p
                lang={lang}
                data-testid="tutor-note"
                className={`px-1 text-center text-base leading-tight font-semibold [@media(max-height:600px)]:text-sm [@media(max-height:600px)]:leading-tight ${look.mint ? look.soft : "text-[#4a5573]"}`}
              >
                {note}
              </p>
            )}

            {options && (
              <div
                lang={lang}
                role="group"
                aria-label={words.choose}
                className={`grid gap-2 [@media(max-height:600px)]:gap-1 ${short ? "grid-cols-2" : "grid-cols-1"} ${SIDE_ANSWERS}`}
              >
                {options.map((o, k) => {
                  const right = done && act?.kind === "pick" && k === act.right;
                  const off = tried.includes(String(k));
                  const mine = guess === k;
                  return (
                    <button
                      key={o.text}
                      type="button"
                      data-act
                      aria-pressed={act?.kind === "guess" ? mine : undefined}
                      disabled={done || off}
                      onClick={() => {
                        if (act?.kind === "guess") setGuess(k);
                        else if (act?.kind === "pick" && k === act.right) finish();
                        else no(String(k), o.reply);
                      }}
                      className={`${key} text-lg max-[350px]:text-base [@media((max-height:430px)_and_(min-width:33.75rem))]:text-base ${
                        short && options.length === 3 && k === 2 ? "col-span-2" : ""
                      } ${
                        right
                          ? `ring-brand-teal! bg-yellow-100! ${short ? "[@media(max-height:600px)]:col-span-2" : ""}`
                          : mine
                            ? "bg-yellow-100! ring-[#5b4fcf]!"
                            : off || done
                              ? `opacity-55 ${done ? "[@media(max-height:600px)]:hidden" : ""}`
                              : ""
                      }`}
                    >
                      {right && <span aria-hidden>✓ </span>}
                      {o.text}
                    </button>
                  );
                })}
              </div>
            )}
            {act?.kind === "walk" && doing && (
              <div className={`grid grid-cols-3 gap-2 ${SIDE_ANSWERS}`} lang={lang}>
                {act.buttons.map((b) => (
                  <button
                    key={b.dir}
                    type="button"
                    data-act
                    data-walk={b.dir}
                    aria-label={b.label}
                    onClick={() => walk(b.dir)}
                    className={`${key} text-2xl font-extrabold ${
                      {
                        N: "col-start-2",
                        W: "col-start-1 row-start-2",
                        S: "row-start-2",
                        E: "row-start-2",
                      }[b.dir]
                    } ${{ N: "", W: "", S: "col-start-2", E: "col-start-3" }[b.dir]}`}
                  >
                    {b.letter}
                  </button>
                ))}
              </div>
            )}
          </div>

          {last && subject.another && (
            <button
              type="button"
              onClick={() => go(0, !second)}
              className={`${look.quiet} ${SHORT}`}
            >
              {second ? howTo.firstWay : howTo.anotherWay}
            </button>
          )}

          {/* Always in sight, but for very big letters: a long step scrolls behind the buttons. */}
          <div
            ref={foot}
            className={`sticky bottom-0 z-10 -mx-3 mt-auto max-[350px]:-mx-1.5 ${BIG_FOOT} ${look.foot}`}
          >
            <div className={`flex ${BIG_FOOT} gap-3 px-3 pt-1 pb-2.5`}>
              {last ? (
                <>
                  <button
                    type="button"
                    onClick={() => go(0)}
                    className={`${look.quiet} ${SHORT} flex-1 ${BIG_BUTTON}`}
                  >
                    {ui.again}
                  </button>
                  <button
                    ref={nextRef}
                    type="button"
                    onClick={onClose}
                    className={`${look.done} ${SHORT} flex-1 px-2! ${BIG_BUTTON} whitespace-nowrap`}
                  >
                    {ui.done}
                  </button>
                </>
              ) : (
                <>
                  {i > 0 && (
                    <button
                      type="button"
                      onClick={() => go(i - 1)}
                      aria-label={ui.back}
                      className={`${look.quiet} ${SHORT} w-16! shrink-0 px-0!`}
                    >
                      <ArrowLeft className="h-7 w-7" />
                    </button>
                  )}
                  {!doing ? (
                    <button
                      ref={nextRef}
                      type="button"
                      onClick={() => go(i + 1)}
                      className={`${look.main} ${SHORT} whitespace-nowrap`}
                    >
                      {ui.next} <ArrowRight className="h-6 w-6 shrink-0" />
                    </button>
                  ) : act.kind === "guess" && guess !== null ? (
                    <button
                      type="button"
                      data-testid="run"
                      onClick={() => finish(act.options[guess].reply)}
                      className={`${look.main} ${SHORT}`}
                    >
                      <span lang={lang}>{act.run}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => finish()}
                      data-testid="act-show-me"
                      className={`${look.quiet} ${SHORT}`}
                    >
                      {words.showMe}
                    </button>
                  )}
                </>
              )}
            </div>
            {/* This window covers the page's own notice. */}
            <div className={look.notice}>
              <PrototypeBanner language={toLanguage(language)} compact />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The picture gets the room that is left, never more; the places to tap lie exactly over it. */
function Board({
  scene,
  lang,
  older,
  children,
}: {
  scene: Scene;
  lang: "en" | "af";
  older: boolean;
  children: React.ReactNode;
}) {
  const look = usePracticeLook();
  // Words to read stay as large as the other words; a long letter scrolls.
  if (scene.kind === "pages")
    return (
      <div
        data-testid="tutor-scene"
        lang={lang}
        className="flex flex-1 flex-col justify-center gap-2"
      >
        {scene.pages.map((p) => (
          <div
            key={p.title}
            className="rounded-md border-l-4 border-[#c08a3e] bg-[#fffaf0] px-3 py-1.5 text-left text-[#1b2540] shadow-sm ring-1 ring-black/10 [@media(max-height:600px)]:py-1"
          >
            <p className="text-base font-extrabold text-[#7a4a2b]">{p.title}</p>
            <p
              className={`text-lg leading-snug font-semibold max-[350px]:text-base max-[350px]:leading-tight ${scene.known ? "[@media(max-height:600px)]:hidden" : ""}`}
            >
              {p.text}
            </p>
          </div>
        ))}
      </div>
    );
  const box = `flex min-h-40 w-full flex-1 p-1.5 [@media((min-height:601px)_and_(max-height:700px))]:min-h-32 [@media(max-height:600px)]:min-h-24 ${look.scene(older)}`;
  if (scene.kind === "sheet")
    return (
      <div data-testid="tutor-scene" lang={lang} className={`${box} items-center`}>
        <Sheet scene={scene} />
      </div>
    );
  const { w, h } = sizeOf(scene);
  return (
    <div data-testid="tutor-scene" className={box}>
      <div
        className="flex min-h-0 flex-1 items-center justify-center"
        style={{ containerType: "size" }}
      >
        <div
          className="relative"
          style={{
            width: `min(100cqw, ${((100 * w) / h).toFixed(3)}cqh)`,
            aspectRatio: `${w} / ${h}`,
          }}
        >
          <svg
            viewBox={`0 0 ${w} ${h}`}
            aria-hidden
            className="block h-full w-full overflow-visible"
          >
            <ScenePic scene={scene} lang={lang} />
          </svg>
          {children}
        </div>
      </div>
    </div>
  );
}

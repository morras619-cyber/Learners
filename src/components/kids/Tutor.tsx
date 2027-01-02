"use client";

/**
 * The tutor: a teacher works through a question one small step at a time, mostly with
 * pictures (number lines, dots, place value charts, bars). The child's animal watches and
 * cheers at the end. The child moves through the steps with big buttons; nothing is spoken.
 *
 * Everything is drawn with plain HTML and SVG: no images or fonts to download.
 */
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { toLanguage } from "@/i18n/languages";
import { placeShortOf } from "@/practice/place-names";
import { useEffect, useRef, useState } from "react";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { formatNumber as f } from "@/practice/numbers";
import type { Scene, Step, Token, Tone } from "@/practice/tutor";
import { Buddy } from "./Buddy";
import { Guide } from "./Guide";
import { describeScene } from "./scene-words";
import { Visual } from "./Visual";
import { EquivalentAnim } from "./anim/EquivalentAnim";
import { ArrowRight, BulbIcon, Close } from "./icons";
import { usePracticeLook } from "./practice-look";
import { ReadToMe } from "./ReadToMe";
import { FractionText } from "./ui";
import { useWindowFocus } from "./window-focus";

/** Colours for the place value parts, the same on every picture. */
const TONE_TEXT: Record<Tone, string> = {
  thousands: "text-violet-700",
  hundreds: "text-green-700",
  tens: "text-orange-700",
  units: "text-blue-700",
  answer: "rounded-lg bg-yellow-200 px-1 text-zinc-950",
  muted: "text-zinc-500",
  plain: "text-zinc-950",
};
const PLACE_BG = ["bg-blue-100", "bg-orange-100", "bg-green-100", "bg-violet-100", "bg-violet-100"];

function Tokens({ line }: { line: Token[] }) {
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-3xl font-bold">
      {line.map((t, i) => (
        <span key={i} className={`whitespace-nowrap ${TONE_TEXT[t.tone ?? "plain"]}`}>
          <FractionText text={t.text} />
        </span>
      ))}
    </p>
  );
}

function Jumps({ scene }: { scene: Extract<Scene, { kind: "jumps" }> }) {
  const { stops, labels, shown, hideLast } = scene;
  const gap = 90;
  const width = gap * (stops.length - 1) + 80;
  // Counting back goes to the left, as on a number line.
  const back = stops[stops.length - 1] < stops[0];
  const x = (i: number) => 40 + (back ? stops.length - 1 - i : i) * gap;
  const last = stops.length - 1;
  const visible = (i: number) => i <= shown || i === last;
  return (
    // Right to left only so that a long line starts scrolled to where the child starts.
    <div dir={back ? "rtl" : undefined} className="w-full overflow-x-auto">
      <svg
        direction="ltr"
        viewBox={`0 0 ${width} 150`}
        className="mx-auto h-auto"
        style={{ width: Math.max(stops.length * 64, 240), maxWidth: "none", minWidth: "100%" }}
      >
        <line x1={10} y1={95} x2={width - 10} y2={95} stroke="#52525b" strokeWidth={3} />
        {stops.map((s, i) => (
          <g key={i} opacity={visible(i) ? 1 : 0.15}>
            <line x1={x(i)} y1={86} x2={x(i)} y2={104} stroke="#52525b" strokeWidth={3} />
            <text
              x={x(i)}
              y={132}
              textAnchor="middle"
              fontSize={22}
              fontWeight={700}
              fill={i === shown && i > 0 ? "#1d4ed8" : "#18181b"}
            >
              {hideLast && i === last ? "?" : visible(i) ? f(s) : ""}
            </text>
          </g>
        ))}
        {labels.slice(0, shown).map((label, i) => (
          <g key={`${i}-${label}`} className={i === shown - 1 ? "tutor-pop" : undefined}>
            <path
              d={`M ${x(i)} 88 Q ${(x(i) + x(i + 1)) / 2} 20 ${x(i + 1)} 88`}
              fill="none"
              stroke="#f97316"
              strokeWidth={4}
              pathLength={1}
              className={i === shown - 1 ? "tutor-draw" : undefined}
            />
            <text
              x={(x(i) + x(i + 1)) / 2}
              y={44}
              textAnchor="middle"
              fontSize={20}
              fontWeight={700}
              fill="#c2410c"
            >
              {label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function Ruler({ scene }: { scene: Extract<Scene, { kind: "ruler" }> }) {
  const pos = (at: number) => ((at - scene.from) / (scene.to - scene.from)) * 100;
  return (
    <div className="w-full px-8 pt-16 pb-10">
      <div className="relative h-2 rounded bg-zinc-500">
        {/* A mark without a label is a small tick: one piece of a fraction line. */}
        {scene.marks
          .filter((m) => m.label === "")
          .map((m) => (
            <span
              key={`tick-${m.at}`}
              data-tick
              className="absolute top-1/2 h-5 w-1 -translate-x-1/2 -translate-y-1/2 rounded bg-zinc-500"
              style={{ left: `${pos(m.at)}%` }}
            />
          ))}
        {scene.marks
          .filter((m) => m.label !== "")
          .map((m) => (
            <span
              key={`${m.at}-${m.tone}`}
              className="tutor-pop absolute -translate-x-1/2 text-center text-lg font-bold whitespace-nowrap"
              style={{
                left: `${pos(m.at)}%`,
                top: m.tone === "muted" ? "0.9rem" : undefined,
                bottom: m.tone === "muted" ? undefined : "0.9rem",
              }}
            >
              {m.tone === "muted" ? (
                <>
                  <span className="block leading-none text-zinc-500">▲</span>
                  <span className={TONE_TEXT.muted}>
                    <FractionText text={m.label} />
                  </span>
                </>
              ) : (
                <>
                  <span className={TONE_TEXT[m.tone]}>
                    <FractionText text={m.label} />
                  </span>
                  <span className="block leading-none text-zinc-600">▼</span>
                </>
              )}
            </span>
          ))}
      </div>
    </div>
  );
}

function Dots({ scene }: { scene: Extract<Scene, { kind: "dots" }> }) {
  const size = scene.cols > 8 ? "h-3 w-3" : "h-4 w-4";
  return (
    <div className="flex flex-col gap-1.5">
      {Array.from({ length: scene.rows }, (_, r) => (
        <div
          key={r}
          className="tutor-pop flex justify-center gap-1.5"
          style={{ animationDelay: `${r * 60}ms` }}
        >
          {Array.from({ length: scene.cols }, (_, c) => (
            <span
              key={c}
              className={`inline-block rounded-full ${size} ${
                scene.splitAt !== undefined && c >= scene.splitAt ? "bg-orange-400" : "bg-blue-500"
              } ${scene.splitAt !== undefined && c === scene.splitAt ? "ml-3" : ""}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function Groups({ scene }: { scene: Extract<Scene, { kind: "groups" }> }) {
  const full = Math.floor(scene.total / scene.size);
  const left = scene.total % scene.size;
  const group = (n: number, extra: string, i: number) => (
    <span
      key={i}
      className={`tutor-pop flex max-w-24 flex-wrap justify-center gap-1 rounded-lg border-2 p-1 ${extra}`}
      style={{ animationDelay: `${Math.min(i, 20) * 50}ms` }}
    >
      {Array.from({ length: n }, (_, k) => (
        <span
          key={k}
          className={`inline-block h-3.5 w-3.5 rounded-full ${i === full ? "bg-orange-400" : "bg-blue-500"}`}
        />
      ))}
    </span>
  );
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {Array.from({ length: full }, (_, i) => group(scene.size, "border-blue-200", i))}
      {left > 0 && group(left, "border-dashed border-orange-400", full)}
    </div>
  );
}

function Chart({
  scene,
  headings,
}: {
  scene: Extract<Scene, { kind: "chart" }>;
  headings: string[];
}) {
  const places = Math.max(...scene.numbers.map((n) => String(n).length));
  const order = Array.from({ length: places }, (_, i) => places - 1 - i);
  return (
    <div className="max-w-full overflow-x-auto">
      <table className="border-collapse text-3xl font-bold">
        <thead>
          <tr>
            {order.map((p) => (
              <th
                key={p}
                className={`border-2 border-zinc-300 px-3 py-1 text-lg ${PLACE_BG[p]} ${
                  p === scene.highlight ? "outline-4 outline-yellow-400" : ""
                }`}
              >
                {headings[p]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {scene.numbers.map((n, r) => {
            const digits = String(n).padStart(places, " ");
            return (
              <tr key={r}>
                {order.map((p, i) => (
                  <td
                    key={p}
                    className={`border-2 border-zinc-300 px-3 py-1 text-center ${
                      p === scene.highlight ? "tutor-pop bg-yellow-200" : ""
                    }`}
                  >
                    {digits[i].trim()}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Area({ scene }: { scene: Extract<Scene, { kind: "area" }> }) {
  let cell = 0;
  return (
    <div className="max-w-full overflow-x-auto">
      <table className="border-collapse text-xl font-bold">
        <thead>
          <tr>
            <th className="p-1 text-zinc-500">×</th>
            {scene.colParts.map((c, i) => (
              <th key={i} className="p-1 text-blue-700">
                {f(c)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {scene.rowParts.map((r, ri) => (
            <tr key={ri}>
              <th className="p-1 text-orange-700">{f(r)}</th>
              {scene.colParts.map((c, ci) => {
                cell++;
                const done = cell <= scene.filled;
                return (
                  <td
                    key={ci}
                    className={`min-w-20 border-4 border-zinc-400 px-2 py-3 text-center ${
                      done ? "bg-green-100" : "bg-white"
                    } ${cell === scene.filled ? "tutor-pop" : ""}`}
                  >
                    {done ? f(r * c) : ""}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Bar({ scene }: { scene: Extract<Scene, { kind: "bar" }> }) {
  const rest = scene.d - scene.a - scene.b;
  return (
    <div className="w-full max-w-xs">
      <div className="flex h-16 overflow-hidden rounded-lg border-4 border-zinc-700">
        {Array.from({ length: scene.d }, (_, i) => (
          <span
            key={i}
            className={`flex-1 border-r-2 border-zinc-700 transition-colors duration-500 last:border-r-0 ${
              i < scene.a ? "bg-blue-500" : i < scene.a + scene.b ? "bg-orange-400" : "bg-white"
            }`}
          />
        ))}
      </div>
      {/* How many in each part, so the colour is never the only clue. */}
      <div className="flex text-center text-2xl font-black text-zinc-950">
        {scene.a > 0 && <span style={{ flex: scene.a }}>{f(scene.a)}</span>}
        {scene.b > 0 && <span style={{ flex: scene.b }}>{f(scene.b)}</span>}
        {rest > 0 && <span style={{ flex: rest }} />}
      </div>
    </div>
  );
}

export function ScenePicture({
  scene,
  headings,
  language,
}: {
  scene: Scene;
  headings: string[];
  language: string;
}) {
  switch (scene.kind) {
    case "visual":
      return <Visual visual={scene.visual} language={language} />;
    case "lines":
      return (
        <div className="flex flex-col items-center gap-3">
          {scene.lines.map((line, i) => (
            <div key={i} className="tutor-pop" style={{ animationDelay: `${i * 150}ms` }}>
              <Tokens line={line} />
            </div>
          ))}
        </div>
      );
    case "jumps":
      return <Jumps scene={scene} />;
    case "ruler":
      return <Ruler scene={scene} />;
    case "dots":
      return <Dots scene={scene} />;
    case "groups":
      return <Groups scene={scene} />;
    case "chart":
      return <Chart scene={scene} headings={headings} />;
    case "area":
      return <Area scene={scene} />;
    case "bar":
      return <Bar scene={scene} />;
    case "anim":
      return <EquivalentAnim {...scene.anim} />;
  }
}

export type TutorBuddy = { avatarKey: string; hat: string | null; background: string | null };

export function Tutor({
  heading,
  prompt,
  steps: firstWay,
  another,
  onesHeading,
  buddy,
  language,
  onWay,
  onClose,
}: {
  /** "An example" or "Your question". */
  heading: string;
  language: string;
  prompt: string;
  steps: Step[];
  /** The same example worked in a different way (draft lessons, src/practice/how-to). */
  another?: Step[];
  /** Table heading for ones when the lesson says "ones" (Grades 1 to 3); else the usual one. */
  onesHeading?: string;
  buddy: TutorBuddy;
  /** The child changed to the other way of explaining (true), or back (false). */
  onWay?: (second: boolean) => void;
  onClose: () => void;
}) {
  const m = messagesFor(language);
  const ui = m.tutorUi;
  const look = usePracticeLook();
  const howTo = howToMessagesFor(language);
  const [second, setSecond] = useState(false);
  const steps = second && another ? another : firstWay;
  const [i, setI] = useState(0);
  const [round, setRound] = useState(0); // restarts the animations on "Watch again"
  const nextRef = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useWindowFocus(box);
  const step = steps[i];
  const last = i === steps.length - 1;
  const headings = [...placeShortOf(m)];
  if (onesHeading) headings[0] = onesHeading;
  const picture = describeScene(step.scene, language, onesHeading !== undefined);

  useEffect(() => {
    nextRef.current?.focus();
  }, [i]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // items-start: on a short screen the card grows and scrolls; stretched, its Next button was cut off.
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutor-title"
      ref={box}
      className={`fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-2 backdrop-blur-[2px] ${look.over}`}
    >
      <div
        className={`flex min-h-full w-full max-w-md flex-col gap-4 overflow-hidden shadow-2xl ${look.mint ? "rounded-2xl" : "rounded-[32px]"} ${look.window}`}
      >
        <div className={`flex items-start justify-between gap-2 px-4 pt-4 pb-4 ${look.head}`}>
          <div className="text-left">
            <h2 id="tutor-title" className="flex items-center gap-2 text-2xl font-black">
              <BulbIcon className="h-8 w-8" /> {ui.title}
            </h2>
            <p className={`mt-1 text-lg ${look.headSoft}`}>
              {heading}:{" "}
              <span className={`font-extrabold whitespace-pre-line ${look.headWords}`}>
                <FractionText text={prompt} />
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

        <div className="flex flex-1 flex-col gap-4 px-4 pb-4">
          {/* The helper and what they say */}
          <div className="flex items-center gap-1">
            <div className={`relative shrink-0 self-end ${look.mint ? "mr-2" : ""}`}>
              {!look.mint && (
                <div className="absolute inset-1 rounded-full bg-[#ffe1a8]" aria-hidden />
              )}
              <Guide avatarKey={buddy.avatarKey} happy={last} className="relative h-16 w-16" />
            </div>
            {/* The live region stays in the page and only its words change: a region that is put in
                new with its words already in it is often not read out. */}
            <div aria-live="polite" aria-atomic className="min-w-0 flex-1">
              <p
                key={`say-${round}-${i}`}
                className={`tutor-pop relative p-3 text-left text-xl font-semibold ${look.says}`}
                data-testid="tutor-says"
              >
                <FractionText text={step.say} />
              </p>
              {picture && (
                <p className="sr-only" data-testid="tutor-picture-words">
                  {picture}
                </p>
              )}
            </div>
          </div>
          <ReadToMe text={step.say} language={language} part="lesson" />

          {/* The picture for this step (none when a step is only words) */}
          {!(step.scene.kind === "lines" && step.scene.lines.length === 0) && (
            <div
              key={`scene-${round}-${i}`}
              aria-hidden
              className={`flex min-h-48 w-full items-center justify-center p-3 ${look.board}`}
              data-testid="tutor-scene"
            >
              <ScenePicture scene={step.scene} headings={headings} language={language} />
            </div>
          )}

          <div className="flex items-center gap-3">
            {/* One lion per screen: the guide above is the lion, so a lion buddy steps back. In Soft
                Mint the guide above is the buddy itself. */}
            {!look.mint && buddy.avatarKey !== "lion" && (
              <Buddy {...buddy} mood={last ? "happy" : (step.mood ?? "idle")} size="sm" />
            )}
            <div className="flex flex-1 flex-col gap-1.5">
              <p
                className={`text-right text-base font-extrabold ${look.words}`}
                data-testid="tutor-step"
              >
                {ui.stepOf(i + 1, steps.length)}
              </p>
              <div className="flex h-3 gap-1" aria-hidden>
                {steps.map((_, k) => (
                  <span
                    key={k}
                    className={`flex-1 rounded-full ${k <= i ? look.stepOn : look.stepOffTutor}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {last && another && (
            <button
              type="button"
              onClick={() => {
                onWay?.(!second);
                setSecond(!second);
                setI(0);
                setRound((r) => r + 1);
              }}
              className={look.quiet}
            >
              {second ? howTo.firstWay : howTo.anotherWay}
            </button>
          )}

          <div className="mt-auto grid grid-cols-2 gap-3">
            {last ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setI(0);
                    setRound((r) => r + 1);
                  }}
                  className={look.quiet}
                >
                  {ui.again}
                </button>
                <button ref={nextRef} type="button" onClick={onClose} className={look.done}>
                  {ui.done}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setI((n) => Math.max(0, n - 1))}
                  disabled={i === 0}
                  className={look.quiet}
                >
                  {ui.back}
                </button>
                <button
                  ref={nextRef}
                  type="button"
                  onClick={() => setI((n) => n + 1)}
                  // "Volgende" is longer than "Next": keep the word whole on a small phone.
                  className={`${look.main} gap-2! px-2! whitespace-nowrap`}
                >
                  {ui.next} <ArrowRight className="h-6 w-6 shrink-0" />
                </button>
              </>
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

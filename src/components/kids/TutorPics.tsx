/**
 * The pictures a child works on in a lesson (TutorDo.tsx): the same scenes as the tutor, drawn big,
 * with places to tap. Plain HTML and SVG, nothing to download. Every number drawn comes from the
 * scene. The blocks are the approved base-ten blocks (docs/design/intelligent-teaching/
 * manipulatives): real cubes, ones turquoise, tens yellow, hundreds lavender.
 */
import type { CSSProperties, ReactNode } from "react";
import { messagesFor } from "@/i18n";
import { formatNumber as f } from "@/practice/numbers";
import { blocksOf, type Blocks, type Mark, type Pic, type TapAsk } from "@/practice/how-to/act";
import type { Token, Tone } from "@/practice/tutor";
import { GraphPiece, LessonGraph, PictoSvg, TableSvg, Under, POINT, wide } from "./LessonGraphs";
import { Bracket, Joined, LessonClock, Parts, Stars } from "./LessonPics";
import { ScenePicture } from "./Tutor";
import { DrawnPicture } from "./TutorDraws";
import { Check } from "./icons";
import { usePracticeLook } from "./practice-look";
import { FractionText } from "./ui";

/** The one place to tap now, and what a listening child hears there. */
export type Hit = { ask: TapAsk; label: string; onTap: () => void };
/** Places that are answers: tried ones are faded, the right one is marked at the end. */
export type Spots = {
  labels: string[];
  tried: number[];
  onPick: (i: number) => void;
};
type Props = {
  pic: Pic;
  /** How the picture looks when the step is done: room is kept for it. */
  last: Pic;
  hit?: Hit;
  spots?: Spots;
  headings: string[];
  language: string;
  /** Grades 1 to 3: bigger things. */
  big: boolean;
};

const TONE: Record<Tone, string> = {
  thousands: "text-violet-700",
  hundreds: "text-[#5b4fc4]",
  tens: "text-[#aa5003]",
  units: "text-[#006d70]",
  answer: "rounded-xl bg-yellow-200 px-1.5 text-zinc-950",
  muted: "text-zinc-600",
  plain: "text-zinc-950",
};
const times = <T,>(n: number, make: (i: number) => T) =>
  Array.from({ length: n }, (_, i) => make(i));

/** A soft ring round the thing itself; never smaller than a child's finger. */
export function Tap({
  hit,
  className = "",
  style,
  under = false,
}: {
  hit: Hit;
  className?: string;
  style?: CSSProperties;
  /** The hand stands below, clear of the number under the line. */
  under?: boolean;
}) {
  return (
    <button
      type="button"
      data-act="tap"
      aria-label={hit.label}
      onClick={hit.onTap}
      style={style}
      className={`act-hint border-brand-orange absolute z-10 min-h-[var(--tap,3rem)] min-w-[var(--tap,3rem)] rounded-2xl border-4 outline-none focus-visible:border-[#105b56] ${className}`}
    >
      <Hand under={under} />
    </button>
  );
}
/** The hand that shows where to tap. It never points at an answer. */
export function Hand({ under = false }: { under?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`act-hand absolute h-9 w-9 drop-shadow ${under ? "top-[4.9rem] left-1/2 -translate-x-1/3" : "-right-3 -bottom-4"}`}
      aria-hidden
    >
      <path
        d="M9 11V4.8a1.8 1.8 0 0 1 3.6 0V10l5.2 1.1c1.4.3 2.2 1.5 2 2.9l-.7 4.6A4 4 0 0 1 15.200 22H12a5 5 0 0 1-4.200-2.300L4.700 15a1.700 1.700 0 0 1 2.700-2z"
        fill="#ffe1b0"
        stroke="#1b2540"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
    </svg>
  );
}
/** A place in the picture that is an answer. */
export function Spot({
  spots,
  i,
  children,
  clear = false,
}: {
  spots: Spots;
  i: number;
  children: ReactNode;
  /** The picture itself is behind the button. */
  clear?: boolean;
}) {
  const tried = spots.tried.includes(i);
  return (
    <button
      type="button"
      data-act="spot"
      aria-label={spots.labels[i]}
      disabled={tried}
      onClick={() => spots.onPick(i)}
      className={`min-h-[var(--tap,3rem)] min-w-[var(--tap,3rem)] rounded-2xl ring-2 ring-[#8b80e8] transition active:scale-95 ${
        // Not bg-white/70: Chromium paints that mix bright blue here.
        clear ? (tried ? "bg-[rgba(255,255,255,0.7)]" : "") : "bg-white"
      } ${tried ? "opacity-35" : clear ? "" : "shadow-[0_3px_0_#d9d4ec]"}`}
    >
      {children}
    </button>
  );
}

// ---------- Number lines ----------

const LINE = 340;
const HIGH = 240;
/** The line keeps its shape on a small phone; places are shares of it. */
const lineBox: CSSProperties = { width: "100%", maxWidth: LINE, aspectRatio: `${LINE} / ${HIGH}` };
const at = (x: number, y: number): CSSProperties => ({
  left: `${(x / LINE) * 100}%`,
  top: `${(y / HIGH) * 100}%`,
});

function Jumps({ pic, hit }: { pic: Extract<Pic, { kind: "jumps" }>; hit?: Hit }) {
  const { stops, labels, shown, notes, hideLast, mark } = pic;
  const last = stops.length - 1;
  const back = stops[last] < stops[0];
  const [low, top] = [Math.min(...stops), Math.max(...stops)];
  const whole = top - low || 1;
  // A jump too far and then back again ("125, that is 25 too much"): only true distances work.
  const turns = low < Math.min(stops[0], stops[last]) || top > Math.max(stops[0], stops[last]);
  // Half of "7 221" stands outside its mark on the line.
  const longest = Math.max(...stops.map((s) => f(s).length));
  const pad = Math.min(44, Math.max(26, longest * 7.6));
  const room = LINE - 2 * pad;
  const sizes = stops.slice(1).map((s, i) => Math.abs(s - stops[i]));
  // True distances where they can be seen; else equal ones, with a break in the long jumps.
  const real = turns || Math.min(...sizes) / whole >= 40 / room || new Set(sizes).size === 1;
  const share = (i: number) => (real ? (stops[i] - low) / whole : back ? 1 - i / last : i / last);
  const x = (i: number) => pad + room * share(i);
  const gap = Math.min(...sizes.map((_, i) => Math.abs(x(i + 1) - x(i))));
  const size = Math.min(28, Math.max(15, (gap - 4) / (longest * 0.6)));
  // Long numbers close together stand on two levels.
  const two = longest * size * 0.6 > gap - 2;
  const high = Math.min(105, Math.max(44, gap * 0.8));
  const Y = 145;
  const arc = (i: number) =>
    `M ${x(i)} ${Y - 5} Q ${(x(i) + x(i + 1)) / 2} ${Y - 2 * high} ${x(i + 1)} ${Y - 5}`;
  const middle = (i: number) => (x(i) + x(i + 1)) / 2;
  // Never so big that the words of two jumps run into each other (−100 beside −1 000).
  const widest = Math.max(...labels.map((l) => l.length));
  const small = Math.min(26, Math.max(14, gap * 0.42), Math.max(14, (gap - 4) / (widest * 0.6)));
  // Long ones over short jumps stand on two levels too, rather than smaller than can be read.
  const up = widest * small * 0.6 > gap - 2;
  const next = hit ? shown + 1 : -1;
  return (
    <div className="relative" style={lineBox}>
      <svg viewBox={`0 0 ${LINE} ${HIGH}`} className="h-full w-full overflow-visible" aria-hidden>
        <line
          x1={4}
          y1={Y}
          x2={LINE - 4}
          y2={Y}
          stroke="#52525b"
          strokeWidth={4}
          strokeLinecap="round"
        />
        {!real &&
          sizes.map((s, i) =>
            s > 2 * Math.min(...sizes) ? (
              <g key={i} transform={`translate(${middle(i)} ${Y})`}>
                <rect x={-5} y={-6} width={10} height={12} fill="white" />
                <path d="M-7 8 L-1 -8 M1 8 L7 -8" stroke="#52525b" strokeWidth={2.5} />
              </g>
            ) : null,
          )}
        {stops.map((s, i) => (
          <g key={i} opacity={i <= shown || i === last || i === next ? 1 : 0.25}>
            <line x1={x(i)} y1={Y - 9} x2={x(i)} y2={Y + 9} stroke="#52525b" strokeWidth={3} />
            <text
              x={x(i)}
              y={Y + 50 + (two && i % 2 ? size + 4 : 0)}
              textAnchor="middle"
              fontSize={size}
              fontWeight={800}
              fill={i === shown && i > 0 ? "#1d4ed8" : "#18181b"}
            >
              {i <= shown || (i === last && !hideLast) ? f(s) : i === last || i === next ? "?" : ""}
            </text>
            {notes && (
              <text
                x={x(i)}
                y={Y + 74}
                textAnchor="middle"
                fontSize={Math.min(18, Math.max(14, gap / 3))}
                fontWeight={700}
                fill="#006d70"
              >
                {i <= shown || i === last ? notes[i] : ""}
              </text>
            )}
          </g>
        ))}
        {labels.slice(0, Math.max(shown, next)).map((label, i) => {
          const ghost = i >= shown;
          const now = i === shown - 1;
          return (
            <g key={`${i}-${ghost}`} className={now ? "tutor-pop" : undefined}>
              <path
                d={arc(i)}
                fill="none"
                stroke={ghost ? "#fdba74" : "#f97316"}
                strokeWidth={5}
                strokeLinecap="round"
                {...(ghost
                  ? { strokeDasharray: "2 10" }
                  : { pathLength: 1, className: now ? "tutor-draw" : undefined })}
              />
              <text
                x={middle(i)}
                y={Y - high - 8 - (up && i % 2 ? small + 3 : 0)}
                textAnchor="middle"
                fontSize={small}
                fontWeight={800}
                fill="#c2410c"
              >
                {label}
              </text>
            </g>
          );
        })}
        {mark?.on === "count" &&
          labels.slice(0, shown).map((_, i) => {
            const r = Math.max(9, Math.min(13, gap * 0.42));
            return (
              <g key={i} className="tutor-pop">
                <circle cx={middle(i)} cy={Y - high * 0.42} r={r} fill={POINT} />
                <text
                  x={middle(i)}
                  y={Y - high * 0.42 + 4.8}
                  textAnchor="middle"
                  fontSize={Math.max(12, r * 1.2)}
                  fontWeight={800}
                  fill="white"
                >
                  {i + 1}
                </text>
              </g>
            );
          })}
        {(mark?.on === "start" || mark?.on === "land") && (
          <NumberRing
            x={x(mark.on === "start" ? 0 : shown)}
            y={Y + 50 + (two && (mark.on === "start" ? 0 : shown) % 2 ? size + 4 : 0)}
            text={f(stops[mark.on === "start" ? 0 : shown])}
            size={size}
          />
        )}
        {mark?.on === "far" && (
          <g className="tutor-pop">
            <path
              d={`M${x(shown)} ${Y - 26} H${x(last) + (back ? 12 : -12)}`}
              stroke={POINT}
              strokeWidth={3.5}
              strokeDasharray="1 8"
              strokeLinecap="round"
            />
            <path
              d={
                back ? `M${x(last)} ${Y - 26} l12 -7 v14 Z` : `M${x(last)} ${Y - 26} l-12 -7 v14 Z`
              }
              fill={POINT}
            />
            <text
              x={(x(shown) + x(last)) / 2}
              y={Y - 38}
              textAnchor="middle"
              fontSize={26}
              fontWeight={800}
              fill={POINT}
            >
              {mark.text}
            </text>
          </g>
        )}
        {mark?.on === "span" && (
          <Bracket
            from={x(0)}
            to={x(shown)}
            y={Y + 66 + (two ? size + 4 : 0) + (notes ? 18 : 0)}
            text={mark.text}
          />
        )}
        {/* Where the child is now. */}
        <circle
          r={9}
          cy={Y}
          fill="#f97316"
          stroke="white"
          strokeWidth={3}
          style={{ transform: `translateX(${x(shown)}px)` }}
          className="transition-transform duration-500 motion-reduce:transition-none"
        />
      </svg>
      {hit && (
        <Tap
          hit={hit}
          under
          className="h-14 w-14 -translate-1/2 rounded-full"
          style={at(x(next), Y)}
        />
      )}
    </div>
  );
}

/** A ring round one number of the line. */
function NumberRing({ x, y, text, size }: { x: number; y: number; text: string; size: number }) {
  const w = Math.max(size * 1.2, wide(text, size)) + 12;
  return (
    <rect
      x={x - w / 2}
      y={y - size * 1.02}
      width={w}
      height={size * 1.4}
      rx={12}
      fill="none"
      stroke={POINT}
      strokeWidth={3}
      className="tutor-pop"
    />
  );
}

function Ruler({
  pic,
  last,
  hit,
  spots,
}: {
  pic: Extract<Pic, { kind: "ruler" }>;
  last: Pic;
  hit?: Hit;
  spots?: Spots;
}) {
  const pad = 34;
  const span = pic.to - pic.from;
  const x = (at: number) => pad + ((LINE - 2 * pad) * (at - pic.from)) / span;
  const Y = 115;
  const end = (at: number) => at === pic.from || at === pic.to;
  const named = pic.marks.filter((m) => m.label !== "");
  /** Two numbers close together, 3 228 and 3 251: the second one stands higher, on a stem. */
  const wide = (label: string) => label.replace(/\/.*/, "").length * 13 + 12;
  const above = named.filter((m) => m.tone !== "muted" && !end(m.at));
  const lifted = new Set<(typeof named)[number]>();
  above.forEach((m, i) => {
    const touches = above
      .slice(0, i)
      .some(
        (o) => !lifted.has(o) && Math.abs(x(o.at) - x(m.at)) < (wide(o.label) + wide(m.label)) / 2,
      );
    if (touches) lifted.add(m);
  });
  const LIFT = 34;
  // The place that is still open: a gap that gets its number, or a mark that is not there yet.
  const target =
    hit && last.kind === "ruler"
      ? last.marks.find((m) => !pic.marks.some((p) => p.at === m.at && p.label === m.label))?.at
      : undefined;
  return (
    <div className="relative" style={lineBox}>
      <svg viewBox={`0 0 ${LINE} ${HIGH}`} className="h-full w-full overflow-visible" aria-hidden>
        <line
          x1={pad}
          y1={Y}
          x2={LINE - pad}
          y2={Y}
          stroke="#52525b"
          strokeWidth={5}
          strokeLinecap="round"
        />
        {span <= 12 &&
          Number.isInteger(span) &&
          times(span + 1, (i) => (
            <line
              key={i}
              x1={x(pic.from + i)}
              x2={x(pic.from + i)}
              y1={Y - 10}
              y2={Y + 10}
              stroke="#52525b"
              strokeWidth={3}
            />
          ))}
        {pic.mark?.on === "spans" &&
          pic.mark.spans.map((s) => (
            <Bracket key={s.from} from={x(s.from)} to={x(s.to)} y={Y + 64} text={s.text} />
          ))}
        {[...lifted].map((m) => (
          <line
            key={`stem-${m.at}`}
            x1={x(m.at)}
            x2={x(m.at)}
            y1={Y - 8}
            y2={Y - 14 - LIFT}
            stroke="#52525b"
            strokeWidth={2}
          />
        ))}
        {/* A mark without a label is only a small line. */}
        {pic.marks
          .filter((m) => m.label === "")
          .map((m) => (
            <line
              key={m.at}
              x1={x(m.at)}
              x2={x(m.at)}
              y1={Y - 7}
              y2={Y + 7}
              stroke="#71717a"
              strokeWidth={2}
            />
          ))}
      </svg>
      {named.map((m) => {
        // Where two marks stand in one place ("4" and "end"), the plain one goes below.
        const below =
          m.tone === "muted" ||
          (end(m.at) && !named.some((o) => o !== m && o.at === m.at && o.tone === "muted"));
        const i = m.at === pic.from ? 0 : 1;
        const label = (
          <span
            className={`text-2xl font-extrabold whitespace-nowrap ${m.label === "□" ? "" : TONE[m.tone]}`}
          >
            {m.label === "□" ? <Box /> : <FractionText text={m.label} />}
          </span>
        );
        return (
          <span
            key={`${m.at}-${m.tone}-${m.label}`}
            className="tutor-pop absolute flex w-0 flex-col items-center"
            style={{
              left: at(x(m.at), 0).left,
              ...(below
                ? { top: `${((Y + 8) / HIGH) * 100}%` }
                : { bottom: `${((HIGH - Y + 8 + (lifted.has(m) ? LIFT : 0)) / HIGH) * 100}%` }),
            }}
          >
            {below && (
              <span className="leading-none text-zinc-500" aria-hidden>
                {end(m.at) ? "\u00a0" : "▲"}
              </span>
            )}
            {spots && end(m.at) ? (
              <Spot spots={spots} i={i}>
                <span className="px-2">{label}</span>
              </Spot>
            ) : (
              <span aria-hidden>{label}</span>
            )}
            {!below && (
              <span className="leading-none text-zinc-600" aria-hidden>
                ▼
              </span>
            )}
          </span>
        );
      })}
      {hit && target !== undefined && (
        <Tap
          hit={hit}
          under
          className="h-14 w-14 -translate-1/2 rounded-full"
          style={at(x(target), Y)}
        />
      )}
    </div>
  );
}

// ---------- Things to share, group and lay in rows ----------

const Dot = ({ px, tone = "bg-blue-500", pop }: { px: number; tone?: string; pop?: number }) => (
  <span
    className={`inline-block shrink-0 rounded-full ${tone} ${pop === undefined ? "" : "tutor-pop"}`}
    style={{ width: px, height: px, animationDelay: pop ? `${pop * 90}ms` : undefined }}
  />
);

function Sharing({
  pic,
  hit,
  big,
}: {
  pic: Extract<Pic, { kind: "sharing" }>;
  hit?: Hit;
  big: boolean;
}) {
  const left = pic.total - pic.rounds * pic.kids;
  const px = big ? 24 : 20;
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="relative">
        <div
          aria-hidden
          className="flex min-h-14 w-fit min-w-32 flex-wrap items-center justify-center gap-1.5 rounded-3xl bg-[#fff1d6] p-3"
          style={{ maxWidth: 10 * (px + 6) + 24 }}
        >
          {times(left, (i) => (
            <Dot key={i} px={px} tone="bg-orange-400" />
          ))}
        </div>
        {hit && <Tap hit={hit} className="-inset-1.5 rounded-3xl" />}
      </div>
      <div className="flex w-full justify-center gap-2" aria-hidden>
        {times(pic.kids, (k) => (
          <div key={k} className="flex max-w-20 flex-1 flex-col items-center gap-1">
            <Face />
            <div
              className="flex w-full flex-col items-center gap-1 rounded-2xl bg-[#e4f1fb] py-2"
              style={{ minHeight: Math.min(5, pic.total / pic.kids) * (px + 4) + 16 }}
            >
              {times(pic.rounds, (r) => (
                <Dot
                  key={r}
                  px={px}
                  tone="bg-orange-400"
                  pop={r === pic.rounds - 1 ? k : undefined}
                />
              ))}
            </div>
            {pic.mark?.on === "each" && (
              <span className="text-2xl leading-none font-extrabold text-[#c2410c]">
                {pic.mark.text}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
const Face = () => (
  <svg viewBox="0 0 40 40" className="h-10 w-10">
    <circle cx={20} cy={20} r={18} fill="#ffc83d" />
    <circle cx={14} cy={17} r={2.5} fill="#1b2540" />
    <circle cx={26} cy={17} r={2.5} fill="#1b2540" />
    <path
      d="M12 24 q8 8 16 0"
      stroke="#1b2540"
      strokeWidth={2.5}
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);

function Grouping({ pic, hit }: { pic: Extract<Pic, { kind: "grouping" }>; hit?: Hit }) {
  const { total, size, made } = pic;
  const px = total <= 12 ? 24 : total <= 24 ? 17 : 11;
  const used = Math.min(total, made * size);
  const across = Math.min(size, size <= 3 ? size : Math.ceil(Math.sqrt(size)));
  return (
    <div className="flex w-full flex-col items-center gap-4">
      {used < total && (
        <div className="relative">
          <div
            aria-hidden
            className="flex flex-wrap justify-center gap-1.5 rounded-3xl bg-[#f3f1fb] p-3"
            style={{ maxWidth: 10 * (px + 6) + 24 }}
          >
            {times(total - used, (i) => (
              <Dot key={i} px={px} />
            ))}
          </div>
          {hit && <Tap hit={hit} className="-inset-1.5 rounded-3xl" />}
        </div>
      )}
      <div className="flex flex-wrap justify-center gap-2" aria-hidden>
        {times(made, (g) => {
          const n = Math.min(size, total - g * size);
          const odd = n < size;
          return (
            <span
              key={g}
              className={`tutor-pop flex flex-wrap justify-center gap-1 rounded-2xl border-4 p-1.5 ${
                odd ? "border-dashed border-orange-400" : "border-blue-200"
              }`}
              style={{ width: across * (px + 4) + 18 }}
            >
              {times(n, (i) => (
                <Dot key={i} px={px} tone={odd ? "bg-orange-400" : "bg-blue-500"} />
              ))}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** Empty boxes that the child fills, one equal group in each; then one count for every box. */
function Plates({ pic, hit }: { pic: Extract<Pic, { kind: "plates" }>; hit?: Hit }) {
  const { count, size, filled, said = 0, total } = pic;
  const across = size <= 4 ? Math.min(size, 2) : size <= 6 ? 3 : size <= 8 ? 4 : 5;
  // Many boxes: small ones, four next to each other, so that they fit on a small phone.
  const many = count > 8 || (count > 6 && size > 4);
  const wanted = size <= 4 ? 28 : size <= 6 ? 24 : 18;
  const px = many ? Math.min(wanted, Math.floor(56 / across) - 4) : wanted;
  const box = many ? 68 : Math.max(76, across * (px + 4) + 22);
  const perRow = many ? 4 : count === 4 || box > 100 ? 2 : 3;
  const next = hit?.ask === "plate" ? filled : hit ? said : -1;
  const high = Math.ceil(size / across) * (px + 4) + 16;
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div
        className={`flex flex-wrap justify-center gap-y-1 ${many ? "gap-x-2" : "gap-x-4"}`}
        style={{ maxWidth: perRow * (box + 16) }}
      >
        {times(count, (i) => (
          <div key={i} className="flex flex-col items-center">
            <div className="relative">
              <span
                aria-hidden
                className={`flex flex-wrap content-center items-center justify-center gap-1 rounded-2xl border-4 ${
                  i < filled ? "border-blue-200" : "border-dashed border-zinc-300"
                }`}
                style={{ width: box, height: Math.max(many ? 48 : 60, high) }}
              >
                {i < filled &&
                  times(size, (k) => (
                    <span key={k} className="tutor-pop flex leading-none">
                      <Dot px={px} />
                    </span>
                  ))}
              </span>
              {hit && i === next && <Tap hit={hit} className="-inset-1" />}
            </div>
            <b
              aria-hidden
              className={`text-[#c2410c] ${many ? "h-6 text-lg leading-6" : "h-8 text-2xl"}`}
            >
              {i < said && <span className="tutor-pop inline-block">{(i + 1) * size}</span>}
            </b>
          </div>
        ))}
      </div>
      {total && (
        <b
          aria-hidden
          className="tutor-pop rounded-2xl border-4 border-[#c2410c] px-4 text-4xl font-extrabold"
        >
          {total}
        </b>
      )}
    </div>
  );
}

function Rows({ pic, last, hit }: { pic: Extract<Pic, { kind: "dots" }>; last: Pic; hit?: Hit }) {
  // Dots that turn: rows become columns, and every dot keeps its size.
  const turns = last.kind === "dots" && last.cols !== pic.cols;
  const rows = last.kind === "dots" && !turns ? last.rows : pic.rows;
  const [long, high] = pic.first
    ? [Math.max(rows, pic.cols), Math.max(rows, pic.cols)]
    : [pic.cols, rows];
  const px = Math.floor(Math.min(30, 280 / long - 6, (pic.first ? 245 : rows > 6 ? 200 : 270) / high - 8));
  const split = hit?.ask === "split" || hit?.ask === "turn";
  const { mark } = pic;
  return (
    <div
      className={`relative flex flex-col gap-2 ${mark?.on === "all" ? "items-center rounded-2xl p-2 ring-4 ring-[#c2410c]" : ""}`}
    >
      {times(rows, (r) => {
        const there = r < pic.rows;
        return (
          <div
            key={`${r}-${there}`}
            className={`relative ${mark?.on === "split" && r === mark.n ? "mt-5" : ""} ${
              mark?.on === "row" && r === 0 ? "rounded-xl p-1 ring-4 ring-[#c2410c]" : ""
            }`}
          >
            {(mark?.on === "rows" || (mark?.on === "row" && r === 0)) && (
              <b
                aria-hidden
                className="tutor-pop absolute top-1/2 right-full mr-2 -translate-y-1/2 text-2xl text-[#c2410c]"
              >
                {mark.on === "row" ? mark.text : (r + 1) * (mark.by ?? 1)}
              </b>
            )}
            <div
              aria-hidden
              className={`flex justify-center gap-1.5 ${there ? "tutor-pop" : "opacity-20"}`}
            >
              {times(pic.cols, (c) => (
                <span key={c} className={pic.splitAt === c ? "ml-6" : ""}>
                  <Dot
                    px={px}
                    tone={
                      !there
                        ? "bg-zinc-400"
                        : (pic.splitAt !== undefined && c >= pic.splitAt) ||
                            (pic.first === "row" && r === 0) ||
                            (pic.first === "col" && c === 0)
                          ? "bg-orange-400"
                          : "bg-blue-500"
                    }
                  />
                </span>
              ))}
            </div>
            {hit && !split && r === pic.rows && (
              <Tap hit={hit} className="top-1/2 -right-3 -left-3 h-12 -translate-y-1/2" />
            )}
          </div>
        );
      })}
      {hit && split && <Tap hit={hit} className="-inset-3" />}
      <Under text={mark?.on === "all" ? mark.text : undefined} />
    </div>
  );
}

// ---------- Bars and strips ----------

function Bar({ pic, hit }: { pic: Extract<Pic, { kind: "bar" }>; hit?: Hit }) {
  const rest = pic.d - pic.a - pic.b;
  const { mark } = pic;
  const ringed = mark?.on === "part" ? mark.n : mark?.on === "one" ? 1 : 0;
  return (
    <div className="w-full px-2">
      <div className="relative">
        <div aria-hidden className="flex h-28 overflow-hidden rounded-2xl border-4 border-zinc-700">
          {times(pic.d, (i) => (
            <span
              key={i}
              className={`flex-1 border-r-[3px] border-zinc-700 transition-colors duration-300 last:border-r-0 motion-reduce:transition-none ${
                i < pic.a ? "bg-blue-500" : i < pic.a + pic.b ? "bg-orange-400" : "bg-white"
              } flex items-center justify-center text-2xl font-extrabold text-zinc-950`}
            >
              {mark?.on === "rest" && i >= pic.a + pic.b ? i - pic.a - pic.b + 1 : ""}
            </span>
          ))}
        </div>
        {ringed > 0 && (
          <span
            aria-hidden
            className="tutor-pop absolute -top-2 -bottom-2 -left-2 rounded-2xl border-4 border-[#c2410c]"
            style={{ width: `calc(${(ringed / pic.d) * 100}% + 14px)` }}
          />
        )}
        {hit && <Tap hit={hit} className="-inset-2 rounded-3xl" />}
      </div>
      {/* How many in each part, so the colour is never the only clue. */}
      <div className="mt-2 flex text-center text-3xl font-black text-zinc-950" aria-hidden>
        {pic.a > 0 && <span style={{ flex: pic.a }}>{f(pic.a)}</span>}
        {pic.b > 0 && <span style={{ flex: pic.b }}>{f(pic.b)}</span>}
        {rest > 0 && <span style={{ flex: rest }}>&nbsp;</span>}
      </div>
      {mark && "text" in mark && (
        <Under text={mark.on === "one" ? `1 → ${mark.text}` : mark.text} />
      )}
    </div>
  );
}

type Strip = { n: number; d: number; label?: string };
const STRIP = ["bg-brand-mint", "bg-brand-lavender", "bg-brand-orange", "bg-brand-teal"];
function Strips({
  strips,
  last,
  hit,
  each,
}: {
  strips: Strip[];
  last: Pic;
  hit?: Hit;
  /** A number in every piece. */
  each?: string;
}) {
  const after =
    last.kind === "visual" && last.visual.kind === "fractionStrips" ? last.visual.strips : strips;
  const target = after.findIndex((x, i) => strips[i]?.d !== x.d);
  return (
    <div className="flex w-full flex-col gap-5">
      {strips.map((x, k) => (
        <div key={k} className="flex w-full items-center gap-3">
          <div className="relative flex-1">
            <div
              aria-hidden
              className="flex h-24 overflow-hidden rounded-xl border-[3px] border-zinc-600"
            >
              {times(x.d, (i) => (
                <span
                  key={`${x.d}-${i}`}
                  className={`tutor-pop flex-1 border-r-2 border-zinc-600 last:border-r-0 ${
                    i < x.n ? STRIP[k % STRIP.length] : "bg-white"
                  } flex items-center justify-center text-3xl font-extrabold text-[#c2410c]`}
                >
                  {each}
                </span>
              ))}
            </div>
            {hit?.ask === "cut" && k === target && <Tap hit={hit} className="-inset-1.5" />}
          </div>
          {x.label && (
            <span className="w-14 shrink-0 text-center text-3xl font-extrabold" aria-hidden>
              <FractionText text={x.label} />
            </span>
          )}
        </div>
      ))}
      {hit?.ask === "together" && (
        <div className="relative h-20">
          <Tap hit={hit} className="inset-0 border-dashed" />
        </div>
      )}
    </div>
  );
}

// ---------- Tens and ones ----------

function Sticks({
  tens,
  ones,
  hit,
  big,
  called,
}: {
  tens: number;
  ones: number;
  hit?: Hit;
  big: boolean;
  /** The name of the tens and of the ones. */
  called?: string[];
}) {
  const under = (i: number) =>
    called?.[i] && (
      <b aria-hidden className="tutor-pop w-full text-center text-2xl text-[#c2410c]">
        {called[i]}
      </b>
    );
  const high = big ? "h-24" : "h-20";
  const onTens = hit && ["openTen", "addTens", "takeTens"].includes(hit.ask);
  const stick = (k: number) => (
    <span key={k} className={`${high} w-[5px] rounded-full bg-amber-700`} />
  );
  return (
    <div className="flex w-full flex-wrap items-end justify-center gap-x-6 gap-y-5">
      {(tens > 0 || onTens) && (
        <div className="relative flex min-h-24 min-w-14 flex-wrap justify-center gap-3">
          {times(tens, (i) => (
            <span key={i} aria-hidden className="tutor-pop relative flex gap-px">
              {times(10, stick)}
              <span className="absolute top-1/2 -right-0.5 -left-0.5 h-3 -translate-y-1/2 rounded bg-rose-500" />
            </span>
          ))}
          {under(0)}
          {hit && onTens && <Tap hit={hit} className="-inset-2" />}
        </div>
      )}
      {(ones > 0 || (hit && !onTens)) && (
        <div className="relative flex min-h-24 min-w-14 flex-wrap items-end justify-center gap-x-5 gap-y-2">
          {/* In fives, so a child can count them. */}
          {times(Math.ceil(ones / 5), (g) => (
            <span key={g} aria-hidden className="flex gap-2">
              {times(Math.min(5, ones - g * 5), (k) => (
                <span key={k} className="tutor-pop">
                  <span className="flex">{stick(k)}</span>
                </span>
              ))}
            </span>
          ))}
          {under(1)}
          {hit && !onTens && <Tap hit={hit} className="-inset-2" />}
        </div>
      )}
    </div>
  );
}

const MATERIAL = {
  ones: { face: "#3adad1", top: "#d6fff6", side: "#0bb2ad", edge: "#006d70" },
  tens: { face: "#ffc339", top: "#fff3ae", side: "#ee8d0c", edge: "#aa5003" },
  hundreds: { face: "#b0a6f7", top: "#f3f0ff", side: "#8b80e8", edge: "#463b9e" },
} as const;
/** Real cubes on the approved 26-unit grid: 1, a column of 10, or 10 by 10. */
function Block({ kind, cube }: { kind: keyof typeof MATERIAL; cube: number }) {
  const m = MATERIAL[kind];
  const cols = kind === "hundreds" ? 10 : 1;
  const rows = kind === "ones" ? 1 : 10;
  const [w, h] = [26 * cols, 26 * rows];
  const lines = [
    ...times(rows - 1, (i) => `M0 ${6.6 + 26 * (i + 1)}H${w}`),
    ...times(cols - 1, (i) => `M${26 * (i + 1)} 6.6V${h + 6.6}`),
  ].join("");
  return (
    <svg
      viewBox={`-1 -1 ${w + 9} ${h + 9}`}
      style={{ width: ((w + 9) * cube) / 26, height: ((h + 9) * cube) / 26 }}
      className="tutor-pop shrink-0"
      data-block={kind}
      stroke={m.edge}
      strokeWidth={kind === "ones" ? 1.2 : 2}
      strokeLinejoin="round"
    >
      <path d={`M0 6.6L7 0H${w + 7}L${w} 6.6Z`} fill={m.top} />
      <path d={`M${w} 6.6L${w + 7} 0V${h}L${w} ${h + 6.6}Z`} fill={m.side} />
      <rect y={6.6} width={w} height={h} rx={kind === "ones" ? 3 : 1} fill={m.face} />
      <path d={lines} fill="none" />
    </svg>
  );
}
function BlockRow({ blocks, hit }: { blocks: Blocks; hit?: Hit }) {
  const { hundreds, tens, ones } = blocks;
  // Never under 6 px a cube: smaller, a ten is only a stripe.
  const cube = hundreds > 0 || tens > 9 ? 6 : tens > 0 ? 10 : 20;
  const tap: Partial<Record<keyof Blocks, TapAsk[]>> = {
    hundreds: ["openHundredBlock"],
    tens: ["openTenBlock"],
  };
  const blocksIn = (kind: keyof Blocks, n: number) => {
    const on = hit && tap[kind]?.includes(hit.ask) ? hit : undefined;
    return times(n, (i) => (
      <span
        key={`${kind}-${i}`}
        className="relative shrink-0"
        // Any one of them will do; the last one has the ring, and is the one for the keyboard.
        onClick={on && i < n - 1 ? on.onTap : undefined}
      >
        <Block kind={kind} cube={kind === "ones" ? Math.max(cube, 12) : cube} />
        {on && i === n - 1 && (
          <Tap
            hit={on}
            className="inset-0 -top-1.5 left-1/2 h-[calc(100%+0.75rem)] min-w-[max(3rem,calc(100%+0.75rem))] -translate-x-1/2"
          />
        )}
      </span>
    ));
  };
  // Loose ones that must be tied are one heap; the whole heap can be tapped.
  const heap = hit && ["makeTen", "makeHundred"].includes(hit.ask);
  return (
    <div className="relative">
      <div
        className="flex w-full flex-wrap items-end justify-center gap-x-1 gap-y-1.5"
        aria-hidden={!hit || heap}
      >
        {blocksIn("hundreds", hundreds)}
        {/* Tens and ones stay together when the row is full. */}
        <span
          className={`flex flex-wrap items-end justify-center gap-x-1 gap-y-1.5 ${hundreds > 0 ? "ml-1.5" : ""}`}
        >
          {heap
            ? times(tens, (i) => <Block key={i} kind="tens" cube={10} />)
            : blocksIn("tens", tens)}
          {ones > 0 && (
            <span
              className={`ml-1 flex flex-wrap items-end gap-0.5 ${hundreds > 0 || tens > 0 ? "w-20" : "w-36"}`}
            >
              {times(ones, (i) => (
                <Block key={i} kind="ones" cube={Math.max(cube, 12)} />
              ))}
            </span>
          )}
        </span>
      </div>
      {hit && heap && <Tap hit={hit} className="-inset-3" />}
    </div>
  );
}

// ---------- Numbers ----------

const Box = () => (
  <span className="inline-block h-[1.15em] w-[1.15em] rounded-lg border-4 border-dashed border-[#8b80e8] bg-white align-[-0.2em]" />
);

function Lines({
  pic,
  hit,
  spots,
  big,
}: {
  pic: Extract<Pic, { kind: "lines" }>;
  hit?: Hit;
  spots?: Spots;
  big: boolean;
}) {
  if (spots)
    return (
      <div className="flex flex-wrap justify-center gap-2">
        {pic.lines[0].map((t, i) => (
          <Spot key={i} spots={spots} i={i}>
            <span
              className={`px-1 text-3xl font-extrabold ${t.tone === "answer" ? TONE.answer : ""}`}
            >
              {t.text}
            </span>
          </Spot>
        ))}
      </div>
    );
  const chars = Math.max(1, ...pic.lines.map((l) => l.reduce((n, t) => n + t.text.length + 1, 0)));
  const track =
    pic.lines.length === 1 &&
    pic.lines[0].length > 2 &&
    !/[=+−×÷]/.test(pic.lines[0].map((t) => t.text).join(""));
  const size = track
    ? big
      ? 34
      : 28
    : Math.max(20, Math.min(big ? 48 : 42, 330 / (chars * 0.6), 150 / pic.lines.length));
  const blocks = blocksOf(pic);
  // Two rows of hundreds: the numbers make room, so that the buttons stay on the screen.
  const full = blocks !== null && blocks.hundreds > 4;
  return (
    <div className={`flex w-full flex-col items-center ${full ? "gap-1.5" : "gap-3"}`}>
      <div
        aria-hidden
        className={`flex max-w-full flex-col items-center leading-tight font-extrabold ${full ? "gap-0.5" : "gap-2"}`}
        style={{ fontSize: blocks ? Math.min(size, full ? 21 : 30) : size }}
      >
        {pic.lines.map((line, i) => (
          <Line key={i} line={line} mark={pic.mark} />
        ))}
      </div>
      {blocks && <BlockRow blocks={blocks} hit={hit} />}
    </div>
  );
}
const Line = ({ line, mark }: { line: Token[]; mark?: Mark }) => (
  <p className="flex flex-wrap items-center justify-center gap-x-[0.25em] gap-y-1">
    {line.map((t, i) => {
      const [before, after] = t.text.split("□");
      return (
        <span key={`${i}-${t.text}`} className={after === undefined ? TONE[t.tone ?? "plain"] : ""}>
          {mark?.on === "piece" ? (
            <>
              {t.text.slice(0, mark.from)}
              <mark className="rounded-lg bg-yellow-200 px-0.5 text-inherit">
                {t.text.slice(mark.from, mark.to)}
              </mark>
              {t.text.slice(mark.to)}
            </>
          ) : after === undefined ? (
            <FractionText text={t.text} />
          ) : (
            <>
              <FractionText text={before} />
              <Box />
              <FractionText text={after} />
            </>
          )}
        </span>
      );
    })}
  </p>
);

function Chart({
  pic,
  last,
  hit,
  spots,
  headings,
}: {
  pic: Extract<Pic, { kind: "chart" }>;
  last: Pic;
  hit?: Hit;
  spots?: Spots;
  headings: string[];
}) {
  const places = Math.max(...pic.numbers.map((n) => String(n).length));
  const target = last.kind === "chart" ? last.highlight : undefined;
  const byDigit =
    spots && spots.labels.length === pic.numbers.length && pic.highlight !== undefined;
  const text = places > 5 ? "text-3xl" : "text-4xl";
  const { mark } = pic;
  const later = (p: number) =>
    mark?.on === "later" && pic.highlight !== undefined && p < pic.highlight;
  // Four numbers or more: a little lower (still a 48px target), so the last step fits a phone.
  const height = pic.numbers.length > 3 ? "h-12" : "h-14";
  return (
    <div className="w-full">
      <div className="relative flex w-full justify-center gap-1">
        {times(places, (c) => {
          const p = places - 1 - c;
          const lit = p === pic.highlight;
          const cells = pic.numbers.map((n, r) => {
            const d = String(n).at(-1 - p) ?? "";
            return (
              <span
                key={r}
                className={`flex ${height} items-center justify-center font-extrabold ${text} ${lit ? "bg-yellow-200" : "bg-white"}`}
              >
                {byDigit && lit && spots ? (
                  <Spot spots={spots} i={r}>
                    <span aria-hidden>{d}</span>
                  </Spot>
                ) : (
                  <span aria-hidden>{d}</span>
                )}
              </span>
            );
          });
          return (
            <div
              key={p}
              className={`relative flex max-w-20 min-w-0 flex-1 flex-col gap-0.5 overflow-visible rounded-2xl p-1 ${lit ? "bg-yellow-400" : "bg-zinc-200"} ${later(p) ? "opacity-30" : ""} ${
                mark?.on === "left" && c === 0 ? "ring-4 ring-[#c2410c]" : ""
              }`}
            >
              <span
                aria-hidden
                className={`py-1 text-center text-base font-extrabold ${
                  mark?.on === "names"
                    ? "rounded-xl bg-[#ffedd5] text-[#c2410c] ring-2 ring-[#c2410c]"
                    : "text-zinc-700"
                }`}
              >
                {headings[p]}
              </span>
              {cells}
              {hit && p === target && <Tap hit={hit} className="-inset-1" />}
              {spots && !byDigit && (
                <button
                  type="button"
                  data-act="spot"
                  aria-label={headings[p]}
                  disabled={spots.tried.includes(c)}
                  onClick={() => spots.onPick(c)}
                  className="absolute inset-0 rounded-2xl ring-2 ring-[#8b80e8] disabled:bg-white/60"
                />
              )}
            </div>
          );
        })}
      </div>
      <Under text={mark?.on === "worth" ? mark.text : undefined} />
    </div>
  );
}

function Area({
  rowParts,
  colParts,
  filled,
  gap,
  mark,
}: {
  rowParts: number[];
  colParts: number[];
  filled: number;
  gap: boolean;
  mark?: Mark;
}) {
  // "1 200 000" must fit in one of three boxes next to each other.
  const longest = f(Math.max(...rowParts) * Math.max(...colParts)).length;
  const letters = Math.min(24, (290 / colParts.length - 10) / (longest * 0.58));
  return (
    <div className="w-full">
      {mark?.on === "heads" && (
        <div
          aria-hidden
          className="tutor-pop ml-8 text-center text-3xl font-extrabold text-[#c2410c]"
        >
          {mark.text}
          <div className="mx-6 mb-1 h-3 rounded-t-lg border-4 border-b-0 border-[#c2410c]" />
        </div>
      )}
      <div
        aria-hidden
        className="grid w-full items-center gap-1.5 text-center text-2xl font-extrabold"
        style={{ gridTemplateColumns: `auto repeat(${colParts.length}, minmax(0, 1fr))` }}
      >
        <span className="text-zinc-500">×</span>
        {colParts.map((c, i) => (
          <span key={i} className="text-[#aa5003]">
            {f(c)}
          </span>
        ))}
        {rowParts.map((r, ri) => [
          <span key={`r${ri}`} className="pr-1 text-[#006d70]">
            {f(r)}
          </span>,
          ...colParts.map((c, ci) => {
            const cell = ri * colParts.length + ci;
            const done = cell < filled;
            return (
              <span
                key={`${ri}-${ci}-${done}`}
                style={{ fontSize: letters }}
                className={`flex min-h-20 items-center justify-center rounded-xl border-4 ${
                  done ? "border-green-500 bg-green-100" : "border-zinc-300 bg-white"
                } ${cell === filled - 1 ? "tutor-pop" : ""} ${
                  mark?.on === "open" && cell === filled
                    ? "border-dashed border-[#c2410c]! text-[#c2410c]"
                    : ""
                }`}
              >
                {done ? (
                  f(r * c)
                ) : mark?.on === "open" && cell === filled ? (
                  mark.text
                ) : gap && cell === filled ? (
                  <Box />
                ) : (
                  ""
                )}
              </span>
            );
          }),
        ])}
      </div>
      <Under text={mark?.on === "all" ? mark.text : undefined} />
    </div>
  );
}

/** The picture of a step, with the place to tap when there is something to do. */
export function Picture(props: Props) {
  const { pic, last, hit, spots, headings, language, big } = props;
  const ring = (className: string, style?: CSSProperties) =>
    hit && <Tap hit={hit} className={className} style={style} />;
  switch (pic.kind) {
    case "drawn":
      return (
        <div className="flex w-full flex-col items-center">
          <DrawnPicture pic={pic} hit={hit} spots={spots} />
          <Under text={pic.mark?.on === "sum" ? pic.mark.text : undefined} />
        </div>
      );
    case "clock":
      return (
        <LessonClock
          pic={pic}
          next={hit && last.kind === "clock" ? last.rim[pic.rim.length]?.at : undefined}
          ring={ring}
        />
      );
    case "parts":
      return <Parts pic={pic} />;
    case "joined":
      return <Joined parts={pic.parts} />;
    case "stars":
      return <Stars pic={pic} />;
    case "graph":
      return (
        <LessonGraph
          pic={pic}
          ring={ring}
          spot={
            spots &&
            ((i, style) => (
              <button
                key={i}
                type="button"
                data-act="spot"
                aria-label={spots.labels[i]}
                disabled={spots.tried.includes(i)}
                onClick={() => spots.onPick(i)}
                style={style}
                className="absolute rounded-2xl ring-2 ring-[#8b80e8] ring-inset active:bg-[#8b80e8]/20 disabled:bg-white/70"
              />
            ))
          }
        />
      );
    case "picto":
      return (
        <PictoSvg
          graph={pic.graph}
          emoji={messagesFor(language).mq.thingEmoji[pic.graph.thing]}
          size={{ w: 340, h: 170 }}
          look={pic}
        />
      );
    case "graphPiece":
      return <GraphPiece pic={pic} tapping={!!hit} ring={ring} />;
    case "jumps":
      return <Jumps pic={pic} hit={hit} />;
    case "ruler":
      return <Ruler pic={pic} last={last} hit={hit} spots={spots} />;
    case "sharing":
      return <Sharing pic={pic} hit={hit} big={big} />;
    case "grouping":
      return <Grouping pic={pic} hit={hit} />;
    case "plates":
      return <Plates pic={pic} hit={hit} />;
    case "dots":
      return <Rows pic={pic} last={last} hit={hit} />;
    case "bar":
      return <Bar pic={pic} hit={hit} />;
    case "blocks":
      return (
        <div className="flex w-full flex-col items-center gap-5">
          <p aria-hidden className="text-4xl font-extrabold">
            {pic.text}
          </p>
          <BlockRow blocks={pic.blocks} hit={hit} />
        </div>
      );
    case "lines":
      return <Lines pic={pic} hit={hit} spots={spots} big={big} />;
    case "chart":
      return <Chart pic={pic} last={last} hit={hit} spots={spots} headings={headings} />;
    case "area":
      return <Area {...pic} gap={false} />;
    case "areaGap":
      return <Area {...pic} gap />;
    case "visual":
      if (pic.visual.kind === "bundles" && !pic.visual.hundreds)
        return (
          <Sticks
            tens={pic.visual.tens}
            ones={pic.visual.ones}
            hit={hit}
            big={big}
            called={pic.mark?.on === "called" ? pic.mark.names : undefined}
          />
        );
      if (pic.visual.kind === "table") return <TableSvg table={pic.visual} mark={pic.mark} />;
      if (pic.visual.kind === "fractionStrips")
        return (
          <Strips
            strips={pic.visual.strips}
            last={last}
            hit={hit}
            each={pic.mark?.on === "each" ? pic.mark.text : undefined}
          />
        );
  }
  return (
    <div className="relative w-full">
      <div aria-hidden>
        {pic.kind !== "groups" && (
          <ScenePicture scene={pic} headings={headings} language={language} />
        )}
        <Under text={pic.mark?.on === "called" ? pic.mark.names.join(" ") : undefined} />
      </div>
      {hit && <Tap hit={hit} className="-inset-2" />}
    </div>
  );
}

/** An answer to choose, big, under the picture. */
export function AnswerKeys({
  options,
  tried,
  right,
  onPick,
  label,
}: {
  options: string[];
  tried: number[];
  /** Set when the question is over. */
  right: number | null;
  onPick: (i: number) => void;
  label: string;
}) {
  const look = usePracticeLook();
  // "1 197 000" three times next to each other: smaller letters, so that no button leaves the screen.
  const long = Math.max(...options.map((x) => x.length)) * options.length;
  // Words may take two lines; numbers may not.
  const words = options.some((o) => o.length > 8 && /\p{L}{3}/u.test(o));
  const text = words
    ? "text-lg leading-tight"
    : long <= 14
      ? "text-3xl"
      : long <= 20
        ? "text-2xl"
        : long <= 25
          ? "text-xl"
          : "text-lg";
  const tight = words || long > 14;
  return (
    <div role="group" aria-label={label} className="flex gap-2.5" data-testid="act-options">
      {options.map((option, i) => {
        const gone = tried.includes(i);
        return (
          <button
            key={option}
            type="button"
            data-act="key"
            disabled={gone || right !== null}
            onClick={() => onPick(i)}
            className={`relative flex min-h-16 min-w-0 flex-1 basis-0 items-center justify-center gap-0.5 px-1 font-extrabold [@media(max-height:600px)]:min-h-12 ${text} ${look.key} ${look.keyRing(right === i)} ${gone ? "opacity-35" : ""}`}
          >
            {right === i && (
              <Check
                className={`h-6 w-6 shrink-0 ${look.keySign} ${tight ? "absolute -top-2 -left-1 rounded-full bg-white" : ""}`}
              />
            )}
            <FractionText text={option} />
          </button>
        );
      })}
    </div>
  );
}

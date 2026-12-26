/**
 * Draws a question's picture (see src/practice/visuals.ts) with plain HTML and colours: no
 * images to download. Each picture has a short spoken description for screen readers.
 */
import { placeShortOf, placesOf } from "@/practice/place-names";
import { messagesFor, type Messages } from "@/i18n";
import { formatNumber as f } from "@/practice/numbers";
import type { Visual as VisualData } from "@/practice/visuals";
import { describeMaths, isMathsVisual, MathsPicture } from "./MathsVisual";
import { FractionText } from "./ui";

/** A short spoken description of the picture, in the child's language. */
export function describe(v: VisualData, m: Messages): string {
  if (isMathsVisual(v)) return describeMaths(v, m);
  const t = m.visuals;
  switch (v.kind) {
    case "dots":
      return t.dots(String(v.rows), String(v.cols));
    case "pairs":
      return t.pairs(String(v.count));
    case "numberLine":
      return t.numberLine(String(v.step));
    case "roundLine":
      return t.roundLine(f(v.value), f(v.below), f(v.above));
    case "placeValue":
      return (
        t.placeValue(v.numbers.map(f).join(` ${t.and} `)) +
        (v.highlightPlace === undefined ? "" : t.placeMarked(placesOf(m)[v.highlightPlace]))
      );
    case "columns":
      return t.columns(f(v.a), v.op === "+", f(v.b));
    case "fractionBars":
      return t.fractionBars(String(v.d), String(v.a), String(v.b));
    case "fractionStrips":
      return v.strips.map((x) => t.fractionStrip(String(x.d), String(x.n))).join(`; `);
    case "barModel":
      return t.barModel(f(v.total), f(v.part));
  }
}

/** Each bar in its own brand colour, as in the design (teal, lavender, orange). */
const STRIP_COLOURS = [
  { fill: "bg-brand-mint", text: "text-brand-teal" },
  { fill: "bg-brand-lavender", text: "text-brand-purple" },
  { fill: "bg-brand-orange", text: "text-orange-800" },
  { fill: "bg-brand-teal", text: "text-brand-teal-dark" },
] as const;

function Dot({ className = "bg-blue-500" }: { className?: string }) {
  return <span className={`inline-block h-4 w-4 rounded-full ${className}`} />;
}

function Picture({ v, m }: { v: VisualData; m: Messages }) {
  if (isMathsVisual(v)) return <MathsPicture v={v} m={m} />;
  switch (v.kind) {
    case "dots":
      return (
        <div className="flex flex-col gap-1.5">
          {Array.from({ length: v.rows }, (_, r) => (
            <div key={r} className="flex justify-center gap-1.5">
              {Array.from({ length: v.cols }, (_, c) => (
                <Dot key={c} className={r % 2 ? "bg-brand-orange" : "bg-brand-mint"} />
              ))}
            </div>
          ))}
        </div>
      );

    case "pairs": {
      const pairs = Math.floor(v.count / 2);
      return (
        <div className="flex flex-wrap justify-center gap-2">
          {Array.from({ length: pairs }, (_, i) => (
            <span key={i} className="flex flex-col gap-1 rounded-lg border-2 border-blue-200 p-1">
              <Dot />
              <Dot />
            </span>
          ))}
          {v.count % 2 === 1 && (
            <span className="flex flex-col gap-1 rounded-lg border-2 border-dashed border-orange-400 p-1">
              <Dot className="bg-orange-400" />
            </span>
          )}
        </div>
      );
    }

    case "numberLine":
      return (
        <div className="flex items-end justify-center gap-1">
          {v.numbers.map((n, i) => (
            <div key={i} className="flex items-end gap-1">
              {i > 0 && (
                <span className="mb-3 text-sm font-bold whitespace-nowrap text-blue-700">
                  {v.forwards ? "+" : "−"}
                  {v.step}
                  <span className="block text-lg leading-none">⤻</span>
                </span>
              )}
              <span
                className={`flex min-h-12 min-w-12 items-center justify-center rounded-xl border-4 px-1 text-lg font-bold ${
                  n === null
                    ? "border-dashed border-orange-400 bg-orange-50"
                    : "border-blue-300 bg-white"
                }`}
              >
                {n === null ? "?" : f(n)}
              </span>
            </div>
          ))}
        </div>
      );

    case "roundLine": {
      const pos = ((v.value - v.below) / (v.above - v.below)) * 100;
      return (
        <div className="w-full px-6 pt-8 pb-2">
          <div className="relative h-2 rounded bg-zinc-400">
            <span className="absolute top-1/2 left-1/2 h-5 w-0.5 -translate-y-1/2 bg-zinc-500" />
            <span
              className="absolute -top-8 -translate-x-1/2 text-center text-base font-bold text-orange-700"
              style={{ left: `${pos}%` }}
            >
              {f(v.value)}
              <span className="block leading-none">▼</span>
            </span>
          </div>
          <div className="mt-2 flex justify-between text-base font-bold">
            <span>{f(v.below)}</span>
            <span className="text-sm font-normal text-zinc-600">{m.visuals.halfway}</span>
            <span>{f(v.above)}</span>
          </div>
        </div>
      );
    }

    case "placeValue": {
      const places = Math.max(...v.numbers.map((n) => String(n).length));
      const order = Array.from({ length: places }, (_, i) => places - 1 - i);
      return (
        <div className="max-w-full overflow-x-auto">
          <table className="border-collapse text-xl font-bold">
            <thead>
              <tr>
                {order.map((p) => (
                  <th
                    key={p}
                    className={`border-2 border-zinc-300 px-3 py-1 text-base ${
                      p === v.highlightPlace ? "bg-yellow-200" : "bg-zinc-100"
                    }`}
                  >
                    {placeShortOf(m)[p]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {v.numbers.map((n, r) => {
                const digits = String(n).padStart(places, " ");
                return (
                  <tr key={r}>
                    {order.map((p, i) => (
                      <td
                        key={p}
                        className={`border-2 border-zinc-300 px-3 py-1 text-center ${
                          p === v.highlightPlace ? "bg-yellow-100" : ""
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

    case "columns": {
      const width = Math.max(String(v.a).length, String(v.b).length) + 1;
      const row = (n: number) => String(n).padStart(width, " ").split("");
      const cell = "w-8 text-center";
      return (
        <div className="font-mono text-3xl font-bold">
          <div className="flex">
            {row(v.a).map((d, i) => (
              <span key={i} className={cell}>
                {d}
              </span>
            ))}
          </div>
          <div className="flex border-b-4 border-zinc-800">
            {row(v.b).map((d, i) => (
              <span key={i} className={cell}>
                {i === 0 ? v.op : d}
              </span>
            ))}
          </div>
        </div>
      );
    }

    case "fractionStrips":
      return (
        <div className="flex w-full flex-col items-center gap-3">
          {v.strips.map((x, k) => {
            const c = STRIP_COLOURS[k % STRIP_COLOURS.length];
            return (
              <div key={k} className="flex w-full max-w-sm items-center gap-3">
                <div className="flex h-14 flex-1 overflow-hidden rounded-2xl border-2 border-zinc-300 bg-zinc-100 shadow-sm">
                  {Array.from({ length: x.d }, (_, i) => (
                    <span
                      key={i}
                      className={`flex-1 border-r-2 last:border-r-0 ${
                        i < x.n
                          ? `${c.fill} border-black/15 shadow-[inset_0_-6px_0_rgba(0,0,0,0.18)]`
                          : "border-zinc-300"
                      }`}
                    />
                  ))}
                </div>
                {x.label && (
                  <span className={`min-w-14 shrink-0 text-2xl font-extrabold ${c.text}`}>
                    <FractionText text={x.label} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      );

    case "fractionBars":
      return (
        <div className="flex w-full flex-col items-center gap-2">
          <div className="flex h-12 w-full max-w-xs overflow-hidden rounded-lg border-4 border-zinc-700">
            {Array.from({ length: v.d }, (_, i) => (
              <span
                key={i}
                className={`flex-1 border-r-2 border-zinc-700 last:border-r-0 ${
                  i < v.a ? "bg-blue-500" : i < v.a + v.b ? "bg-orange-400" : "bg-white"
                }`}
              />
            ))}
          </div>
          <p className="text-base">
            <span className="font-bold text-blue-700">
              {v.a}/{v.d}
            </span>{" "}
            and{" "}
            <span className="font-bold text-orange-700">
              {v.b}/{v.d}
            </span>
          </p>
        </div>
      );

    case "barModel": {
      const partPct = Math.max(15, Math.min(85, (v.part / v.total) * 100));
      return (
        <div className="flex w-full max-w-xs flex-col gap-1 text-lg font-bold">
          <div className="flex h-12 items-center justify-center rounded-lg border-4 border-zinc-700 bg-green-100">
            {f(v.total)}
          </div>
          <div className="flex h-12 gap-1">
            <span
              className="flex items-center justify-center rounded-lg border-4 border-blue-500 bg-blue-100"
              style={{ width: `${partPct}%` }}
            >
              {f(v.part)}
            </span>
            <span className="flex flex-1 items-center justify-center rounded-lg border-4 border-dashed border-orange-400 bg-orange-50">
              ?
            </span>
          </div>
        </div>
      );
    }
  }
}

export function Visual({ visual, language }: { visual: VisualData; language: string }) {
  const m = messagesFor(language);
  return (
    <figure role="img" aria-label={describe(visual, m)} className="flex w-full justify-center">
      <div aria-hidden className="flex w-full justify-center">
        <Picture v={visual} m={m} />
      </div>
    </figure>
  );
}

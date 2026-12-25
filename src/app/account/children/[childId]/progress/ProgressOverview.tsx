/**
 * LE8.03, LE8.11, LE8.35: the picture a parent sees first on "How it is going": where things stand
 * now, what got better (named), and, honestly, that there is no line over time yet (open question
 * 370). Plain HTML; every picture is repeated in words and reads without colour.
 */
import { displayTitle } from "@/components/kids/title";
import {
  GROUPS,
  type Group,
  type ParentItem,
  type ParentProgress,
} from "@/dashboard/parent-progress";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { pageWords } from "../learning/page-words";
import { overviewWords } from "./overview-words";
import { progressWords } from "./progress-words";

const LOOK: Record<Group, { sign: string; bar: string }> = {
  alone: { sign: "✓", bar: "bg-green-700 text-white" },
  learning: { sign: "↗", bar: "bg-sky-700 text-white" },
  needs: { sign: "✎", bar: "bg-amber-600 text-white" },
  unknown: { sign: "?", bar: "border-2 border-dashed border-zinc-500 bg-white text-zinc-900" },
};

/** One bar for everything practised, a part for each group, and the same counts in words. */
function StatusBar({ items, language }: { items: ParentItem[]; language: ParentLanguage }) {
  const w = progressWords(language);
  const parts = GROUPS.map((g) => ({ g, n: items.filter((x) => x.group === g).length })).filter(
    ({ n }) => n > 0,
  );
  return (
    <div data-testid="status-bar" className="flex flex-col gap-2">
      <div aria-hidden="true" className="flex h-11 w-full gap-0.5 overflow-hidden rounded-lg">
        {parts.map(({ g, n }) => (
          <span
            key={g}
            className={`flex min-w-9 basis-0 items-center justify-center text-lg font-bold ${LOOK[g].bar}`}
            style={{ flexGrow: n }}
          >
            {LOOK[g].sign}
          </span>
        ))}
      </div>
      <ul className="grid grid-cols-1 gap-x-4 gap-y-1 text-base sm:grid-cols-2">
        {parts.map(({ g, n }) => (
          <li key={g} data-group={g} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded font-bold ${LOOK[g].bar}`}
            >
              {LOOK[g].sign}
            </span>
            <span>
              {w.group[g]}: <strong>{n}</strong>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Step({ sign, text, look }: { sign: string; text: string; look: string }) {
  return (
    <span className={`flex items-center gap-1 rounded px-2 py-1 text-sm font-bold ${look}`}>
      {sign} {text}
    </span>
  );
}

export function ProgressOverview({ p, none }: { p: ParentProgress; none: string }) {
  const w = progressWords(p.language);
  const o = overviewWords(p.language);
  const date = (day: string) => pageWords(p.language).date(new Date(`${day}T12:00:00Z`));
  const items = p.subjects.flatMap((s) => s.items);
  const improved = p.improved.slice(0, 3);
  return (
    <section
      aria-labelledby="overview"
      data-testid="progress-overview"
      className="flex flex-col gap-4 rounded-xl border-2 border-zinc-300 bg-white p-4"
    >
      <div className="flex flex-col gap-2">
        <h2 id="overview" className="text-xl font-bold">
          {o.title}
        </h2>
        {items.length > 0 && (
          <>
            <p className="text-base">{o.counted(items.length)}</p>
            <StatusBar items={items} language={p.language} />
          </>
        )}
      </div>

      <section
        aria-labelledby="msg-improved"
        data-testid="msg-improved"
        className="flex flex-col gap-2"
      >
        <h3 id="msg-improved" className="text-lg font-bold">
          {w.improvedTitle}
        </h3>
        {improved.length === 0 ? (
          <p className="rounded-lg border-2 border-dashed border-zinc-400 p-3 text-base">{none}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {improved.map((x) => {
              const later = x.level === "remembers_it";
              return (
                <li key={`${x.title}-${x.day}`} className="rounded-lg bg-green-50 p-3 text-base">
                  <span aria-hidden="true" className="mb-1 flex flex-wrap items-center gap-2">
                    {later ? (
                      <Step sign="✓" text={o.steps.now} look={LOOK.alone.bar} />
                    ) : (
                      <Step sign="·" text={o.steps.before} look="border-2 border-zinc-500" />
                    )}
                    →
                    <Step
                      sign={later ? "✓✓" : "✓"}
                      text={later ? o.steps.later : o.steps.now}
                      look={LOOK.alone.bar}
                    />
                  </span>
                  {w.improved(p.child.nickname, displayTitle(x.title), date(x.day), x.level)}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {items.length > 0 && (
        <details data-testid="over-time" className="text-base">
          <summary className="flex min-h-12 cursor-pointer items-center font-semibold">
            {o.overTimeTitle} <span aria-hidden="true">&nbsp;▾</span>
          </summary>
          <p className="text-zinc-700">{o.overTime}</p>
        </details>
      )}
    </section>
  );
}

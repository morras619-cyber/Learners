/**
 * The pictures of the parent's pages. Plain HTML and CSS drawn by the server: no chart library, no
 * script. One colour always means one thing: solid teal is "alone", striped light teal is "with
 * help". Every picture is hidden from screen readers and said again in words with its numbers, and
 * reads without colour. The bars count questions: never a mark, never compared with other weeks.
 */
import { displayTitle } from "@/components/kids/title";
import { totalOf, type Highlights, type WorkBar, type WorkBars } from "@/dashboard/parent-story";
import type { Change } from "@/diagnosis/progression";
import { barLabel, barSays, dayText, headingOf, sayText, storyWords } from "@/i18n/parent/story";
import type { ParentLanguage } from "@/learning/engine/parent-words";

const ALONE = "bg-brand-teal";
const HELPED =
  "border border-brand-teal bg-[repeating-linear-gradient(135deg,#cfe3e0_0_3px,#ffffff_3px_6px)]";
/** A few questions never fill the picture: the tallest bar stands for at least this many. */
const LEAST = 10;

/** One bar for each day of a week (or week of a month): how many questions, alone and with help. */
export function WorkChart({
  work,
  language,
  small = false,
}: {
  work: WorkBars;
  language: ParentLanguage;
  small?: boolean;
}) {
  const t = storyWords(language);
  const most = Math.max(LEAST, ...work.bars.map((b) => b.alone + b.helped));
  const px = small ? 44 : 104;
  /** With very large text only this fits: "M", or the first day of that week. */
  const shortLabel = (b: WorkBar, i: number) =>
    work.kind === "week"
      ? t.days[i].slice(0, language === "af" ? 2 : 1)
      : `${Number(b.from.slice(8))}`;
  const tall = (n: number) => Math.max(4, Math.round((px * n) / most));
  return (
    <div data-testid="work-chart" className="@container">
      <div aria-hidden="true" className="flex items-end">
        {work.bars.map((b, i) => {
          const all = b.alone + b.helped;
          return (
            <div key={b.from} className="flex min-w-0 flex-1 flex-col items-center">
              {all > 0 && !small && (
                <span className="text-base leading-tight font-bold">{all}</span>
              )}
              <div
                className={`flex w-full flex-col items-center justify-end border-b ${b.ahead ? "border-dashed border-[#a9bdba]" : "border-[#5f7774]"}`}
                style={{ height: all > 0 ? undefined : 4 }}
              >
                {b.helped > 0 && (
                  <span
                    className={`w-full rounded-t ${small ? "max-w-[min(0.875rem,75%)]" : "max-w-[min(1.75rem,75%)]"} ${HELPED}`}
                    style={{ height: tall(b.helped), marginBottom: b.alone > 0 ? 2 : 0 }}
                  />
                )}
                {b.alone > 0 && (
                  <span
                    className={`w-full ${b.helped > 0 ? "" : "rounded-t"} ${small ? "max-w-[min(0.875rem,75%)]" : "max-w-[min(1.75rem,75%)]"} ${ALONE}`}
                    style={{ height: tall(b.alone) }}
                  />
                )}
              </div>
              <span
                className={`pt-1 leading-tight whitespace-nowrap ${small ? "text-xs" : "text-sm"} ${b.now ? "font-bold" : "text-[#4a5f5d]"}`}
              >
                {small && work.kind === "week" ? (
                  shortLabel(b, i)
                ) : (
                  <>
                    <span className="@max-[13rem]:hidden">
                      {barLabel(b, i, work.kind, language)}
                    </span>
                    <span className="@min-[13rem]:hidden">{shortLabel(b, i)}</span>
                  </>
                )}
              </span>
            </div>
          );
        })}
      </div>
      <ul className="sr-only">
        {work.bars
          .filter((b) => b.alone + b.helped > 0)
          .map((b) => (
            <li key={b.from}>{barSays(b, language)}</li>
          ))}
      </ul>
    </div>
  );
}

/** What the two parts of a bar are, with the numbers of all bars together: the key and the sum. */
export function WorkKey({ work, language }: { work: WorkBars; language: ParentLanguage }) {
  const t = storyWords(language);
  const sum = totalOf(work);
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm" data-testid="work-key">
      {[
        { id: "alone", n: sum.alone, name: t.alone, look: ALONE },
        { id: "helped", n: sum.helped, name: t.helped, look: HELPED },
      ]
        .filter(({ n }) => n > 0)
        .map(({ id, n, name, look }) => (
          <li key={id} data-work={id} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 rounded-sm ${look}`} />
            <span>
              <strong>{n}</strong> {name}
            </span>
          </li>
        ))}
    </ul>
  );
}

const MARK: Record<"well" | "help", { sign: string; look: string }> = {
  well: { sign: "✓", look: "bg-brand-teal text-white" },
  help: { sign: "✎", look: "bg-[#e8a33d] text-[#1b2b2a]" },
};
const FACT = "border border-brand-teal bg-white text-brand-teal-dark";

const Mark = ({
  k,
  judged,
  small = false,
}: {
  k: "well" | "help";
  judged: boolean;
  small?: boolean;
}) => (
  <span
    aria-hidden="true"
    className={`flex shrink-0 items-center justify-center rounded-full font-bold ${small ? "h-6 w-6 text-sm" : "h-7 w-7 text-base"} ${judged ? MARK[k].look : FACT}`}
  >
    {judged ? MARK[k].sign : "•"}
  </span>
);

/** At most two named things each: what went well, and what needed help. */
export function Named2({ h, language }: { h: Highlights; language: ParentLanguage }) {
  const parts = (["well", "help"] as const).filter((k) => h[k].items.length > 0);
  if (parts.length === 0) return null;
  return (
    <div
      data-testid="highlights"
      className={`grid gap-3 ${parts.length > 1 ? "sm:grid-cols-2" : ""}`}
    >
      {parts.map((k) => (
        <div key={k} data-part={k} data-judged={h[k].judged} className="flex min-w-0 gap-2.5">
          <Mark k={k} judged={h[k].judged} />
          <div className="min-w-0">
            <h3 className="text-base font-bold">{headingOf(h, k, language)}</h3>
            <ul className="flex flex-col gap-1 text-base">
              {h[k].items.map((n) => (
                <li key={n.title}>
                  {displayTitle(n.title)}
                  <span className="block text-sm text-[#4a5f5d]">{sayText(n, language)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}

/** The bars of one week or month in a box of their own, with what they were about. */
export function WorkCard({
  title,
  work,
  h,
  none,
  last,
  language,
  note,
}: {
  title: string;
  work: WorkBars;
  h: Highlights;
  /** Said instead of the bars when no question was answered. */
  none: string;
  /** Then also: the last day with work, if any. */
  last?: string | null;
  language: ParentLanguage;
  note?: string;
}) {
  const t = storyWords(language);
  const sum = totalOf(work);
  return (
    <section
      aria-labelledby="work"
      data-testid="work"
      className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[#d5e0de] bg-white p-4 shadow-xs"
    >
      <div>
        <h2 id="work" className="text-xl font-bold">
          {title}
        </h2>
        {sum.questions > 0 ? (
          <p className="text-base">{t.questions(sum.questions)}</p>
        ) : (
          <p className="text-base">
            {none}
            {last && (
              <span className="block text-[#4a5f5d]">{t.last(dayText(last, language))}</span>
            )}
          </p>
        )}
        {note && <p className="text-sm text-[#4a5f5d]">{note}</p>}
      </div>
      {sum.questions > 0 && (
        <>
          <WorkChart work={work} language={language} />
          <WorkKey work={work} language={language} />
        </>
      )}
      {h.well.items.length + h.help.items.length > 0 && (
        <div className="border-t border-[#e3ebe9] pt-3">
          {sum.questions === 0 && <p className="pb-2 text-sm text-[#4a5f5d]">{t.soFar}</p>}
          <Named2 h={h} language={language} />
        </div>
      )}
    </section>
  );
}

/**
 * One skill before and after practice, only where the app's own rule compares them
 * (changeAfterPractice in diagnosis/progression.ts: enough answers on both sides, on different
 * days). Each bar is full when every answer was right. "After", never "because of".
 */
export function BeforeAfter({
  title,
  change,
  right,
  language,
}: {
  title: string;
  change: Change;
  /** "5 of 8 right", in the page's words. */
  right: (right: number, of: number) => string;
  language: ParentLanguage;
}) {
  const t = storyWords(language);
  const rows = [
    { name: t.before, c: change.before, look: "bg-[#8fb8b2]" },
    { name: t.after, c: change.after, look: ALONE },
  ];
  return (
    <li data-testid="before-after" data-change={change.word} className="flex flex-col gap-2 py-2">
      <p className="text-base font-semibold">{displayTitle(title)}</p>
      {rows.map(({ name, c, look }) => (
        <div key={name}>
          <p className="flex flex-wrap justify-between gap-x-3 text-sm">
            <span>{name}</span> <strong>{right(c.right, c.answers)}</strong>
          </p>
          <div aria-hidden="true" className="flex h-3 rounded-r bg-[#e3ebe9]">
            <span
              className={`rounded-r ${look}`}
              style={{ width: `${(100 * c.right) / c.answers}%` }}
            />
          </div>
        </div>
      ))}
      <p className="text-sm">{t.change[change.word]}.</p>
    </li>
  );
}

/** The same two answers in one line each, for a card with little room. */
export function NamedLines({
  h,
  language,
  soFar,
}: {
  h: Highlights;
  language: ParentLanguage;
  /** The numbers are of all the work, not of this week. */
  soFar: boolean;
}) {
  const t = storyWords(language);
  const parts = (["well", "help"] as const).filter((k) => h[k].items.length > 0);
  if (parts.length === 0) return null;
  return (
    <ul className="flex flex-col gap-1.5 text-base" data-testid="highlights">
      {parts.map((k) => {
        const [n] = h[k].items;
        // "Needed help" already says it; only numbers and dates add something.
        const say = n.say.kind === "alone" || n.say.kind === "needs" ? "" : sayText(n, language);
        const all = soFar && !h[k].judged ? `, ${t.soFar.toLowerCase()}` : "";
        return (
          <li key={k} data-part={k} data-judged={h[k].judged} className="flex gap-2">
            <Mark k={k} judged={h[k].judged} small />
            <span className="min-w-0">
              <strong>{headingOf(h, k, language)}:</strong> {displayTitle(n.title)}
              {say && (
                <span className="text-[#4a5f5d]">
                  {" "}
                  ({say}
                  {all})
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

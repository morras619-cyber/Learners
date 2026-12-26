/**
 * LE8.03, LE8.04, LE8.37: the compact top of the parent's dashboard and of its details page: which
 * child, which language, which subject and period. Plain links and folding menus: no script, and
 * nothing is stored.
 */
import Link from "next/link";
import type { ParentProgress } from "@/dashboard/parent-progress";
import {
  PERIODS,
  type Period,
  type ProgressFilter,
  subjectsWorked,
} from "@/dashboard/progress-filter";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { avatarFor } from "@/lib/avatars";
import type { ReportTerm } from "@/lib/school-calendar";
import { LanguageLinks } from "../learning/LanguageLinks";
import { calmWords } from "./calm-words";
import { filterWords } from "./filter-words";
import { overviewWords } from "./overview-words";
import { withLang } from "./ProgressParts";

export type FamilyChild = { id: string; nickname: string; avatarKey: string };
export const EVERYTHING: ProgressFilter = { subject: null, period: "all" };

/** A page's own address with a choice in it. */
export function hrefOf(base: string, f: ProgressFilter) {
  const q = new URLSearchParams();
  if (f.subject) q.set("subject", f.subject);
  if (f.period !== "all") q.set("period", f.period);
  return q.size > 0 ? `${base}?${q}` : base;
}

type Option = { key: string; name: string; href: string; on: boolean };
type Choice = { title?: string; options: Option[] };

/** One or more choices, folded away: what is chosen shows, the others open as links. */
function Menu({ label, choices, wide }: { label: string; choices: Choice[]; wide?: boolean }) {
  // Only what was really chosen; "All subjects · All so far" is one thing to say, not two.
  const on = choices.map((c) => c.options.findIndex((o) => o.on));
  const picked = choices.flatMap((c, i) => (on[i] > 0 ? [c.options[on[i]].name] : []));
  const last = choices.length - 1;
  const chosen = picked.join(" · ") || choices[last].options[on[last]]?.name;
  return (
    // A new choice is a new menu, so it is closed again after the tap.
    // The shared name closes one menu when another opens.
    <details
      key={chosen}
      name="choice"
      className={`relative min-w-0 ${wide ? "flex-1 sm:flex-none" : ""}`}
    >
      <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-lg border border-zinc-400 bg-white px-3 text-base">
        <span className="min-w-0">
          <span className="block text-xs text-zinc-700">{label}</span>
          <span className="block font-semibold">{chosen}</span>
        </span>
        <span aria-hidden="true">▾</span>
      </summary>
      <div className="absolute z-10 mt-1 w-max max-w-72 min-w-full rounded-lg border border-zinc-400 bg-white shadow-lg">
        {choices.map((c, i) => (
          <div key={c.title ?? i} className={i > 0 ? "border-t border-zinc-300" : undefined}>
            {c.title && <p className="px-3 pt-2 text-sm text-zinc-700">{c.title}</p>}
            <ul>
              {c.options.map((o) => (
                <li key={o.key}>
                  {o.on ? (
                    <strong aria-current="true" className="flex min-h-12 items-center px-3">
                      {o.name}
                    </strong>
                  ) : (
                    <Link
                      href={o.href}
                      className="flex min-h-12 items-center px-3 text-blue-700 underline"
                    >
                      {o.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}

/** The Afrikaans is a draft: said on every page, at its foot. */
export function DraftNote({ language }: { language: ParentLanguage }) {
  const note = calmWords(language).draftAfrikaans;
  return (
    note && (
      <p className="text-sm text-zinc-700" data-testid="wording-note">
        {note}
      </p>
    )
  );
}

export function ProgressTop({
  p,
  filter,
  term = null,
  family = [],
  page,
}: {
  /** Everything, not yet filtered. */
  p: ParentProgress;
  filter: ProgressFilter;
  /** The school term to choose; null where the official dates are not known. */
  term?: ReportTerm | null;
  /** The parent's own children, to change from one to another. */
  family?: FamilyChild[];
  /** The page's own part of the address: "progress" or "progress/details". */
  page: string;
}) {
  const c = calmWords(p.language);
  const fw = filterWords(p.language);
  const o = overviewWords(p.language);
  const at = (childId: string, f: ProgressFilter) =>
    hrefOf(`/account/children/${childId}/${page}`, f);
  const to = (f: ProgressFilter) => withLang(at(p.child.id, f), p.language);
  const others = family.length > 1;
  const subjects = subjectsWorked(p);
  const me = family.find((c) => c.id === p.child.id);
  return (
    <>
      {/* One row on a phone: which child, what is shown, and the other language. Large text wraps. */}
      <div className="flex flex-wrap items-center gap-2">
        {others ? (
          <nav aria-label={o.children} data-testid="child-switch" className="max-w-full shrink-0">
            <Menu
              label={o.grade(p.child.grade)}
              choices={[
                {
                  options: family.map((c) => ({
                    key: c.id,
                    name: `${avatarFor(c.avatarKey).emoji} ${c.nickname}`,
                    href: withLang(at(c.id, EVERYTHING), p.language),
                    on: c.id === p.child.id,
                  })),
                },
              ]}
            />
          </nav>
        ) : (
          <p className="flex min-w-0 shrink-0 flex-col leading-tight">
            <span className="text-xs text-zinc-700">{o.grade(p.child.grade)}</span>
            <strong className="text-base">
              {me && <span aria-hidden="true">{avatarFor(me.avatarKey).emoji} </span>}
              {p.child.nickname}
            </strong>
          </p>
        )}
        {subjects.length > 0 && (
          <nav
            aria-label={fw.show}
            data-testid="progress-filter"
            className="flex min-w-0 grow basis-30 sm:grow-0 sm:basis-auto"
          >
            <Menu
              wide
              label={c.show}
              choices={[
                ...(subjects.length > 1
                  ? [
                      {
                        title: fw.subject,
                        options: [null, ...subjects].map((s) => ({
                          key: s?.code ?? "all",
                          name: s?.name ?? fw.allSubjects,
                          href: to({ ...filter, subject: s?.code ?? null }),
                          on: filter.subject === (s?.code ?? null),
                        })),
                      },
                    ]
                  : []),
                {
                  title: fw.period,
                  options: PERIODS.filter((x) => x !== "term" || term).map((period: Period) => ({
                    key: period,
                    name: period === "term" && !term?.now ? fw.lastTerm : fw.periods[period],
                    href: to({ ...filter, period }),
                    on: filter.period === period,
                  })),
                },
              ]}
            />
          </nav>
        )}
        {/* The page is plainly in one language: on a phone only the other one is offered. */}
        <div className="ml-auto shrink-0 max-sm:[&_strong]:hidden">
          <LanguageLinks language={p.language} href={at(p.child.id, filter)} />
        </div>
      </div>
    </>
  );
}

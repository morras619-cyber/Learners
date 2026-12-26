/**
 * LE8.03, LE8.04, LE8.37: the compact top of the parent's dashboard and of its details page: which
 * child, which language, which subject and period. Plain links and folding menus: no script, and
 * nothing is stored.
 */
import Link from "next/link";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import type { ParentProgress } from "@/dashboard/parent-progress";
import {
  PERIODS,
  type Period,
  type ProgressFilter,
  subjectsWorked,
} from "@/dashboard/progress-filter";
import { avatarFor } from "@/lib/avatars";
import { LanguageLinks } from "../learning/LanguageLinks";
import { pageWords } from "../learning/page-words";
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

/** Up to this many children side by side; a bigger family gets a menu. */
const PILLS = 3;

type Option = { key: string; name: string; href: string; on: boolean };

/** One choice, folded away: the chosen one shows, the others open as links. */
function Menu({ label, options }: { label: string; options: Option[] }) {
  const chosen = options.find((o) => o.on);
  return (
    // A new choice is a new menu, so it is closed again after the tap.
    // The shared name closes one menu when another opens.
    <details key={chosen?.key} name="choice" className="relative min-w-0 flex-1 sm:flex-none">
      <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-lg border border-zinc-400 bg-white px-3 text-base sm:min-w-44">
        <span className="min-w-0">
          <span className="block text-xs text-zinc-700">{label}</span>
          <span className="block truncate font-semibold">{chosen?.name}</span>
        </span>
        <span aria-hidden="true">▾</span>
      </summary>
      <ul className="absolute z-10 mt-1 w-full min-w-44 rounded-lg border border-zinc-400 bg-white shadow-lg">
        {options.map((o) => (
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
    </details>
  );
}

export function ProgressTop({
  p,
  filter,
  family = [],
  page,
}: {
  /** Everything, not yet filtered. */
  p: ParentProgress;
  filter: ProgressFilter;
  /** The parent's own children, to change from one to another. */
  family?: FamilyChild[];
  /** The page's own part of the address: "progress" or "progress/details". */
  page: string;
}) {
  const fw = filterWords(p.language);
  const o = overviewWords(p.language);
  const note = pageWords(p.language).wordingNote;
  const at = (childId: string, f: ProgressFilter) =>
    hrefOf(`/account/children/${childId}/${page}`, f);
  const to = (f: ProgressFilter) => withLang(at(p.child.id, f), p.language);
  const face = (key: string) => (
    <span aria-hidden="true" className="text-2xl">
      {avatarFor(key).emoji}
    </span>
  );
  const others = family.length > 1;
  const subjects = subjectsWorked(p);
  const me = family.find((c) => c.id === p.child.id);
  return (
    <>
      {p.showsDraft && <PrototypeBanner language={p.language} />}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        {others && family.length > PILLS ? (
          <nav
            aria-label={o.children}
            data-testid="child-switch"
            className="flex items-center gap-3"
          >
            <Menu
              label={o.child}
              options={family.map((c) => ({
                key: c.id,
                name: `${avatarFor(c.avatarKey).emoji} ${c.nickname}`,
                href: withLang(at(c.id, EVERYTHING), p.language),
                on: c.id === p.child.id,
              }))}
            />
            <span className="text-base text-zinc-700">{o.grade(p.child.grade)}</span>
          </nav>
        ) : others ? (
          <nav aria-label={o.children} data-testid="child-switch" className="flex flex-wrap gap-2">
            {family.map((c) =>
              c.id === p.child.id ? (
                <strong
                  key={c.id}
                  aria-current="true"
                  className="bg-brand-teal flex min-h-12 items-center gap-2 rounded-full px-4 text-base text-white"
                >
                  {face(c.avatarKey)} {c.nickname}
                  <span className="text-sm font-normal">{o.grade(p.child.grade)}</span>
                </strong>
              ) : (
                <Link
                  key={c.id}
                  href={withLang(at(c.id, EVERYTHING), p.language)}
                  className="flex min-h-12 items-center gap-2 rounded-full border border-zinc-400 px-4 text-base"
                >
                  {face(c.avatarKey)} {c.nickname}
                </Link>
              ),
            )}
          </nav>
        ) : (
          <p className="flex flex-wrap items-center gap-x-2 text-lg">
            {me && face(me.avatarKey)} <strong>{p.child.nickname}</strong>
            <span className="text-base text-zinc-700">{o.grade(p.child.grade)}</span>
          </p>
        )}
        <LanguageLinks language={p.language} href={at(p.child.id, filter)} />
      </div>
      {note && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm" data-testid="wording-note">
          {note}
        </p>
      )}
      {subjects.length > 0 && (
        <nav aria-label={fw.show} data-testid="progress-filter" className="flex gap-2">
          {subjects.length > 1 && (
            <Menu
              label={fw.subject}
              options={[null, ...subjects].map((s) => ({
                key: s?.code ?? "all",
                name: s?.name ?? fw.allSubjects,
                href: to({ ...filter, subject: s?.code ?? null }),
                on: filter.subject === (s?.code ?? null),
              }))}
            />
          )}
          <Menu
            label={fw.period}
            options={PERIODS.map((period: Period) => ({
              key: period,
              name: fw.periods[period],
              href: to({ ...filter, period }),
              on: filter.period === period,
            }))}
          />
        </nav>
      )}
    </>
  );
}

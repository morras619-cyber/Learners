"use client";

/**
 * Parent Dashboard V1.0 (issue #67): the approved screens, built from the preserved package
 * (tag parent-dashboard-v1.0.0, app.js) with the same parts, order and class names. The examples of
 * the package are gone: everything shown comes from DashboardView, and React writes it as plain
 * text. Which view, subject and month is open stands in the address, so "back" works on a phone.
 */
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { setParentLanguageAction } from "@/app/account/language-action";
import { progressWords } from "@/app/account/children/[childId]/progress/progress-words";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { latestEvents } from "@/dashboard/v1/latest-events";
import type {
  Child,
  DashboardView,
  HelpEvent,
  SubjectView,
  TestView,
  TopicView,
} from "@/dashboard/v1/view";
import type { Group } from "@/dashboard/parent-progress";
import { markedByParent } from "@/i18n/parent/evidence";
import {
  dashboardWords,
  dayNames,
  dayText,
  monthName,
  monthShort,
  weekdayOf,
} from "@/i18n/parent/dashboard-v1";
import { Icon, type IconName } from "./Icon";

const VIEWS = ["overview", "progress", "tests", "calendar", "reports", "account"] as const;
type View = (typeof VIEWS)[number];
const NAV_ICONS: IconName[] = [
  "layout-dashboard",
  "chart-no-axes-combined",
  "book-open-check",
  "calendar-days",
  "file-text",
];
const GROUP_ORDER: Group[] = ["alone", "learning", "needs", "unknown"];
/** How many topics and skills stand in each of the app's four groups, in that order. */
const groupCounts = (topics: readonly { group: Group }[]) =>
  GROUP_ORDER.map((g) => topics.filter((t) => t.group === g).length);
/** The package's icon and colour for each kind of subject. */
const LOOKS: [RegExp, IconName, string][] = [
  [/^MATH/, "calculator", "mint"],
  [/^ENG/, "book-open", "blue"],
  [/^AFR/, "languages", "purple"],
  [/^N/, "flask-conical", "orange"],
  [/^(SS|HIST|GEO)/, "globe", "blue"],
  [/^L/, "heart-pulse", "rose"],
  [/^EMS/, "chart-column", "mint"],
  [/^TECH/, "compass", "orange"],
];
const lookOf = (code: string) =>
  LOOKS.find(([is]) => is.test(code)) ?? [/./, "notebook-text", "rose"];

type Sheet =
  | { kind: "profile" | "language" | "insights" | "alerts" | "evidence" | "method" }
  | { kind: "activity" | "help" }
  | { kind: "test"; id: string }
  | { kind: "tests"; day: string }
  | { kind: "day"; index: number }
  | { kind: "group"; group: Group };

const SubjectIcon = ({ code }: { code: string }) => {
  const [, icon, tone] = lookOf(code);
  return (
    <span className={`badge ${tone}`}>
      <Icon name={icon as IconName} size={21} />
    </span>
  );
};
const Avatar = ({ child }: { child: Child }) => (
  // eslint-disable-next-line @next/next/no-img-element -- our own small file, as on every page
  <img className="avatar" alt="" src={`/characters/${child.avatarKey}-face-happy.webp`} />
);

export function DashboardScreen({ data }: { data: DashboardView }) {
  const { child, language, today } = data;
  const t = dashboardWords(language);
  const w = progressWords(language);
  const query = useSearchParams();
  const view = VIEWS.find((v) => v === query.get("view")) ?? "overview";
  const subject =
    view === "progress" ? data.subjects.find((s) => s.code === query.get("subject")) : undefined;
  const asked = query.get("month");
  const month =
    asked && asked >= data.months.from && asked <= data.months.to ? asked : data.months.from;

  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [seen, setSeen] = useState(false);
  const [period, setPeriod] = useState(1);
  const [filter, setFilter] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (sheet && !d.open) d.showModal();
    if (!sheet && d.open) d.close();
    d.scrollTop = 0;
  }, [sheet]);
  // Next.js keeps a page that was left, hidden. An open dialog would then still cover every page.
  useEffect(() => {
    const d = dialog.current;
    return () => {
      d?.close();
      setSheet(null);
    };
  }, []);

  const base = `/account/dashboard/${child.id}`;
  const go = (to: { view: View; subject?: string; month?: string }) => {
    const q = new URLSearchParams();
    if (to.view !== "overview") q.set("view", to.view);
    if (to.subject) q.set("subject", to.subject);
    if (to.month) q.set("month", to.month);
    window.history.pushState(null, "", q.size > 0 ? `${base}?${q}` : base);
    setSheet(null);
    if (!to.month) window.scrollTo(0, 0);
  };
  const day = (d: string, how?: "short" | "weekday" | "long") => dayText(d, language, how);
  const topics = data.subjects.flatMap((s) => s.topics);
  const shown = subject ? subject.topics : topics;
  const soon = (data.tests ?? []).filter((x) => x.day >= today);
  const page = `/account/children/${child.id}`;
  const askHref = (kind: "asked" | "check_answers") =>
    kind === "asked" ? `${page}/learning` : `${page}/tests`;
  const askText = (kind: "asked" | "check_answers") =>
    kind === "asked" ? w.you.askedLink : w.you.checkLink;

  const info = (open: Sheet) => (
    <button type="button" className="info" aria-label={t.moreInfo} onClick={() => setSheet(open)}>
      <Icon name="info" size={16} />
    </button>
  );
  const link = (label: string, onClick: () => void) => (
    <button type="button" className="link" onClick={onClick}>
      {label}
      <Icon name="arrow-right" size={16} />
    </button>
  );
  const pageLink = (label: string, href: string) => (
    <Link className="link" href={href}>
      {label}
      <Icon name="arrow-right" size={16} />
    </Link>
  );
  const profile = (c: Child) => (
    <>
      <Avatar child={c} />
      <span>
        <b>{c.nickname}</b>
        <small>{t.grade(c.grade)}</small>
      </span>
    </>
  );
  const childRow = (c: Child) => (
    <Link
      key={c.id}
      href={`/account/dashboard/${c.id}`}
      className="person row"
      aria-current={c.id === child.id ? "true" : undefined}
      onClick={() => setSheet(null)}
    >
      {profile(c)}
      <Icon name={c.id === child.id ? "check" : "chevron-right"} />
    </Link>
  );
  const empty = <p className="empty">{t.notEnough}</p>;

  // ─── The parts of the approved screens, in the package's order ───

  const nav = (
    <aside>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="logo" src="/parents/logo.webp" alt="Wraggies" />
      <nav>
        {t.nav.map((label, i) => (
          <button
            key={VIEWS[i]}
            type="button"
            aria-current={view === VIEWS[i] ? "page" : undefined}
            onClick={() => go({ view: VIEWS[i] })}
          >
            <Icon name={NAV_ICONS[i]} size={21} />
            <span>{label}</span>
            <small>{t.navShort[i]}</small>
          </button>
        ))}
      </nav>
      <div className="low">
        <button type="button" aria-label={t.help} onClick={() => setSheet({ kind: "help" })}>
          <Icon name="circle-help" />
          <span>{t.help}</span>
        </button>
        <button type="button" aria-label={t.account} onClick={() => go({ view: "account" })}>
          <Icon name="settings" />
          <span>{t.account}</span>
        </button>
      </div>
    </aside>
  );

  const header = (
    <header>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="logo" alt="Wraggies" src="/parents/logo.webp" />
      <div className="title">
        <h1>
          {view === "overview"
            ? t.welcome
            : subject
              ? subject.name
              : view === "account"
                ? t.account
                : t.navLong[VIEWS.indexOf(view)]}
        </h1>
        <div className="date">
          <Icon name="calendar-days" size={16} /> {day(today, "long")}
        </div>
      </div>
      <div className="tools">
        <button
          type="button"
          className="language"
          aria-label={`${t.language}: ${language.toUpperCase()}`}
          onClick={() => setSheet({ kind: "language" })}
        >
          <Icon name="globe" size={17} />
          {language.toUpperCase()}
          <Icon name="chevron-down" size={14} />
        </button>
        <button
          type="button"
          className="notice"
          aria-label={
            !seen && data.asks.length > 0
              ? `${t.notifications}: ${t.newNotifications}`
              : t.notifications
          }
          onClick={() => {
            setSeen(true);
            setSheet({ kind: "alerts" });
          }}
        >
          <Icon name="bell" size={21} />
          {!seen && data.asks.length > 0 && <i />}
        </button>
        <button
          type="button"
          className="person child"
          onClick={() => setSheet({ kind: "profile" })}
        >
          <span className="sr-only">{t.switchChild}: </span>
          {profile(child)}
          <Icon name="chevron-down" size={17} />
        </button>
      </div>
    </header>
  );

  const ask = data.asks[0];
  const insight = (
    <section className="insight" data-testid="insight">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/characters/${child.avatarKey}-idle.webp`} alt="" />
      <div>
        <h2>
          {ask
            ? t.asks
            : data.answer.early
              ? t.gettingToKnow(child.nickname)
              : (data.answer.text ?? t.gettingToKnow(child.nickname))}
        </h2>
        <p>
          {ask
            ? ask.text
            : data.answer.early
              ? t.gettingToKnowText(child.nickname)
              : (data.next?.text ?? data.idea)}
        </p>
      </div>
      {ask ? (
        <Link className="primary" href={askHref(ask.kind)}>
          {askText(ask.kind)}
          <Icon name="arrow-right" size={17} />
        </Link>
      ) : (
        <button type="button" className="primary" onClick={() => setSheet({ kind: "insights" })}>
          {t.insights}
          <Icon name="arrow-right" size={17} />
        </button>
      )}
    </section>
  );

  const counts = groupCounts(shown);
  const overview = (
    <section className="panel overview" data-testid="learning-overview">
      <h2>
        {t.overview} {info({ kind: "evidence" })}
      </h2>
      <div className="donutRow">
        <div className="ring">
          <Ring counts={counts} />
          <div>
            <strong>{shown.length}</strong>
            {t.explored(shown.length)}
          </div>
        </div>
        <div className="legend">
          {GROUP_ORDER.map((g, i) => (
            <button
              key={g}
              type="button"
              data-group={g}
              onClick={() => setSheet({ kind: "group", group: g })}
            >
              <i style={{ background: `var(--s${i})` }} />
              {w.group[g]}
              <b>{counts[i]}</b>
            </button>
          ))}
        </div>
      </div>
      <div className="foot">
        {view === "overview" ? (
          link(t.exploreProgress, () => go({ view: "progress" }))
        ) : (
          <button type="button" className="link" onClick={() => setSheet({ kind: "evidence" })}>
            {t.readGroups}
            <Icon name="info" size={15} />
          </button>
        )}
      </div>
    </section>
  );

  // Withheld (HANDOVER.md, DATA.md of the package): comparable checks do not exist yet.
  const trend = (
    <section className="panel trend" data-understanding={data.understanding.state}>
      <div className="panelTitle">
        <h2>
          {t.understanding} {info({ kind: "method" })}
        </h2>
        <div className="filters">
          <Select
            label={t.period}
            value={String(period)}
            onChange={(v) => setPeriod(Number(v))}
            items={t.periods.map((x, i) => [String(i), x])}
          />
          {!subject && (
            <Select
              label={t.subject}
              value={filter}
              onChange={setFilter}
              items={[
                ["", t.allSubjects],
                ...data.subjects.map((s): [string, string] => [s.code, s.name]),
              ]}
            />
          )}
        </div>
      </div>
      <div className="empty">
        <Icon name="chart-no-axes-combined" size={29} />
        <h3>{t.clearer}</h3>
        {t.clearerText}
      </div>
    </section>
  );

  const subjectRows = (
    <section className="panel subjects">
      <div className="panelTitle">
        <h2>{t.subjects}</h2>
        {info({ kind: "evidence" })}
      </div>
      {data.subjects.length === 0 && <p className="empty">{data.answer.text ?? t.notEnough}</p>}
      {data.subjects.map((s) => {
        const n = groupCounts(s.topics);
        const focus =
          s.topics.find((x) => x.group === "needs") ?? s.topics.find((x) => x.group === "learning");
        return (
          <button
            key={s.code}
            type="button"
            className="row"
            data-subject={s.code}
            onClick={() => go({ view: "progress", subject: s.code })}
          >
            <SubjectIcon code={s.code} />
            <span className="subjectName">
              <b>{s.name}</b>
              <small>
                {t.exploredCount(s.topics.length)}
                {focus && ` · ${t.focus(focus.named)}`}
              </small>
            </span>
            <span
              className="segments"
              role="img"
              aria-label={GROUP_ORDER.map((g, i) => `${w.group[g]} ${n[i]}`).join(", ")}
            >
              {n.map(
                (v, i) => v > 0 && <i key={i} style={{ flex: v, background: `var(--s${i})` }} />,
              )}
            </span>
            <Icon name="chevron-right" size={17} />
          </button>
        );
      })}
    </section>
  );

  const { days } = data.week;
  const alone = days.reduce((n, d) => n + d.alone, 0);
  const helped = days.reduce((n, d) => n + d.helped, 0);
  // The tallest day fills most of the column, as in the package; its number stands above it.
  const unit = Math.max(6, ...days.map((d) => (d.alone + d.helped) / 0.86));
  const activity = (
    <section className="panel activity" data-testid="weekly-activity">
      <div className="panelTitle">
        <h2>
          {t.weekly} {info({ kind: "activity" })}
        </h2>
        <small>
          {day(data.week.from)} – {day(data.week.to)}
        </small>
      </div>
      <div className="total">
        <strong>{alone + helped}</strong> {t.practised(alone + helped)}
      </div>
      <div className="key">
        <span>
          <i />
          {alone} {t.alone}
        </span>
        <span>
          <i />
          {helped} {t.familiar}
        </span>
      </div>
      <div className="bars">
        {days.map((d, i) => (
          <button key={d.day} type="button" onClick={() => setSheet({ kind: "day", index: i })}>
            <span className="sr-only">
              {`${day(d.day, "weekday")}: ${d.ahead ? t.ahead : `${d.alone + d.helped} ${t.practised(d.alone + d.helped)}, ${d.alone} ${t.alone}, ${d.helped} ${t.familiar}`}`}
            </span>
            <span className="column" aria-hidden="true">
              {d.alone + d.helped > 0 ? (
                <>
                  <b>{d.alone + d.helped}</b>
                  <i style={{ height: `${(100 * d.helped) / unit}%` }} />
                  <i style={{ height: `${(100 * d.alone) / unit}%` }} />
                </>
              ) : (
                <i className="future" />
              )}
            </span>
            <span aria-hidden="true">{dayNames(language)[i]}</span>
          </button>
        ))}
      </div>
    </section>
  );

  const eventText = (e: HelpEvent) => {
    switch (e.kind) {
      case "lesson":
        return e.verdict === "mixed" ? w.mixed : w.verdict[e.verdict](child.nickname);
      case "shown":
        return w.improved(child.nickname, e.title, day(e.day), "can_do_alone");
      case "remembered":
        return w.improved(child.nickname, e.title, day(e.day), "remembers_it");
      case "journey":
      case "finished":
        return e.status;
    }
  };
  const helping = (only?: SubjectView) => {
    const events = latestEvents(data.events, only?.code);
    const next = only ? null : data.next;
    if (only)
      return (
        <section className="panel" data-testid="helping">
          <h2>{t.teachingRecord}</h2>
          {events.length > 0 ? <Timeline events={events} /> : empty}
        </section>
      );
    return (
      <section className="panel" data-testid="helping">
        <h2>{t.helping}</h2>
        <div className="hint requests" style={{ margin: "14px 0 8px" }}>
          <strong>{data.helpOpened}</strong>{" "}
          <span>
            {t.showMe(data.helpOpened)}
            <small>{t.showMeNote}</small>
          </span>
        </div>
        {events.length > 0 || next ? <Timeline events={events} next={next} /> : empty}
      </section>
    );
  };
  function Timeline({
    events,
    next = null,
  }: {
    events: HelpEvent[];
    next?: DashboardView["next"];
  }) {
    return (
      <div className="timeline">
        {events.map((e) => (
          <details key={e.id} data-event={e.kind}>
            <summary>
              <small>
                {e.day ? day(e.day, "weekday") : e.kind === "finished" ? t.earlier : t.now}
              </small>
              {t.events[e.kind](e.title)}
              <Icon name="chevron-down" size={16} />
            </summary>
            <p>{eventText(e)}</p>
          </details>
        ))}
        {next &&
          (() => {
            const why = next.why ?? (next.recommended ? w.choice(child.nickname) : null);
            const says = (
              <>
                <small>{next.recommended ? t.recommended : t.nextStep}</small>
                {next.text}
              </>
            );
            // Nothing behind it: then it does not look as if it opens.
            return why ? (
              <details data-event="next">
                <summary>
                  {says}
                  <Icon name="chevron-down" size={16} />
                </summary>
                <p>{why}</p>
              </details>
            ) : (
              <div data-event="next">{says}</div>
            );
          })()}
      </div>
    );
  }

  const topicSays = (x: TopicView) => (
    <>
      {x.says.alone && (
        <p>
          <strong>{x.says.alone}</strong>
        </p>
      )}
      {x.says.means && <p>{x.says.means}</p>}
      {x.says.lines.map((l) => (
        <p key={l.id} className="part" data-part={l.id}>
          <b>{l.title}</b>
          {l.text}
        </p>
      ))}
      {x.says.notes.map((n) => (
        <p key={n}>{n}</p>
      ))}
      {x.rememberedOn && <p>{t.remembered(day(x.rememberedOn))}</p>}
      {x.says.next && (
        <p className="part" data-part="next">
          <b>{x.says.next.title}</b>
          {x.says.next.text}
        </p>
      )}
      {(x.says.more.length + x.says.counts.length > 0 || x.leftOut) && (
        <details className="more">
          <summary>
            {x.says.moreTitle}
            <Icon name="chevron-down" size={14} />
          </summary>
          {[...x.says.more, ...x.says.counts].map((m) => (
            <p key={m}>{m}</p>
          ))}
          {x.leftOut && <p>{x.leftOut}</p>}
        </details>
      )}
    </>
  );
  const topicList = (s: SubjectView) => (
    <section className="panel topics">
      <h2>{t.topicDetails}</h2>
      {s.topics.map((x) => (
        <details key={x.id} data-topic={x.group}>
          <summary>
            <b>{x.title}</b>
            <span>
              <i style={{ background: `var(--s${GROUP_ORDER.indexOf(x.group)})` }} />
              {x.says.label}
            </span>
            <Icon name="chevron-down" size={16} />
          </summary>
          {topicSays(x)}
        </details>
      ))}
    </section>
  );

  const testRows = (
    <section className="panel" data-testid="upcoming">
      <div className="panelTitle">
        <h2>{t.upcoming}</h2>
        {view !== "calendar" && link(t.nav[3], () => go({ view: "calendar" }))}
      </div>
      {data.tests === null && <p className="empty">{t.testsUnavailable}</p>}
      {data.tests !== null && soon.length === 0 && (
        <div className="empty">
          <Icon name="calendar-days" size={29} />
          <p>{t.noTests}</p>
        </div>
      )}
      {soon.slice(0, view === "overview" ? 3 : undefined).map((x) => (
        <button
          key={`${x.id}-${x.day}`}
          type="button"
          className="row test"
          onClick={() => setSheet({ kind: "test", id: x.id })}
        >
          <span className="stamp">
            <small>{monthShort(x.day, language)}</small>
            {Number(x.day.slice(8))}
          </span>
          <span>
            <b>{x.title}</b>
            <small>
              {x.subject && `${x.subject.name} · `}
              {x.scope.length > 0 ? t.scopeSet : t.scopePending}
            </small>
          </span>
          <Icon name="chevron-right" size={18} />
        </button>
      ))}
      {view !== "overview" && pageLink(t.addTest, `/account/calendar/add/${child.id}`)}
    </section>
  );
  const prepare = (x: TestView) => {
    const first = (["needs", "learning", "unknown"] as const).find((g) =>
      x.scope.some((s) => s.group === g),
    );
    if (x.scope.length === 0) return t.prepare.none;
    if (!first) return x.scope.some((s) => s.part) ? t.prepare.part : t.prepare.alone;
    const mine = x.scope.filter((s) => s.group === first);
    return t.prepare[first](mine[0].named ?? mine[0].title, mine.length - 1);
  };
  const testDetail = (x: TestView) => {
    const own = data.subjects.find((s) => s.code === x.subject?.code);
    return (
      <>
        <p>
          {day(x.day, "long")}
          {x.subject && ` · ${x.subject.name}`}
        </p>
        <h3>{t.scope}</h3>
        {x.scope.map((s) => (
          <div key={s.id} className="row">
            <b>{s.title}</b>
            <span>{s.label ?? w.group[s.group]}</span>
          </div>
        ))}
        <p>{x.scope.length > 0 ? t.scopeSource : t.scopePendingText}</p>
        <h3>{t.preparation}</h3>
        <p>{prepare(x)}</p>
        <p className="hint">
          {x.practice
            ? [
                x.practice.waiting === 0
                  ? t.practice(x.practice.marks, x.practice.of, day(x.practice.day))
                  : x.practice.of > 0
                    ? t.practiceSoFar(x.practice.marks, x.practice.of, day(x.practice.day))
                    : t.practiceUnmarked(day(x.practice.day)),
                x.practice.waiting > 0 && t.waiting(x.practice.waiting),
                x.practice.metBefore > 0 && t.metBefore(x.practice.metBefore),
                x.practice.byParent > 0 &&
                  markedByParent(x.practice.byParent, x.practice.of, data.language),
                t.practiceNote,
              ]
                .filter(Boolean)
                .join(" ")
            : t.practiceNone}
        </p>
        {pageLink(t.openPreparation, `/account/calendar/event/${x.id}/ready`)}{" "}
        {own && link(t.viewSubject, () => go({ view: "progress", subject: own.code }))}
      </>
    );
  };
  const nextSteps = (
    <section className="panel">
      <h2>{t.nextSteps}</h2>
      {soon.length === 0 && <p className="empty">{data.next?.text ?? t.notEnough}</p>}
      {soon.map((x) => (
        <button
          key={`${x.id}-${x.day}`}
          type="button"
          className="row"
          onClick={() => setSheet({ kind: "test", id: x.id })}
        >
          <SubjectIcon code={x.subject?.code ?? ""} />
          <span>{prepare(x)}</span>
          <Icon name="chevron-right" />
        </button>
      ))}
    </section>
  );

  /** Short checks find out where to start: their row gives no mark (their own page does). */
  const finishedSays = (x: DashboardView["finished"][number]) =>
    [
      x.subjectName,
      x.kind === "check"
        ? null
        : x.waiting === 0
          ? t.finishedMarks(x.marks, x.of)
          : x.of > 0
            ? t.finishedSoFar(x.marks, x.of)
            : t.finishedUnmarked,
      x.waiting > 0 && t.waiting(x.waiting),
      x.kind !== "check" && x.byParent > 0 && markedByParent(x.byParent, x.of, data.language),
    ]
      .filter(Boolean)
      .join(" · ");
  const finished = (
    <section className="panel" data-testid="finished">
      <h2>{t.finished}</h2>
      {data.finished.length === 0 && <p className="empty">{t.finishedNone}</p>}
      {data.finished.slice(0, 5).map((x) => (
        <Link key={x.id} className="row test" href={`${page}/tests/${x.id}`}>
          <span className="stamp">
            <small>{monthShort(x.day, language)}</small>
            {Number(x.day.slice(8))}
          </span>
          <span>
            <b>{x.title}</b>
            <small>{finishedSays(x)}</small>
          </span>
          <Icon name="chevron-right" size={18} />
        </Link>
      ))}
      {data.finished.length > 0 && <p className="hint">{t.finishedNote}</p>}
      {data.finished.length > 0 && pageLink(t.finishedAll, `${page}/tests`)}
    </section>
  );

  const step = (n: number) => {
    const d = new Date(`${month}-01T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() + n);
    return d.toISOString().slice(0, 7);
  };
  const lastDay = new Date(`${step(1)}-01T00:00:00Z`);
  lastDay.setUTCDate(0);
  const inMonth = (data.tests ?? []).filter((x) => x.day.startsWith(month));
  const calendar = (
    <section className="panel" data-testid="calendar">
      <div className="panelTitle">
        {month > data.months.from ? (
          <button
            type="button"
            className="icon"
            aria-label={t.previousMonth}
            onClick={() => go({ view: "calendar", month: step(-1) })}
          >
            <Icon name="chevron-left" />
          </button>
        ) : (
          <span />
        )}
        <h2>{monthName(month, language)}</h2>
        {month < data.months.to ? (
          <button
            type="button"
            className="icon"
            aria-label={t.nextMonth}
            onClick={() => go({ view: "calendar", month: step(1) })}
          >
            <Icon name="chevron-right" />
          </button>
        ) : (
          <span />
        )}
      </div>
      <div className="calendar">
        {dayNames(language).map((d) => (
          <small key={d}>{d}</small>
        ))}
        {Array.from({ length: weekdayOf(`${month}-01`) }, (_, i) => (
          <span key={`before-${i}`} />
        ))}
        {Array.from({ length: lastDay.getUTCDate() }, (_, i) => {
          const d = `${month}-${String(i + 1).padStart(2, "0")}`;
          const on = inMonth.filter((x) => x.day === d);
          return on.length === 0 ? (
            <span key={d} className={d === today ? "today" : undefined}>
              {i + 1}
            </span>
          ) : (
            <button
              key={d}
              type="button"
              className={d === today ? "event today" : "event"}
              aria-label={`${i + 1}: ${on.map((x) => x.title).join(", ")}`}
              onClick={() =>
                setSheet(on.length > 1 ? { kind: "tests", day: d } : { kind: "test", id: on[0].id })
              }
            >
              {i + 1}
              <i />
            </button>
          );
        })}
      </div>
      <small>
        {data.tests === null
          ? t.testsUnavailable
          : inMonth.length > 0
            ? t.calendarKey
            : t.calendarNone}
      </small>
      {pageLink(t.openCalendar, "/account/calendar")}
    </section>
  );

  const named = (g: Group) => topics.filter((x) => x.group === g).map((x) => x.named);
  const some = (xs: string[]) =>
    xs.length > 3 ? `${xs.slice(0, 3).join(", ")} (+${xs.length - 3})` : xs.join(", ");
  const careful = topics.filter((x) => x.group !== "needs" && x.says.notes.length > 0);
  // Parts that go well inside a topic that is not all there yet: balanced, not only what is hard.
  const partsWell = topics.flatMap((x) =>
    x.group === "alone" ? [] : x.says.lines.filter((l) => l.id === "well").map((l) => ({ x, l })),
  );
  const lines: [string, string[]][] = [
    [
      t.soFar,
      [
        data.answer.text ?? t.notEnough,
        ...(named("alone").length > 0 ? [`${w.group.alone}: ${some(named("alone"))}.`] : []),
        ...partsWell
          .slice(0, 2)
          .map(({ x, l }) => `${l.title}: ${x.title} (${l.text.slice(0, -1)}).`),
      ],
    ],
    [
      t.needsSupport,
      [
        named("needs").length > 0
          ? `${w.group.needs}: ${some(named("needs"))}.`
          : data.answer.early
            ? t.needsUnknown
            : t.needsNone,
        ...careful.slice(0, 2).map((x) => `${x.title}: ${x.says.notes[0]}`),
      ],
    ],
    [
      t.teachingPractice,
      [
        alone + helped > 0 ? t.weekPractice(alone + helped, alone, helped) : t.weekNone,
        ...data.events
          .filter((e) => e.day && e.day >= data.week.from && e.day <= data.week.to)
          .map((e) => `${day(e.day!)}: ${t.events[e.kind](e.title)}.`),
        ...(data.week.leftOut ? [data.week.leftOut] : []),
      ],
    ],
    [t.nextStep, [data.next?.text, ask?.text ?? data.idea].filter((x) => x != null)],
  ];
  const recounted = data.recounted && (
    <p data-testid="recounted">
      <b>{data.recounted.title}.</b> {data.recounted.text}
    </p>
  );
  const report = (
    <article className="panel report" data-testid="report">
      <div className="panelTitle">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="logo" src="/parents/logo.webp" alt="Wraggies" />
        <button type="button" className="primary" onClick={() => window.print()}>
          <Icon name="printer" />
          {t.print}
        </button>
      </div>
      <h2>
        {child.nickname} · {t.report}
      </h2>
      <p>
        {t.grade(child.grade)} · {day(data.week.from)} – {day(data.week.to)}{" "}
        {data.week.to.slice(0, 4)} · {t.through(day(today))}
      </p>
      <div className="summaryStats">
        {groupCounts(topics).map((n, i) => (
          <div key={i} style={{ "--key": `var(--s${i})` } as React.CSSProperties}>
            <strong>{n}</strong>
            {w.group[GROUP_ORDER[i]]}
          </div>
        ))}
      </div>
      <small>{t.reportCounted}</small>
      {recounted}
      {lines.map(([title, says]) => (
        <section key={title}>
          <h3>{title}</h3>
          {says.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </section>
      ))}
      <h3>{t.comingUp}</h3>
      {data.tests === null && <p>{t.testsUnavailable}</p>}
      {data.tests !== null && soon.length === 0 && <p>{t.noTests}</p>}
      {soon.slice(0, 5).map((x) => (
        <p key={`${x.id}-${x.day}`}>
          {day(x.day)} · {x.title} · {x.scope.length > 0 ? t.scopeSet : t.scopePending}
        </p>
      ))}
      <p>
        <small>{t.footer}</small>
      </p>
      {pageLink(t.earlierWeeks, `${page}/week`)}
    </article>
  );

  const account = (
    <section className="panel">
      <h2>{t.children}</h2>
      {data.family.map(childRow)}
      <button type="button" className="row" onClick={() => setSheet({ kind: "language" })}>
        <Icon name="globe" />
        {t.language} · {language === "af" ? "Afrikaans" : "English"}
        <Icon name="chevron-right" />
      </button>
      <Link className="row" href={page}>
        <Icon name="settings" />
        {t.childSettings(child.nickname)}
        <Icon name="chevron-right" />
      </Link>
      <Link className="row" href="/account/children/new">
        <Icon name="user-round" />
        {t.addChild}
        <Icon name="chevron-right" />
      </Link>
      <Link className="row" href="/account?view=account#settings">
        <Icon name="settings" />
        {t.familyAccount}
        <Icon name="chevron-right" />
      </Link>
      {link(t.guide, () => setSheet({ kind: "help" }))}
    </section>
  );

  // ─── The sheet ───

  const evidence = (
    <>
      {GROUP_ORDER.map((g) => (
        <div key={g}>
          <h3>{w.group[g]}</h3>
          <p>{w.groupMeans[g](child.nickname)}</p>
        </div>
      ))}
      <p>{t.groupsNote}</p>
      {recounted}
    </>
  );
  const testRow = (x: TestView) => (
    <button
      key={`${x.id}-${x.day}`}
      type="button"
      className="row"
      onClick={() => setSheet({ kind: "test", id: x.id })}
    >
      <Icon name="calendar-days" />
      {day(x.day)} · {x.title}
      <Icon name="chevron-right" />
    </button>
  );
  const sheetOf = (s: Sheet): [string, ReactNode] => {
    switch (s.kind) {
      case "profile":
        return [
          t.selectChild,
          <>
            {data.family.map(childRow)}
            {link(t.parentAccount, () => go({ view: "account" }))}
          </>,
        ];
      case "language":
        return [
          t.language,
          <>
            {(["en", "af"] as const).map((l) => (
              <form key={l} action={setParentLanguageAction}>
                <input type="hidden" name="language" value={l} />
                <input type="hidden" name="back" value={`${base}?${query.toString()}`} />
                <button type="submit" className="row" lang={l}>
                  {l === "af" ? "Afrikaans" : "English"}
                  {l === language && <Icon name="check" />}
                </button>
              </form>
            ))}
          </>,
        ];
      case "insights":
        return [
          t.insightsTitle,
          <>
            {helping()}
            {data.subjects[0] &&
              link(t.exploreProgress, () =>
                go({ view: "progress", subject: data.subjects[0].code }),
              )}
          </>,
        ];
      case "alerts":
        return [
          t.notifications,
          <>
            {data.asks.map((a, i) => (
              <Link key={i} className="row" href={askHref(a.kind)} onClick={() => setSheet(null)}>
                <Icon name="info" />
                <span>
                  {a.text}
                  {a.status && <small>{a.status}</small>}
                </span>
                <Icon name="chevron-right" />
              </Link>
            ))}
            {soon.slice(0, 3).map(testRow)}
            {data.asks.length === 0 && soon.length === 0 && <p>{t.nothingNew}</p>}
            {link(t.weeklyReport, () => go({ view: "reports" }))}
          </>,
        ];
      case "test": {
        const x = (data.tests ?? []).find((y) => y.id === s.id);
        return x ? [x.title, testDetail(x)] : [t.upcoming, <p key="none">{t.noTests}</p>];
      }
      case "tests":
        return [
          day(s.day, "long"),
          <>{(data.tests ?? []).filter((x) => x.day === s.day).map(testRow)}</>,
        ];
      case "day": {
        const d = days[s.index];
        const all = d.alone + d.helped;
        return [
          day(d.day, "long"),
          d.ahead ? (
            <p>{t.ahead}</p>
          ) : all === 0 ? (
            <p>{t.noneThatDay}</p>
          ) : (
            <>
              <h3>
                {all} {t.practised(all)}
              </h3>
              <p>
                {d.alone} {t.alone} · {d.helped} {t.familiar}
              </p>
              <p className="hint">{t.weeklyNote}</p>
            </>
          ),
        ];
      }
      case "group": {
        const mine = data.subjects
          .filter((x) => !subject || x.code === subject.code)
          .flatMap((x) => x.topics.filter((y) => y.group === s.group).map((y) => ({ x, y })));
        return [
          w.group[s.group],
          <>
            <p>
              {w.groupMeans[s.group](child.nickname)}
              {mine.some(({ y }) => y.waiting) && ` ${w.waitingHere}`}
            </p>
            {mine.map(({ x, y }) => (
              <button
                key={y.id}
                type="button"
                className="row"
                onClick={() => go({ view: "progress", subject: x.code })}
              >
                <SubjectIcon code={x.code} />
                {y.named}
                <Icon name="chevron-right" />
              </button>
            ))}
            {mine.length === 0 && empty}
          </>,
        ];
      }
      case "evidence":
        return [t.overview, evidence];
      case "method":
        return [t.understanding, <p key="method">{t.method}</p>];
      case "activity":
        return [
          t.weekly,
          <>
            <p>{t.weeklyNote}</p>
            {data.week.leftOut && <p>{data.week.leftOut}</p>}
          </>,
        ];
      case "help":
        return [
          t.guide,
          <>
            {t.guideText.map((x) => (
              <p key={x}>{x}</p>
            ))}
            {evidence}
            {link(t.account, () => go({ view: "account" }))}
          </>,
        ];
    }
  };
  const [sheetTitle, sheetBody] = sheet ? sheetOf(sheet) : ["", null];

  const split = (a: ReactNode, b: ReactNode, more = "") => (
    <div className={`split ${more}`}>
      {a}
      {b}
    </div>
  );
  const content: Record<View, () => ReactNode> = {
    overview: () => (
      <>
        {insight}
        {split(overview, trend, "charts")}
        {split(subjectRows, activity)}
        {split(helping(), testRows)}
      </>
    ),
    progress: () =>
      subject ? (
        <>
          {link(t.allSubjects, () => go({ view: "progress" }))}
          {split(overview, trend, "charts")}
          {split(topicList(subject), helping(subject))}
        </>
      ) : (
        <>
          {split(overview, trend, "charts")}
          {split(subjectRows, helping())}
        </>
      ),
    tests: () => (
      <>
        {split(testRows, nextSteps)}
        {finished}
      </>
    ),
    calendar: () => split(calendar, testRows),
    reports: () => report,
    account: () => account,
  };

  return (
    <div className="pd1" lang={language === "af" ? "af-ZA" : "en-ZA"} data-view={view}>
      {nav}
      <main>
        {header}
        {data.draft && (
          <div className="draft">
            <PrototypeBanner language={language} compact />
          </div>
        )}
        <div className="stack">{content[view]()}</div>
        <footer>
          {t.footer} {link(t.aboutNumbers, () => setSheet({ kind: "evidence" }))}
        </footer>
      </main>
      <dialog
        ref={dialog}
        aria-labelledby="sheetTitle"
        onClose={() => setSheet(null)}
        onClick={(e) => {
          if (e.target !== dialog.current) return;
          const a = dialog.current.getBoundingClientRect();
          const inside =
            e.clientX >= a.left &&
            e.clientX <= a.right &&
            e.clientY >= a.top &&
            e.clientY <= a.bottom;
          if (!inside) setSheet(null);
        }}
      >
        <div className="panelTitle">
          <h2 id="sheetTitle">{sheetTitle}</h2>
          <button
            type="button"
            className="icon"
            aria-label={t.close}
            onClick={() => setSheet(null)}
          >
            <Icon name="x" />
          </button>
        </div>
        {sheetBody}
      </dialog>
    </div>
  );
}

function Ring({ counts }: { counts: number[] }) {
  const all = counts.reduce((a, b) => a + b, 0);
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      {all === 0 && (
        <circle cx="60" cy="60" r="50" stroke="var(--s3)" fill="none" strokeWidth="13" />
      )}
      {counts.map((n, i) => {
        if (n === 0) return null;
        const length = (n / all) * 100;
        const start = (counts.slice(0, i).reduce((a, b) => a + b, 0) / all) * 100;
        return (
          <circle
            key={i}
            cx="60"
            cy="60"
            r="50"
            pathLength="100"
            transform="rotate(-90 60 60)"
            stroke={`var(--s${i})`}
            fill="none"
            strokeWidth="13"
            strokeDasharray={`${length === 100 ? 100 : length - 0.75} 100`}
            strokeDashoffset={-start}
          />
        );
      })}
    </svg>
  );
}

function Select({
  label,
  value,
  items,
  onChange,
}: {
  label: string;
  value: string;
  items: [string, string][];
  onChange: (v: string) => void;
}) {
  return (
    <label className="select">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {items.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
      <Icon name="chevron-down" size={15} />
    </label>
  );
}

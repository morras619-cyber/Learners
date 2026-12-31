import { htmlLang, LANGUAGE_NAMES, toLanguage, type Language } from "@/i18n/languages";
import { parentWords } from "@/i18n/parent";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  EnglishOnly,
  InLanguage,
  ParentLanguageSwitch,
  parentTitle,
} from "@/components/ParentLanguage";
import { ChosenNow } from "@/components/parent/ChosenNow";
import { ParentBody, ParentHead, ParentPage } from "@/components/parent/ParentPage";
import { Alert, Page, SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import { familyOverview } from "@/dashboard/dashboard";
import { parentProgress, type ParentProgress } from "@/dashboard/parent-progress";
import { saidAtAGlance } from "@/dashboard/parent-story";
import { formatDate, formatLastActive, formatMinutes } from "@/dashboard/format";
import { avatarFor } from "@/lib/avatars";
import { evidenceReader } from "@/evidence/child";
import { upcomingReady } from "@/exams/ready";
import { familyCalendar } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { listAccountConsents } from "@/lib/consent";
import { listDevices } from "@/lib/family-device";
import { gradeYearQuestions } from "@/lib/grade-year";
import { listChildren } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { logServerError } from "@/lib/server-log";
import { requireParent } from "@/lib/session";
import { logoutAction, withdrawConsentAction } from "./actions";
import { EventLine } from "./calendar/EventLine";
import { ReadyCard } from "./calendar/ReadyCard";
import { removeDeviceAction, setUpDeviceAction } from "./children/actions";
import { Fold } from "./children/[childId]/progress/Fold";
import {
  asksParent,
  card as box,
  CountedChange,
  NextLine,
  PlainAnswer,
  requestsFirst,
  RowLink,
  WhatYouCanDo,
  YouLine,
} from "./children/[childId]/progress/ProgressParts";
import { Glance } from "./children/[childId]/progress/Glance";
import { calmWords } from "./children/[childId]/progress/calm-words";
import { GradeYearCard } from "./children/GradeYearCard";
import { ParentPhones } from "./ParentPhones";

export async function generateMetadata(): Promise<Metadata> {
  const language = await parentLanguage();
  const { intelligentHome } = getConfig();
  if (!intelligentHome) return parentTitle((w) => w.home.title);
  return { title: `${calmWords(language).family} - Wraggies` };
}

const CONSENT_NAMES: Record<string, string> = {
  terms_of_service: "Terms",
  privacy_notice: "Privacy Notice",
  child_data_processing: "Child's data",
};

type Search = { error?: string; notice?: string; view?: string };

async function AccountPanel({ searchParams }: { searchParams: Promise<Search> }) {
  const { error, notice, view } = await searchParams;
  // A failed email-confirmation link lands here with ?error=...
  if (error) redirect("/login?notice=verify_error");
  const parent = await requireParent();
  const db = getDb();
  const { intelligentHome, parentDashboard, allowDraftContent, teachingEngine } = getConfig();
  // Parent Dashboard V1.0 (#67) is the first page; this one stays the family's account behind it.
  // A message, or a question only this page asks (the January grade), is never jumped over.
  if (parentDashboard && view !== "account" && !notice && parent.role !== "admin") {
    const [first] = await listChildren(db, parent.userId);
    if (first && (await gradeYearQuestions(db, parent.userId)).length === 0)
      redirect(`/account/dashboard/${first.id}`);
  }
  const language = await parentLanguage();
  const w = parentWords(language);
  const t = w.home;
  const evidence = evidenceReader(db);
  const [children, devices, consents, calendar, ready, gradeQuestions] = await Promise.all([
    familyOverview(db, parent.userId),
    listDevices(db, parent.userId),
    listAccountConsents(db, parent.userId),
    familyCalendar(db, parent.userId, { days: 8, language }),
    // Stage 47: "Ready for Friday?" for every test in the next two weeks.
    upcomingReady(db, parent.userId, { allowDraftContent, language, evidence }),
    // A-CAL-2: the January grade question; a grade never changes without the parent's answer.
    gradeYearQuestions(db, parent.userId),
  ]);
  // LE8.03: learning first on each child's card, before sessions and time (INTELLIGENT_HOME).
  // LE8.05: and one thing the parent can do, from the same account as "How it is going".
  // If one child's account cannot be made, that card goes without it and the page still opens.
  const learning = new Map<string, ParentProgress>();
  if (intelligentHome)
    await Promise.all(
      children.map(async (c) => {
        try {
          const o = { language, allowDraftContent, teachingEngine, evidence };
          learning.set(c.id, await parentProgress(db, parent.userId, c.id, o));
        } catch (error) {
          logServerError(error, { event: "account_page_learning" });
        }
      }),
    );
  const now = new Date();
  const calm = calmWords(language);
  const shown = [...learning.values()];
  const signedIn = (
    <p className="text-base">
      {t.signedInAs} <strong className="break-all">{parent.email}</strong>
    </p>
  );
  const deviceList = (
    <ul className="flex flex-col gap-2">
      {devices.map((d) => (
        <li
          key={d.id}
          className="flex items-center gap-3 rounded-lg border border-zinc-300 p-3 text-base"
        >
          <span>
            {d.onlyChosen ? t.linked : t.wasSetUp} {formatDate(d.createdAt, language)}
            <br />
            <span className="text-sm text-zinc-600">
              {d.onlyChosen
                ? t.forNames(d.children.map((c) => c.learnerProfile.nickname).join(", "))
                : t.forAll}
              {" · "}
              {d.lastUsedAt ? t.lastUsed(formatDate(d.lastUsedAt, language)) : t.notUsed}
            </span>
          </span>
          <form action={removeDeviceAction} className="ml-auto">
            <input type="hidden" name="deviceId" value={d.id} />
            <SecondaryButton type="submit">{t.remove}</SecondaryButton>
          </form>
        </li>
      ))}
    </ul>
  );
  const newYear = gradeQuestions.length > 0 && (
    <section className="flex flex-col gap-3" aria-labelledby="grade-year">
      <h2 id="grade-year" className="text-xl font-bold">
        {t.newYear}
      </h2>
      <ul className="flex flex-col gap-3">
        {gradeQuestions.map((q) => (
          <GradeYearCard key={q.childId} q={q} language={language} />
        ))}
      </ul>
    </section>
  );
  const calendarBox = children.length > 0 && (
    // Nothing coming up: the heading and the way in, on one line where they fit.
    <section
      className={
        intelligentHome && calendar.reminders.length === 0
          ? "flex flex-wrap items-center justify-between gap-3"
          : "flex flex-col gap-3"
      }
      aria-labelledby="calendar"
    >
      <h2 id="calendar" className="text-xl font-bold">
        {t.calendar}
      </h2>
      {calendar.reminders.length === 0 ? (
        !intelligentHome && <p className="text-base text-zinc-700">{t.noReminders}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {calendar.reminders.map((r) => (
            <li key={`${r.id}-${r.day}`}>
              <EventLine item={r} today={calendar.today} language={language} />
            </li>
          ))}
        </ul>
      )}
      <Link
        href="/account/calendar"
        className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        {t.openCalendar}
      </Link>
    </section>
  );
  // The words of the consent stay exactly as they are, in English; only the page that holds a
  // child's data has another name with INTELLIGENT_HOME, so the way to it is told for that page.
  const consent = (
    <>
      <ul className="flex flex-col gap-2">
        {consents.map((c) => (
          <li key={c.id} className="rounded-lg border border-zinc-300 p-3 text-base">
            <strong>{CONSENT_NAMES[c.type] ?? c.type}</strong> ({c.documentVersion})<br />
            Agreed {formatDate(c.givenAt)}
            {c.withdrawnAt && <> - withdrawn {formatDate(c.withdrawnAt)}</>}
          </li>
        ))}
      </ul>
      <form action={withdrawConsentAction}>
        <SecondaryButton type="submit">Withdraw my consent and log out</SecondaryButton>
      </form>
      <p className="text-sm text-zinc-600">
        You will not be able to use Wraggies, and your children will not be able to log in, until
        you agree again.{" "}
        {intelligentHome
          ? "To delete a child's data, open that child's page."
          : "To delete a child's data, open their Progress page."}
      </p>
    </>
  );
  const comingTests = ready.cards.length > 0 && (
    <section className="flex flex-col gap-3" aria-labelledby="ready">
      {ready.showsDraft && !intelligentHome && <PrototypeBanner language={language} />}
      <h2 id="ready" className="text-xl font-bold">
        {t.comingTests}
      </h2>
      {ready.cards.map((card) => (
        <ReadyCard
          key={card.eventId}
          card={card}
          today={calendar.today}
          language={language}
          short={intelligentHome}
        />
      ))}
    </section>
  );

  // Founder, 25 December 2026 ("severely overwhelmed with all the text"): with INTELLIGENT_HOME
  // this is the family's page. What asks for the parent comes first, one draft notice and one line
  // about the squares serve all the children, and settings stand together at the bottom. Without the switch the page
  // below stays as it was.
  if (intelligentHome) {
    const asks = (id: string) => {
      const p = learning.get(id);
      return p !== undefined && asksParent(p);
    };
    const sorted = requestsFirst(children, (c) => asks(c.id));
    return (
      <InLanguage language={language}>
        <ParentHead
          title={calm.family}
          language={language}
          here={parentDashboard ? "/account?view=account" : "/account"}
          draft={ready.showsDraft || shown.some((p) => p.showsDraft)}
        >
          <a
            href="#settings"
            className="flex min-h-12 items-center text-base underline underline-offset-4"
          >
            {calm.settings}
          </a>
        </ParentHead>
        <ParentBody>
          {notice && t.notices[notice] && <Alert kind="info">{t.notices[notice]}</Alert>}
          {parent.role === "admin" && (
            <Link href="/admin" className="text-lg font-semibold text-blue-700 underline">
              {t.admin}
            </Link>
          )}
          {newYear}
          <section className="flex flex-col gap-3" aria-labelledby="children">
            <h2 id="children" className="text-xl font-bold">
              {t.children}
            </h2>
            {/* With more children each picture's own counts are enough. */}
            {children.length === 1 &&
              shown.some((p) => p.subjects.some((s) => s.items.length > 0)) && (
                <p className="text-sm text-zinc-700">{calm.squares}</p>
              )}
            {children.length === 0 && <p className="text-base text-zinc-700">{t.noChildren}</p>}
            <ul className={`grid gap-3 ${children.length > 1 ? "md:grid-cols-2" : ""}`}>
              {sorted.map((c) => (
                // The whole card is one link; only a real request has its own above it.
                <li
                  key={c.id}
                  data-testid="child-card"
                  className="relative flex min-w-0 flex-col gap-3 rounded-2xl border border-[#d5e0de] bg-white p-4 shadow-xs"
                >
                  <Link
                    href={`/account/children/${c.id}`}
                    className="flex min-h-12 items-center gap-x-3 after:absolute after:inset-0 after:rounded-xl"
                  >
                    <span
                      className="bg-brand-cream flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-3xl"
                      aria-hidden
                    >
                      {avatarFor(c.avatarKey).emoji}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <strong className="text-brand-teal-dark font-(family-name:--font-display) text-xl">
                          {c.nickname}
                        </strong>
                        <span className="text-sm text-zinc-700">{w.grade(c.gradeNumber)}</span>
                      </span>
                      {/* When the work was last done; with more children the week's bars tell it. */}
                      {(children.length === 1 || !learning.get(c.id)?.work.length) && (
                        <span className="flex flex-wrap gap-x-1 text-sm text-zinc-700">
                          {c.lastActiveAt && <span>{calm.lastActive}</span>}
                          <span data-testid="last-active">
                            {formatLastActive(c.lastActiveAt, now, language)}
                          </span>
                        </span>
                      )}
                    </span>
                    <span aria-hidden="true" className="text-xl">
                      ›
                    </span>
                  </Link>
                  {c.locked && (
                    <p className="text-sm font-semibold text-red-800">
                      {calm.lockedHere(c.nickname)}
                    </p>
                  )}
                  {learning.has(c.id) && (
                    <Learning
                      p={learning.get(c.id)!}
                      today={calendar.today}
                      full={children.length === 1}
                    />
                  )}
                </li>
              ))}
            </ul>
            <CountedChange on={shown.some((p) => p.recounted)} language={language} />
            <Link
              href="/account/children/new"
              className="border-brand-teal text-brand-teal flex min-h-12 items-center justify-center rounded-xl border bg-white px-4 text-base font-semibold"
            >
              <span aria-hidden="true">+&nbsp;</span>
              {t.add}
            </Link>
          </section>
          <div
            className={`grid gap-4 ${children.length > 1 && comingTests ? "md:grid-cols-2" : ""}`}
          >
            {comingTests}
            {calendarBox && <div className={box}>{calendarBox}</div>}
          </div>
          <section
            id="settings"
            aria-labelledby="settings-title"
            className="flex flex-col gap-3 rounded-2xl border border-[#d5e0de] bg-white p-4"
          >
            <h2 id="settings-title" className="text-xl font-bold">
              {calm.settings}
            </h2>
            {children.length > 0 && (
              <>
                <RowLink href="/account/phones/new">{t.link}</RowLink>
                <form action={setUpDeviceAction}>
                  <SecondaryButton type="submit">{t.setUp}</SecondaryButton>
                  {/* It logs the parent out here: never only behind the fold. */}
                  <p className="mt-1 text-sm text-zinc-700" data-testid="set-up-note">
                    {calm.setUpNote}
                  </p>
                </form>
              </>
            )}
            <ParentPhones userId={parent.userId} language={language} />
            <Fold title={calm.howPhones}>
              <p>{t.phonesHow}</p>
              {children.length > 0 && (
                <>
                  <p>
                    <strong>{t.link}:</strong> {t.linkHow}
                  </p>
                  <p>
                    <strong>{t.setUp}:</strong> {t.setUpHow}
                  </p>
                </>
              )}
            </Fold>
            {devices.length > 0 && <Fold title={calm.devices(devices.length)}>{deviceList}</Fold>}
            <div className="border-t border-zinc-200">
              <RowLink href="/account/notifications">{t.notifications}</RowLink>
            </div>
            <EnglishOnly language={language}>
              <section>
                <Fold boxed testId="consent" title="What you agreed to">
                  {consent}
                </Fold>
              </section>
            </EnglishOnly>
            {signedIn}
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <form action={logoutAction}>
                <SecondaryButton type="submit">{t.logOut}</SecondaryButton>
              </form>
              <Link
                href="/account/delete"
                className="flex min-h-12 items-center text-base text-red-800 underline"
              >
                <span lang="en-ZA">Delete my account</span>
              </Link>
            </div>
          </section>
        </ParentBody>
      </InLanguage>
    );
  }

  return (
    <InLanguage language={language}>
      <ParentLanguageSwitch language={language} back="/account" />
      {notice && t.notices[notice] && <Alert kind="info">{t.notices[notice]}</Alert>}
      {signedIn}
      {parent.role === "admin" && (
        <Link href="/admin" className="text-lg font-semibold text-blue-700 underline">
          {t.admin}
        </Link>
      )}

      {comingTests}

      {newYear}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">{t.children}</h2>
        {children.length === 0 && <p className="text-base text-zinc-700">{t.noChildren}</p>}
        <ul className="flex flex-col gap-3">
          {children.map((c) => (
            <li key={c.id} className="flex flex-col gap-2 rounded-lg border-2 border-zinc-300 p-3">
              <Link
                href={`/account/children/${c.id}`}
                className="flex min-h-14 flex-wrap items-center gap-x-3"
              >
                <span className="text-4xl" aria-hidden>
                  {avatarFor(c.avatarKey).emoji}
                </span>
                <span className="flex flex-col">
                  <strong className="text-lg">{c.nickname}</strong>
                  <span className="text-sm text-zinc-700">
                    {w.grade(c.gradeNumber)} · {LANGUAGE_NAMES[toLanguage(c.language)]}
                  </span>
                </span>
                <span className="ml-auto text-base font-semibold text-blue-700 underline">
                  {t.progress}
                </span>
              </Link>
              {c.locked && <p className="text-sm font-semibold text-red-800">{t.locked}</p>}
              <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
                <dt className="text-zinc-700">{t.lastActive}</dt>
                <dd>{formatLastActive(c.lastActiveAt, now, language)}</dd>
                <dt className="text-zinc-700">{t.sessions}</dt>
                <dd>{c.thisWeek.sessions}</dd>
                <dt className="text-zinc-700">{t.time}</dt>
                <dd>{formatMinutes(c.thisWeek.minutes)}</dd>
                <dt className="text-zinc-700">{t.topics}</dt>
                <dd>{c.thisWeek.topics}</dd>
              </dl>
            </li>
          ))}
        </ul>
        {children.length > 0 && <p className="text-xs text-zinc-600">{t.weeks}</p>}
        <Link
          href="/account/children/new"
          className="flex min-h-12 items-center justify-center rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white"
        >
          {t.add}
        </Link>
      </section>

      {calendarBox}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">{t.phones}</h2>
        <p className="text-base">{t.phonesHow}</p>
        {children.length > 0 && (
          <>
            <Link
              href="/account/phones/new"
              className="flex min-h-12 items-center justify-center rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white"
            >
              {t.link}
            </Link>
            <p className="text-sm text-zinc-600">{t.linkHow}</p>
            <form action={setUpDeviceAction}>
              <SecondaryButton type="submit">{t.setUp}</SecondaryButton>
            </form>
            <p className="text-sm text-zinc-600">{t.setUpHow}</p>
          </>
        )}
        {devices.length > 0 && deviceList}
        <ParentPhones userId={parent.userId} language={language} />
      </section>

      <Link
        href="/account/notifications"
        className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        {t.notifications}
      </Link>

      <EnglishOnly language={language}>
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">What you agreed to</h2>
          {consent}
        </section>
      </EnglishOnly>

      <form action={logoutAction}>
        <SecondaryButton type="submit">{t.logOut}</SecondaryButton>
      </form>
      <Link href="/account/delete" className="min-h-12 text-base text-red-800 underline">
        <span lang="en-ZA">Delete my account</span>
      </Link>
    </InLanguage>
  );
}

/**
 * One child in a plain answer, the same as one equal square for each topic or skill, and whether
 * the parent must do something (LE8.03, LE8.42). `full`, for an only child: also what went well,
 * what needed help and what comes next; with more children that is one tap away, on the child's page.
 */
function Learning({ p, today, full }: { p: ParentProgress; today: string; full: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <PlainAnswer p={p} counts={false} short={!full} />
      <Glance p={p} today={today} level={4} full={full} />
      {asksParent(p) ? (
        // Above the card's own link, so that the request's link can be tapped.
        <div className="relative z-10">
          <WhatYouCanDo p={p} idPrefix={p.child.id} short={!full} />
        </div>
      ) : (
        <YouLine p={p} />
      )}
      {full && <NextLine p={p} said={saidAtAGlance(p, today)} />}
    </div>
  );
}

async function Title() {
  const language = await parentLanguage();
  return <ParentTitle language={language}>{parentWords(language).home.title}</ParentTitle>;
}
const ParentTitle = ({ language, children }: { language: Language; children: string }) =>
  language === "en" ? children : <span lang={htmlLang(language)}>{children}</span>;

function Account({ searchParams }: PageProps<"/account">) {
  if (getConfig().intelligentHome)
    return (
      <ParentPage>
        <Suspense fallback={<p className="p-6 text-base">Loading...</p>}>
          <AccountPanel searchParams={searchParams as Promise<Search>} />
        </Suspense>
      </ParentPage>
    );
  return (
    <Page
      title={
        <Suspense fallback={parentWords("en").home.title}>
          <Title />
        </Suspense>
      }
    >
      <Suspense fallback={<p className="text-base">Loading...</p>}>
        <AccountPanel searchParams={searchParams as Promise<Search>} />
      </Suspense>
    </Page>
  );
}

export default function AccountPage(props: Parameters<typeof Account>[0]) {
  return <ChosenNow page={() => Account(props)} />;
}

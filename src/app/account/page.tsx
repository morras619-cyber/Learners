import { LANGUAGE_NAMES, toLanguage } from "@/i18n/languages";
import { parentWords } from "@/i18n/parent";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  EnglishOnly,
  InLanguage,
  ParentLanguageSwitch,
  ParentText,
  parentTitle,
} from "@/components/ParentLanguage";
import { Alert, Page, SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import { familyOverview } from "@/dashboard/dashboard";
import { parentProgress, type ParentProgress } from "@/dashboard/parent-progress";
import { formatDate, formatLastActive, formatMinutes } from "@/dashboard/format";
import { avatarFor } from "@/lib/avatars";
import { upcomingReady } from "@/exams/ready";
import { familyCalendar } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { listAccountConsents } from "@/lib/consent";
import { listDevices } from "@/lib/family-device";
import { gradeYearQuestions } from "@/lib/grade-year";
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
  GroupKey,
  GroupPicture,
  linkButton,
  WhatYouCanDo,
  YouLine,
} from "./children/[childId]/progress/ProgressParts";
import { calmWords } from "./children/[childId]/progress/calm-words";
import { overviewWords } from "./children/[childId]/progress/overview-words";
import { progressWords } from "./children/[childId]/progress/progress-words";
import { GradeYearCard } from "./children/GradeYearCard";

export const generateMetadata = () => parentTitle((w) => w.home.title);

const CONSENT_NAMES: Record<string, string> = {
  terms_of_service: "Terms",
  privacy_notice: "Privacy Notice",
  child_data_processing: "Child's data",
};

type Search = { error?: string; notice?: string };

async function AccountPanel({ searchParams }: { searchParams: Promise<Search> }) {
  const { error, notice } = await searchParams;
  // A failed email-confirmation link lands here with ?error=...
  if (error) redirect("/login?notice=verify_error");
  const parent = await requireParent();
  const db = getDb();
  const { intelligentHome, allowDraftContent, teachingEngine } = getConfig();
  const language = await parentLanguage();
  const w = parentWords(language);
  const t = w.home;
  const [children, devices, consents, calendar, ready, gradeQuestions] = await Promise.all([
    familyOverview(db, parent.userId),
    listDevices(db, parent.userId),
    listAccountConsents(db, parent.userId),
    familyCalendar(db, parent.userId, { days: 8, language }),
    // Stage 47: "Ready for Friday?" for every test in the next two weeks.
    upcomingReady(db, parent.userId, { allowDraftContent, language }),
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
          const o = { language, allowDraftContent, teachingEngine };
          learning.set(c.id, await parentProgress(db, parent.userId, c.id, o));
        } catch (error) {
          logServerError(error, { event: "account_page_learning" });
        }
      }),
    );
  const now = new Date();
  // Founder, 25 December 2026 ("severely overwhelmed with all the text"): with INTELLIGENT_HOME
  // the children come first, one key and one draft notice serve the whole page, and explanations
  // open with a tap. Without the switch the page stays as it was.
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

  return (
    <InLanguage language={language}>
      <ParentLanguageSwitch language={language} back="/account" />
      {notice && t.notices[notice] && <Alert kind="info">{t.notices[notice]}</Alert>}
      {!intelligentHome && signedIn}
      {parent.role === "admin" && (
        <Link href="/admin" className="text-lg font-semibold text-blue-700 underline">
          {t.admin}
        </Link>
      )}

      {!intelligentHome && comingTests}

      {gradeQuestions.length > 0 && (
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
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">{t.children}</h2>
        {intelligentHome && (ready.showsDraft || shown.some((p) => p.showsDraft)) && (
          <PrototypeBanner language={language} />
        )}
        {shown.some((p) => p.subjects.some((s) => s.items.length > 0)) && (
          <GroupKey language={language} />
        )}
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
                <span className={`flex flex-col ${intelligentHome ? "min-w-0 grow basis-28" : ""}`}>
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
              {learning.has(c.id) && <Learning p={learning.get(c.id)!} />}
              {!intelligentHome && (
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
              )}
            </li>
          ))}
        </ul>
        {children.length > 0 && !intelligentHome && (
          <p className="text-xs text-zinc-600">{t.weeks}</p>
        )}
        <Link
          href="/account/children/new"
          className="flex min-h-12 items-center justify-center rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white"
        >
          {t.add}
        </Link>
      </section>

      {intelligentHome && comingTests}

      {children.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="calendar">
          <h2 id="calendar" className="text-xl font-bold">
            {t.calendar}
          </h2>
          {calendar.reminders.length === 0 ? (
            <p className="text-base text-zinc-700">{t.noReminders}</p>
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
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">{t.phones}</h2>
        {!intelligentHome && <p className="text-base">{t.phonesHow}</p>}
        {children.length > 0 && (
          <>
            <Link
              href="/account/phones/new"
              className="flex min-h-12 items-center justify-center rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white"
            >
              {t.link}
            </Link>
            {!intelligentHome && <p className="text-sm text-zinc-600">{t.linkHow}</p>}
            <form action={setUpDeviceAction}>
              <SecondaryButton type="submit">{t.setUp}</SecondaryButton>
            </form>
            {!intelligentHome && <p className="text-sm text-zinc-600">{t.setUpHow}</p>}
          </>
        )}
        {intelligentHome && (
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
        )}
        {devices.length > 0 &&
          (intelligentHome ? (
            <Fold title={calm.devices(devices.length)}>{deviceList}</Fold>
          ) : (
            deviceList
          ))}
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
            You will not be able to use Wraggies, and your children will not be able to log in,
            until you agree again. To delete a child&apos;s data, open their Progress page.
          </p>
        </section>
      </EnglishOnly>

      {intelligentHome && signedIn}
      <form action={logoutAction}>
        <SecondaryButton type="submit">{t.logOut}</SecondaryButton>
      </form>
      <Link href="/account/delete" className="min-h-12 text-base text-red-800 underline">
        <span lang="en-ZA">Delete my account</span>
      </Link>
    </InLanguage>
  );
}

/** One child's learning in one bar, and whether the parent must do something (LE8.03, LE8.42). */
function Learning({ p }: { p: ParentProgress }) {
  const items = p.subjects.flatMap((s) => s.items);
  return (
    <div className="flex flex-col gap-2">
      {items.length > 0 ? (
        <GroupPicture items={items} language={p.language} keyElsewhere />
      ) : (
        <p className="text-base">{overviewWords(p.language).noChange}</p>
      )}
      {asksParent(p) ? <WhatYouCanDo p={p} idPrefix={p.child.id} /> : <YouLine p={p} />}
      <Link href={`/account/children/${p.child.id}/progress`} className={linkButton}>
        {progressWords(p.language).open(p.child.nickname)}
      </Link>
    </div>
  );
}

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <Page title={<ParentText of={(w) => w.home.title} />}>
      <Suspense fallback={<p className="text-base">Loading...</p>}>
        <AccountPanel searchParams={searchParams as Promise<Search>} />
      </Suspense>
    </Page>
  );
}

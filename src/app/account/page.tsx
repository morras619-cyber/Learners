import type { Metadata } from "next";
import { LANGUAGE_NAMES, toLanguage } from "@/i18n/languages";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Alert, Page, SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import { familyOverview } from "@/dashboard/dashboard";
import { progressGlance } from "@/dashboard/parent-progress";
import { formatLastActive, formatMinutes } from "@/dashboard/format";
import { avatarFor } from "@/lib/avatars";
import { upcomingReady } from "@/exams/ready";
import { familyCalendar } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { listAccountConsents } from "@/lib/consent";
import { listDevices } from "@/lib/family-device";
import { gradeYearQuestions } from "@/lib/grade-year";
import { requireParent } from "@/lib/session";
import { logoutAction, withdrawConsentAction } from "./actions";
import { EventLine } from "./calendar/EventLine";
import { ReadyCard } from "./calendar/ReadyCard";
import { removeDeviceAction, setUpDeviceAction } from "./children/actions";
import { GroupPicture, linkButton } from "./children/[childId]/progress/ProgressParts";
import { progressWords } from "./children/[childId]/progress/progress-words";
import { GradeYearCard } from "./children/GradeYearCard";

export const metadata: Metadata = { title: "Your account - Wraggies" };

const CONSENT_NAMES: Record<string, string> = {
  terms_of_service: "Terms",
  privacy_notice: "Privacy Notice",
  child_data_processing: "Child's data",
};

const NOTICES: Record<string, string> = {
  child_added: "Child added.",
  child_updated: "Changes saved.",
  child_deleted: "The child's profile and all their data have been deleted.",
  device_removed: "Phone removed. Children can no longer log in on it.",
  grade_year_saved: "Thank you. The grade is saved.",
  grade_year_unchanged:
    "This was already answered, or the grade has changed since. Nothing was changed. You can check the grade on the child's edit page.",
  grade_year_finished: "Thank you. The profile stays as it is until you change or delete it.",
  grade_year_later:
    "We will ask again in about a week. You can also change the grade any time on the child's edit page.",
  grade_year_closed:
    "This question is no longer open. You can change a grade on the child's edit page.",
  grade_year_invalid: "Please choose a grade.",
};

const formatDate = (d: Date) =>
  d.toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" });

type Search = { error?: string; notice?: string };

async function AccountPanel({ searchParams }: { searchParams: Promise<Search> }) {
  const { error, notice } = await searchParams;
  // A failed email-confirmation link lands here with ?error=...
  if (error) redirect("/login?notice=verify_error");
  const parent = await requireParent();
  const db = getDb();
  const [children, devices, consents, calendar, ready, gradeQuestions] = await Promise.all([
    familyOverview(db, parent.userId),
    listDevices(db, parent.userId),
    listAccountConsents(db, parent.userId),
    familyCalendar(db, parent.userId, { days: 8 }),
    // Stage 47: "Ready for Friday?" for every test in the next two weeks.
    upcomingReady(db, parent.userId, { allowDraftContent: getConfig().allowDraftContent }),
    // A-CAL-2: the January grade question; a grade never changes without the parent's answer.
    gradeYearQuestions(db, parent.userId),
  ]);
  // LE8.03: learning first on each child's card, before sessions and time (INTELLIGENT_HOME).
  const { intelligentHome, allowDraftContent } = getConfig();
  const glances = new Map(
    intelligentHome
      ? await Promise.all(
          children.map(
            async (c) =>
              [c.id, await progressGlance(db, parent.userId, c.id, { allowDraftContent })] as const,
          ),
        )
      : [],
  );
  const now = new Date();

  return (
    <>
      {notice && NOTICES[notice] && <Alert kind="info">{NOTICES[notice]}</Alert>}
      <p className="text-base">
        Signed in as <strong>{parent.email}</strong>
      </p>
      {parent.role === "admin" && (
        <Link href="/admin" className="text-lg font-semibold text-blue-700 underline">
          Admin area: curriculum review
        </Link>
      )}

      {ready.cards.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="ready">
          {ready.showsDraft && <PrototypeBanner />}
          <h2 id="ready" className="text-xl font-bold">
            Coming tests
          </h2>
          {ready.cards.map((card) => (
            <ReadyCard key={card.eventId} card={card} today={calendar.today} />
          ))}
        </section>
      )}

      {gradeQuestions.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="grade-year">
          <h2 id="grade-year" className="text-xl font-bold">
            New school year
          </h2>
          <ul className="flex flex-col gap-3">
            {gradeQuestions.map((q) => (
              <GradeYearCard key={q.childId} q={q} />
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Your children</h2>
        {children.length === 0 && <p className="text-base text-zinc-700">No children added yet.</p>}
        <ul className="flex flex-col gap-3">
          {children.map((c) => (
            <li key={c.id} className="flex flex-col gap-2 rounded-lg border-2 border-zinc-300 p-3">
              <Link href={`/account/children/${c.id}`} className="flex min-h-14 items-center gap-3">
                <span className="text-4xl" aria-hidden>
                  {avatarFor(c.avatarKey).emoji}
                </span>
                <span className="flex flex-col">
                  <strong className="text-lg">{c.nickname}</strong>
                  <span className="text-sm text-zinc-700">
                    Grade {c.gradeNumber} · {LANGUAGE_NAMES[toLanguage(c.language)]}
                  </span>
                </span>
                <span className="ml-auto text-base font-semibold text-blue-700 underline">
                  Progress
                </span>
              </Link>
              {c.locked && (
                <p className="text-sm font-semibold text-red-800">
                  Locked (too many wrong PINs). Open Progress to set a new PIN.
                </p>
              )}
              {glances.has(c.id) && (
                <div className="flex flex-col gap-2">
                  {glances.get(c.id)!.length > 0 && (
                    <GroupPicture items={glances.get(c.id)!} language="en" />
                  )}
                  <Link href={`/account/children/${c.id}/progress`} className={linkButton}>
                    {progressWords("en").open(c.nickname)}
                  </Link>
                </div>
              )}
              <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
                <dt className="text-zinc-700">Last active</dt>
                <dd>{formatLastActive(c.lastActiveAt, now)}</dd>
                {!intelligentHome && (
                  <>
                    <dt className="text-zinc-700">Sessions this week</dt>
                    <dd>{c.thisWeek.sessions}</dd>
                    <dt className="text-zinc-700">Time this week</dt>
                    <dd>{formatMinutes(c.thisWeek.minutes)}</dd>
                    <dt className="text-zinc-700">Topics this week</dt>
                    <dd>{c.thisWeek.topics}</dd>
                  </>
                )}
              </dl>
            </li>
          ))}
        </ul>
        {children.length > 0 && (
          <p className="text-xs text-zinc-600">Weeks start on Monday. Times are South African.</p>
        )}
        <Link
          href="/account/children/new"
          className="flex min-h-12 items-center justify-center rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white"
        >
          Add a child
        </Link>
      </section>

      {children.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="calendar">
          <h2 id="calendar" className="text-xl font-bold">
            Calendar
          </h2>
          {calendar.reminders.length === 0 ? (
            <p className="text-base text-zinc-700">No reminders for the coming days.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {calendar.reminders.map((r) => (
                <li key={`${r.id}-${r.day}`}>
                  <EventLine item={r} today={calendar.today} />
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/account/calendar"
            className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
          >
            Open the calendar
          </Link>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Children&apos;s phones and tablets</h2>
        <p className="text-base">
          Children log in on a phone or tablet you have linked. They tap their picture and type
          their PIN.
        </p>
        {children.length > 0 && (
          <>
            <Link
              href="/account/phones/new"
              className="flex min-h-12 items-center justify-center rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white"
            >
              Link a child&apos;s phone
            </Link>
            <p className="text-sm text-zinc-600">
              Shows a one-time code (and a QR code) to type on your child&apos;s own phone. You do
              not log in on their phone.
            </p>
            <form action={setUpDeviceAction}>
              <SecondaryButton type="submit">Set up this device for my children</SecondaryButton>
            </form>
            <p className="text-sm text-zinc-600">
              For one device shared by the family: it then shows all your children, and you are
              logged out here, so your child cannot open your account.
            </p>
          </>
        )}
        {devices.length > 0 && (
          <ul className="flex flex-col gap-2">
            {devices.map((d) => (
              <li
                key={d.id}
                className="flex items-center gap-3 rounded-lg border border-zinc-300 p-3 text-base"
              >
                <span>
                  {d.onlyChosen ? "Linked" : "Set up"} {formatDate(d.createdAt)}
                  <br />
                  <span className="text-sm text-zinc-600">
                    {d.onlyChosen
                      ? `For ${d.children.map((c) => c.learnerProfile.nickname).join(", ") || "nobody (child deleted)"}`
                      : "For all your children"}
                    {" · "}
                    {d.lastUsedAt ? `Last used ${formatDate(d.lastUsedAt)}` : "Not used yet"}
                  </span>
                </span>
                <form action={removeDeviceAction} className="ml-auto">
                  <input type="hidden" name="deviceId" value={d.id} />
                  <SecondaryButton type="submit">Remove</SecondaryButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link
        href="/account/notifications"
        className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        Notifications on your phone
      </Link>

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
          You will not be able to use Wraggies, and your children will not be able to log in, until
          you agree again. To delete a child&apos;s data, open their Progress page.
        </p>
      </section>

      <form action={logoutAction}>
        <SecondaryButton type="submit">Log out</SecondaryButton>
      </form>
      <Link href="/account/delete" className="min-h-12 text-base text-red-800 underline">
        Delete my account
      </Link>
    </>
  );
}

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <Page title="Your account">
      <Suspense fallback={<p className="text-base">Loading...</p>}>
        <AccountPanel searchParams={searchParams as Promise<Search>} />
      </Suspense>
    </Page>
  );
}

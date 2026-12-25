import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PushButton } from "@/components/PushButton";
import { Alert, Button, Page, SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import { reminderWords } from "@/i18n/reminder";
import { getConfig } from "@/lib/config";
import { listDevices } from "@/lib/family-device";
import { notificationSettings } from "@/lib/push";
import { requireParent } from "@/lib/session";
import {
  addParentPhoneAction,
  removeAllParentPhonesAction,
  removeParentPhoneAction,
  saveSettingsAction,
  setDeviceNotifyAction,
} from "./actions";

export const metadata: Metadata = { title: "Notifications - Wraggies" };

const NOTICES: Record<string, { kind: "info" | "error"; text: string }> = {
  saved: { kind: "info", text: "Saved." },
  all_off: { kind: "info", text: "Notifications stopped on all your phones." },
  bad_time: { kind: "error", text: "Please choose a time in the allowed range." },
};

const CHOICES = [
  ["answersToCheck", "Answers to check", "Soon after a practice test with written answers."],
  ["testReminders", "Coming up", "Calendar reminders on the days you chose for each event."],
  ["readyCard", "Ready for the test?", "Two days before a test or exam."],
  ["helpTonight", "Help tonight", "On study days: two questions to ask at supper."],
] as const;

const BUTTON =
  "flex min-h-12 w-full items-center justify-center rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white";

const formatDate = (d: Date) =>
  d.toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" });

type Search = { notice?: string };

async function Panel({ searchParams }: { searchParams: Promise<Search> }) {
  const { notice } = await searchParams;
  const parent = await requireParent();
  const db = getDb();
  const [settings, devices] = await Promise.all([
    notificationSettings(db, parent.userId),
    listDevices(db, parent.userId),
  ]);
  const publicKey = getConfig().push?.publicKey ?? null;
  const shown = notice ? NOTICES[notice] : undefined;

  return (
    <>
      {shown && <Alert kind={shown.kind}>{shown.text}</Alert>}
      <p className="text-base">
        Wraggies can send short messages to your phone, free of charge. They never show your
        child&apos;s name or anything you typed, and nothing is sent between 20:00 and 07:00.
      </p>

      <section className="flex flex-col gap-3" aria-labelledby="this-phone">
        <h2 id="this-phone" className="text-xl font-bold">
          This phone
        </h2>
        {publicKey ? (
          <PushButton
            publicKey={publicKey}
            save={addParentPhoneAction}
            remove={removeParentPhoneAction}
            className={BUTTON}
            labels={{
              turnOn: "Get notifications on this phone",
              turnOff: "Stop notifications on this phone",
              on: "This phone gets notifications.",
              blocked:
                "Notifications are blocked for Wraggies on this phone. You can allow them in the browser's settings.",
              unsupported: "This browser cannot get notifications.",
              iphone:
                "On an iPhone: open Wraggies in Safari, tap Share, then 'Add to Home Screen', and open it from there.",
            }}
          />
        ) : (
          <p className="text-base text-zinc-700">
            Notifications are not set up on this server yet.
          </p>
        )}
        <p className="text-sm text-zinc-600">
          On an iPhone, notifications work only after you add Wraggies to your home screen (in
          Safari: Share, then &apos;Add to Home Screen&apos;).
        </p>
        {settings.phones > 0 && (
          <form action={removeAllParentPhonesAction}>
            <SecondaryButton type="submit">
              Stop on all my phones ({settings.phones})
            </SecondaryButton>
          </form>
        )}
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="what">
        <h2 id="what" className="text-xl font-bold">
          What to send
        </h2>
        <form action={saveSettingsAction} className="flex flex-col gap-3">
          {CHOICES.map(([name, label, hint]) => (
            <label key={name} className="flex min-h-12 items-start gap-3 text-base">
              <input
                type="checkbox"
                name={name}
                defaultChecked={settings[name]}
                className="mt-1 size-6 shrink-0"
              />
              <span>
                <strong>{label}</strong>
                <br />
                <span className="text-sm text-zinc-700">{hint}</span>
              </span>
            </label>
          ))}
          <label className="flex flex-col gap-1 text-base">
            <strong>Time for reminders and Help tonight</strong>
            <input
              type="time"
              name="helpTonightTime"
              min="07:00"
              max="19:30"
              step={900}
              defaultValue={settings.helpTonightTime}
              className="min-h-12 rounded-lg border-2 border-zinc-400 px-3 text-lg"
            />
            <span className="text-sm text-zinc-700">Between 07:00 and 19:30.</span>
          </label>
          <Button type="submit">Save</Button>
        </form>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="kids">
        <h2 id="kids" className="text-xl font-bold">
          Children&apos;s phones
        </h2>
        <p className="text-base">
          You can let a child&apos;s own phone show one friendly reminder on study days: &quot;
          {reminderWords("en", getConfig().intelligentHome)}&quot;. Never a score, never &quot;you
          missed&quot;, never after 19:00. After you switch it on, your child taps &quot;Allow&quot;
          on their phone.
        </p>
        {devices.length === 0 ? (
          <p className="text-base text-zinc-700">
            No child&apos;s phone is linked yet.{" "}
            <Link href="/account" className="text-blue-700 underline">
              Link one from your account page.
            </Link>
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {devices.map((d) => (
              <li key={d.id} className="rounded-lg border-2 border-zinc-300 p-3">
                <form
                  action={setDeviceNotifyAction.bind(null, d.id)}
                  className="flex flex-col gap-3"
                >
                  <p className="text-base">
                    <strong>
                      {d.onlyChosen
                        ? `Phone for ${d.children.map((c) => c.learnerProfile.nickname).join(", ") || "nobody"}`
                        : "Family device (all children)"}
                    </strong>
                    <br />
                    <span className="text-sm text-zinc-600">Linked {formatDate(d.createdAt)}</span>
                  </p>
                  <label className="flex min-h-12 items-center gap-3 text-base">
                    <input
                      type="checkbox"
                      name="notifyOn"
                      defaultChecked={d.notifyOn}
                      className="size-6 shrink-0"
                    />
                    Daily reminder on study days
                  </label>
                  <label className="flex flex-col gap-1 text-base">
                    Time
                    <input
                      type="time"
                      name="notifyTime"
                      min="14:00"
                      max="18:30"
                      step={900}
                      defaultValue={d.notifyTime}
                      className="min-h-12 rounded-lg border-2 border-zinc-400 px-3 text-lg"
                    />
                    <span className="text-sm text-zinc-700">Between 14:00 and 18:30.</span>
                  </label>
                  <SecondaryButton type="submit">Save for this phone</SecondaryButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link href="/account" className="min-h-12 text-base text-blue-700 underline">
        Back to your account
      </Link>
    </>
  );
}

export default function NotificationsPage({ searchParams }: PageProps<"/account/notifications">) {
  return (
    <Page title="Notifications">
      <Suspense fallback={<p className="text-base">Loading...</p>}>
        <Panel searchParams={searchParams as Promise<Search>} />
      </Suspense>
    </Page>
  );
}

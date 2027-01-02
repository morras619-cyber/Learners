import { ParentLoading } from "@/components/parent/ParentPage";
import Link from "next/link";
import { Suspense } from "react";
import { PushButton } from "@/components/PushButton";
import {
  InLanguage,
  ParentLanguageSwitch,
  ParentText,
  parentTitle,
} from "@/components/ParentLanguage";
import { Alert, Button, Page, SecondaryButton } from "@/components/ui";
import { formatDate } from "@/dashboard/format";
import { getDb } from "@/db/client";
import { parentWords } from "@/i18n/parent";
import { reminderWords } from "@/i18n/reminder";
import { getConfig } from "@/lib/config";
import { listDevices } from "@/lib/family-device";
import { notificationSettings } from "@/lib/push";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import {
  addParentPhoneAction,
  removeAllParentPhonesAction,
  removeParentPhoneAction,
  saveSettingsAction,
  setDeviceNotifyAction,
} from "./actions";

export const generateMetadata = () => parentTitle((w) => w.notify.title);

const CHOICES = ["answersToCheck", "testReminders", "readyCard", "helpTonight"] as const;

const BUTTON =
  "flex min-h-12 w-full items-center justify-center rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white";

type Search = { notice?: string };

async function Panel({ searchParams }: { searchParams: Promise<Search> }) {
  const { notice } = await searchParams;
  const parent = await requireParent();
  const { intelligentHome, push } = getConfig();
  const language = await parentLanguage();
  const w = parentWords(language);
  const t = w.notify;
  const db = getDb();
  const [settings, devices] = await Promise.all([
    notificationSettings(db, parent.userId),
    listDevices(db, parent.userId),
  ]);
  const publicKey = push?.publicKey ?? null;
  const shown = notice ? t.notices[notice] : undefined;

  return (
    <InLanguage language={language}>
      <ParentLanguageSwitch language={language} back="/account/notifications" />
      {shown && <Alert kind={notice === "bad_time" ? "error" : "info"}>{shown}</Alert>}
      <p className="text-base">{t.intro}</p>

      <section className="flex flex-col gap-3" aria-labelledby="this-phone">
        <h2 id="this-phone" className="text-xl font-bold">
          {t.thisPhone}
        </h2>
        {publicKey ? (
          <PushButton
            publicKey={publicKey}
            save={addParentPhoneAction}
            remove={removeParentPhoneAction}
            className={BUTTON}
            labels={t.button}
          />
        ) : (
          <p className="text-base text-zinc-700">{t.notSetUp}</p>
        )}
        <p className="text-sm text-zinc-600">{t.iphone}</p>
        {settings.phones > 0 && (
          <form action={removeAllParentPhonesAction}>
            <SecondaryButton type="submit">{t.stopAll(settings.phones)}</SecondaryButton>
          </form>
        )}
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="what">
        <h2 id="what" className="text-xl font-bold">
          {t.what}
        </h2>
        <form action={saveSettingsAction} className="flex flex-col gap-3">
          {CHOICES.map((name) => (
            <label key={name} className="flex min-h-12 items-start gap-3 text-base">
              <input
                type="checkbox"
                name={name}
                defaultChecked={settings[name]}
                className="mt-1 size-6 shrink-0"
              />
              <span>
                <strong>{t.choices[name][0]}</strong>
                <br />
                <span className="text-sm text-zinc-700">{t.choices[name][1]}</span>
              </span>
            </label>
          ))}
          <label className="flex flex-col gap-1 text-base">
            <strong>{t.time}</strong>
            <input
              type="time"
              name="helpTonightTime"
              min="07:00"
              max="19:30"
              step={900}
              defaultValue={settings.helpTonightTime}
              className="min-h-12 rounded-lg border-2 border-zinc-400 px-3 text-lg"
            />
            <span className="text-sm text-zinc-700">{t.between("07:00", "19:30")}</span>
          </label>
          <Button type="submit">{t.save}</Button>
        </form>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="kids">
        <h2 id="kids" className="text-xl font-bold">
          {t.kids}
        </h2>
        <p className="text-base">{t.kidsHow(reminderWords(language, intelligentHome))}</p>
        {devices.length === 0 ? (
          <p className="text-base text-zinc-700">
            {t.noPhone}{" "}
            <Link href="/account" className="text-blue-700 underline">
              {t.linkOne}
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
                        ? t.phoneFor(d.children.map((c) => c.learnerProfile.nickname).join(", "))
                        : t.family}
                    </strong>
                    <br />
                    <span className="text-sm text-zinc-600">
                      {t.linked(formatDate(d.createdAt, language))}
                    </span>
                  </p>
                  <label className="flex min-h-12 items-center gap-3 text-base">
                    <input
                      type="checkbox"
                      name="notifyOn"
                      defaultChecked={d.notifyOn}
                      className="size-6 shrink-0"
                    />
                    {t.daily}
                  </label>
                  <label className="flex flex-col gap-1 text-base">
                    {t.at}
                    <input
                      type="time"
                      name="notifyTime"
                      min="14:00"
                      max="18:30"
                      step={900}
                      defaultValue={d.notifyTime}
                      className="min-h-12 rounded-lg border-2 border-zinc-400 px-3 text-lg"
                    />
                    <span className="text-sm text-zinc-700">{t.between("14:00", "18:30")}</span>
                  </label>
                  <SecondaryButton type="submit">{t.savePhone}</SecondaryButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link href="/account" className="min-h-12 text-base text-blue-700 underline">
        {w.backToAccount}
      </Link>
    </InLanguage>
  );
}

export default function NotificationsPage({ searchParams }: PageProps<"/account/notifications">) {
  return (
    <Page title={<ParentText of={(w) => w.notify.title} />}>
      <Suspense fallback={<ParentLoading />}>
        <Panel searchParams={searchParams as Promise<Search>} />
      </Suspense>
    </Page>
  );
}

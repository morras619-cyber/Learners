import { AnimalArt } from "@/components/kids/animals/AnimalArt";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type CSSProperties } from "react";
import { ErrorOnPreview } from "@/components/PreviewError";
import { getLearnerDb } from "@/db/learner-db";
import { getDeviceToken } from "@/lib/child-session";
import { childForDevice, minutesLeft } from "@/lib/family-device";
import { pinLoginAction } from "../actions";
import { KidsPage } from "../KidsPage";
import { KidsWaiting } from "../KidsWaiting";
import { PinPad } from "./PinPad";
import { htmlLang } from "@/i18n/languages";
import { messagesFor } from "@/i18n";
import { Logo } from "@/components/kids/icons";
import { getConfig } from "@/lib/config";
import { SketchBack, SketchPage } from "@/components/sketch/SketchPage";
import { longestWord } from "@/components/sketch/letters";
import sk from "@/components/sketch/sketch.module.css";

export const metadata: Metadata = { title: "Type your PIN - Wraggies" };

async function PinScreen({ params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params;
  // Only children of the family that set up this device can be chosen here.
  const child = await childForDevice(getLearnerDb(), await getDeviceToken(), childId);
  if (!child) redirect("/kids");
  const t = messagesFor(child.language).kids;
  const closed = minutesLeft(child.pinLockedUntil);
  // The one learner look with the intelligent homepage switch (SK-5; Soft Mint, 2 January 2027).
  // Looks only: the PIN check, wrong-PIN limits and lock-out are unchanged.
  if (getConfig().intelligentHome) {
    return (
      <SketchPage>
        <div lang={htmlLang(child.language)} className={sk.pinScreen}>
          <div className={sk.top}>
            <SketchBack href="/kids" label={t.notYou(child.nickname)} />
          </div>
          <div className={sk.pinWho}>
            <span className={sk.pinAvatar} aria-hidden>
              <AnimalArt animal={child.avatarKey} px={62} />
            </span>
            <h1
              className={sk.title}
              style={{ "--letters": longestWord(t.hi(child.nickname)) } as CSSProperties}
            >
              {t.hi(child.nickname)}
            </h1>
          </div>
          <div className={sk.sheet}>
            <p className="text-lg font-bold">{t.typePin}</p>
            <PinPad
              action={pinLoginAction.bind(null, child.id)}
              language={child.language}
              closedMinutes={closed}
              sketch
            />
          </div>
        </div>
      </SketchPage>
    );
  }
  return (
    <div lang={htmlLang(child.language)} className="contents">
      <Logo />
      <span
        className="flex h-32 w-32 items-center justify-center rounded-full bg-[#e3f6f3] text-7xl shadow-[0_14px_30px_-14px_rgba(16,91,86,0.5)] ring-8 ring-white"
        aria-hidden
      >
        <AnimalArt animal={child.avatarKey} px={108} />
      </span>
      <h1 className="text-brand-teal text-4xl font-black">{t.hi(child.nickname)}</h1>
      <p className="text-xl font-bold text-zinc-600">{t.typePin}</p>
      <PinPad
        action={pinLoginAction.bind(null, child.id)}
        language={child.language}
        closedMinutes={closed}
      />
      <Link
        href="/kids"
        className="text-brand-teal mt-4 inline-flex min-h-12 items-center text-lg font-semibold underline"
      >
        {t.notYou(child.nickname)}
      </Link>
    </div>
  );
}

/** The page frame with the switch off; with it on, PinScreen draws the new frame itself. */
async function Framed({ params }: { params: Promise<{ childId: string }> }) {
  // Wait for the request, so the switch is read per request and never fixed at build time.
  await connection();
  if (getConfig().intelligentHome) return <ErrorOnPreview render={() => PinScreen({ params })} />;
  return (
    <KidsPage>
      <ErrorOnPreview render={() => PinScreen({ params })} />
    </KidsPage>
  );
}

export default function PinPage({ params }: PageProps<"/kids/[childId]">) {
  // The frame is chosen per request, inside the streamed part (see /kids/calendar).
  return (
    <Suspense fallback={<KidsWaiting />}>
      <Framed params={params} />
    </Suspense>
  );
}

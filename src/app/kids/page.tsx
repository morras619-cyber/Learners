import { AnimalArt } from "@/components/kids/animals/AnimalArt";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { ErrorOnPreview } from "@/components/PreviewError";
import { getLearnerDb } from "@/db/learner-db";
import { getChildToken, getDeviceToken } from "@/lib/child-session";
import { childrenForDevice, findLearnerSession } from "@/lib/family-device";
import { KidsPage } from "./KidsPage";
import { KidsWaiting } from "./KidsWaiting";
import { BTN_PRIMARY, BTN_QUIET, Mascot, SOFT_SHADOW } from "@/components/kids/ui";
import { Logo } from "@/components/kids/icons";
import { BigLogo } from "@/components/sketch/BigLogo";
import { getConfig } from "@/lib/config";
import { SketchPage } from "@/components/sketch/SketchPage";
import { StickyNote } from "@/components/sketch/StickyNote";
import sk from "@/components/sketch/sketch.module.css";

const CIRCLES = ["bg-[#e3f6f3]", "bg-[#eeecfc]", "bg-[#fff1d6]", "bg-[#fde8e4]", "bg-[#e4f1fb]"];

/** Logo, helper and the brand line, on the screens before a child is chosen. */
function Welcome() {
  return (
    <div className="flex flex-col items-center gap-2">
      <Logo className="origin-center scale-125" />
      <div className="relative mt-2">
        <div className="absolute inset-3 rounded-full bg-[#ffe1a8]" aria-hidden />
        <Mascot crop="full" className="relative h-32 w-32" />
      </div>
      <p className="text-brand-teal max-w-xs text-xl leading-snug font-extrabold">
        Learn with confidence, one step at a time.
      </p>
    </div>
  );
}

export const metadata: Metadata = { title: "Who is learning? - Wraggies" };

async function Picker() {
  // The one learner look with the intelligent homepage switch (SK-5; Soft Mint, 2 January 2027).
  // Looks only: who may be chosen, the PIN rules and the sign-in are unchanged.
  const sketch = getConfig().intelligentHome;
  const frame = (children: ReactNode) =>
    sketch ? <SketchPage>{children}</SketchPage> : <>{children}</>;
  const db = getLearnerDb();
  if (await findLearnerSession(db, await getChildToken())) redirect("/kids/home");
  const children = await childrenForDevice(db, await getDeviceToken());

  if (children === null) {
    return frame(
      <>
        {sketch ? <BigLogo /> : <Welcome />}
        <div
          className={
            sketch
              ? `${sk.sheet} mt-10`
              : `flex w-full flex-col gap-2 rounded-[28px] bg-white p-5 ring-1 ring-black/5 ${SOFT_SHADOW}`
          }
        >
          <p className="text-xl font-bold">Ask a grown-up to set up this phone for you.</p>
          <p className="text-xl font-bold text-zinc-600" lang="af">
            Vra &apos;n grootmens om hierdie foon vir jou op te stel.
          </p>
          <p className="mt-2 text-base text-zinc-700">
            Parents: on your own phone, tap &quot;Link a child&apos;s phone&quot; on your account
            page and type the code here. Or log in here and tap &quot;Set up this device for my
            children&quot;.
          </p>
        </div>
        <Link href="/kids/link" className={sketch ? sk.go : BTN_PRIMARY}>
          I have a code <span lang="af">/ Ek het &apos;n kode</span>
        </Link>
        <Link href="/login" className={sketch ? sk.other : BTN_QUIET}>
          Parent log in
        </Link>
      </>,
    );
  }

  return frame(
    <>
      {/* Before a child is chosen we do not know their language: say it in both. */}
      {/* The new look goes straight to the children: no slogan or lion above their own buddies. */}
      {sketch ? <BigLogo /> : <Welcome />}
      <div className={sketch ? "py-3 text-center" : undefined}>
        <h1
          className={sketch ? `${sk.title} justify-center` : "text-3xl font-black text-[#1b2540]"}
        >
          Who is learning?
        </h1>
        <p className={sketch ? sk.both : "text-2xl font-bold text-zinc-500"} lang="af">
          Wie leer nou?
        </p>
      </div>
      {sketch ? (
        <ul className={`${sk.grid} ${sk.profiles}`} data-testid="child-picker">
          {children.map((c, i) => (
            <li key={c.id}>
              <StickyNote href={`/kids/${c.id}`} index={i} className={sk.childNote}>
                <span aria-hidden>
                  <AnimalArt animal={c.avatarKey} px={92} />
                </span>
                <strong>{c.nickname}</strong>
              </StickyNote>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid w-full grid-cols-2 gap-4">
          {children.map((c, i) => (
            <li key={c.id}>
              <Link
                href={`/kids/${c.id}`}
                className={`flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-[28px] bg-white p-3 ring-1 ring-black/5 transition active:scale-[0.98] ${SOFT_SHADOW}`}
              >
                <span
                  className={`flex h-20 w-20 items-center justify-center rounded-full text-5xl ${CIRCLES[i % CIRCLES.length]}`}
                  aria-hidden
                >
                  <AnimalArt animal={c.avatarKey} px={68} />
                </span>
                <span className="text-2xl font-extrabold text-[#1b2540]">{c.nickname}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {children.length === 0 && (
        <div className={sketch ? sk.sheet : "contents"}>
          <p className="text-xl">No children yet. Ask a grown-up to add you.</p>
          <p className="text-xl" lang="af">
            Nog geen kinders nie. Vra &apos;n grootmens om jou by te voeg.
          </p>
        </div>
      )}
      <div
        className={sketch ? `${sk.quietLinks} mt-4` : "mt-6 flex flex-wrap justify-center gap-x-6"}
      >
        <Link
          href="/login"
          className="inline-flex min-h-12 items-center text-base text-zinc-600 underline"
        >
          Grown-ups: parent log in
        </Link>
        <Link
          href="/kids/link"
          className="inline-flex min-h-12 items-center text-base text-zinc-600 underline"
        >
          Link with a new code
        </Link>
      </div>
    </>,
  );
}

/** The page frame with the switch off; with it on, Picker draws the new frame itself. */
async function Framed() {
  // Wait for the request, so the switch is read per request and never fixed at build time.
  await connection();
  if (getConfig().intelligentHome) return <ErrorOnPreview render={() => Picker()} />;
  return (
    <KidsPage>
      <ErrorOnPreview render={() => Picker()} />
    </KidsPage>
  );
}

export default function KidsHome() {
  // The frame is chosen per request, inside the streamed part, so the prebuilt page shell
  // never depends on the switch.
  return (
    <Suspense fallback={<KidsWaiting />}>
      <Framed />
    </Suspense>
  );
}

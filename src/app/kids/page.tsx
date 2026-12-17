import { AnimalArt } from "@/components/kids/animals/AnimalArt";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ErrorOnPreview } from "@/components/PreviewError";
import { getDb } from "@/db/client";
import { getChildToken, getDeviceToken } from "@/lib/child-session";
import { childrenForDevice, findLearnerSession } from "@/lib/family-device";
import { KidsPage } from "./KidsPage";
import { BTN_PRIMARY, BTN_QUIET, Mascot, SOFT_SHADOW } from "@/components/kids/ui";
import { Logo } from "@/components/kids/icons";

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

export const metadata: Metadata = { title: "Who is learning? - Learners" };

async function Picker() {
  const db = getDb();
  if (await findLearnerSession(db, await getChildToken())) redirect("/kids/home");
  const children = await childrenForDevice(db, await getDeviceToken());

  if (children === null) {
    return (
      <>
        <Welcome />
        <div
          className={`flex w-full flex-col gap-2 rounded-[28px] bg-white p-5 ring-1 ring-black/5 ${SOFT_SHADOW}`}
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
        <Link href="/kids/link" className={BTN_PRIMARY}>
          I have a code <span lang="af">/ Ek het &apos;n kode</span>
        </Link>
        <Link href="/login" className={BTN_QUIET}>
          Parent log in
        </Link>
      </>
    );
  }

  return (
    <>
      {/* Before a child is chosen we do not know their language: say it in both. */}
      <Welcome />
      <div>
        <h1 className="text-3xl font-black text-[#1b2540]">Who is learning?</h1>
        <p className="text-2xl font-bold text-zinc-500" lang="af">
          Wie leer nou?
        </p>
      </div>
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
      {children.length === 0 && (
        <>
          <p className="text-xl">No children yet. Ask a grown-up to add you.</p>
          <p className="text-xl" lang="af">
            Nog geen kinders nie. Vra &apos;n grootmens om jou by te voeg.
          </p>
        </>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-x-6">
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
    </>
  );
}

export default function KidsHome() {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <ErrorOnPreview render={() => Picker()} />
      </Suspense>
    </KidsPage>
  );
}

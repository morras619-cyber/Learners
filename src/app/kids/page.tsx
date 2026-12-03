import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getDb } from "@/db/client";
import { avatarFor } from "@/lib/avatars";
import { getChildToken, getDeviceToken } from "@/lib/child-session";
import { childrenForDevice, findLearnerSession } from "@/lib/family-device";
import { KidsPage } from "./KidsPage";

export const metadata: Metadata = { title: "Who is learning? - Learners" };

async function Picker() {
  const db = getDb();
  if (await findLearnerSession(db, await getChildToken())) redirect("/kids/home");
  const children = await childrenForDevice(db, await getDeviceToken());

  if (children === null) {
    return (
      <>
        <h1 className="text-3xl font-bold">Learners</h1>
        <p className="text-xl">Ask a grown-up to set up this phone for you.</p>
        <p className="text-xl" lang="af">
          Vra &apos;n grootmens om hierdie foon vir jou op te stel.
        </p>
        <p className="text-base text-zinc-700">
          Parents: log in, then tap &quot;Set up this device for my children&quot; on your account
          page.
        </p>
        <Link
          href="/login"
          className="inline-flex min-h-12 items-center text-lg text-blue-700 underline"
        >
          Parent log in
        </Link>
      </>
    );
  }

  return (
    <>
      {/* Before a child is chosen we do not know their language: say it in both. */}
      <h1 className="text-3xl font-bold">Who is learning?</h1>
      <p className="-mt-4 text-2xl font-semibold text-zinc-700" lang="af">
        Wie leer nou?
      </p>
      <ul className="grid w-full grid-cols-2 gap-4">
        {children.map((c) => (
          <li key={c.id}>
            <Link
              href={`/kids/${c.id}`}
              className="flex min-h-36 flex-col items-center justify-center gap-2 rounded-2xl border-4 border-zinc-300 bg-white p-4 hover:border-blue-700"
            >
              <span className="text-6xl" aria-hidden>
                {avatarFor(c.avatarKey).emoji}
              </span>
              <span className="text-2xl font-bold">{c.nickname}</span>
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
      <Link
        href="/login"
        className="mt-6 inline-flex min-h-12 items-center text-base text-zinc-600 underline"
      >
        Grown-ups: parent log in
      </Link>
    </>
  );
}

export default function KidsHome() {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Picker />
      </Suspense>
    </KidsPage>
  );
}

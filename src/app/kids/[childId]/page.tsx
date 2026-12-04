import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getDb } from "@/db/client";
import { avatarFor } from "@/lib/avatars";
import { getDeviceToken } from "@/lib/child-session";
import { childForDevice } from "@/lib/family-device";
import { pinLoginAction } from "../actions";
import { KidsPage } from "../KidsPage";
import { PinPad } from "./PinPad";
import { htmlLang } from "@/i18n/languages";
import { messagesFor } from "@/i18n";

export const metadata: Metadata = { title: "Type your PIN - Learners" };

async function PinScreen({ params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params;
  // Only children of the family that set up this device can be chosen here.
  const child = await childForDevice(getDb(), await getDeviceToken(), childId);
  if (!child) redirect("/kids");
  const t = messagesFor(child.language).kids;
  return (
    <div lang={htmlLang(child.language)} className="contents">
      <span
        className="border-brand-mint flex h-32 w-32 items-center justify-center rounded-full border-b-[6px] bg-white text-7xl shadow-md"
        aria-hidden
      >
        {avatarFor(child.avatarKey).emoji}
      </span>
      <h1 className="text-3xl font-extrabold">{t.hi(child.nickname)}</h1>
      <p className="text-xl">{t.typePin}</p>
      <PinPad action={pinLoginAction.bind(null, child.id)} language={child.language} />
      <Link
        href="/kids"
        className="text-brand-teal mt-4 inline-flex min-h-12 items-center text-lg font-semibold underline"
      >
        {t.notYou(child.nickname)}
      </Link>
    </div>
  );
}

export default function PinPage({ params }: PageProps<"/kids/[childId]">) {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <PinScreen params={params} />
      </Suspense>
    </KidsPage>
  );
}

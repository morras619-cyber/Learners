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

export const metadata: Metadata = { title: "Type your PIN - Learners" };

async function PinScreen({ params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params;
  // Only children of the family that set up this device can be chosen here.
  const child = await childForDevice(getDb(), await getDeviceToken(), childId);
  if (!child) redirect("/kids");
  return (
    <>
      <span className="text-7xl" aria-hidden>
        {avatarFor(child.avatarKey).emoji}
      </span>
      <h1 className="text-3xl font-bold">Hi {child.nickname}!</h1>
      <p className="text-xl">Type your PIN</p>
      <PinPad action={pinLoginAction.bind(null, child.id)} />
      <Link href="/kids" className="mt-4 min-h-12 text-lg text-blue-700 underline">
        Not {child.nickname}? Go back
      </Link>
    </>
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

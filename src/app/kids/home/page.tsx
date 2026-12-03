import type { Metadata } from "next";
import { Suspense } from "react";
import { avatarFor } from "@/lib/avatars";
import { requireChild } from "@/lib/child-session";
import { switchChildAction } from "../actions";
import { KidsPage } from "../KidsPage";

export const metadata: Metadata = { title: "Learners" };

async function ChildHome() {
  const { learner } = await requireChild();
  return (
    <>
      <span className="text-8xl" aria-hidden>
        {avatarFor(learner.avatarKey).emoji}
      </span>
      <h1 className="text-4xl font-bold">Hi {learner.nickname}!</h1>
      <p className="text-xl">Grade {learner.gradeNumber}</p>
      <p className="rounded-2xl bg-amber-100 p-4 text-xl">Practice is coming soon.</p>
      <form action={switchChildAction} className="w-full">
        <button
          type="submit"
          className="min-h-14 w-full rounded-2xl border-4 border-zinc-300 text-xl font-bold"
        >
          Log out
        </button>
      </form>
    </>
  );
}

export default function KidsHomePage() {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <ChildHome />
      </Suspense>
    </KidsPage>
  );
}

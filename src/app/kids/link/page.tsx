import type { Metadata } from "next";
import { Suspense } from "react";
import { KidsPage } from "../KidsPage";
import { LinkForm } from "./LinkForm";
import { BackButton } from "@/components/kids/ui";

export const metadata: Metadata = { title: "Link this phone - Learners" };

async function Panel({ searchParams }: { searchParams: Promise<{ code?: string | string[] }> }) {
  const { code } = await searchParams;
  // Only fills in the box: the code is used when the child taps the button (a link opened
  // by a preview or scanner never uses it up).
  const filled = typeof code === "string" ? code.slice(0, 20) : "";
  return (
    <>
      <div className="flex w-full">
        <BackButton href="/kids" label="Back" />
      </div>
      <div>
        <h1 className="text-3xl font-black text-[#1b2540]">I have a code</h1>
        <p className="text-2xl font-bold text-zinc-500" lang="af">
          Ek het &apos;n kode
        </p>
      </div>
      <p className="text-lg">
        Your grown-up can see the code on their phone, under &quot;Link a child&apos;s phone&quot;.
      </p>
      <p className="text-lg text-zinc-600" lang="af">
        Jou grootmens sien die kode op hulle foon, onder &quot;Link a child&apos;s phone&quot;.
      </p>
      <LinkForm code={filled} />
    </>
  );
}

export default function LinkPage({ searchParams }: PageProps<"/kids/link">) {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Panel searchParams={searchParams} />
      </Suspense>
    </KidsPage>
  );
}

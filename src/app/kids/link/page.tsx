import type { Metadata } from "next";
import { Suspense } from "react";
import { KidsPage } from "../KidsPage";
import { LinkForm } from "./LinkForm";
import { BackButton } from "@/components/kids/ui";
import { connection } from "next/server";
import { getConfig } from "@/lib/config";
import { SketchPage, SketchTop } from "@/components/sketch/SketchPage";
import sk from "@/components/sketch/sketch.module.css";

export const metadata: Metadata = { title: "Link this phone - Wraggies" };

async function Panel({ searchParams }: { searchParams: Promise<{ code?: string | string[] }> }) {
  // Wait for the request, so the switch is read per request and never fixed at build time.
  await connection();
  const { code } = await searchParams;
  // Only fills in the box: the code is used when the child taps the button (a link opened
  // by a preview or scanner never uses it up).
  const filled = typeof code === "string" ? code.slice(0, 20) : "";
  // The one learner look with the intelligent homepage switch. Looks only: the code is checked
  // and used as before.
  if (getConfig().intelligentHome)
    return (
      <SketchPage>
        <SketchTop href="/kids" label="Back" />
        <div className="py-2 text-center">
          <h1 className={`${sk.title} justify-center`}>I have a code</h1>
          <p className={sk.both} lang="af">
            Ek het &apos;n kode
          </p>
        </div>
        <div className={sk.sheet}>
          <p className="text-lg">
            Your grown-up can see the code on their phone, under &quot;Link a child&apos;s
            phone&quot;.
          </p>
          <p className="text-lg" lang="af">
            Jou grootmens sien die kode op hulle foon, onder &quot;Link a child&apos;s phone&quot;.
          </p>
          <LinkForm code={filled} sketch />
        </div>
      </SketchPage>
    );
  return (
    <KidsPage>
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
    </KidsPage>
  );
}

export default function LinkPage({ searchParams }: PageProps<"/kids/link">) {
  return (
    <Suspense fallback={<p className="p-6 text-xl">Loading...</p>}>
      <Panel searchParams={searchParams} />
    </Suspense>
  );
}

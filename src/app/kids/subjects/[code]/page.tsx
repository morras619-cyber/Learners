import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getDb } from "@/db/client";
import { topicsForSubject } from "@/curriculum/browse";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { KidsPage } from "../../KidsPage";
import { subjectEmoji } from "../../subjects";

export const metadata: Metadata = { title: "Topics - Learners" };

async function Topics({ params }: { params: Promise<{ code: string }> }) {
  const { learner } = await requireChild();
  const { code } = await params;
  const data = await topicsForSubject(getDb(), code, {
    gradeNumber: learner.gradeNumber,
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (!data) notFound();
  return (
    <>
      {data.showsDraft && <PrototypeBanner />}
      <h1 className="text-3xl font-bold">
        <span aria-hidden>{subjectEmoji(data.subject.code)}</span> {data.subject.name}
      </h1>
      {data.terms.map((term) => (
        <section key={term.number} className="flex w-full flex-col gap-3">
          <h2 className="text-2xl font-bold">Term {term.number}</h2>
          <ul className="flex flex-col gap-3">
            {term.topics.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/kids/topics/${t.id}`}
                  className={`flex min-h-16 items-center rounded-2xl border-4 border-zinc-300 bg-white px-4 py-3 text-left text-xl font-semibold`}
                >
                  {t.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Link href="/kids/home" className="min-h-12 text-lg text-blue-700 underline">
        Back
      </Link>
    </>
  );
}

export default function SubjectPage({ params }: PageProps<"/kids/subjects/[code]">) {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Topics params={params} />
      </Suspense>
    </KidsPage>
  );
}

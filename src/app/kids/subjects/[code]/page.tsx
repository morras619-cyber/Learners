import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getDb } from "@/db/client";
import { learnerOptions, topicsForSubject } from "@/curriculum/browse";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { KidsPage } from "../../KidsPage";
import { subjectEmoji } from "../../subjects";
import { classTopicIds } from "@/lib/class-topics";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { messagesFor } from "@/i18n";
import { BackButton, cardClass, TopBar, type Accent } from "@/components/kids/ui";
import { displayTitle } from "@/components/kids/title";

const TERM_ACCENTS: Accent[] = ["teal", "lavender", "yellow", "coral"];

export const metadata: Metadata = { title: "Topics - Learners" };

async function Topics({ params }: { params: Promise<{ code: string }> }) {
  const { learner } = await requireChild();
  const { code } = await params;
  const t = messagesFor(learner.language).kids;
  const data = await topicsForSubject(
    getDb(),
    code,
    learnerOptions(learner, getConfig().allowDraftContent),
  );
  if (!data) notFound();
  const marked = (await classTopicIds(getDb(), learner.id)).get(data.subject.code);
  const inClass = data.terms.flatMap((term) => term.topics).find((x) => x.id === marked);
  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {data.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      <TopBar back={<BackButton href="/kids/home" label={t.back} />}>
        <h1 className="flex-1 text-left text-3xl font-extrabold">
          <span aria-hidden>{subjectEmoji(data.subject.code)}</span> {data.subject.name}
        </h1>
      </TopBar>
      {inClass && (
        <section className="flex w-full flex-col gap-2">
          <h2 className="text-left text-2xl font-extrabold">
            <span aria-hidden>📌</span> {t.inClassNow}
          </h2>
          <Link href={`/kids/topics/${inClass.id}`} className={cardClass("green")}>
            {displayTitle(inClass.title)}
          </Link>
        </section>
      )}
      {data.terms.map((term) => (
        <section key={term.number} className="flex w-full flex-col gap-3">
          <h2 className="text-brand-teal text-left text-2xl font-extrabold">
            {t.term(term.number)}
          </h2>
          <ul className="flex flex-col gap-3">
            {term.topics.map((topic) => (
              <li key={topic.id}>
                <Link
                  href={`/kids/topics/${topic.id}`}
                  className={cardClass(
                    topic.id === marked ? "green" : TERM_ACCENTS[(term.number - 1) % 4],
                  )}
                >
                  {topic.id === marked && <span aria-label={t.inClassNow}>📌</span>}
                  {displayTitle(topic.title)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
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

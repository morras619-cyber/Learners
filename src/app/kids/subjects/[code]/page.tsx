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
import { classTopicIds } from "@/lib/class-topics";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { messagesFor } from "@/i18n";
import { BackButton, cardClass, IconTile, TopBar } from "@/components/kids/ui";
import { Chevron, PinIcon, SubjectIcon } from "@/components/kids/icons";
import { displayTitle } from "@/components/kids/title";
import { ActivityCard } from "@/components/kids/ActivityCard";
import { masteryStars, subjectOffers } from "@/practice/activities";
import { startMemoryAction, startQuickAction } from "../../practice/actions";

const TERM_DOTS = ["bg-brand-mint", "bg-brand-lavender", "bg-brand-yellow", "bg-brand-coral"];

export const metadata: Metadata = { title: "Topics - Learners" };

async function Topics({ params }: { params: Promise<{ code: string }> }) {
  const { learner } = await requireChild();
  const { code } = await params;
  const m = messagesFor(learner.language);
  const t = m.kids;
  const data = await topicsForSubject(
    getDb(),
    code,
    learnerOptions(learner, getConfig().allowDraftContent),
  );
  if (!data) notFound();
  const marked = (await classTopicIds(getDb(), learner.id)).get(data.subject.code);
  const allTopics = data.terms.flatMap((term) => term.topics);
  const inClass = allTopics.find((x) => x.id === marked);
  const offers = await subjectOffers(getDb(), learner, data.subject.code, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  const stars = await masteryStars(
    getDb(),
    learner.id,
    allTopics.map((x) => x.id),
  );
  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {data.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      <TopBar back={<BackButton href="/kids/home" label={t.back} />}>
        <h1 className="flex flex-1 items-center gap-3 text-left text-3xl leading-tight font-black text-[#1b2540]">
          <IconTile>
            <SubjectIcon code={data.subject.code} className="h-10 w-10" />
          </IconTile>
          {data.subject.name}
        </h1>
      </TopBar>
      {inClass && (
        <section className="flex w-full flex-col gap-2">
          <h2 className="flex items-center gap-2 text-left text-xl font-extrabold text-[#1b2540]">
            <PinIcon className="h-7 w-7" /> {t.inClassNow}
          </h2>
          <Link
            href={`/kids/topics/${inClass.id}`}
            className="to-brand-teal flex min-h-20 w-full items-center gap-3 rounded-[24px] bg-gradient-to-br from-[#1a7a72] px-5 py-3 text-left text-white shadow-[0_18px_30px_-16px_rgba(11,63,59,0.8)] transition active:scale-[0.99]"
          >
            <span className="flex-1 text-2xl font-black">{displayTitle(inClass.title)}</span>
            <span className="text-brand-teal flex h-10 w-10 items-center justify-center rounded-full bg-white">
              <Chevron className="h-6 w-6" />
            </span>
          </Link>
        </section>
      )}
      {(offers.quick || offers.memory) && (
        <section className="flex w-full flex-col gap-3">
          <h2 className="text-left text-xl font-extrabold text-[#1b2540]">{m.activity.moreWays}</h2>
          {offers.quick && (
            <ActivityCard
              kind="quick"
              title={m.activity.quick}
              about={m.activity.quickAbout}
              action={startQuickAction.bind(null, data.subject.code)}
            />
          )}
          {offers.memory && (
            <ActivityCard
              kind="memory"
              title={m.activity.memory}
              about={m.activity.memoryAbout}
              action={startMemoryAction.bind(null, data.subject.code)}
            />
          )}
        </section>
      )}
      {data.terms.map((term) => (
        <section key={term.number} className="flex w-full flex-col gap-3">
          <h2 className="flex items-center gap-2 text-left text-xl font-extrabold text-[#1b2540]">
            <span
              className={`h-3 w-3 rounded-full ${TERM_DOTS[(term.number - 1) % 4]}`}
              aria-hidden
            />
            {t.term(term.number)}
          </h2>
          <ul className="flex flex-col gap-3">
            {term.topics.map((topic) => (
              <li key={topic.id}>
                <Link
                  href={`/kids/topics/${topic.id}`}
                  className={cardClass(topic.id === marked ? "green" : "teal")}
                >
                  {topic.id === marked && (
                    <span aria-label={t.inClassNow} role="img">
                      <PinIcon className="h-6 w-6" />
                    </span>
                  )}
                  <span className="flex-1">{displayTitle(topic.title)}</span>
                  {stars.has(topic.id) && (
                    <span
                      role="img"
                      aria-label={m.activity.starLabel}
                      className="text-3xl text-[#ffc83d]"
                    >
                      ★
                    </span>
                  )}
                  <Chevron className="h-6 w-6 shrink-0 text-zinc-400" />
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

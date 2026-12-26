import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getLearnerDb } from "@/db/learner-db";
import { learnerOptions, topicsForSubject } from "@/curriculum/browse";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { gradeGroup } from "@/lib/grade-group";
import { inviterFor } from "@/lib/inviter";
import { buddyArt } from "@/components/sketch/buddy-art";
import { KidsPage } from "../../KidsPage";
import { classTopicIds } from "@/lib/class-topics";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { messagesFor } from "@/i18n";
import { childPageWordsFor } from "@/i18n/child-pages";
import { homeMessagesFor } from "@/i18n/home";
import { subjectInvitation } from "@/learning/planner/home";
import { BackButton, cardClass, IconTile, TopBar } from "@/components/kids/ui";
import { Chevron, PinIcon, SubjectIcon } from "@/components/kids/icons";
import { distinctTitles } from "@/components/kids/title";
import { childTopicName } from "@/lib/topic-name";
import { ActivityCard, ActivityNote } from "@/components/kids/ActivityCard";
import { SketchPage, SketchTop } from "@/components/sketch/SketchPage";
import { StickyNote } from "@/components/sketch/StickyNote";
import sk from "@/components/sketch/sketch.module.css";
import { masteryStars, subjectOffers } from "@/practice/activities";
import { topicsWithWork } from "@/practice/topics-with-work";
import { restedOpts } from "../../practice/rested-opts";
import { startMemoryAction, startQuickAction } from "../../practice/actions";

const TERM_DOTS = ["bg-brand-mint", "bg-brand-lavender", "bg-brand-yellow", "bg-brand-coral"];

export const metadata: Metadata = { title: "Topics - Wraggies" };

/** Passed the mastery challenge on this topic. */
const Star = ({ label, className = "" }: { label: string; className?: string }) => (
  <span className={`${className} text-[#e0a100]`} role="img" aria-label={label}>
    ★
  </span>
);

type Props = { params: Promise<{ code: string }>; searchParams: Promise<{ from?: string }> };

async function Topics({ params, searchParams }: Props) {
  const { learner, deviceId } = await requireChild();
  const topicName = childTopicName(learner);
  const { code } = await params;
  // Grades 1 to 3 also come here from the Exam Centre: Back returns there.
  const { from } = await searchParams;
  const m = messagesFor(learner.language);
  const t = m.kids;
  const data = await topicsForSubject(
    getLearnerDb(),
    code,
    learnerOptions(learner, getConfig().allowDraftContent),
  );
  if (!data) notFound();
  const marked = (await classTopicIds(getLearnerDb(), learner.id)).get(data.subject.code);
  const allTopics = data.terms.flatMap((term) => term.topics);
  const inClass = allTopics.find((x) => x.id === marked);
  const offers = await subjectOffers(
    getLearnerDb(),
    learner,
    data.subject.code,
    await restedOpts(learner, { subjects: [data.subject.code] }),
  );
  const stars = await masteryStars(
    getLearnerDb(),
    learner.id,
    allTopics.map((x) => x.id),
  );
  // The Sketchbook look (founder, 24 December 2026: one platform, one look), with the
  // intelligent homepage switch. The same choices and links; topics are pinned sticky notes.
  if (getConfig().intelligentHome) {
    // LE1, LE3: the shared planner's one invitation inside the subject the child chose, with the
    // same Brain, rests and rules as the board at home. Null: the page simply leaves it out.
    const invitation = await subjectInvitation(
      getLearnerDb(),
      deviceId,
      learner,
      data.subject.code,
      homeMessagesFor(learner.language),
      { allowDraftContent: getConfig().allowDraftContent, inviter: inviterFor(learner) },
    );
    const h = homeMessagesFor(learner.language);
    const other = invitation?.mascot?.other ?? h.somethingElse;
    const buddy = buddyArt(learner.avatarKey);
    const grades = gradeGroup(learner.gradeNumber);
    const w = childPageWordsFor(learner.language);
    const draft = data.showsDraft && toLanguage(learner.language);
    // Only topics with something to do are choices. The rest of the class plan is named in one
    // closed list at the end, without links, so nothing is hidden and nothing leads nowhere.
    const work = await topicsWithWork(
      getLearnerDb(),
      learner,
      allTopics.map((x) => x.id),
      getConfig().allowDraftContent,
    );
    const terms = data.terms
      .map((term) => ({ ...term, topics: term.topics.filter((x) => work.has(x.id)) }))
      .filter((term) => term.topics.length > 0);
    const classOnly = allTopics.filter((x) => !work.has(x.id));
    // The term with the class topic, else the invited one, else the first.
    const termOf = (id?: string) => terms.find((term) => term.topics.some((x) => x.id === id));
    const openTerm = termOf(marked) ?? termOf(invitation?.target.split("/").at(-1)) ?? terms[0];
    // The class topic keeps its own card, unless the invitation already opens that topic.
    const classCard =
      inClass && work.has(inClass.id) && invitation?.target !== `/kids/topics/${inClass.id}`;
    return (
      <SketchPage grades={grades} draft={draft}>
        <div lang={htmlLang(learner.language)} className="contents">
          <SketchTop
            href={from === "exams" ? "/kids/exams" : "/kids/home"}
            label={t.back}
            draft={draft}
          />
          <h1 className={sk.title}>
            <span className={sk.titleIcon} aria-hidden="true">
              <SubjectIcon code={data.subject.code} className="h-full w-full" />
            </span>
            {data.subject.name}
          </h1>
          {invitation && (
            <section
              className={sk.taped}
              aria-labelledby="invitation"
              data-testid="subject-invitation"
            >
              <div className={sk.inviter}>
                <Image
                  src={buddy.src}
                  alt=""
                  width={buddy.width}
                  height={buddy.height}
                  unoptimized
                />
                <div>
                  <h2 id="invitation" className={sk.tapedLine}>
                    {invitation.title}
                  </h2>
                  {/* Grades 1-3: the plan's own topic line is not for them; the page already
                      shows the subject, and the button opens the topic. */}
                  {grades !== "young" && <p className={sk.about}>{invitation.mission}</p>}
                </div>
              </div>
              <p className={sk.choices}>
                <Link href={invitation.target} className={sk.go}>
                  {invitation.action} <span aria-hidden="true">→</span>
                </Link>
                {/* The equal other choice (LE2 section 4): the topics just below. */}
                <a href="#topics" className={sk.other} aria-label={other.name}>
                  {other.short}
                </a>
              </p>
            </section>
          )}
          {classCard && (
            <section className={sk.taped} data-testid="in-class">
              <h2 className={sk.kicker}>{t.inClassNow}</h2>
              <p className={sk.tapedLine}>{topicName(inClass.title)}</p>
              <p className={sk.choices}>
                <Link href={`/kids/topics/${inClass.id}`} className={sk.go}>
                  {t.continueBtn} <span aria-hidden="true">→</span>
                </Link>
              </p>
            </section>
          )}
          <div id="topics" className="flex flex-col gap-5">
            {terms.length === 0 && (
              <p className={`${sk.card} text-lg font-bold`}>{w.noneInSubject}</p>
            )}
            {terms.map((term) => {
              const names = distinctTitles(term.topics, topicName);
              // One term at a time. Grades 1-6: opening one closes the other. Grade 7 may open as
              // many as they like, each a compact list to look over and choose from (LE1.08).
              return (
                <details
                  key={term.number}
                  open={term === openTerm}
                  name={grades === "senior" ? undefined : "term"}
                  className={sk.term}
                >
                  <summary>
                    <h2>{t.term(term.number)}</h2>
                  </summary>
                  {grades === "senior" ? (
                    <ul className={sk.rows}>
                      {term.topics.map((topic) => (
                        <li key={topic.id}>
                          <Link href={`/kids/topics/${topic.id}`}>
                            <span>{names.get(topic.id)}</span>
                            {topic.id === marked && (
                              <span role="img" aria-label={t.inClassNow}>
                                <PinIcon className="h-6 w-6" />
                              </span>
                            )}
                            {stars.has(topic.id) && <Star label={m.activity.starLabel} />}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <ul className={`${sk.grid} ${sk.short}`}>
                      {term.topics.map((topic, i) => (
                        <li key={topic.id}>
                          <StickyNote
                            index={term.number - 1 + i}
                            href={`/kids/topics/${topic.id}`}
                            className={topic.id === marked ? sk.marked : undefined}
                          >
                            {topic.id === marked && (
                              <span className={sk.badge} role="img" aria-label={t.inClassNow}>
                                <PinIcon className="h-6 w-6" />
                              </span>
                            )}
                            {stars.has(topic.id) && (
                              <Star label={m.activity.starLabel} className={sk.badge} />
                            )}
                            <strong>{names.get(topic.id)}</strong>
                          </StickyNote>
                        </li>
                      ))}
                    </ul>
                  )}
                </details>
              );
            })}
          </div>
          {(offers.quick || offers.memory) && (
            <section>
              <h2 className={sk.heading}>
                <mark>{m.activity.moreWays}</mark>
              </h2>
              <ul className={sk.grid}>
                {offers.quick && (
                  <li>
                    <ActivityNote
                      index={3}
                      kind="quick"
                      title={m.activity.quick}
                      about={m.activity.quickAbout}
                      action={startQuickAction.bind(null, data.subject.code)}
                    />
                  </li>
                )}
                {offers.memory && (
                  <li>
                    <ActivityNote
                      index={2}
                      kind="memory"
                      title={m.activity.memory}
                      about={m.activity.memoryAbout}
                      action={startMemoryAction.bind(null, data.subject.code)}
                    />
                  </li>
                )}
              </ul>
            </section>
          )}
          {classOnly.length > 0 && (
            <details className={sk.more} data-testid="class-only">
              <summary>{w.classOnly}</summary>
              <p className={sk.free}>{w.classOnlyWhy}</p>
              <ul className={sk.names}>
                {[...new Set(classOnly.map((x) => topicName(x.title)))].map((title) => (
                  <li key={title}>{title}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </SketchPage>
    );
  }
  return (
    <KidsPage>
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
              <span className="flex-1 text-2xl font-black">{topicName(inClass.title)}</span>
              <span className="text-brand-teal flex h-10 w-10 items-center justify-center rounded-full bg-white">
                <Chevron className="h-6 w-6" />
              </span>
            </Link>
          </section>
        )}
        {(offers.quick || offers.memory) && (
          <section className="flex w-full flex-col gap-3">
            <h2 className="text-left text-xl font-extrabold text-[#1b2540]">
              {m.activity.moreWays}
            </h2>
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
                    <span className="flex-1">{topicName(topic.title)}</span>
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
    </KidsPage>
  );
}

export default function SubjectPage({ params, searchParams }: Props) {
  // The frame (the Sketchbook look or the old one) is chosen per request, inside the
  // streamed part, so the prebuilt page shell never depends on the switch.
  return (
    <Suspense fallback={<p className="p-6 text-xl">...</p>}>
      <Topics params={params} searchParams={searchParams} />
    </Suspense>
  );
}

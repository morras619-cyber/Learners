import type { Metadata } from "next";
import { Suspense } from "react";
import { getLearnerDb } from "@/db/learner-db";
import { learnerOptions, subjectsForGrade } from "@/curriculum/browse";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { quickSubjects } from "@/practice/activities";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { messagesFor } from "@/i18n";
import { BackButton, cardClass, HelperBubble, TopBar } from "@/components/kids/ui";
import { Chevron, SubjectIcon } from "@/components/kids/icons";
import { KidsPage } from "../KidsPage";
import { startQuickAction } from "../practice/actions";
import { restedOpts } from "../practice/rested-opts";

export const metadata: Metadata = { title: "Quick challenge - Wraggies" };

/** Stage 34: pick a subject for a quick challenge (only subjects where one is possible). */
async function Quick() {
  const { learner } = await requireChild();
  const m = messagesFor(learner.language);
  const { allowDraftContent } = getConfig();
  const { subjects, showsDraft } = await subjectsForGrade(
    getLearnerDb(),
    learnerOptions(learner, allowDraftContent),
  );
  const ready = await quickSubjects(
    getLearnerDb(),
    learner,
    subjects,
    await restedOpts(learner, { subjects: subjects.map((s) => s.code) }),
  );
  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      <TopBar back={<BackButton href="/kids/home" label={m.kids.back} />}>
        <h1 className="flex-1 text-left text-3xl leading-tight font-black text-[#1b2540]">
          {m.activity.quick}
        </h1>
      </TopBar>
      {ready.length === 0 ? (
        <HelperBubble readIn={learner.language}>{m.activity.quickNone}</HelperBubble>
      ) : (
        <section className="flex w-full flex-col gap-3">
          <h2 className="text-left text-xl font-extrabold text-[#1b2540]">
            {m.activity.quickPick}
          </h2>
          <ul className="flex flex-col gap-3">
            {ready.map((s) => (
              <li key={s.code}>
                <form action={startQuickAction.bind(null, s.code)}>
                  <button type="submit" className={cardClass()}>
                    <SubjectIcon code={s.code} className="h-12 w-12" />
                    <span className="flex-1">{s.name}</span>
                    <Chevron className="h-6 w-6 shrink-0 text-zinc-400" />
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function QuickPage() {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Quick />
      </Suspense>
    </KidsPage>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { BackButton, TopBar } from "@/components/kids/ui";
import { getLearnerDb } from "@/db/learner-db";
import { messagesFor } from "@/i18n";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { todaysSession } from "@/lib/study";
import { studyOffers } from "@/lib/test-offers";
import { displayTitle } from "@/components/kids/title";
import { KidsPage } from "../KidsPage";
import { calendarPlanMessagesFor } from "@/i18n/calendar-plan";
import { StudySession } from "./StudySession";

export const metadata: Metadata = { title: "Today's session - Wraggies" };

async function Study() {
  const { learner } = await requireChild();
  const { intelligentHome, allowDraftContent } = getConfig();
  // LE5.02 (Q7-b): with the intelligent homepage, study planning lives in My Calendar. An old
  // link to this page still works: it opens the same session there.
  if (intelligentHome) redirect("/kids/calendar#study");
  const m = messagesFor(learner.language);
  // Only the child's own calendar and progress.
  const data = await todaysSession(getLearnerDb(), learner, { allowDraftContent });
  const offers = await studyOffers(getLearnerDb(), learner, data.session, { allowDraftContent });
  return (
    <KidsPage>
      <div lang={htmlLang(learner.language)} className="contents">
        {data.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
        <TopBar back={<BackButton href="/kids/home" label={m.kids.back} />}>
          <h1 className="flex-1 text-left text-3xl leading-tight font-black text-[#1b2540]">
            {m.study.title}
          </h1>
        </TopBar>
        <StudySession
          data={data}
          offers={offers}
          m={m}
          language={toLanguage(learner.language)}
          sketch={false}
          words={calendarPlanMessagesFor(learner.language)}
          name={(t) => displayTitle(t.title)}
        />
      </div>
    </KidsPage>
  );
}

export default function StudyPage() {
  return (
    <Suspense fallback={<p className="p-6 text-xl">...</p>}>
      <Study />
    </Suspense>
  );
}

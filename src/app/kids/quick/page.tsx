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
import { Buddy } from "@/components/kids/Buddy";
import { Chevron, SubjectIcon } from "@/components/kids/icons";
import mint from "@/components/kids/mint.module.css";
import { ReadToMe } from "@/components/kids/ReadToMe";
import { CalmSketchLook } from "@/components/sketch/QuestionLook";
import { SketchPage, SketchTop } from "@/components/sketch/SketchPage";
import { StickyNote } from "@/components/sketch/StickyNote";
import sk from "@/components/sketch/sketch.module.css";
import { buddyOf } from "@/lib/calm-rewards";
import { gradeGroup } from "@/lib/grade-group";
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
  // Soft Mint with the intelligent homepage switch: the same subjects, as notes to tap.
  if (getConfig().intelligentHome) {
    const draft = showsDraft && toLanguage(learner.language);
    const grades = gradeGroup(learner.gradeNumber);
    return (
      <SketchPage grades={grades} draft={draft}>
        <div lang={htmlLang(learner.language)} className="contents">
          <SketchTop href="/kids/home" label={m.kids.back} draft={draft} />
          <h1 className={sk.title}>{m.activity.quick}</h1>
          {ready.length === 0 ? (
            <CalmSketchLook grades={grades}>
              <div className={`${sk.teacher} max-w-2xl`}>
                <Buddy {...buddyOf(learner)} size="sm" />
                <p className={`${sk.speech} ${mint.words}`}>{m.activity.quickNone}</p>
              </div>
              <ReadToMe text={m.activity.quickNone} language={learner.language} part="mascot" />
            </CalmSketchLook>
          ) : (
            <section aria-labelledby="quick-pick">
              <h2 id="quick-pick" className={sk.heading}>
                <mark>{m.activity.quickPick}</mark>
              </h2>
              <ul className={sk.grid}>
                {ready.map((s, i) => (
                  <li key={s.code}>
                    <form action={startQuickAction.bind(null, s.code)} className="h-full">
                      <StickyNote index={i} submit>
                        <span className={sk.noteIcon} aria-hidden="true">
                          <SubjectIcon code={s.code} className="h-full w-full" />
                        </span>
                        <strong>{s.name}</strong>
                      </StickyNote>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </SketchPage>
    );
  }
  return (
    <KidsPage>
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
    </KidsPage>
  );
}

export default function QuickPage() {
  // The frame (Soft Mint or the old one) is chosen per request, inside the stream.
  return (
    <Suspense fallback={<p className="p-6 text-xl">Loading...</p>}>
      <Quick />
    </Suspense>
  );
}

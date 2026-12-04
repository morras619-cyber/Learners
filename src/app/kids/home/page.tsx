import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getDb } from "@/db/client";
import {
  classTopicsForLearner,
  learnerOptions,
  subjectsForGrade,
  topicForLearner,
} from "@/curriculum/browse";
import { Buddy } from "@/components/kids/Buddy";
import { SoundToggle } from "@/components/kids/SoundToggle";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { switchChildAction } from "../actions";
import { totalXp } from "@/practice/session";
import { KidsPage } from "../KidsPage";
import { subjectEmoji } from "../subjects";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { messagesFor } from "@/i18n";
import { checkupTopicIds, topicDiagnosis } from "@/diagnosis/report";
import { BTN_QUIET, cardClass, type Accent } from "@/components/kids/ui";

const SUBJECT_ACCENTS: Accent[] = ["teal", "lavender", "yellow", "coral"];

export const metadata: Metadata = { title: "Your subjects - Learners" };

async function ChildHome() {
  const { learner } = await requireChild();
  const t = messagesFor(learner.language).kids;
  const xp = await totalXp(getDb(), learner.id);
  const opts = learnerOptions(learner, getConfig().allowDraftContent);
  const { subjects, showsDraft } = await subjectsForGrade(getDb(), opts);
  const inClass = await classTopicsForLearner(getDb(), learner.id, opts);
  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      <Buddy
        avatarKey={learner.avatarKey}
        hat={learner.outfitHat}
        background={learner.outfitBackground}
        size="lg"
      />
      <h1 className="text-4xl font-extrabold">{t.hi(learner.nickname)}</h1>
      <p className="flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xl font-bold shadow-sm">
        {t.grade(learner.gradeNumber)} ·{" "}
        <span aria-label={`${xp} XP`} className="text-orange-800">
          ⭐ {xp} XP
        </span>
      </p>
      {inClass.length > 0 && (
        <section className="flex w-full flex-col gap-2">
          <h2 className="text-left text-2xl font-extrabold">
            <span aria-hidden>📌</span> {t.inClassNow}
          </h2>
          <ul className="flex flex-col gap-2">
            {inClass.map((c) => (
              <li key={c.topicId}>
                <Link href={`/kids/topics/${c.topicId}`} className={cardClass("green")}>
                  <span aria-hidden>{subjectEmoji(c.subjectCode)}</span>
                  <span>
                    <span className="block text-base font-semibold text-zinc-600">
                      {c.subjectName}
                    </span>
                    {c.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <NextSteps learner={learner} />
      {subjects.length === 0 ? (
        <p className="rounded-2xl bg-amber-100 p-4 text-xl">{t.nothingForGrade}</p>
      ) : (
        <ul className="flex w-full flex-col gap-3">
          {subjects.map((s, i) => (
            <li key={s.id}>
              <Link
                href={`/kids/subjects/${s.code}`}
                className={`${cardClass(SUBJECT_ACCENTS[i % SUBJECT_ACCENTS.length])} min-h-20 justify-center text-2xl`}
              >
                <span aria-hidden>{subjectEmoji(s.code)}</span>
                {/* Long names wrap as one centred block next to the picture */}
                <span className="text-center">{s.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link href="/kids/dress-up" className={`${cardClass("lavender")} justify-center text-2xl`}>
        <span aria-hidden>👒</span> {t.dressUp}
      </Link>
      <SoundToggle language={learner.language} />
      <form action={switchChildAction} className="w-full">
        <button type="submit" className={BTN_QUIET}>
          {t.logOut}
        </button>
      </form>
    </div>
  );
}

/** "My next steps": check-up topics where the child has something to do next. */
async function NextSteps({
  learner,
}: {
  learner: Awaited<ReturnType<typeof requireChild>>["learner"];
}) {
  const db = getDb();
  const { allowDraftContent } = getConfig();
  const dx = messagesFor(learner.language).dx.ui;
  const items: { topicId: string; title: string }[] = [];
  for (const id of await checkupTopicIds(db, learner, allowDraftContent)) {
    const d = await topicDiagnosis(db, learner, id, { allowDraftContent });
    const hasNext = d?.plans.some((p) => p.steps.some((s) => s.status === "next"));
    if (!d || !hasNext) continue;
    const topic = await topicForLearner(db, id, learnerOptions(learner, allowDraftContent));
    if (topic) items.push({ topicId: id, title: topic.title });
  }
  if (items.length === 0) return null;
  return (
    <section className="flex w-full flex-col gap-2">
      <h2 className="text-left text-2xl font-extrabold">
        <span aria-hidden>🔍</span> {dx.nextSteps}
      </h2>
      <ul className="flex flex-col gap-2">
        {items.map((i) => (
          <li key={i.topicId}>
            <Link href={`/kids/topics/${i.topicId}`} className={cardClass("yellow")}>
              {i.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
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

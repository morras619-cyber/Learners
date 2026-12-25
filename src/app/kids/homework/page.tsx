import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { SketchBack, SketchPage } from "@/components/sketch/SketchPage";
import sk from "@/components/sketch/sketch.module.css";
import { messagesFor } from "@/i18n";
import { homeworkMessagesFor } from "@/i18n/homework";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { HomeworkDesk } from "./HomeworkDesk";

export const metadata: Metadata = { title: "Homework Helper - Wraggies" };

/** The Homework Helper (LE6): typed sums only, behind the intelligent homepage switch. */
async function Homework() {
  const { learner } = await requireChild();
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome || !allowDraftContent) notFound();
  const h = homeworkMessagesFor(learner.language);
  return (
    <SketchPage calm>
      <div lang={htmlLang(learner.language)} className="contents">
        {/* The help is a draft until a teacher has reviewed it. */}
        <PrototypeBanner language={toLanguage(learner.language)} />
        <div className={sk.top}>
          <SketchBack href="/kids/home" label={messagesFor(learner.language).kids.back} />
        </div>
        <h1 className={sk.title}>{h.title}</h1>
        <HomeworkDesk
          language={learner.language}
          grade={learner.gradeNumber}
          buddy={{
            avatarKey: learner.avatarKey,
            hat: learner.outfitHat,
            background: learner.outfitBackground,
          }}
        />
      </div>
    </SketchPage>
  );
}

export default function HomeworkPage() {
  return (
    <Suspense fallback={<p className="p-6 text-xl">...</p>}>
      <Homework />
    </Suspense>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { InLanguage, ParentText, parentTitle } from "@/components/ParentLanguage";
import { ChosenNow } from "@/components/parent/ChosenNow";
import { ParentBody, ParentHead, ParentPage } from "@/components/parent/ParentPage";
import { Page } from "@/components/ui";
import { namesForParent } from "@/curriculum/browse";
import { getDb } from "@/db/client";
import { parentProgress } from "@/dashboard/parent-progress";
import { parentDiagnosis, type TopicDiagnosis } from "@/diagnosis/report";
import { RULES } from "@/diagnosis/evidence";
import type { SkillWord } from "@/diagnosis/progression";
import { parentWords } from "@/i18n/parent";
import { checkupWords, type CheckupWords } from "@/i18n/parent/checkup";
import { topicInAfrikaans } from "@/i18n/parent/checkup-content-af";
import { mixUpForParent } from "@/i18n/parent/mix-up-wording";
import { avatarFor } from "@/lib/avatars";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";

import { Rows, RowLink } from "../progress/ProgressParts";
import { progressWords } from "../progress/progress-words";
import { CalmCheckup, practiceStartsEarlier } from "./CalmCheckup";

export const generateMetadata = () => parentTitle((w) => w.titles.checkup);

const STYLE: Record<SkillWord, string> = {
  not_checked: "bg-zinc-100 text-zinc-900",
  not_enough_evidence: "bg-zinc-100 text-zinc-900",
  needs_help: "bg-amber-100 text-amber-950",
  still_developing: "bg-sky-100 text-sky-950",
  strong: "bg-green-100 text-green-950",
  learnt: "bg-green-200 text-green-950",
};

type ReportSkill = TopicDiagnosis["skills"][number];
/** One skill of the check-up report. */
function SkillItem({
  s,
  plans,
  nickname,
  grade,
  t,
}: {
  s: ReportSkill;
  plans: TopicDiagnosis["plans"];
  nickname: string;
  grade: number;
  t: CheckupWords;
}) {
  return (
    <li className="rounded-lg border border-zinc-300 p-3 text-base">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong>{s.name}</strong>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${STYLE[s.word]}`}>
          {t.word[s.word]}
        </span>
      </div>
      <p className="text-sm text-zinc-700">
        {s.evidence.answers === 0 ? t.noAnswers : t.based(s.evidence.answers, s.evidence.days)}
        {s.word === "learnt" && t.checkedAgain}
      </p>
      {s.change && (
        <p className="mt-1 text-sm">
          {t.change(t.changeWord[s.change.word], s.change.before, s.change.after)}
        </p>
      )}
      {s.earlier?.verdict === "starts_earlier" && practiceStartsEarlier(s, plans) && (
        <p className="mt-1 text-sm">{t.startsEarlier(nickname, s.earlier.names)}</p>
      )}
      {s.earlier?.verdict === "earlier_fine" && (
        <p className="mt-1 text-sm">{t.earlierFine(s.earlier.names, grade)}</p>
      )}
    </li>
  );
}

function Topic({
  d,
  nickname,
  grade,
  inJourney,
  t,
}: {
  d: TopicDiagnosis;
  nickname: string;
  grade: number;
  /** Skills a teaching journey teaches: their old step list is not shown (it does not apply). */
  inJourney: ReadonlySet<string>;
  t: CheckupWords;
}) {
  const plans = d.plans.filter((p) => !inJourney.has(p.skillId));
  const targets = d.skills.filter((s) => s.kind === "target");
  const unchecked = targets.filter((s) => s.word === "not_checked" && s.evidence.answers === 0);
  const checked = targets.filter((s) => !unchecked.includes(s));
  const rank = (w: SkillWord) => Object.keys(STYLE).indexOf(w);
  const progressed = targets
    .filter(
      (s) =>
        s.change?.word === "improved" ||
        (s.history.length > 1 && rank(s.word) > rank(s.history[0].word)),
    )
    .map((s) => s.name.toLowerCase());
  const practice = targets
    .filter((s) => s.word === "needs_help" || s.word === "still_developing")
    .map((s) => s.name.toLowerCase());
  const named = (codes?: string[]) =>
    targets.filter((s) => codes?.includes(s.code)).map((s) => s.name);
  const apart = named(d.wordProblems.apart);
  const notYet = named(d.wordProblems.notYet);
  // Only skills whose word changed: one word since the start is already in the list above.
  const overTime = targets.filter((s) => s.history.length > 1);
  return (
    <section className="flex flex-col gap-4" aria-labelledby={`t-${d.topic.id}`}>
      <h2 id={`t-${d.topic.id}`} className="text-xl font-bold">
        {d.topic.subject.name}: {d.topic.title}
      </h2>
      {d.checkups.finished === 0 ? (
        <p className="text-base">{t.notFinished(nickname)}</p>
      ) : (
        <div
          className="flex flex-col gap-1 rounded-lg bg-zinc-50 p-3 text-base"
          data-testid="overall"
        >
          <p>
            <strong>{t.overall(t.overallWord[d.overall])}</strong>
          </p>
          {(progressed.length > 0 || practice.length > 0) && (
            <p>
              {progressed.length > 0 && t.progressed(nickname, progressed)}
              {practice.length > 0 && t.practice(practice)}
            </p>
          )}
          <p>
            {t.sure(t.sureWord[d.sure.word], d.sure.answers, d.sure.days)}
            {d.notSure > 0 && t.notSure(nickname, d.notSure)}
          </p>
        </div>
      )}

      {d.resting.length > 0 && (
        <p className="rounded-lg border-2 border-amber-300 p-3 text-base" data-testid="resting">
          <strong>{t.list(d.resting)}:</strong> {t.resting(nickname, RULES.rounds.pauseDays)}
        </p>
      )}

      {checked.length > 0 && (
        <ul className="flex flex-col gap-2" data-testid="skills">
          {checked.map((s) => (
            <SkillItem key={s.id} s={s} plans={plans} nickname={nickname} grade={grade} t={t} />
          ))}
        </ul>
      )}
      {unchecked.length > 0 && (
        // Skills with no answers yet, folded away so the result shows first (review N5).
        <details className="rounded-lg border border-zinc-300 p-3 text-base">
          <summary className="min-h-12 cursor-pointer py-3 font-semibold">
            {t.others(unchecked.length)}
          </summary>
          <ul className="flex flex-col gap-2" data-testid="skills-unchecked">
            {unchecked.map((s) => (
              <SkillItem key={s.id} s={s} plans={plans} nickname={nickname} grade={grade} t={t} />
            ))}
          </ul>
        </details>
      )}

      {d.workOnNext && (
        <div
          className="flex flex-col gap-2 rounded-lg border-2 border-teal-600 p-3 text-base"
          data-testid="work-on-next"
        >
          <h3 className="text-lg font-bold">{t.workOnNext}</h3>
          <p>
            {d.workOnNext.stepBack && t.stepBack}
            {d.workOnNext.text}
          </p>
          {d.workOnNext.mixUp && (
            <p>
              {t.mixUp} <strong>{d.workOnNext.mixUp.name}.</strong>{" "}
              {mixUpForParent(d.workOnNext.mixUp.text)}
            </p>
          )}
          <h4 className="font-bold">{t.tryThis}</h4>
          <p>{d.workOnNext.tryTogether}</p>
        </div>
      )}

      {overTime.length > 0 && (
        <div className="flex flex-col gap-1" data-testid="over-time">
          <h3 className="text-lg font-bold">{t.overTime}</h3>
          <ul className="flex flex-col gap-1 text-base">
            {overTime.map((s) => (
              <li key={s.id}>
                <strong>{s.name}:</strong>{" "}
                {s.history.map((h) => `${t.word[h.word]} (${t.day(h.day)})`).join(" → ")}
              </li>
            ))}
          </ul>
        </div>
      )}

      {d.findings.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-bold">{t.misunderstandings}</h3>
          <ul className="flex flex-col gap-2">
            {d.findings.map((f) => (
              <li key={f.code} className="rounded-lg border-2 border-amber-300 p-3 text-base">
                <strong>{f.name}</strong>
                {f.status === "grown_out_of" && (
                  <span className="ml-2 rounded-full bg-green-100 px-2 text-sm">{t.grownOut}</span>
                )}
                <p className="mt-1">{mixUpForParent(f.parentText)}</p>
                <p className="mt-1 text-sm text-zinc-700">
                  {t.seen(f.times, f.days, f.skillNames)}
                </p>
                {f.status === "likely" && (
                  <p className="mt-2">
                    <strong>{t.tryTogether}</strong> {f.doTogether}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {d.wordProblems.flagged && (
        <p className="rounded-lg bg-sky-50 p-3 text-base">
          <strong>{t.wordProblems}</strong>{" "}
          {t.wordProblemsText(nickname, d.wordProblems.calculation, d.wordProblems.application)}
        </p>
      )}
      {apart.length > 0 && (
        <p className="rounded-lg bg-sky-50 p-3 text-base" data-testid="stories-apart">
          <strong>{t.wordProblems}</strong> {t.wordProblemsApart(nickname, apart)}
        </p>
      )}
      {notYet.length > 0 && (
        <p className="rounded-lg bg-sky-50 p-3 text-base" data-testid="stories-not-yet">
          <strong>{t.wordProblems}</strong> {t.wordProblemsNotYet(nickname, notYet)}
        </p>
      )}

      {plans.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-bold">{t.nextSteps(nickname)}</h3>
          {plans.map((p) => (
            <div key={p.skillId} className="rounded-lg border border-zinc-300 p-3 text-base">
              <strong>{p.name}</strong>
              <ol className="mt-1 list-decimal pl-6">
                {p.steps.map((s) => (
                  <li key={s.kind}>
                    {t.step[s.kind]} ({t.stepStatus[s.status]})
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/** The same findings and numbers, with the names and ideas in Afrikaans. */
async function inAfrikaans(topics: TopicDiagnosis[], allowDraftContent: boolean) {
  const ids = topics.map((d) => d.topic.id);
  const [names, rows] = await Promise.all([
    namesForParent(getDb(), ids, { language: "af", allowDraftContent }),
    getDb().topic.findMany({
      where: { id: { in: ids } },
      select: { id: true, subject: { select: { code: true } } },
    }),
  ]);
  const subject = new Map(rows.map((r) => [r.id, names.subjects.get(r.subject.code)]));
  return topics.map((d) =>
    topicInAfrikaans(
      d,
      subject.get(d.topic.id) ?? d.topic.subject.name,
      names.topics.get(d.topic.id) ?? d.topic.title,
    ),
  );
}

async function Checkup({ params }: { params: Promise<{ childId: string }> }) {
  const parent = await requireParent();
  const { childId } = await params;
  const { allowDraftContent } = getConfig();
  // Only this parent's own children; anything else is "not found".
  const data = await parentDiagnosis(getDb(), parent.userId, childId, {
    allowDraftContent,
  }).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  const { child } = data;
  const language = await parentLanguage();
  const t = checkupWords(language);
  const topics =
    language === "af" ? await inAfrikaans(data.topics, allowDraftContent) : data.topics;
  // Skills with a teaching journey (only where the teaching engine runs): the journey, shown on
  // "What Learners knows", replaces the old step list for them, as on the child's topic page.
  const inJourney = new Set(
    getConfig().teachingEngine
      ? (
          await getDb().skillJourney.findMany({
            where: { learnerProfileId: child.id },
            select: { skillId: true },
          })
        ).map((r) => r.skillId)
      : [],
  );
  if (getConfig().intelligentHome) {
    const p = await parentProgress(getDb(), parent.userId, childId, {
      language,
      allowDraftContent,
      teachingEngine: getConfig().teachingEngine,
    });
    const base = `/account/children/${child.id}`;
    return (
      <InLanguage language={language}>
        <ParentHead
          title={parentWords(language).titles.checkup}
          avatar={avatarFor(child.avatarKey).emoji}
          under={`${child.nickname} · ${parentWords(language).grade(child.gradeNumber)}`}
          back={{ href: base, text: child.nickname }}
          language={language}
          here={`${base}/checkup`}
          draft={p.showsDraft || topics.some((d) => d.showsDraft)}
          width="middle"
        />
        <ParentBody width="middle">
          <CalmCheckup topics={topics} p={p} t={t} inJourney={inJourney}>
            <Rows>
              <RowLink href={`${base}/progress`}>{progressWords(language).title}</RowLink>
              {(child.gradeNumber === 6 || inJourney.size > 0) && (
                <RowLink href={`${base}/learning`}>{t.knows}</RowLink>
              )}
            </Rows>
          </CalmCheckup>
        </ParentBody>
      </InLanguage>
    );
  }
  return (
    <InLanguage language={language}>
      {topics.some((d) => d.showsDraft) && <PrototypeBanner language={language} />}
      <h2 className="text-2xl font-bold">{child.nickname}</h2>
      {topics.length === 0 ? (
        <p className="text-base">{t.none(child.gradeNumber)}</p>
      ) : (
        topics.map((d) => (
          <Topic
            key={d.topic.id}
            d={d}
            nickname={child.nickname}
            grade={child.gradeNumber}
            inJourney={inJourney}
            t={t}
          />
        ))
      )}
      {topics.length > 0 && (child.gradeNumber === 6 || inJourney.size > 0) && (
        <Link
          href={`/account/children/${child.id}/learning`}
          className="min-h-12 text-blue-700 underline"
        >
          {t.knows}
        </Link>
      )}
      <details className="rounded-lg border border-zinc-300 p-3 text-base">
        <summary className="min-h-12 cursor-pointer py-3 font-semibold">{t.how}</summary>
        <ul className="flex list-disc flex-col gap-1 pl-6">
          {t.howList(child.nickname, { ...RULES.some, before: RULES.change.before }).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </details>
      <Link href={`/account/children/${child.id}`} className="min-h-12 text-blue-700 underline">
        {t.back}
      </Link>
    </InLanguage>
  );
}

function CheckupReport({ params }: PageProps<"/account/children/[childId]/checkup">) {
  if (getConfig().intelligentHome)
    return (
      <ParentPage>
        <Suspense fallback={<p className="p-6">Loading...</p>}>
          <Checkup params={params} />
        </Suspense>
      </ParentPage>
    );
  return (
    <Page title={<ParentText of={(w) => w.titles.checkup} />}>
      <Suspense fallback={<p>Loading...</p>}>
        <Checkup params={params} />
      </Suspense>
    </Page>
  );
}

export default function CheckupReportPage(props: Parameters<typeof CheckupReport>[0]) {
  return <ChosenNow page={() => CheckupReport(props)} />;
}

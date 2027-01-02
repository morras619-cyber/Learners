/**
 * The parent's check-up page with the INTELLIGENT_HOME switch (walk review of 26 December 2026, H1
 * and M4): the answer first, everything else behind a tap. Display only; page.tsx reads the data.
 *
 * One skill has one word on every page: the group from "How it is going". The check-up report has
 * words of its own ("Strong", "Still developing") that look at check-up answers; they said "Strong"
 * where the other page says "Getting there". Its numbers stay, in the fold. No rule is changed.
 */
import type { ReactNode } from "react";
import { BeforeAfter } from "@/components/parent/ParentCharts";
import { displayTitle } from "@/components/kids/title";
import { officialName, parentTopicName } from "@/i18n/topic-names-for-parents";
import type { Group, ParentProgress } from "@/dashboard/parent-progress";
import { RULES } from "@/diagnosis/evidence";
import type { SkillWord } from "@/diagnosis/progression";
import type { TopicDiagnosis } from "@/diagnosis/report";
import type { CheckupWords } from "@/i18n/parent/checkup";
import { storyWords } from "@/i18n/parent/story";
import { mixUpForParent } from "@/i18n/parent/mix-up-wording";
import { calmWords, shortDate } from "../progress/calm-words";
import { Fold } from "../progress/Fold";
import { overviewWords } from "../progress/overview-words";
import { card, GroupPicture, InThePlan, NextLine, Sign } from "../progress/ProgressParts";
import { progressWords } from "../progress/progress-words";

const FROM_CHECKUP: Record<SkillWord, Group> = {
  not_checked: "unknown",
  not_enough_evidence: "unknown",
  needs_help: "needs",
  still_developing: "learning",
  strong: "alone",
  learnt: "alone",
};
/** From the most to the least careful thing to say. */
const CAREFUL: Group[] = ["needs", "unknown", "learning", "alone"];

type ReportSkill = TopicDiagnosis["skills"][number];

/**
 * The word for one skill. Where "How it is going" follows the skill itself, that is the word. Where
 * it only has a word for the whole topic, the more careful of that word and the check-up's stands;
 * but where the check-up does not know the skill yet, a word for the topic says nothing about it.
 */
export function skillGroup(
  s: Pick<ReportSkill, "id" | "word">,
  topicId: string,
  p: Pick<ParentProgress, "subjects">,
): Group {
  const items = p.subjects.flatMap((x) => x.items);
  const own = items.find((x) => x.id === s.id);
  if (own) return own.group;
  const topic = items.find((x) => x.id === topicId);
  const mine = FROM_CHECKUP[s.word];
  return topic && mine !== "unknown" ? CAREFUL.find((g) => g === mine || g === topic.group)! : mine;
}

/** "The practice starts there" is said only while a step of the plan still does (both layouts). */
export function practiceStartsEarlier(
  s: Pick<ReportSkill, "id" | "childName">,
  plans: readonly Pick<
    TopicDiagnosis["plans"][number],
    "skillId" | "steps" | "earlierSkillIds" | "stepBackFor"
  >[],
): boolean {
  return plans.some(
    (x) =>
      x.stepBackFor?.childName === s.childName ||
      (x.skillId === s.id &&
        x.earlierSkillIds.length > 0 &&
        // Only "practise with hints" opens with questions on the earlier skill.
        x.steps.some((step) => step.kind === "guided" && step.status !== "done")),
  );
}

function Topic({
  d,
  p,
  t,
  inJourney,
}: {
  d: TopicDiagnosis;
  p: ParentProgress;
  t: CheckupWords;
  inJourney: ReadonlySet<string>;
}) {
  const c = calmWords(p.language);
  const w = progressWords(p.language);
  const n = p.child.nickname;
  const reader = { gradeNumber: p.child.grade, language: p.language };
  const done = p.checkups.find((x) => x.topicId === d.topic.id);
  const skills = d.skills
    .filter((s) => s.kind === "target")
    .map((s) => ({ s, group: skillGroup(s, d.topic.id, p) }));
  const known = skills.filter((x) => x.group !== "unknown");
  const unknown = skills.filter((x) => x.group === "unknown");
  // Nothing to try at home for a skill of which the page says "We don't know yet".
  const nextPlan = d.plans[0];
  const notKnown = unknown.some(
    ({ s }) => s.id === nextPlan?.skillId || s.childName === nextPlan?.stepBackFor?.childName,
  );
  // Nor for one that was shown alone and waits for its later check (#167).
  const waiting = new Set(
    p.subjects.flatMap((x) => x.items.filter((i) => i.waiting).map((i) => i.id)),
  );
  const workOnNext = notKnown || waiting.has(nextPlan?.skillId ?? "") ? null : d.workOnNext;
  const waits = (skillNames: string[]) =>
    skillNames.length > 0 &&
    skillNames.every((name) => d.skills.some((s) => s.name === name && waiting.has(s.id)));
  // "Goes well, but harder in a story", only where this page does not say something more careful.
  const named = (codes?: string[]) =>
    known
      .filter(({ s, group }) => group !== "needs" && codes?.includes(s.code))
      .map(({ s }) => s.name);
  const apart = named(d.wordProblems.apart);
  const notYet = named(d.wordProblems.notYet);
  const answered = skills.filter(({ s }) => s.evidence.answers > 0);
  const story = storyWords(p.language);
  // What went back is shown first: it is never left behind the fold.
  const order = ["went_back", "improved", "no_clear_change"];
  const changed = skills
    .map(({ s }) => s)
    .filter((s) => s.change)
    .sort((a, b) => order.indexOf(a.change!.word) - order.indexOf(b.change!.word));
  const plans = d.plans.filter((x) => !inJourney.has(x.skillId));
  return (
    <section className={card} aria-labelledby={`t-${d.topic.id}`} data-testid="checkup-topic">
      <h2 id={`t-${d.topic.id}`} className="text-xl font-bold">
        {parentTopicName(reader)(d.topic.title)}
        <span className="font-normal">
          <InThePlan official={officialName(reader, d.topic.title)} language={p.language} />
        </span>
      </h2>
      {done && (
        <p className="text-base" data-testid="checkup-done">
          {c.checkUpsDone(n, done.times, done.questions, shortDate(done.last, p.language))}
        </p>
      )}
      {known.length === 0 ? (
        <p className="text-lg font-semibold" data-testid="overall">
          {w.group.unknown}. {overviewWords(p.language).few}
        </p>
      ) : (
        <>
          {new Set(skills.map((x) => x.group)).size > 1 && (
            <GroupPicture
              items={skills.map(({ s, group }) => ({ id: s.id, group }))}
              language={p.language}
              keyElsewhere
            />
          )}
          <ul className="flex flex-col divide-y divide-zinc-200" data-testid="skills">
            {CAREFUL.flatMap((g) => known.filter((x) => x.group === g)).map(({ s, group }) => (
              <li
                key={s.id}
                data-skill={s.code}
                data-group={group}
                className="flex min-h-12 items-center gap-2 py-2 text-base"
              >
                <Sign group={group} />
                <span className="min-w-0 flex-1">
                  <strong className="font-semibold">{displayTitle(s.name)}</strong>
                  <span className="block text-sm text-zinc-700">{w.group[group]}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      <div data-testid="change" className="border-t border-zinc-200 pt-3">
        {changed.length > 0 ? (
          <>
            <h3 className="text-base font-bold">{story.changeTitle}</h3>
            <ul className="divide-y divide-zinc-200">
              {changed.slice(0, 2).map((s) => (
                <BeforeAfter
                  key={s.id}
                  title={s.name}
                  change={s.change!}
                  right={w.right}
                  language={p.language}
                />
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm text-zinc-700">{story.changeNone(RULES.change.before)}</p>
        )}
      </div>
      {/* A skill that rests, and that a teacher could help, is never folded away. */}
      {d.resting.length > 0 && (
        <p className="rounded-lg border-2 border-amber-300 p-3 text-base" data-testid="resting">
          <strong>{t.list(d.resting)}:</strong> {t.resting(n, RULES.rounds.pauseDays)}
        </p>
      )}
      {known.length > 0 && unknown.length > 0 && (
        <Fold title={`${w.group.unknown}: ${unknown.length}`} testId="skills-unchecked">
          <p>{t.list(unknown.map(({ s }) => displayTitle(s.name)))}</p>
        </Fold>
      )}
      {(workOnNext || d.wordProblems.flagged || apart.length + notYet.length > 0) && (
        <Fold title={c.tryAtHome} testId="work-on-next">
          {workOnNext && (
            <>
              <p>
                {workOnNext.stepBack && t.stepBack}
                {workOnNext.text}
              </p>
              <p>{workOnNext.tryTogether}</p>
            </>
          )}
          {d.wordProblems.flagged && (
            <p>
              <strong>{t.wordProblems}</strong>{" "}
              {t.wordProblemsText(n, d.wordProblems.calculation, d.wordProblems.application)}
            </p>
          )}
          {apart.length > 0 && (
            <p data-testid="stories-apart">
              <strong>{t.wordProblems}</strong> {t.wordProblemsApart(n, apart)}
            </p>
          )}
          {notYet.length > 0 && (
            <p data-testid="stories-not-yet">
              <strong>{t.wordProblems}</strong> {t.wordProblemsNotYet(n, notYet)}
            </p>
          )}
        </Fold>
      )}
      {(d.findings.length > 0 || workOnNext?.mixUp) && (
        <Fold title={t.misunderstandings} testId="findings">
          {workOnNext?.mixUp && !d.findings.some((f) => f.name === workOnNext.mixUp!.name) && (
            <p>
              <strong>{workOnNext.mixUp.name}.</strong> {mixUpForParent(workOnNext.mixUp.text)}
            </p>
          )}
          {d.findings.map((f) => (
            <div key={f.code}>
              <p>
                <strong>{f.name}</strong>
                {f.status === "grown_out_of" && ` (${t.grownOut})`}
              </p>
              <p>{mixUpForParent(f.parentText)}</p>
              <p className="text-sm text-zinc-700">{t.seen(f.times, f.days, f.skillNames)}</p>
              {f.status === "likely" && !waits(f.skillNames) && (
                <p>
                  <strong>{t.tryTogether}</strong> {f.doTogether}
                </p>
              )}
            </div>
          ))}
        </Fold>
      )}
      {answered.length > 0 && (
        <Fold title={c.numbers} testId="numbers">
          {/* Two sources: said here, so that nobody wonders why the numbers look better or worse. */}
          <p>{c.sameWords}</p>
          <ul className="flex flex-col gap-2">
            {answered.map(({ s }) => (
              <li key={s.id}>
                <strong>{displayTitle(s.name)}</strong>
                <br />
                {t.based(s.evidence.answers, s.evidence.days)}
                {s.change &&
                  ` ${t.change(t.changeWord[s.change.word], s.change.before, s.change.after)}`}
                {s.earlier?.verdict === "starts_earlier" &&
                  practiceStartsEarlier(s, plans) &&
                  ` ${t.startsEarlier(n, s.earlier.names)}`}
                {s.earlier?.verdict === "earlier_fine" &&
                  ` ${t.earlierFine(s.earlier.names, p.child.grade)}`}
              </li>
            ))}
          </ul>
          {d.notSure > 0 && <p>{t.notSure(n, d.notSure).trim()}</p>}
        </Fold>
      )}
      {plans.length > 0 && (
        <Fold title={t.nextSteps(n)} testId="plans">
          {plans.map((x) => (
            <div key={x.skillId}>
              <strong>{displayTitle(x.name)}</strong>
              <ol className="list-decimal pl-6">
                {x.steps.map((s) => (
                  <li key={s.kind}>
                    {t.step[s.kind]} ({t.stepStatus[s.status]})
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </Fold>
      )}
    </section>
  );
}

export function CalmCheckup({
  topics,
  p,
  t,
  inJourney,
  children,
}: {
  topics: TopicDiagnosis[];
  p: ParentProgress;
  t: CheckupWords;
  /** Skills a teaching journey teaches: their old step list does not apply. */
  inJourney: ReadonlySet<string>;
  /** The links under the page. */
  children: ReactNode;
}) {
  const c = calmWords(p.language);
  const n = p.child.nickname;
  const reader = { gradeNumber: p.child.grade, language: p.language };
  // The lines between them explain the words and the rule of the report's own labels, not shown here.
  const [asks, , , , twice, early] = t.howList(n, { ...RULES.some, before: RULES.change.before });
  const begun = topics.filter((d) => d.checkups.finished > 0);
  const others = topics.filter((d) => d.checkups.finished === 0);
  // Listed above with "needs more teaching": the line about what comes next does not say it again.
  const said = begun.flatMap((d) =>
    d.skills
      .filter((s) => s.kind === "target" && skillGroup(s, d.topic.id, p) === "needs")
      .map((s) => s.name),
  );
  return (
    <>
      {topics.length === 0 && <p className="text-base">{t.none(p.child.grade)}</p>}
      {topics.length > 0 && begun.length === 0 && (
        <section className={card}>
          <p className="text-lg font-semibold">{c.noCheckUp(n)}</p>
          <NextLine p={p} />
        </section>
      )}
      {begun.map((d) => (
        <Topic key={d.topic.id} d={d} p={p} t={t} inJourney={inJourney} />
      ))}
      {(topics.length === 0 || begun.length > 0) && <NextLine p={p} said={said} />}
      {others.length > 0 && (
        <p className="text-sm text-zinc-700" data-testid="no-checkup-yet">
          {c.canCheck} {others.map((d) => parentTopicName(reader)(d.topic.title)).join(" · ")}
        </p>
      )}
      {children}
      <Fold title={t.how} testId="how">
        <ul className="flex list-disc flex-col gap-1 pl-6">
          {[asks, c.unknownMeans, twice, c.beforeAfter(RULES.change.before), early].map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Fold>
    </>
  );
}

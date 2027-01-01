/**
 * OQ346: the parent's "What Wraggies knows" page as the parent sees it, in English or Afrikaans.
 * Display only: page.tsx reads the data (scoped to the signed-in parent) and this shows it, so
 * the whole page can be tested in both languages with made-up data. The same facts, numbers and
 * order in both; only the words differ (page-words.tsx, page-words-af.tsx).
 */
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ParentBody, ParentHead } from "@/components/parent/ParentPage";
import { displayTitle } from "@/components/kids/title";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import type { Level, Missing, NextStep } from "@/learning/brain";
import { skillNameAf } from "@/learning/engine/parent-content-af";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import type { FractionsSkillBrain } from "@/learning/fractions-brain";
import { EngineTestView } from "./EngineTestView";
import { needsTeaching, skillState } from "@/practice/brain-states";
import { calmWords, shortDate } from "../progress/calm-words";
import { Fold } from "../progress/Fold";
import { overviewWords } from "../progress/overview-words";
import { linkButton, Sign } from "../progress/ProgressParts";
import { progressWords } from "../progress/progress-words";
import { LanguageLinks } from "./LanguageLinks";
import { asksGrownUp, JourneyBox, type JourneyBoxProps, RequestFirst } from "./JourneyBox";
import { pageWords, type PageWords } from "./page-words";

/** The provisional levels (spec 4.6): early rules being checked with teachers. */
const LEVEL_STYLE: Record<Level, string> = {
  not_enough_evidence: "bg-zinc-100 text-zinc-900",
  getting_it: "bg-sky-100 text-sky-950",
  can_do_alone: "bg-green-100 text-green-950",
  remembers_it: "bg-green-200 text-green-950",
};

/**
 * With the switch on, a skill has the same word here as on "How it is going" (walk review, M4):
 * that page's own words for the Brain's levels.
 */
const levels = (language: ParentLanguage): Record<Level, string> => {
  const { group } = progressWords(language);
  return {
    not_enough_evidence: group.unknown,
    getting_it: group.learning,
    can_do_alone: group.alone,
    remembers_it: overviewWords(language).steps.later,
  };
};

/** With the switch on a day is written the same way as on the parent's other pages ("4 Dec"). */
const wordsFor = (language: ParentLanguage, short: boolean): PageWords =>
  short
    ? { ...pageWords(language), date: (d: Date) => shortDate(d, language), level: levels(language) }
    : pageWords(language);
const skillName = (s: FractionsSkillBrain, language: ParentLanguage) =>
  language === "af" ? skillNameAf(s.code, s.childNameAf) : s.name;

const shortDay = (day: string, w: PageWords) => w.date(new Date(`${day}T12:00:00Z`));

function missingText(m: Missing, w: PageWords): string {
  switch (m.need) {
    case "right_answers":
      return w.missing.rightAnswers(m.want - m.have);
    case "days_with_right_answers":
      return w.missing.daysWithRightAnswers(m.want - m.have);
    case "independent_answers":
      return w.missing.independentAnswers(m.want - m.have);
    case "independent_days":
      return w.missing.independentDays(m.want - m.have);
    case "kinds_of_question":
      return w.missing.kinds(m.want - m.have);
    case "more_right_alone":
      return w.missing.moreRightAlone(m.right, m.of, m.wantRight);
    case "mix_up_to_grow_out_of":
      return w.missing.mixUp;
    case "later_check":
      return w.missing.laterCheck(w.date(m.from));
    case "later_check_again":
      return w.missing.laterCheckAgain(w.date(m.from));
    case "transfer_questions":
      return w.missing.transfer;
  }
}

function nextText(n: NextStep, nickname: string, w: PageWords): string {
  switch (n.step) {
    case "find_out":
      return w.next.findOut;
    case "look_underneath":
      return w.next.lookUnderneath;
    case "teach":
      return w.next.teach;
    case "practise_alone":
      return w.next.practiseAlone(nickname);
    case "check_later":
      return n.due ? w.next.checkNow : w.next.checkFrom(w.date(n.from));
    case "keep_strong":
      return w.next.keepStrong;
  }
}

function Skill({
  s,
  nickname,
  journeys,
  language,
  oneNextStep,
  practisedBefore,
  aloneByTeaching,
  waitingByTeaching,
}: {
  s: FractionsSkillBrain;
  practisedBefore: boolean;
  aloneByTeaching: boolean;
  waitingByTeaching: "later" | "due" | null;
  nickname: string;
  journeys: JourneyBoxProps[];
  language: ParentLanguage;
  oneNextStep: boolean;
}) {
  const w = wordsFor(language, oneNextStep);
  const said = oneNextStep && journeys.length > 0;
  const a = s.activity;
  const i = s.evidence.independent;
  const sup = s.evidence.supported;
  const u = s.understanding;
  // Only the word is held back (#106); the Brain's own level is not changed.
  const level = u.level === "remembers_it" && practisedBefore ? "can_do_alone" : u.level;
  const name = skillName(s, language);
  // The teaching sittings, which the Brain does not see, may have shown it alone since. Then its
  // older flags are not said beside that (question 580); its record of answers stays as it is.
  const seen = skillState(s);
  const alone = oneNextStep && aloneByTeaching && seen !== "alone";
  // Shown without help there, and waiting for the later check: not "alone" yet (#167).
  const waiting = oneNextStep && !alone && seen !== "alone" ? waitingByTeaching : null;
  const settled = alone || waiting !== null;
  const state = alone ? "alone" : waiting ? "learning" : seen;
  const pattern = waiting
    ? progressWords(language).waiting[waiting](nickname)
    : alone
      ? null
      : w.pattern[u.pattern];
  const group = !waiting && needsTeaching(s, state) ? "needs" : (state ?? "unknown");
  const groupWord = progressWords(language).group[group];
  const story = (
    <>
      {journeys.map((j, i) => (
        <JourneyBox key={i} {...j} language={language} />
      ))}

      <div className="rounded-lg bg-zinc-50 p-3" data-testid="activity">
        <h4 className="font-bold">{w.skill.did(nickname)}</h4>
        {a.questionsAnswered === 0 && a.lessonsRead === 0 ? (
          <p>{w.skill.nothingYet}</p>
        ) : (
          <p>
            {w.skill.activity({
              questions: a.questionsAnswered,
              days: a.days,
              lessons: a.lessonsRead,
              tries: a.triesAfterHelp,
              hints: a.hintsOpened,
              shown: a.answersShown,
            })}
          </p>
        )}
        {said && <p>{w.skill.notCounted}</p>}
      </div>

      <div className="rounded-lg bg-zinc-50 p-3" data-testid="evidence">
        <h4 className="font-bold">{w.skill.show}</h4>
        <p>
          <strong>{w.skill.onTheirOwn}</strong>{" "}
          {i.answers === 0 ? w.skill.noneAlone : w.skill.alone(i.right, i.answers, i.days)}
        </p>
        {sup.answers > 0 && (
          <p>
            <strong>{w.skill.withHelp}</strong> {w.skill.helped(sup.right, sup.answers, nickname)}
          </p>
        )}
      </div>

      <div className="rounded-lg bg-zinc-50 p-3" data-testid="understanding">
        <h4 className="font-bold">{w.skill.say}</h4>
        <p className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 font-semibold ${group === "needs" && oneNextStep ? "bg-amber-100 text-amber-950" : LEVEL_STYLE[level]}`}
          >
            {oneNextStep ? groupWord : w.level[level]}
          </span>
          {oneNextStep && level === "remembers_it" && group === "alone" && (
            <span className="text-sm">{w.level[level]}</span>
          )}
          {!settled && (
            <span className="text-sm text-zinc-700">{w.skill.howSure(w.sure[u.sure])}</span>
          )}
        </p>
        {pattern && <p className="mt-1">{pattern}</p>}
        {u.laterCheck && !settled && (
          <p className="mt-1">
            {w.skill.laterCheck(shortDay(u.laterCheck.day, w), u.laterCheck.right, u.laterCheck.of)}
          </p>
        )}
        {u.missing.length > 0 && !settled && (
          <>
            <p className="mt-2 font-semibold">{w.skill.stillNeeded}</p>
            <ul className="list-disc pl-6">
              {u.missing.map((m) => (
                <li key={m.need + ("code" in m ? m.code : "")}>{missingText(m, w)}</li>
              ))}
            </ul>
          </>
        )}
        {u.history.length > 1 && !settled && (
          <p className="mt-2 text-sm text-zinc-700">
            {w.skill.overTime}{" "}
            {u.history.map((h) => `${shortDay(h.day, w)} ${w.level[h.level]}`).join(" → ")}
          </p>
        )}
      </div>

      {/* A teaching journey says its own next step (JourneyBox). Two next steps for one skill
          contradicted each other: "no new lessons for now" beside "teach it another way".
          Only with the intelligent homepage switch: without it the page stays as released. */}
      {!said && (
        <p className="rounded-lg border-2 border-teal-600 p-3" data-testid="next">
          <strong>{w.skill.next}</strong> {nextText(s.next, nickname, w)}
        </p>
      )}
      <EngineTestView s={s} />
    </>
  );
  // Founder, 25 December 2026: one line for each skill; its story opens with a tap.
  // A request for help stands above all of them (LearningView). Without the switch the page stays as released.
  if (oneNextStep)
    return (
      <li data-testid="brain-skill" className="flex flex-col gap-2">
        <details className="rounded-lg border border-zinc-300 bg-white px-3 text-base">
          <summary className="flex min-h-14 cursor-pointer items-center gap-3 py-2">
            <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
              <h3 className="text-lg font-bold">{name}</h3>
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Sign group={group} />
                {groupWord}
              </span>
            </span>
            <span aria-hidden="true">▾</span>
          </summary>
          <div className="flex flex-col gap-3 pb-3">{story}</div>
        </details>
      </li>
    );
  return (
    <li
      className="flex flex-col gap-3 rounded-lg border border-zinc-300 p-3 text-base"
      data-testid="brain-skill"
    >
      <h3 className="text-lg font-bold">{name}</h3>
      {story}
    </li>
  );
}

export type LearningViewProps = {
  language: ParentLanguage;
  child: { id: string; nickname: string };
  topics: { id: string; title: string; skills: FractionsSkillBrain[] }[];
  /** Journeys on skills outside Grade 6 fractions, by skill (names in the page's language). */
  others: { code: string; name: string; journeys: JourneyBoxProps[] }[];
  journeysOf: (skill: FractionsSkillBrain) => JourneyBoxProps[];
  /** Skills practised shortly before their later check: "remembers it" is not said of them. */
  practisedBefore?: ReadonlySet<string>;
  /** Skills the teaching sittings themselves showed alone, and still (child-progress.ts). */
  aloneByTeaching?: ReadonlySet<string>;
  /** Skills shown without help there that wait for their later check (#167). */
  waitingByTeaching?: ReadonlyMap<string, "later" | "due">;
  showsDraft: boolean;
  /** The intelligent homepage switch: a journey's own next step is the only one for its skill. */
  oneNextStep: boolean;
  /** "Pretend a day has passed" (temporary test environment only), or null. */
  pretendDay: (() => Promise<void>) | null;
};

export function LearningView({
  language,
  child,
  topics,
  others,
  journeysOf,
  practisedBefore,
  aloneByTeaching,
  waitingByTeaching,
  showsDraft,
  oneNextStep,
  pretendDay,
}: LearningViewProps) {
  const w = wordsFor(language, oneNextStep);
  const c = calmWords(language);
  // "Pretend a day has passed" moves the learning dates back, but the engine's dated
  // conclusions cannot move (append-only): say so rather than show dates as exact (B2). Shown
  // next to the journeys: in their own section when there is one, otherwise at the top.
  const previewNote: ReactNode = pretendDay && (
    <p
      className="rounded-lg border-2 border-dashed border-zinc-400 bg-zinc-50 p-3 text-base"
      data-testid="preview-dates-note"
    >
      {w.previewDates}
    </p>
  );
  const howItems = (
    <ul className="flex list-disc flex-col gap-1 pl-6">
      {w.how.items(child.nickname, w.level).map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
  const here = `/account/children/${child.id}/learning`;
  const Body = oneNextStep ? ParentBody : Fragment;
  return (
    <>
      {oneNextStep ? (
        <ParentHead
          title={w.title}
          under={child.nickname}
          back={{ href: `/account/children/${child.id}`, text: child.nickname }}
          language={language}
          here={here}
          draft={showsDraft}
          width="middle"
        />
      ) : (
        <>
          {showsDraft && <PrototypeBanner language={language} />}
          <LanguageLinks language={language} href={here} />
        </>
      )}
      <Body {...(oneNextStep ? { width: "middle" as const } : {})}>
        {w.wordingNote &&
          (oneNextStep ? (
            <p className="text-sm text-zinc-700" data-testid="wording-note">
              {c.draftAfrikaans}
            </p>
          ) : (
            <p className="rounded-lg bg-amber-50 p-3 text-base" data-testid="wording-note">
              {w.wordingNote}
            </p>
          ))}
        {!oneNextStep && <h2 className="text-2xl font-bold">{child.nickname}</h2>}
        {others.length === 0 && previewNote}
        {oneNextStep ? (
          topics.length > 0 && <p className="text-base">{c.openSkill(child.nickname)}</p>
        ) : (
          <p className="rounded-lg bg-sky-50 p-3 text-base">
            {w.intro(child.nickname, others.length === 0)}
          </p>
        )}
        {/* Every request for a grown-up first, each with the name of its skill (LE8.21). */}
        {oneNextStep &&
          [
            ...topics.flatMap((t) =>
              t.skills.flatMap((s) =>
                journeysOf(s).map((j) => ({ j, name: skillName(s, language) })),
              ),
            ),
            ...others.flatMap((k) => k.journeys.map((j) => ({ j, name: k.name }))),
          ]
            .filter(({ j }) => asksGrownUp(j))
            .map(({ j, name }, i) => (
              <RequestFirst key={i} j={j} name={name} language={language} />
            ))}
        {topics.length === 0
          ? others.length === 0 && (
              <>
                <p className="text-base">{w.onlyFractions}</p>
                {/* Most children: what is known of them is on "How it is going". */}
                {oneNextStep && (
                  <Link href={`/account/children/${child.id}/progress`} className={linkButton}>
                    {progressWords(language).open(child.nickname)}
                  </Link>
                )}
              </>
            )
          : topics.map((t) => (
              <section key={t.id} className="flex flex-col gap-3" aria-labelledby={`b-${t.id}`}>
                <h2 id={`b-${t.id}`} className="text-xl font-bold">
                  {oneNextStep ? displayTitle(t.title) : t.title}
                </h2>
                <ul className="flex flex-col gap-3">
                  {t.skills.map((s) => (
                    <Skill
                      key={s.skillId}
                      s={s}
                      nickname={child.nickname}
                      journeys={journeysOf(s)}
                      oneNextStep={oneNextStep}
                      language={language}
                      practisedBefore={practisedBefore?.has(s.skillId) ?? false}
                      aloneByTeaching={aloneByTeaching?.has(s.skillId) ?? false}
                      waitingByTeaching={waitingByTeaching?.get(s.skillId) ?? null}
                    />
                  ))}
                </ul>
              </section>
            ))}
        {others.length > 0 && (
          <section className="flex flex-col gap-3" aria-labelledby="other-journeys">
            <h2 id="other-journeys" className="text-xl font-bold">
              {w.otherJourneys}
            </h2>
            {previewNote}
            {others.map((k) => (
              <div key={k.code} className="flex flex-col gap-2" data-testid="other-journey">
                <h3 className="text-lg font-bold">{k.name}</h3>
                {k.journeys.map((j, i) =>
                  oneNextStep ? (
                    <div key={i} className="flex flex-col gap-2">
                      <Fold boxed title={w.journey.label[j.view.label]}>
                        <JourneyBox {...j} language={language} />
                      </Fold>
                    </div>
                  ) : (
                    <JourneyBox key={i} {...j} language={language} />
                  ),
                )}
              </div>
            ))}
          </section>
        )}
        {pretendDay && (
          <form action={pretendDay}>
            <button
              type="submit"
              className="min-h-12 w-full rounded-lg border-2 border-dashed border-zinc-400 bg-zinc-50 px-3 py-2 font-bold text-zinc-700"
            >
              {w.previewDay(child.nickname)}
            </button>
          </form>
        )}
        {oneNextStep ? (
          <Fold boxed title={w.how.title}>
            <p>{w.intro(child.nickname, others.length === 0)}</p>
            {howItems}
          </Fold>
        ) : (
          <details className="rounded-lg border border-zinc-300 p-3 text-base">
            <summary className="min-h-12 cursor-pointer py-3 font-semibold">{w.how.title}</summary>
            {howItems}
          </details>
        )}
        <Link
          href={`/account/children/${child.id}/checkup`}
          className="min-h-12 text-blue-700 underline"
        >
          {w.backToReport}
        </Link>
      </Body>
    </>
  );
}

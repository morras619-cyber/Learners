/**
 * OQ346: the parent's "What Wraggies knows" page as the parent sees it, in English or Afrikaans.
 * Display only: page.tsx reads the data (scoped to the signed-in parent) and this shows it, so
 * the whole page can be tested in both languages with made-up data. The same facts, numbers and
 * order in both; only the words differ (page-words.tsx, page-words-af.tsx).
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { htmlLang, LANGUAGE_NAMES, LANGUAGES } from "@/i18n/languages";
import type { Level, Missing, NextStep } from "@/learning/brain";
import { skillNameAf } from "@/learning/engine/parent-content-af";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import type { FractionsSkillBrain } from "@/learning/fractions-brain";
import { EngineTestView } from "./EngineTestView";
import { JourneyBox, type JourneyBoxProps } from "./JourneyBox";
import { pageWords, type PageWords } from "./page-words";

/** The provisional levels (spec 4.6): early rules being checked with teachers. */
const LEVEL_STYLE: Record<Level, string> = {
  not_enough_evidence: "bg-zinc-100 text-zinc-900",
  getting_it: "bg-sky-100 text-sky-950",
  can_do_alone: "bg-green-100 text-green-950",
  remembers_it: "bg-green-200 text-green-950",
};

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
}: {
  s: FractionsSkillBrain;
  nickname: string;
  journeys: JourneyBoxProps[];
  language: ParentLanguage;
}) {
  const w = pageWords(language);
  const a = s.activity;
  const i = s.evidence.independent;
  const sup = s.evidence.supported;
  const u = s.understanding;
  const pattern = w.pattern[u.pattern];
  return (
    <li
      className="flex flex-col gap-3 rounded-lg border border-zinc-300 p-3 text-base"
      data-testid="brain-skill"
    >
      <h3 className="text-lg font-bold">
        {language === "af" ? skillNameAf(s.code, s.childNameAf) : s.name}
      </h3>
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
          <span className={`rounded-full px-3 py-1 font-semibold ${LEVEL_STYLE[u.level]}`}>
            {w.level[u.level]}
          </span>
          <span className="text-sm text-zinc-700">{w.skill.howSure(w.sure[u.sure])}</span>
        </p>
        {pattern && <p className="mt-1">{pattern}</p>}
        {u.laterCheck && (
          <p className="mt-1">
            {w.skill.laterCheck(shortDay(u.laterCheck.day, w), u.laterCheck.right, u.laterCheck.of)}
          </p>
        )}
        {u.missing.length > 0 && (
          <>
            <p className="mt-2 font-semibold">{w.skill.stillNeeded}</p>
            <ul className="list-disc pl-6">
              {u.missing.map((m) => (
                <li key={m.need + ("code" in m ? m.code : "")}>{missingText(m, w)}</li>
              ))}
            </ul>
          </>
        )}
        {u.history.length > 1 && (
          <p className="mt-2 text-sm text-zinc-700">
            {w.skill.overTime}{" "}
            {u.history.map((h) => `${shortDay(h.day, w)} ${w.level[h.level]}`).join(" → ")}
          </p>
        )}
      </div>

      <p className="rounded-lg border-2 border-teal-600 p-3" data-testid="next">
        <strong>{w.skill.next}</strong> {nextText(s.next, nickname, w)}
      </p>
      <EngineTestView s={s} />
    </li>
  );
}

/** English | Afrikaans, each named in itself. A plain link (?lang=af): nothing is stored. */
function LanguageLinks({ language, childId }: { language: ParentLanguage; childId: string }) {
  return (
    <nav
      aria-label={pageWords(language).languageLabel}
      className="flex items-center gap-4 text-base"
      data-testid="page-language"
    >
      <span>{pageWords(language).languageLabel}:</span>
      {LANGUAGES.map((l) =>
        l === language ? (
          <strong key={l} aria-current="true" lang={htmlLang(l)}>
            {LANGUAGE_NAMES[l]}
          </strong>
        ) : (
          <Link
            key={l}
            href={`/account/children/${childId}/learning${l === "en" ? "" : `?lang=${l}`}`}
            lang={htmlLang(l)}
            className="flex min-h-12 min-w-12 items-center text-blue-700 underline"
          >
            {LANGUAGE_NAMES[l]}
          </Link>
        ),
      )}
    </nav>
  );
}

export type LearningViewProps = {
  language: ParentLanguage;
  child: { id: string; nickname: string };
  topics: { id: string; title: string; skills: FractionsSkillBrain[] }[];
  /** Journeys on skills outside Grade 6 fractions, by skill (names in the page's language). */
  others: { code: string; name: string; journeys: JourneyBoxProps[] }[];
  journeysOf: (skill: FractionsSkillBrain) => JourneyBoxProps[];
  showsDraft: boolean;
  /** "Pretend a day has passed" (temporary test environment only), or null. */
  pretendDay: (() => Promise<void>) | null;
};

export function LearningView({
  language,
  child,
  topics,
  others,
  journeysOf,
  showsDraft,
  pretendDay,
}: LearningViewProps) {
  const w = pageWords(language);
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
  return (
    <>
      {showsDraft && <PrototypeBanner language={language} />}
      <LanguageLinks language={language} childId={child.id} />
      {w.wordingNote && (
        <p className="rounded-lg bg-amber-50 p-3 text-base" data-testid="wording-note">
          {w.wordingNote}
        </p>
      )}
      <h2 className="text-2xl font-bold">{child.nickname}</h2>
      {others.length === 0 && previewNote}
      <p className="rounded-lg bg-sky-50 p-3 text-base">
        {w.intro(child.nickname, others.length === 0)}
      </p>
      {topics.length === 0
        ? others.length === 0 && <p className="text-base">{w.onlyFractions}</p>
        : topics.map((t) => (
            <section key={t.id} className="flex flex-col gap-3" aria-labelledby={`b-${t.id}`}>
              <h2 id={`b-${t.id}`} className="text-xl font-bold">
                {t.title}
              </h2>
              <ul className="flex flex-col gap-3">
                {t.skills.map((s) => (
                  <Skill
                    key={s.skillId}
                    s={s}
                    nickname={child.nickname}
                    journeys={journeysOf(s)}
                    language={language}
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
              {k.journeys.map((j, i) => (
                <JourneyBox key={i} {...j} language={language} />
              ))}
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
      <details className="rounded-lg border border-zinc-300 p-3 text-base">
        <summary className="min-h-12 cursor-pointer py-3 font-semibold">{w.how.title}</summary>
        <ul className="flex list-disc flex-col gap-1 pl-6">
          {w.how.items(child.nickname).map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </details>
      <Link
        href={`/account/children/${child.id}/checkup`}
        className="min-h-12 text-blue-700 underline"
      >
        {w.backToReport}
      </Link>
    </>
  );
}

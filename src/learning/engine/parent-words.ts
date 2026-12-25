/**
 * I4: what a parent reads about a child's teaching journey (founder, 10 December 2026: "do I4").
 *
 * Pure: it turns the stored journey (parentJourneys in store.ts) into plain sentences. DRAFT
 * wording, for the founder's approval (integration map, section 5.4). Rules, checked by
 * parent-words.test.ts for every conclusion the engine can reach:
 *   - plain words, no percentages, no "forgot", "struggling", "mastered", "failed", "proven" or
 *     "diagnosed";
 *   - every claim comes from a stored conclusion (LearningDecision) and the answers it rests on;
 *   - "we don't know yet" when the evidence is thin;
 *   - the parent is asked to act only when the engine suggested it (parent_suggested).
 */
import type { LearningDecisionKind } from "@/generated/prisma/client";
import { addDays, dateToDay, daysBetween, formatStoredDay, todayInSA } from "@/lib/calendar";
import { b51NotYetWords } from "./b51/parent-update-words";

export type ParentDecision = {
  kind: LearningDecisionKind;
  decidedOn: Date;
  evidence: number[];
  note: string;
  laterCheck: number | null;
  mixUpShown: boolean | null;
  practiceSessions: number | null;
  /** The journey day of the decision (stored with it; absent in older test inputs). */
  day?: number;
};

export type ParentJourneyInput = {
  /** Decision 268: null for a skill-gap journey (no confirmed mix-up). */
  mixUp: string | null;
  /** Why the journey started; absent means "misconception" (journeys before 22 Dec 2026). */
  basis?: "misconception" | "skill_gap";
  episode: number;
  phase:
    | "starting"
    | "explaining"
    | "practising"
    | "checking"
    | "waiting_for_later_check"
    | "revising"
    | "finished";
  startedOn: Date;
  nextDueOn: Date | null;
  finished: boolean;
  /** "questions_changed": closed unfinished because the questions or rules changed;
   * "closed_at_request" (A-B51-3, D3): closed because another journey on the skill asked for
   * help. */
  closedReason?: string | null;
  decisions: ParentDecision[];
  answers: { day: number; correct: boolean; helped: boolean; purpose?: string }[];
  observations: { seenOn: Date }[];
  /** v4.5: the rules version and what was observed when the journey started. */
  rulesVersion?: string;
  observed?: {
    answers: number;
    right: number;
    notSure?: number;
    /** First and last check-up answer counted (South African dates, "YYYY-MM-DD"). */
    from?: string | null;
    to?: string | null;
  } | null;
  /** v4.5: the lessons given (journey day and explanation), from the engine's own record. */
  lessons?: { day: number; method: "A" | "B" }[];
};

export type ParentJourneyView = {
  /** One line: where the journey is now. */
  status: string;
  /** A short label for the status. */
  label:
    | "Learning"
    | "Practising"
    | "Checking"
    | "Waiting"
    | "Going over it"
    | "Finished"
    | "Stopped early";
  /** What happens next, in plain words. */
  next: string;
  /** Whether the parent is asked to help, and why (null: nothing for the parent to do). */
  parentAsked: string | null;
  /** "Practised on 4 days since 12 Mar; last on 18 Mar." */
  practice: string;
  timeline: { on: string; text: string }[];
  /** This mix-up seen while working on something else: history only, never evidence. */
  seenElsewhere: string[];
  /** v4.5 journeys: four separate lines (null where nothing has happened yet). */
  steps?: SameDaySteps | null;
};

/**
 * v4.5 (founder, 22 December 2026): "Parent reports should distinguish between difficulties
 * observed today, teaching provided, initial improvement and independently verified lasting
 * understanding." Four separate lines, each only from what actually happened: never a label for
 * the child, never "struggling", and same-day success after teaching is never "learnt".
 */
export type SameDaySteps = {
  observed: string | null;
  taught: string | null;
  initial: string | null;
  lasting: string;
};

export function sameDaySteps(
  j: ParentJourneyInput,
  name: string,
  language: "en" | "af" = "en",
): SameDaySteps | null {
  if (j.rulesVersion !== "v4.5") return null;
  const af = language === "af";
  const start = dateToDay(j.startedOn);
  const on = (d: number) => fmtYmd(addDays(start, d));
  const o = j.observed;
  // The real dates of the check-up answers; "not sure" counted apart from wrong answers.
  const from = o?.from ? fmtYmd(o.from) : on(0);
  const to = o?.to ? fmtYmd(o.to) : from;
  const unsure = o?.notSure ?? 0;
  const wrong = o ? o.answers - o.right - unsure : 0;
  const observed =
    o && o.answers > 0
      ? af
        ? `${from === to ? `Gesien op ${from}: in die kykie` : `Gesien in die kykies tussen ${from} en ${to}:`} het ${name} ${o.right} uit ${o.answers} vrae hieroor reg gehad (${wrong} verkeerd${unsure ? `, ${unsure} "nie seker nie"` : ""}). Dit is wat ons gesien het, nie 'n etiket nie.`
        : `${from === to ? `Seen on ${from}: in the check-up,` : `Seen in check-ups between ${from} and ${to}:`} ${name} got ${o.right} of ${o.answers} questions on this right (${wrong} wrong${unsure ? `, ${unsure} "not sure"` : ""}). This is what we saw, not a label.`
      : null;
  const lessons = j.lessons ?? [];
  const byDay = [...new Set(lessons.map((l) => l.day))];
  const taught = lessons.length
    ? byDay
        .map((d) => {
          const n = lessons.filter((l) => l.day === d).length;
          return af
            ? `Onderrig gegee op ${on(d)}: ${n > 1 ? "'n kort les, en daarna 'n tweede, ander verduideliking" : "'n kort les"}, met oefening met hulp.`
            : `Teaching given on ${on(d)}: ${n > 1 ? "a short lesson, then a second, different explanation" : "a short lesson"}, with practice with help.`;
        })
        .join(" ")
    : null;
  // The first conclusion after teaching: improved, or not yet (only what the engine recorded).
  const first = j.decisions.find((d) =>
    [
      "explanation_worked",
      "b_helped",
      "b_not_shown",
      "switched_method",
      "parent_suggested",
    ].includes(d.kind),
  );
  const improved = j.decisions.find((d) =>
    ["explanation_worked", "b_helped", "b_not_shown"].includes(d.kind),
  );
  // The latest lesson on or before a journey day (the date the teaching was given).
  const lessonBy = (d: number) =>
    lessons.filter((l) => l.day <= d).reduce((a, l) => Math.max(a, l.day), lessons[0]?.day ?? 0);
  let initial: string | null = null;
  if (improved) {
    const ev = improved.evidence.map((i) => j.answers[i]).filter(Boolean);
    const right = ev.filter((a) => a.correct).length;
    const last = Math.max(...ev.map((a) => a.day));
    const taughtOn = lessonBy(last);
    // "Still fresh" only when the questions came the same day as the lesson.
    const sameDay = ev.every((a) => a.day === taughtOn);
    initial = af
      ? `Eerste teken van verbetering ná die onderrig op ${on(taughtOn)}: ${name} het ${right} uit ${ev.length} vrae reg gehad${sameDay ? ". Die les was nog vars, so dit is nog nie geleer nie." : ` op ${on(last)}. Dit is nog nie "kan dit alleen doen" nie.`}`
      : `First sign of improvement after the teaching on ${on(taughtOn)}: ${name} got ${right} of ${ev.length} questions right${sameDay ? ". The lesson was still fresh, so this is not yet learnt." : ` on ${on(last)}. This is not yet "can do it alone".`}`;
  } else if (first) {
    const taughtOn = on(lessonBy(first.day ?? daysBetween(start, dateToDay(first.decidedOn))));
    initial =
      first.kind === "switched_method" && first.note.startsWith("child unsure")
        ? af
          ? `Ná die onderrig op ${taughtOn} was ${name} nog nie seker nie, so ons weet nog nie of dit gehelp het nie.`
          : `After the teaching on ${taughtOn}, ${name} wasn't sure yet, so we don't know yet whether it helped.`
        : af
          ? `Ná die onderrig op ${taughtOn} het dit nog nie gevat nie.`
          : `Straight after the teaching on ${taughtOn}, it hadn't clicked yet.`;
  }
  const alone = j.decisions.find((d) => d.kind === "independent_confirmed");
  const kept = j.decisions.find((d) => d.kind === "remembered");
  let lasting: string;
  if (alone) {
    const ev = alone.evidence.map((i) => j.answers[i]).filter(Boolean);
    const right = ev.filter((a) => a.correct).length;
    const days = new Set(ev.map((a) => a.day)).size;
    lasting = af
      ? `Sonder hulp gewys op latere dae: ${right} uit ${ev.length} nuwe vrae reg, op ${days} dae.${kept ? " Dit was ook ná 'n week nog daar." : " Ons kyk ná een en drie weke weer of dit bly."}`
      : `Shown without help on later days: ${right} of ${ev.length} new questions right, on ${days} days.${kept ? " It was still there at the later check." : " We check again after one and three weeks to see if it stays."}`;
  } else
    lasting = af
      ? "Blywende begrip: nog nie gekontroleer nie. Ons kyk op latere dae sonder hulp, en weer ná een en drie weke."
      : "Lasting understanding: not checked yet. We check on later days without help, and again after one and three weeks.";
  return { observed, taught, initial, lasting };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "4 Mar" for a "YYYY-MM-DD" day (fixed format, the same on every machine). */
const fmtYmd = (day: string) =>
  `${Number(day.slice(8, 10))} ${MONTHS[Number(day.slice(5, 7)) - 1]}`;
/** A stored @db.Date (midnight UTC of the South African day). */
const fmtDay = (d: Date) => fmtYmd(dateToDay(d));
/** A moment (answeredAt), shown as its South African date. */
const fmtMoment = (d: Date) => fmtYmd(todayInSA(d));

const checkName = (n: number | null) =>
  n === 2 ? "three-week check" : n === 1 ? "one-week check" : "later check";

/** The engine's referral reasons (policy.ts `refer`), in plain words. */
function referralWords(note: string, name: string): string {
  if (note.startsWith("can follow a worked example"))
    return `${name} can follow a worked example, but can't yet do a new question without help.`;
  if (note.startsWith("cannot yet manage even with hints"))
    return `After many sessions, ${name} can't yet manage this even with hints.`;
  if (note.startsWith("no progress") || note.startsWith("no clear progress"))
    return `After many sessions, ${name} isn't yet making progress on the questions done without help.`;
  if (note.includes("two later checks") || note.startsWith("forgotten twice"))
    return `Twice now, ${name} couldn't yet do this without help at a later check. Regular revision with you or the teacher can help.`;
  // v4.4: two different explanations and a step back to an earlier skill have not worked.
  // v4.4's pause: the words name only the teaching that was actually given.
  if (note.startsWith("explanations A and B and the step back have not worked"))
    return `We've explained this two different ways and gone back to an earlier step, and ${name} can't yet do it without help. We're pausing here rather than repeating the same lessons. A chat with the teacher, or doing it together, could help.`;
  if (note.startsWith("after a step back, explanations A and B have not worked"))
    return `We've gone back to an earlier step and explained this two different ways, and ${name} can't yet do it without help. We're pausing here rather than repeating the same lessons. A chat with the teacher, or doing it together, could help.`;
  if (note.startsWith("explanations A and B have not worked"))
    return `We've explained this two different ways, and ${name} can't yet do it without help. We're pausing here rather than repeating the same lessons. A chat with the teacher, or doing it together, could help.`;
  if (note.startsWith("still"))
    return `Even after going over it again with extra support, ${name} can't yet do this without help at a later check. Regular revision with you or the teacher can help.`;
  return `Wraggies can't help ${name} enough with this on its own yet.`;
}

/** One stored conclusion, in a sentence. */
export function decisionWords(
  d: ParentDecision,
  name: string,
  answers: ParentJourneyInput["answers"],
  language: "en" | "af" = "en",
): string {
  const ev = d.evidence.map((i) => answers[i]).filter(Boolean);
  const right = ev.filter((a) => a.correct).length;
  const days = new Set(ev.map((a) => a.day)).size;
  const check = checkName(d.laterCheck);
  switch (d.kind) {
    case "explanation_worked":
      return `After the lesson, ${name} got the next few questions right alone. A good start; we'll check again over the coming days.`;
    case "b_helped":
      // The outcome only: the switch itself is its own entry (switched_method), so this one
      // does not repeat it (review B3, 22 December 2026).
      return `After the second explanation, ${name} got more of the next questions right.`;
    case "b_not_shown":
      return `${name} improved. We can't say which explanation made the difference.`;
    case "independent_confirmed":
      return `${name} did this without help: ${right} of ${ev.length} new questions right, on ${days} ${days === 1 ? "day" : "days"}, including a story question.`;
    case "remembered":
      return `At the ${check}, after a break with no practice, ${name} could still do it without help.`;
    case "alone_while_practising":
      return `At the ${check}, ${name} did it without help. ${name} had also practised in the days before, so this shows it is still there with practice, not yet that it stays without practice.`;
    case "forgotten":
      return `At the ${check}, ${name} couldn't yet do this without help after a break. That is normal; we will teach it again.`;
    case "not_shown_while_practising":
      return `At the ${check}, ${name} couldn't yet do this without help, even though ${name} has been practising. That can happen when practice still has help. We'll practise it a bit more, then check again without help before deciding what's next.`;
    case "practise_again":
      return `${name} still does this best with a little help. We're practising it with less and less help, then checking again without help.`;
    case "revision_needed":
      return d.note.includes("no new lesson")
        ? `${name} couldn't yet do this alone at the check, so we're going over it again with practice, then checking again without help.`
        : `${name} couldn't yet do this alone at the check, so we're going over it again with a short lesson and practice, then checking again without help.`;
    case "retaught":
      // policy.ts writes this note only when the mix-up showed again at the check.
      return d.note.startsWith("the mix-up showed again")
        ? "The same mix-up came back, so we're teaching it again, starting with the explanation that helped before."
        : "We're teaching it again, starting with the explanation that helped before.";
    case "late_check_passed":
      return `${name} did it without help at a later check that was done late. Because it was late, we don't know yet whether ${name} remembers it over time.`;
    case "late_check_failed":
      return `A later check, done late, didn't go well yet. We're teaching it again.`;
    case "not_yet_confirmed":
      // A-B51-3 (review F3): a "v4.3-b51" checkpoint review's own note, in its own words.
      return (
        b51NotYetWords(d.note)?.decision(name) ??
        `${name} is still improving. We don't know yet whether ${name} can do this without help, so practice continues.`
      );
    case "insufficient_recent_evidence":
      return "There hasn't been enough recent practice to say anything about this. We don't know yet.";
    case "copying_noticed":
      return `${name} follows the worked example closely, but can't yet do new questions without it.`;
    case "parent_suggested":
      return referralWords(d.note, name);
    // v4.4 (founder decisions 268-270).
    case "switched_method":
      // v4.5 (decision 275): the child said "not sure": nothing is known about the first
      // explanation yet, so nothing says it failed.
      if (d.note.startsWith("child unsure"))
        return language === "af"
          ? `${name} was ná die eerste verduideliking nog nie seker nie, en dis reg so. Ons weet nog nie of dit gehelp het nie; volgende keer verduidelik ons dit ook op 'n ander manier.`
          : `${name} wasn't sure yet after the first explanation, which is fine. We don't know yet whether it helped; next time we'll also explain it a different way.`;
      return d.note.startsWith("clearly confused")
        ? // Factual: explanation B comes at the next sitting, not "straight away" (review B3).
          `The first explanation wasn't working for ${name}, so we moved on to a different way of explaining it without waiting for more practice.`
        : `The first explanation didn't help enough, so we're teaching it a different way.`;
    case "stepped_back":
      return `${name} seemed to find an earlier step hard too, so we went back to practise that first.`;
    case "step_back_not_needed":
      return `We checked an earlier step, and it doesn't look like the reason this is hard, so the work stays on this skill.`;
    case "ready_to_resume":
      // Decision 273: readiness to carry on, never mastery or a fixed difficulty.
      return `After going back to the earlier step, ${name} was ready to carry on with this skill. That doesn't yet mean the earlier step is fully learnt; we keep watching how it goes.`;
    case "transfer_not_available":
      return `We don't have questions of a new kind for this yet, so we can't yet say whether ${name} can use it in a new situation.`;
    case "transfer_shown":
      return `${name} also used this without help on questions of a new kind, in a new situation.`;
    case "transfer_not_enough_evidence":
      return `We tried ${name} on questions of a new kind, but too few of them were really new to ${name} to tell yet. We don't know yet whether ${name} can use this in a new situation.`;
    case "transfer_not_shown":
      return `On questions of a new kind, in a new situation, ${name} couldn't yet use this without help. That is a harder step; it doesn't undo what ${name} can do.`;
  }
}

/**
 * Decision 268: what a journey is about, for the parent, in English and Afrikaans. A journey
 * for a "likely" mix-up names it (`mixUpText`, the parent wording of that mix-up); a skill-gap
 * journey says honestly that the exact cause is not known yet. Never a made-up mix-up.
 */
export function journeyFocusWords(
  basis: "misconception" | "skill_gap" | undefined,
  skillName: string,
  mixUpText: string | null,
  language: "en" | "af" = "en",
): string {
  if (basis === "skill_gap" || mixUpText === null)
    return language === "af"
      ? `Oefen ${skillName}; die presiese oorsaak is nog nie bekend nie.`
      : `Practising ${skillName}; the exact cause is not known yet.`;
  return mixUpText;
}

/** The whole parent view of one journey. */
export function journeyForParent(
  j: ParentJourneyInput,
  name: string,
  today: string,
  /** The language of the same-day lines and the "not sure" line (the rest is English so far). */
  language: "en" | "af" = "en",
): ParentJourneyView {
  const last = j.decisions.at(-1);
  // A-B51-3 (review F3): a "v4.3-b51" review's "not yet confirmed" never says "improving".
  const b51NotYet = last?.kind === "not_yet_confirmed" ? b51NotYetWords(last.note) : null;
  const asked = [...j.decisions].reverse().find((d) => d.kind === "parent_suggested");
  // The same words for the day as the child's screen (formatStoredDay), so they agree (B2).
  const due = j.nextDueOn ? formatStoredDay(j.nextDueOn) : null;
  const dueLater = j.nextDueOn && dateToDay(j.nextDueOn) > today;

  let label: ParentJourneyView["label"];
  let status: string;
  let next: string;
  // Founder, 11 December 2026 (option 2): when the questions or rules change, an unfinished
  // journey is closed and the child starts afresh. It reached no conclusion, so none is claimed.
  const closed = j.closedReason === "questions_changed";
  switch (closed ? "closed" : j.phase) {
    case "closed":
      label = "Stopped early";
      status = `We updated the questions for this, so this round stopped before it reached an answer. Nothing ${name} did is lost.`;
      next = `${name} starts again with the new questions, from the first lesson.`;
      break;
    case "starting":
    case "explaining":
      label = "Learning";
      status = `${name} is learning this: a short lesson, then a few questions to try alone. If one way doesn't help, we try another.`;
      next = "More questions over the next few days, to see what has been learnt.";
      break;
    case "practising":
      label = "Practising";
      status = `${name} is practising this with help, a little less help each time.`;
      next = "When the help is no longer needed, a few new questions without help.";
      break;
    case "checking":
      label = "Checking";
      status = `${name} is answering new questions without help, so we can see what ${name} can do alone.`;
      next = "If they go well over a few days, we'll say so here. If not, more practice first.";
      break;
    case "waiting_for_later_check":
      label = "Waiting";
      status = `${name} has shown this without help. Now we wait, to see whether it stays.`;
      next = dueLater
        ? `A short check from ${due}, done without hints.`
        : "A short check is due now, done without hints.";
      break;
    case "revising":
      label = "Going over it";
      status = `We're going over this again with ${name}.`;
      next = "Then a few new questions without help.";
      break;
    case "finished":
      label = "Finished";
      // A-B51-3 (D3): closed because another part of this skill asked for help. It reached no
      // conclusion of its own, so none is claimed (never "stopped early", never "completed").
      if (j.closedReason === "closed_at_request") {
        status = `We've paused this part for now: a grown-up has been asked to help with this skill (see the other note on it). Nothing ${name} did here is lost.`;
        next = "No new lessons on this part for now.";
        break;
      }
      // v4.4's early pause (after explanations A and B) names what happened; it never claims
      // that every kind of help was tried (adversarial review, 23 December 2026).
      status = asked
        ? /explanations A and B/.test(asked.note)
          ? `We've paused this for now, rather than repeating the same lessons.`
          : `Wraggies has done what it can on this for now.`
        : last?.kind === "remembered"
          ? `${name} can do this without help, and it was still there at the later checks.`
          : last?.kind === "alone_while_practising"
            ? `${name} can do this without help while practising it. We don't know yet whether it stays without practice.`
            : last?.kind === "late_check_passed"
              ? `${name} did it without help at a late check. We don't know yet whether it stays.`
              : last?.kind === "insufficient_recent_evidence"
                ? "We don't know yet: there wasn't enough recent practice to tell."
                : last?.kind === "not_yet_confirmed"
                  ? (b51NotYet?.status(name) ??
                    `${name} is improving, but we don't know yet whether ${name} can do this without help.`)
                  : `This journey has ended.`;
      next = asked
        ? "See below for how you can help."
        : last?.kind === "not_yet_confirmed"
          ? (b51NotYet?.next ?? "More practice will help; we'll start again from what helped.")
          : j.basis === "skill_gap"
            ? "Nothing more for now. If this gets hard again, we'll start again from what helped."
            : "Nothing more for now. If the mix-up shows again, we'll start again from what helped.";
      break;
  }

  const days = [...new Set(j.answers.map((a) => a.day))].sort((a, b) => a - b);
  const start = dateToDay(j.startedOn);
  const dayName = (d: number) => fmtYmd(addDays(start, d));
  const practice =
    days.length === 0
      ? "No questions answered in this journey yet."
      : `Worked on this on ${days.length} ${days.length === 1 ? "day" : "days"} since ${dayName(0)}; last on ${dayName(days.at(-1)!)}.`;

  return {
    label,
    status,
    next,
    parentAsked: asked && !closed ? decisionWords(asked, name, j.answers, language) : null,
    practice,
    timeline: j.decisions.map((d) => ({
      on: fmtDay(d.decidedOn),
      text: decisionWords(d, name, j.answers, language),
    })),
    steps: sameDaySteps(j, name, language),
    seenElsewhere: j.observations.map(
      (o) =>
        `${fmtMoment(o.seenOn)}: this mix-up also showed while ${name} was working on another mix-up. Noted, but it doesn't change anything here.`,
    ),
  };
}

/**
 * The gentle heads-up on the parent's learning page (founder decisions 1 and 2, 20 December
 * 2026): after several hard sittings over more than one day, say what Wraggies is doing
 * differently, without a label for the child. Never "struggling", never from one session. When
 * later sittings go better only with help it becomes a progress note; it is withdrawn once the
 * child does it alone (src/learning/early-help.ts). The parent is not
 * asked to do anything; the suggestion is optional.
 */
export function headsUpWords(
  name: string,
  skill: string,
  anotherWay: boolean,
  note: "heads-up" | "progress-with-help" = "heads-up",
) {
  const thing = skill.toLowerCase();
  // Founder, 20 December 2026 (second message): improvement with help is good news, but it is
  // not yet doing it alone. Say so plainly, and keep the note until it is shown alone.
  if (note === "progress-with-help")
    return {
      title: "Getting better, with help",
      text: `${name} has been doing better at ${thing} with a hint, an example or a new explanation to lean on. That is real progress.`,
      doing: `Next, Wraggies will ask some questions with no help, to see whether ${name} can now do it alone.`,
      optional: null,
      after: `This note goes away once ${name} does well on questions without help in two sittings, or once Wraggies sees ${name} can do it alone.`,
    };
  return {
    title: "A gentle heads-up",
    text: `${name} has had several tries at ${thing} on different days, and it hasn't clicked yet. That is a normal part of learning.`,
    doing: anotherWay
      ? "Wraggies is now explaining it in a different way, with new pictures, and is watching how the next questions go."
      : "Wraggies is going over it again in small steps, and is watching how the next questions go.",
    optional: anotherWay
      ? `If you like, ask ${name} to show you the pictures from the new explanation.`
      : null,
    after: "We'll update this note as the next sittings go.",
  };
}

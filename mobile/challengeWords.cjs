/**
 * Words for the phone's quick, memory and mastery challenges (#67 gap 13), the same as the
 * website's (`activity` in src/i18n/en.ts and af.ts). A website test
 * (src/i18n/phone-plan-words.test.ts) fails when the two differ. [English, Afrikaans].
 */
const CHALLENGES = [
  {
    moreWays: "More ways to practise",
    quick: "Quick challenge",
    quickAbout: "5 questions from topics you have practised",
    memory: "Memory challenge",
    memoryAbout: "Bring back what you learned a while ago",
    memoryDone: (n) =>
      n === 0
        ? "You kept going! Practise again and it will come back."
        : n === 1
          ? "You remembered 1 thing from earlier!"
          : `You remembered ${n} things from earlier!`,
    mastery: "Mastery challenge",
    masteryAbout: "Show what you know about this whole topic. No hints!",
    masteryPassed: "Mastery challenge done!",
    masteryNotYet: "Not yet. Practise a bit more and try again tomorrow.",
    masteryTomorrow: "You did the mastery challenge today. Try again tomorrow!",
    noHints: "No hints in this challenge. Try your best!",
  },
  {
    moreWays: "Nog maniere om te oefen",
    quick: "Vinnige uitdaging",
    quickAbout: "5 vrae oor onderwerpe wat jy al geoefen het",
    memory: "Onthou-uitdaging",
    memoryAbout: "Onthou wat jy 'n ruk gelede geleer het",
    memoryDone: (n) =>
      n === 0
        ? "Jy het aangehou! Oefen weer, dan kom dit terug."
        : n === 1
          ? "Jy het 1 ding van vroeër onthou!"
          : `Jy het ${n} dinge van vroeër onthou!`,
    mastery: "Meesteruitdaging",
    masteryAbout: "Wys wat jy van hierdie hele onderwerp weet. Geen wenke nie!",
    masteryPassed: "Meesteruitdaging klaar!",
    masteryNotYet: "Nog nie. Oefen nog 'n bietjie en probeer môre weer.",
    masteryTomorrow: "Jy het vandag die meesteruitdaging gedoen. Probeer môre weer!",
    noHints: "Geen wenke in hierdie uitdaging nie. Doen jou bes!",
  },
];

/** The kinds a subject offers now, in a fixed order; none when the server does not send them. */
function subjectChallenges(data) {
  return ["quick", "memory"].filter((kind) => data?.challenges?.[kind] === true);
}

/** A topic's mastery challenge: "ready", "tomorrow" (done today) or null (say nothing). */
function masteryState(data) {
  if (data?.challenges?.mastery === true) return "ready";
  return data?.challenges?.masteryTriedToday === true ? "tomorrow" : null;
}

/** What the end of a round says, by its kind (the website's words); null for an ordinary round. */
function finishTitle(view, lang) {
  const w = CHALLENGES[lang ? 1 : 0];
  if (view?.activity === "memory") return w.memoryDone(view.correctCount);
  // One that lost questions on the way is not the whole challenge: `lengthNote` says so instead.
  if (view?.activity !== "mastery" || view.shorter) return null;
  return typeof view.passMark === "number" && view.correctCount >= view.passMark
    ? w.masteryPassed
    : w.masteryNotYet;
}

/** Fewer than half right: no praise and no celebration (underHalf in src/learning/went.ts). */
const roundNotYet = (view) => view?.total > 0 && view.correctCount * 2 < view.total;

/** Is the end of this round one to celebrate? Never a mastery challenge that is "not yet". */
const celebrates = (view) =>
  !roundNotYet(view) &&
  (view?.activity !== "mastery" ||
    !!view.shorter ||
    (typeof view.passMark === "number" && view.correctCount >= view.passMark));

const isChallenge = (view) => view?.activity === "memory" || view?.activity === "mastery";

module.exports = { CHALLENGES, subjectChallenges, masteryState, finishTitle, roundNotYet, celebrates, isChallenge };

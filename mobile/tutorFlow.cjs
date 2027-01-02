// The one "Start learning" button (founder direction, 18 December 2026). The server's tutor
// (GET /api/mobile/v1/next, src/learning/tutor.ts) decides the next activity from the child's
// own evidence; this file only checks the reply and words it for the child. It never decides
// anything and never sees an answer. Words come from the website's journey and help messages
// (src/i18n/journey-*.ts, en.ts / af.ts "help"); the few new lines need a language review.

// "topic": everyday practice on a topic, only with the intelligent homepage switch.
const KINDS = ["none", "checkup", "journey", "step", "practice", "rest", "topic"];
const STEPS = ["lesson", "guided", "independent", "retest"];
const id = (v) => typeof v === "string" && v.length > 0 && v.length <= 64;

/** The website board's own words, sent with the planner's invitation. */
const boardOk = (b) =>
  !!b && [b.title, b.line, b.action].every((x) => typeof x === "string" && x && x.length <= 300);

/** One activity the server names: only a kind this app can open, with what opening it needs. */
const launchOk = (n) =>
  !!n &&
  KINDS.includes(n.kind) &&
  (n.kind === "none" || id(n.topicId)) &&
  (!["journey", "step", "practice"].includes(n.kind) || id(n.skillId)) &&
  (n.kind !== "step" || (STEPS.includes(n.step) && [1, 2].includes(n.explanation)));

/** The /next reply, checked. Anything unexpected is "invalid_response" (never guessed at). */
function tutorNext(data) {
  const n = data?.next;
  const ok =
    data?.version === 1 &&
    launchOk(n) &&
    (data.skillName === null || typeof data.skillName === "string") &&
    typeof data.showsDraft === "boolean" &&
    (data.board === undefined ? n.kind !== "topic" : boardOk(data.board));
  if (!ok) throw Error("invalid_response");
  return data;
}

/**
 * One step the planner offers at the end of a round, after a test or on a subject page, in the
 * website's words: { title, line, action, step }. Null when none is offered, or when the phone
 * cannot read it: it is only ever an offer, so the page simply leaves it out.
 */
function offeredStep(o) {
  if (!o || !boardOk(o) || ["none", "rest"].includes(o.step?.kind)) return null;
  try {
    tutorNext({ version: 1, next: o.step, skillName: null, showsDraft: false, board: o });
    return o;
  } catch {
    return null;
  }
}

/** A South African day ("2027-03-04" or an ISO time) in the child's language. */
function dayText(value, lang) {
  if (typeof value !== "string" || !value) return "";
  // A stored day (midnight UTC, as the server sends a journey's next day) is that same day.
  const day = value.length === 10 || /^\d{4}-\d{2}-\d{2}T00:00:00(?:\.000)?Z$/.test(value);
  const d = new Date(day ? value.slice(0, 10) + "T12:00:00+02:00" : value);
  if (Number.isNaN(d.getTime())) return value.slice(0, 10);
  try {
    return d.toLocaleDateString(lang ? "af-ZA" : "en-ZA", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "Africa/Johannesburg",
    });
  } catch {
    return value.slice(0, 10);
  }
}

/**
 * What the Home mission panel and the "what's next" card say: `status` (one short line),
 * `label` (the button) and `go` (whether the button opens an activity, or the Practice Centre).
 */
function tutorWords(data, lang) {
  const t = (en, af) => (lang ? af : en);
  const n = data.next;
  // The shared planner's invitation says the same on the phone as on the website's board.
  if (data.board)
    return {
      status: data.board.line,
      label: data.board.action,
      go: n.kind !== "none",
    };
  const skill = data.skillName || t("Fractions", "Breuke");
  const start = t("Start learning", "Begin leer");
  switch (n.kind) {
    case "checkup":
      if (n.resume)
        return {
          status: t("Carry on where you left off.", "Gaan voort waar jy opgehou het."),
          label: t("Carry on", "Gaan voort"),
          go: true,
        };
      return {
        status:
          n.why === "discover"
            ? t(
                "Let's find out what you already know about fractions.",
                "Kom ons kyk wat jy al van breuke weet.",
              )
            : n.why === "look_back"
              ? t(
                  "A few questions on something that comes before this, so we know where to help.",
                  "'n Paar vrae oor iets wat voor dit kom, sodat ons weet waar om te help.",
                )
              : n.why === "memory_check"
                ? t(
                    "Let's see what you still remember about fractions.",
                    "Kom ons kyk wat jy nog van breuke onthou.",
                  )
                : t(
                    "A few more questions help us get to know how you work.",
                    "Nog 'n paar vrae help ons om te sien hoe jy werk.",
                  ),
        label: start,
        go: true,
      };
    case "journey":
      return {
        status:
          n.why === "memory_check"
            ? t("Time to remember: ", "Tyd om te onthou: ") + skill
            : n.why === "carry_on"
              ? t("Carry on: ", "Gaan voort: ") + skill
              : n.why === "teach"
                ? t("Let's learn this together: ", "Kom ons leer dit saam: ") + skill
                : t("Today's learning: ", "Vandag se leerwerk: ") + skill,
        label: n.why === "carry_on" ? t("Carry on", "Gaan voort") : start,
        go: true,
      };
    case "step": {
      const what =
        n.step === "lesson"
          ? n.explanation === 2
            ? t("Learn it another way: ", "Leer dit op 'n ander manier: ")
            : t("Learn: ", "Leer: ")
          : n.step === "guided"
            ? t("Practise with hints: ", "Oefen met wenke: ")
            : n.step === "independent"
              ? t("Practise on your own: ", "Oefen op jou eie: ")
              : t("Show what you learnt: ", "Wys wat jy geleer het: ");
      return { status: what + skill, label: start, go: true };
    }
    case "practice":
      return {
        status: n.on
          ? t("Next time: ", "Volgende keer: ") +
            dayText(n.on, lang) +
            t(". You can practise more now.", ". Jy kan nou nog oefen.")
          : t("You can practise more now.", "Jy kan nou nog oefen."),
        label: t("Practise more", "Oefen nog"),
        go: true,
      };
    case "rest":
      return {
        status:
          n.why === "well_done"
            ? t(
                "You know your fractions well! We'll check again soon to see what stuck.",
                "Jy ken jou breuke goed! Ons kyk binnekort weer wat jy onthou.",
              )
            : n.why === "grown_up"
              ? t(
                  "You worked hard! A grown-up will help you with the tricky part. Have a rest from it for now.",
                  "Jy het hard gewerk! 'n Grootmens sal jou met die moeilike deel help. Rus nou eers daarvan.",
                )
              : t("Done for today. Well done!", "Klaar vir vandag. Mooi so!"),
        label: t("Explore your subjects", "Verken jou vakke"),
        go: false,
      };
    default:
      return {
        status: t(
          "Your learning adventure is not ready for your grade yet.",
          "Jou leeravontuur is nog nie vir jou graad gereed nie.",
        ),
        label: t("Explore your subjects", "Verken jou vakke"),
        go: false,
      };
  }
}

/** The website's words for a teaching sitting and the help ladder (see the files named above). */
const WORDS = [
  {
    card: {
      title: "Let's learn this together",
      start: "Let's learn this",
      resume: "Carry on",
      ready: "Today's learning",
      practiseMore: "Practise more",
      waitTomorrow: "Done for today. Come back tomorrow.",
      "earlier-first": "First, something that helps with this one.",
      "daily-limit": "That's a lot of learning today. Well done! Let's carry on tomorrow.",
      rest: "Have a rest after the lesson. You can practise a bit later.",
    },
    steps: {
      title: "My next steps",
      lesson: "Learn it",
      otherWay: "Learn it another way",
      guided: "Practise with hints",
      independent: "Practise on my own",
      retest: "Show what you learnt",
      tomorrow: "Show what you learnt (tomorrow)",
    },
    // New lines, only on the phone (language review).
    topic: {
      none: "There is no lesson on this topic yet.",
      nothingNow: "There is nothing more planned here today.",
      practise: "You can practise it if you like.",
      choose: "You can choose another topic.",
      chooseButton: "Choose another topic",
      changed: "That one is not open just now. Here is what you can do.",
    },
    mode: {
      "lesson-check": "Now try a few on your own, to show what you've learnt.",
      example: "Look at the example first. Then try one like it.",
      hint: "A hint is here if you need it.",
      "try-first": "Try first this time. If it's not right yet, we'll help.",
      alone: "On your own now, with no hints, so we can see what you know.",
      memory: "Time to remember! On your own, with no hints.",
      extra: "Extra practice! You'll see if each one is right.",
    },
    example: "Example",
    exampleAnswer: "Answer: ",
    notQuite: "Not quite. Have another look.",
    youSaid: (a) => `You said ${a}.`,
    showAnswer: "Show me the answer",
    gotIt: "You got it! Well done for trying again.",
    hereIsHow: "Here's how it works.",
    nowYou: "Now try this one on your own.",
    twinRight: "Well done! You got the second one right.",
    twinWrong: "Not right yet. Let's keep practising it.",
    shown: "Here's the answer. Let's keep practising it.",
    right: "That's right!",
    rightAnswer: "The right answer: ",
    finishedAlone: "You can do this on your own. Well done!",
    finishedGrownUp: "Let's do this one with a grown-up next.",
    finishedNotYet: "We'll come back to this one another time.",
    sittingDone: "Done for today. Well done!",
    extraDone: "You practised well. Well done!",
    answered: (n) => `You answered ${n} ${n === 1 ? "question" : "questions"} today.`,
    waitOn: (d) => `Next time: ${d}`,
    memoryOn: (d) => `On ${d}, let's see what you remember.`,
    greatWork: "Great work!",
    improvedAlone: (d) => `You did these on your own. We'll check again on ${d} to see if it stays.`,
    goodTry: "Good try!",
    anotherWayOn: (d) => `Next time (${d}): another way.`,
    notYetDone: "Done for today. Thank you for trying!",
  },
  {
    card: {
      title: "Kom ons leer dit saam",
      start: "Kom ons leer dit",
      resume: "Gaan voort",
      ready: "Vandag se leerwerk",
      practiseMore: "Oefen nog",
      waitTomorrow: "Klaar vir vandag. Kom môre terug.",
      "earlier-first": "Eers iets wat hiermee help.",
      "daily-limit": "Dis baie leer vir vandag. Mooi so! Kom ons gaan môre verder.",
      rest: "Rus 'n bietjie ná die les. Jy kan later oefen.",
    },
    steps: {
      title: "My volgende stappe",
      lesson: "Leer dit",
      otherWay: "Leer dit op 'n ander manier",
      guided: "Oefen met wenke",
      independent: "Oefen op my eie",
      retest: "Wys wat jy geleer het",
      tomorrow: "Wys wat jy geleer het (môre)",
    },
    topic: {
      none: "Daar is nog nie 'n les oor hierdie onderwerp nie.",
      nothingNow: "Hier is niks meer vir vandag beplan nie.",
      practise: "Jy kan dit oefen as jy wil.",
      choose: "Jy kan 'n ander onderwerp kies.",
      chooseButton: "Kies 'n ander onderwerp",
      changed: "Daardie een is nie nou oop nie. Hier is wat jy kan doen.",
    },
    mode: {
      "lesson-check": "Probeer nou self 'n paar, om te wys wat jy geleer het.",
      example: "Kyk eers na die voorbeeld. Probeer dan 'n soortgelyke een.",
      hint: "Daar is 'n wenk as jy dit nodig het.",
      "try-first": "Probeer hierdie keer eers self. As dit nog nie reg is nie, help ons jou.",
      alone: "Nou op jou eie, sonder wenke, sodat ons kan sien wat jy weet.",
      memory: "Tyd om te onthou! Op jou eie, sonder wenke.",
      extra: "Ekstra oefening! Na elke vraag sien jy of dit reg is.",
    },
    example: "Voorbeeld",
    exampleAnswer: "Antwoord: ",
    notQuite: "Nie heeltemal nie. Kyk weer.",
    youSaid: (a) => `Jy het ${a} gesê.`,
    showAnswer: "Wys my die antwoord",
    gotIt: "Jy het dit reggekry! Mooi dat jy weer probeer het.",
    hereIsHow: "Só werk dit.",
    nowYou: "Probeer nou hierdie een self.",
    twinRight: "Mooi so! Jy het die tweede een reg.",
    twinWrong: "Nog nie reg nie. Kom ons hou aan oefen.",
    shown: "Hier is die antwoord. Kom ons hou aan oefen.",
    right: "Dis reg!",
    rightAnswer: "Die regte antwoord: ",
    finishedAlone: "Jy kan dit op jou eie doen. Mooi so!",
    finishedGrownUp: "Kom ons doen hierdie een saam met 'n grootmens.",
    finishedNotYet: "Ons kom later weer na hierdie een terug.",
    sittingDone: "Klaar vir vandag. Mooi so!",
    extraDone: "Goed geoefen. Mooi so!",
    answered: (n) => `Jy het vandag ${n} ${n === 1 ? "vraag" : "vrae"} beantwoord.`,
    waitOn: (d) => `Volgende keer: ${d}`,
    memoryOn: (d) => `Op ${d} kyk ons wat jy onthou.`,
    greatWork: "Puik werk!",
    improvedAlone: (d) => `Jy het dit op jou eie gedoen. Op ${d} kyk ons of jy dit nog onthou.`,
    goodTry: "Mooi probeer!",
    anotherWayOn: (d) => `Volgende keer (${d}): 'n ander manier.`,
    notYetDone: "Klaar vir vandag. Dankie dat jy probeer het!",
  },
];

/**
 * One guided-journey card of a topic (GET topics/{id}/steps, `journeys`), as the website's
 * JourneyCardItem.tsx: a short line, and the one thing the child can do now (`action`: its words
 * and the step LiveTutor opens), or null. "Practise more" only after today's sitting, and never
 * where the server says `stopped`.
 */
function journeyCard(c, topicId, lang) {
  if (!c || !id(c.skillId) || typeof c.name !== "string" || !c.name) return null;
  const w = WORDS[lang ? 1 : 0];
  const wait = c.state === "wait";
  const ended = { alone: w.finishedAlone, "grown-up": w.finishedGrownUp };
  const line = wait
    ? c.pause
      ? (w.card[c.pause] ?? null)
      : !c.on
        ? null
        : c.memoryCheck
          ? w.memoryOn(dayText(c.on, lang))
          : w.card.waitTomorrow
    : c.state === "finished"
      ? (ended[c.finished] ?? w.finishedNotYet)
      : null;
  const step = { topicId, skillId: c.skillId };
  const action = ["start", "resume", "ready"].includes(c.state)
    ? { label: w.card[c.state], step: { kind: "journey", ...step } }
    : wait && !c.stopped && !c.pause
      ? { label: w.card.practiseMore, step: { kind: "practice", ...step } }
      : null;
  return { skillId: c.skillId, name: c.name, line, action };
}

/**
 * One skill's next steps (GET topics/{id}/steps, `steps`), as the website's CheckupPanel.tsx: the
 * one step that is open now (`action`), or a line that says when. The server decides what is open
 * and checks it again at the tap.
 */
function stepCard(p, topicId, lang) {
  if (!p || !id(p.skillId) || typeof p.name !== "string" || !p.name) return null;
  if (!Array.isArray(p.steps)) return null;
  const w = WORDS[lang ? 1 : 0];
  const open = p.steps.find((s) => s.status === "next" && STEPS.includes(s.kind));
  const explanation = p.explanation === 2 ? 2 : 1;
  return {
    skillId: p.skillId,
    name: p.name,
    why: typeof p.whyText === "string" && p.whyText ? p.whyText : null,
    line: open
      ? null
      : p.steps.some((s) => s.status === "tomorrow")
        ? w.steps.tomorrow
        : w.finishedNotYet,
    action: open
      ? {
          label: open.kind === "lesson" && explanation === 2 ? w.steps.otherWay : w.steps[open.kind],
          step: { kind: "step", topicId, skillId: p.skillId, step: open.kind, explanation },
        }
      : null,
  };
}

/**
 * Everything personal on one topic's page. `data`: the checked reply, or null where the server has
 * nothing for this topic. `other`: what to say when nothing here can be opened now, with one other
 * thing to do ("practise" or "choose"); null when there is something to open. At the daily limit
 * nothing more is offered; after a stop today, the topic itself is not suggested again.
 */
function topicWork(data, topicId, lang, canPractise) {
  const w = WORDS[lang ? 1 : 0];
  const limit = data?.checkup.dailyLimit === true;
  const rested = (c) => (limit && c ? { ...c, action: null } : c);
  const journeys = (data?.journeys ?? []).map((c) => rested(journeyCard(c, topicId, lang)));
  const steps = (data?.steps ?? []).map((p) => rested(stepCard(p, topicId, lang)));
  const cards = [...journeys, ...steps].filter(Boolean);
  const canOpen = cards.some((c) => c.action) || (!!data && !data.checkup.doneToday);
  const stopped = (data?.journeys ?? []).some((c) => c?.stopped);
  const how = canPractise && !stopped ? "practise" : "choose";
  return {
    limit: limit ? w.card["daily-limit"] : null,
    journeys: journeys.filter(Boolean),
    steps: steps.filter(Boolean),
    other:
      canOpen || limit
        ? null
        : { how, text: `${data ? w.topic.nothingNow : w.topic.none} ${w.topic[how]}` },
  };
}

/**
 * A day that did not go well yet (review B6): "Good try!" and no celebration, exactly as the
 * website's journey page (sittingNotYet in src/learning/went.ts). A journey that ends in any other
 * way than "on your own" is such a day too. After a planned step the server says so (`said`).
 */
function notYetToday(view) {
  if (view.said) return !view.said.celebrate;
  const end = view.end;
  if (end?.finished) return end.finished !== "alone";
  return !!end && (end.howItWent === "another-way" || end.howItWent === "not-yet");
}

/** The finish screen's heading: "Good try!" after a day that did not go well yet. */
function endTitle(view, lang) {
  const w = WORDS[lang ? 1 : 0];
  if (view.said) return view.said.title;
  return notYetToday(view) ? w.goodTry : w.greatWork;
}

/** The end-of-sitting lines, as the website's journey page shows them (never a mark). */
function endLines(view, lang) {
  if (view.said) return view.said.lines;
  const w = WORDS[lang ? 1 : 0];
  const end = view.end;
  const day = (d) => dayText(d, lang);
  const notYet = notYetToday(view);
  const lines = [
    end?.finished === "alone"
      ? w.finishedAlone
      : end?.finished === "grown-up"
        ? w.finishedGrownUp
        : end?.finished === "not-yet"
          ? w.finishedNotYet
          : view.extra
            ? notYet
              ? w.notYetDone
              : w.extraDone
            : end?.howItWent === "alone" && end.nextOn
              ? // The engine recorded "did it without help": say so, never "mastered".
                w.improvedAlone(day(end.nextOn))
              : notYet
                ? w.notYetDone
                : w.sittingDone,
  ];
  if (view.answered > 0) lines.push(w.answered(view.answered));
  if (end && !end.finished && end.nextOn && end.howItWent !== "alone")
    lines.push(
      end.howItWent === "another-way"
        ? w.anotherWayOn(day(end.nextOn))
        : end.memoryCheck
          ? w.memoryOn(day(end.nextOn))
          : w.waitOn(day(end.nextOn)),
    );
  return lines;
}

/**
 * A journey sitting (GET journeys/{id}) or a planned step (GET checkups/{id}, kind guided,
 * independent or retest), made one shape for the phone's question screen. Checked like the
 * check-up view: anything unexpected is "invalid_response".
 */
function sessionView(data, sessionId, source) {
  const ok =
    data?.version === 1 &&
    data.sessionId === sessionId &&
    Number.isInteger(data.index) &&
    data.index >= 0 &&
    typeof data.completed === "boolean" &&
    (source === "journey" || ["guided", "independent", "retest"].includes(data.kind));
  if (!ok) throw Error("invalid_response");
  const lesson = source === "journey" ? data.lesson : null;
  // A teaching scene: the server sends only the one frame the child is on now.
  const scene =
    source === "journey" &&
    data.scene &&
    ["lesson", "another-way"].includes(data.scene.why) &&
    typeof data.scene.frame?.frameId === "string"
      ? { why: data.scene.why, step: data.scene.step ?? 0, frame: data.scene.frame }
      : null;
  // Stopped for today (here, on another phone or on the website): nothing to show, the child leaves.
  const stopped = source === "journey" && data.stopped === true && !data.completed;
  if (!data.completed && !stopped && !lesson && !scene && !data.current)
    throw Error("invalid_response");
  if (data.current && !["numeric", "fraction", "multiple_choice"].includes(data.current.type))
    throw Error("invalid_response");
  return {
    source,
    sessionId,
    skillId: data.skillId ?? null,
    skillName: data.skillName ?? null,
    showsDraft: !!data.showsDraft,
    index: data.index,
    completed: data.completed,
    xpEarned: Number.isInteger(data.xpEarned) ? data.xpEarned : 0,
    lesson: lesson && Array.isArray(lesson.steps) ? lesson : null,
    scene,
    lessonExplanation: source === "journey" ? data.lessonExplanation : null,
    current: data.current ?? null,
    mode: source === "journey" ? (data.mode ?? null) : null,
    // Right or wrong after each question: journeys say so per question; planned steps only in
    // "practise with hints" and "practise on my own" (a re-check finds out, it does not mark).
    feedback: source === "journey" ? !!data.feedback : data.kind !== "retest",
    example: source === "journey" ? (data.example ?? null) : null,
    help: data.help ?? null,
    extra: !!data.extra,
    answered: Number.isInteger(data.answered) ? data.answered : 0,
    end: source === "journey" ? (data.end ?? null) : null,
    // A finished step: the website's own last words (an older server sends none).
    said:
      source === "step" && typeof data.end?.title === "string" && Array.isArray(data.end.lines)
        ? data.end
        : null,
    // Closing is the child's choice to stop for today (the server says when that applies).
    canStop: source === "journey" && data.canStop === true,
    stopped,
  };
}

/**
 * The child closes a sitting. Where the server says it can be stopped, closing stops it for today,
 * as on the website; otherwise the child just leaves. If it can no longer be stopped (just
 * finished, or changed), that is not an error: the child leaves. Other errors reach the screen.
 */
async function leaveSitting(view, stop) {
  if (!view?.canStop) return;
  try {
    await stop();
  } catch (e) {
    if (!["not_available", "not_found"].includes(e.message)) throw e;
  }
}

module.exports = {
  journeyCard,
  stepCard,
  topicWork,
  offeredStep,
  leaveSitting,
  launchOk,
  tutorNext,
  tutorWords,
  dayText,
  endLines,
  endTitle,
  notYetToday,
  sessionView,
  WORDS,
};

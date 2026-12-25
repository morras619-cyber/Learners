/**
 * The words of the parent area on the phone (LE8.25, LE8.33): [English, Afrikaans]. They are the
 * website's own words, part by part: `progress` is progress-words.ts, `overview` overview-words.ts,
 * `filter` filter-words.ts, `period` period-words.ts, `box` page-words.tsx and `parent`
 * src/i18n/parent/. A website test (src/i18n/parent/phone-words.test.ts) fails when they differ.
 *
 * Only `own` is new: what a phone screen needs and a web page does not. DRAFT, like the rest: for
 * the founder and a first-language Afrikaans reader (open question 431).
 */
const OWN_EN = {
  prototype: "Prototype - content not yet teacher-reviewed",
  sample: "Sample family. Nothing here is a real child.",
  title: "For parents",
  back: "Back",
  close: "Close",
  otherLanguage: "Wys in Afrikaans",
  choose: "Choose",
  chosen: "chosen",
  loading: "Loading...",
  failed: "We could not open this page. Nothing is wrong with your child's work.",
  retry: "Try again",
  locked: "Locked after too many wrong PINs. Wait 15 minutes, or set a new PIN on the website.",
  practised: "What was practised",
  help: "How you can help",
  helpNone: "There is no teaching in steps to show now.",
  onWebsite:
    "To check these answers, or to change a test or the study plan, open Wraggies on the website.",
  addOnWebsite: "To add or change something, open the calendar on the website.",
};
const OWN_AF = {
  prototype: "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
  sample: "Voorbeeldgesin. Niks hier is 'n regte kind nie.",
  title: "Vir ouers",
  back: "Terug",
  close: "Maak toe",
  otherLanguage: "Show in English",
  choose: "Kies",
  chosen: "gekies",
  loading: "Laai tans...",
  failed: "Ons kon nie hierdie bladsy oopmaak nie. Daar is niks verkeerd met u kind se werk nie.",
  retry: "Probeer weer",
  locked: "Gesluit ná te veel verkeerde PIN's. Wag 15 minute, of stel 'n nuwe PIN op die webwerf.",
  practised: "Wat geoefen is",
  help: "Hoe u kan help",
  helpNone: "Daar is nou geen onderrig in stappe om te wys nie.",
  onWebsite:
    "Om hierdie antwoorde na te gaan, of 'n toets of die studieplan te verander, maak Wraggies op die webwerf oop.",
  addOnWebsite: "Om iets by te voeg of te verander, maak die kalender op die webwerf oop.",
};

const s = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const KIND = { test: "toets", exam: "eksamen" };
const WORDS = [
  {
    progress: {
      title: "How it is going",
      weekTitle: "One week",
      subjects: "By subject",
      group: {
        alone: "Can do alone",
        learning: "Getting there",
        needs: "Needs more teaching",
        unknown: "We don't know yet",
      },
      groupMeans: {
        alone: (n) => `${n} has shown this without help, more than once.`,
        learning: (n) => `${n} is learning this, but cannot yet do all of it alone.`,
        needs: () =>
          "Several answers on this were not right yet, so it needs more teaching. That is normal.",
        unknown: () => "There are too few answers to say. This is not a problem.",
      },
      nothingYet: (n) =>
        `There is nothing to show yet. When ${n} has done a few activities, we can start to tell you more.`,
      noItems: "Too early to say anything about a topic here.",
      counted: "topics and skills practised so far",
      practisedOnly:
        "Only what your child has practised is shown. It is not a school mark, and not the whole year's work.",
      answers: "Answers",
      alone: "Alone",
      helped: "With help",
      right: (right, of) => (of === 0 ? "no answers yet" : `${right} of ${of} right`),
      key: { right: "right", notYet: "not right yet" },
      answersNote:
        "Alone: a first try, with no help, on a question that was new. With help: everything else, such as after a hint, after a lesson that day, or a question seen before. Only answers alone can show what your child can do alone. The questions differ, so these numbers are not a mark.",
      improvedTitle: "What improved",
      improved: (n, x, day, level) =>
        level === "remembers_it"
          ? `${x}: ${n} still remembered it at a later check (${day}).`
          : `${x}: ${n} can now do this alone (seen on ${day}). Before that, not yet.`,
      improvedNone: "It is too early to say what has improved.",
      improvedNoneWeek: "We cannot say from this week alone what has improved.",
      taughtTitle: "What was taught, and how it went",
      taughtNone: "No lessons to report yet.",
      taught: (x, day) => `${x}: a lesson on ${day}.`,
      before: "Alone, before the lesson:",
      after: "Alone, on another day after it:",
      verdict: {
        improved_after_teaching: (n) => `${n} did better alone after the lesson.`,
        not_improved_yet: () => "Not there yet. It may need another lesson.",
        not_checked_another_day: (n) =>
          `We have not yet seen enough answers from ${n} alone on another day, so we cannot say how it went.`,
        no_gap_before: () =>
          "Going well. We had not seen a difficulty before the lesson, so we cannot say it improved.",
      },
      laterGood: "Still right at a later check.",
      whole: "See everything Wraggies knows",
      nextTitle: "What Wraggies is doing next",
      offer: {
        resume: (n, x) => `Next, ${n} can carry on with ${x}.`,
        diagnose: (n, x) =>
          `Next, Wraggies will offer a few questions to see where ${n} is with ${x}.`,
        teach: (_n, x) => `Next, Wraggies will offer a short lesson on ${x}.`,
        independent_check: (n, x) => `Next, Wraggies will let ${n} try ${x} alone.`,
        retention_check: (n, x) =>
          `Next, Wraggies will offer a short check: does ${n} still know ${x}?`,
        transfer_check: (n, x) =>
          `Next, Wraggies will let ${n} use ${x} in a new kind of question.`,
        practice: (_n, x) => `Next, Wraggies will offer practice on ${x}.`,
        test_preparation: (_n, x, day) =>
          `Next, Wraggies will offer practice on ${x}${day ? ` for the test on ${day}` : ""}.`,
        explore: (_n, x) => `Next, Wraggies will offer something new to explore: ${x}.`,
      },
      choice: (n) => `${n} chooses whether to do it, or something else.`,
      none: {
        first_login: (n) => `Next, ${n} can choose any subject to begin.`,
        completed: () => "Everything we planned is done for now.",
        nothing_due: (n) => `Nothing is due now. ${n} can choose any subject.`,
        safeguard_rest: () =>
          "One skill is resting for now, so it is not offered. Everything else is open.",
        holiday: (n) => `It is a holiday, so nothing is planned. ${n} can still choose anything.`,
      },
      noneOther: (n) => `We have no suggestion now. ${n} can choose any subject.`,
      off: (n) =>
        `You have switched daily suggestions off, so Wraggies suggests nothing. ${n} chooses.`,
      unavailable: "We cannot show the next step now. Please look again later.",
      youTitle: "What you can do",
      you: {
        asked: (_n, x) =>
          `Please help a little with this: ${x}. We explain what to do. There is no rush.`,
        askedLink: "See how you can help",
        check: (n, count) =>
          `${s(count, "written answer", "written answers")} from ${n} can only be checked by you.`,
        checkLink: "Check the answers",
        together: (n, x) =>
          `If you like, ask ${n} to show you one example of this and talk about it: ${x}. A few minutes is enough.`,
        chat: (n) => `If you like, ask ${n} to tell you about something new they learnt.`,
        nothing: "You do not need to do anything now.",
      },
      week: {
        of: (from, to) => `${from} to ${to}`,
        link: "See the week",
        all: "See how it is going overall",
        before: "The week before",
        after: "The next week",
        nothing: (n) => `There is nothing of ${n} to show for this week. A break is fine.`,
        did: "Topics practised",
        context: (sessions, minutes) =>
          `${s(sessions, "session", "sessions")}, about ${s(minutes, "minute", "minutes")}. Time spent is not the same as learning.`,
        taughtNone: "No lessons this week.",
      },
      how: "What do these words mean?",
      open: (n) => `How ${n} is getting on`,
    },
    overview: {
      chart: "Improvement",
      steps: { before: "Not yet", now: "Alone", later: "Still knows it" },
      noChange: "Not enough to show a change yet",
      overTimeTitle: "Why is there no line over time?",
      overTime:
        "The questions differ from week to week and from test to test, so a line could show a change that is not real. We will draw one when results can be compared fairly.",
      tests: "Practice tests, done alone",
      mark: (n, of) => `${n} of ${of}`,
      testSays: (day, n, of) => `Practice test on ${day}: ${n} of ${of} marks`,
      different: "Each test has different questions.",
      waiting: (n) =>
        n === 1
          ? "1 more test shows here once you have checked the written answers."
          : `${n} more tests show here once you have checked the written answers.`,
      allTests: "See all practice tests",
      skills: "Skills that got better",
      now: "Where things stand now",
      counted: (n) => (n === 1 ? "1 topic or skill practised" : `${n} topics and skills practised`),
      more: (n) => `+${n} more`,
      few: "Too few answers to say. This is not a problem.",
      child: "Child",
      children: "Your children",
      grade: (g) => `Grade ${g}`,
      coming: "Coming up",
      test: (day) => `Test on ${day}`,
      exam: (day) => `Exam on ${day}`,
      ready: (n, of) => `${n} of ${of} topics ready`,
      noTopics: "No topics chosen yet",
      detail: "Topics, answers and lessons",
      back: "Back to the overview",
    },
    filter: {
      show: "Choose what to see",
      subject: "Subject",
      allSubjects: "All subjects",
      period: "Period",
      periods: { all: "Everything so far", month: "This month", week: "This week" },
      now: "Only topics practised in this period. The labels are about now, from all the work so far.",
      nothing: (n) => `No practice answers of ${n} to show for this period. A break is fine.`,
      improvedNone: "Nothing to report for this choice. That does not mean nothing was learnt.",
      taughtNone: "No lessons to report for this choice.",
      taughtElsewhere:
        "Lessons in steps that are finished are not shown for a period. Choose “Everything so far” to see them.",
    },
    period: {
      month: {
        title: "One month",
        link: "See the month",
        before: "The month before",
        after: "The next month",
        nothing: (n) => `There is nothing of ${n} to show for this month. A break is fine.`,
        improvedNone: "Nothing new to report this month. That does not mean nothing was learnt.",
        taughtNone: "No lessons this month.",
      },
      games: (n, count) =>
        `${n} finished ${count === 1 ? "1 Pizza Shop game" : `${count} Pizza Shop games`}. We count it as play, not as proof of learning.`,
      tests: (n, count) =>
        `${n} finished ${count === 1 ? "1 practice test" : `${count} practice tests`}.`,
      testsLink: "See the practice tests",
      taught: (count) =>
        `Wraggies taught in ${count === 1 ? "1 session" : `${count} sessions`} here.`,
      taughtElsewhere:
        "How that teaching is going is on “See how it is going overall”, because it is told as one story, not per week or month.",
      soFar: (done, of, grade) =>
        `Practised so far: ${done} of the ${of} topics Wraggies has for Grade ${grade}. This counts what was practised, not what your child understands.`,
    },
    box: {
      wordingNote: null,
      journey: {
        heading: (episode, what) =>
          `${episode > 1 ? `Teaching again (time ${episode})` : "Teaching"}: ${what}`,
        label: {
          Learning: "Learning",
          Practising: "Practising",
          Checking: "Checking",
          Waiting: "Waiting",
          "Going over it": "Going over it",
          Finished: "Finished",
          "Stopped early": "Stopped early",
        },
        next: "Next:",
        askedTitle: "Please help with this",
        tryTogether: "Try together:",
        askedTeacher: "If it keeps being hard, a chat with the teacher can help.",
        nothingToDo: "Nothing for you to do now.",
        timeline: "What has happened so far",
      },
    },
    parent: {
      grade: (n) => `Grade ${n}`,
      today: "Today",
      yesterday: "Yesterday",
      tomorrow: "Tomorrow",
      inDays: (n) => `In ${n} days`,
      kinds: {
        test: "Test",
        exam: "Exam",
        project: "Project or assignment",
        homework: "Homework",
        sport: "Sport",
        school_event: "School event",
        other: "Other",
      },
      home: {
        comingTests: "Coming tests",
        children: "Your children",
        noChildren: "No children added yet.",
        lastActive: "Last active",
        notYet: "Has not practised yet",
        calendar: "Calendar",
        noReminders: "No reminders for the coming days.",
        openCalendar: "Open the calendar",
      },
      calendar: {
        title: "Calendar",
        reminders: "Reminders",
        nextWeeks: (n) => `Next ${n} weeks`,
        nothing: "Nothing on the calendar.",
        show12: "Show the next 12 weeks",
        upTo: (day) => `Up to ${day}.`,
        done: "Done",
        topicsChosen: (n, chosen) => `${s(n, "topic", "topics")}${chosen ? " you chose" : ""}`,
        topicsUnknown: "topics not known yet",
        everyWeek: "every week",
      },
      ready: {
        title: "Ready for the test?",
        words: {
          ready: "Ready",
          nearly: "Nearly there",
          needs_work: "Needs more work",
          not_started: "Not started yet",
          too_early: "Too early to tell",
        },
        isToday: (n, kind) => `${n}: the ${kind} is today`,
        readyFor: (n, when) => `${n}: ready for ${when}?`,
        noTopics: "No topics ticked for this test yet.",
        book: "Revise from the school book",
        count: (ready, of) => `${ready} of ${of} ${of === 1 ? "topic" : "topics"} ready`,
        check: "Where are we? check",
        rehearsal: "Dress rehearsal",
        marks: (got, of, waiting) =>
          `${got} out of ${of}${waiting > 0 ? ` (${waiting} still to check)` : ""}`,
        metBefore: (marks, n) =>
          `${marks} of the dress rehearsal marks ${marks === 1 ? "was" : "were"} on questions ${n} had seen before. They count in the mark, but not towards "Ready".`,
        short: "There are not enough study days left for every topic.",
        over: "This test is over. Good luck with the results!",
        meaning: "What the words mean",
        means: {
          ready:
            ": practised in at least two sessions and going well, or most marks right on this topic in the dress rehearsal.",
          nearly: ": practised in at least two sessions and still building up.",
          needs_work: ": mistakes over at least two sessions, so the plan gives it more time.",
          too_early: ": only one session so far. We never judge a topic from one session.",
        },
        tooEarlyHome: ": not enough work yet to say. We never judge a topic from one session.",
      },
      help: {
        title: "Help tonight (about 5 minutes)",
        topic: "Topic:",
        ask: "Ask at supper",
        choices: (c) => `Choices: ${c}`,
        show: "Show the answer",
        watch: "Watch out for",
        own: (n) => `A mix-up ${n} has made more than once:`,
        national: (n) =>
          `Many South African learners find this hard (national tests, not about ${n}):`,
        note: 'No need to teach: ask, listen, and if neither of you is sure, say "let\'s look it up together" in the school book.',
      },
      tests: {
        title: "Practice tests",
        introCentre: (n) =>
          `Practice tests ${n} took in the Exam Centre, or before a test or exam on the calendar. They are kept apart from everyday practice and do not change ${n}'s progress. They are kept until you delete them.`,
        noneCentre: (n) =>
          `No practice tests yet. ${n} can start one in the Exam Centre, or from a test or exam on their calendar, on topics with questions in the app.`,
        quick: "Quick check: ",
        marks: (got, of) => `${got} out of ${of} marks`,
        notFinished: (n, of) => `Not finished (${n} of ${of} answered)`,
        toCheck: (n) => `${s(n, "answer", "answers")} to check`,
      },
      report: {
        title: "Practice test result",
        shaped: (x) => ` · shaped like: ${x}`,
        notFinished: (n, of) => `Not finished: ${n} of ${of} answered`,
        waiting: (n, marks) =>
          `${n === 1 ? "1 written answer is waiting for you to check" : `${n} written answers are waiting for you to check`} (worth ${marks} marks, not counted yet).`,
        taken: (n, about) => `Time taken: ${s(n, "minute", "minutes")} (suggested about ${about}).`,
        suggested: (about) => `Suggested time: about ${about} minutes.`,
        guide:
          "The app marks an answer by itself only when it is certain. Written answers it cannot be sure of are for you to check with the marking guide. The test is a guide, not the school's mark, and one test is not enough to say a topic is hard.",
        metBefore: (k, n) =>
          `${k} of these questions ${k === 1 ? "was" : "were"} not new to ${n}. A test asks new questions first and uses earlier ones when there are not enough. A right answer to a question seen before may only show that ${n} remembers it.`,
        perTopic: "Marks per topic",
        notAnswered: (n) => ` (${n} not answered)`,
        toCheck: "To check",
        question: (n) => `Question ${n}`,
        next: "What to work on next",
        nextNote: (n) =>
          `These topics had fewer than about 6 in 10 right. The study plan already gives more time to topics ${n} finds hard in everyday practice.`,
        mistakes: "Kinds of mistakes",
        times: (n) => ` (${n} times)`,
        notIn: "Not in this practice test",
        onPaper: "The school test also has parts done on paper:",
        noQuestions:
          "These ticked topics have no questions in the app yet (revise from the school book):",
        every: "Every answer",
        answer: (n) => `${n}'s answer:`,
        right: "right",
        rightAnswer: (x) => `right answer: ${x}`,
        all: (n) => `All of ${n}'s practice tests`,
        wroteOnPaper: (n) => `${n} wrote this on paper. Look at the page while you mark.`,
        waitingFor: (marks) => `Waiting for you to check (${s(marks, "mark", "marks")}).`,
        outOf: (got, of) => `${got} out of ${of}`,
        byYou: "(checked by you)",
        byApp: "(marked by the app)",
        slip: "This looks like a spelling slip of",
        slipCounts: "This question tests spelling, so school memos would not give the mark.",
        slipFine:
          "School memos do not take marks off for spelling in reading and content questions, unless the spelling changes the meaning.",
        memo: "Marking guide (draft, not yet checked by a teacher)",
        good: "A good answer:",
        also: "Also right:",
        reason:
          "As in school memos: the marks for the reason count only if the first point is right.",
      },
    },
    own: OWN_EN,
  },
  {
    progress: {
      title: "Hoe dit gaan",
      weekTitle: "Een week",
      subjects: "Per vak",
      group: {
        alone: "Kan dit alleen doen",
        learning: "Op pad",
        needs: "Het nog onderrig nodig",
        unknown: "Ons weet nog nie",
      },
      groupMeans: {
        alone: (n) => `${n} het dit al meer as een keer sonder hulp gewys.`,
        learning: (n) => `${n} leer dit nou, maar kan nog nie alles alleen doen nie.`,
        needs: () =>
          "Verskeie antwoorde hieroor was nog nie reg nie, so dit het nog onderrig nodig. Dit is normaal.",
        unknown: () => "Daar is te min antwoorde om iets te sê. Dit is nie 'n probleem nie.",
      },
      nothingYet: (n) =>
        `Daar is nog niks om te wys nie. Wanneer ${n} 'n paar aktiwiteite gedoen het, kan ons u meer begin vertel.`,
      noItems: "Nog te vroeg om iets oor 'n onderwerp hier te sê.",
      counted: "onderwerpe en vaardighede tot dusver geoefen",
      practisedOnly:
        "Net wat u kind geoefen het, word gewys. Dit is nie 'n skoolpunt nie, en ook nie die hele jaar se werk nie.",
      answers: "Antwoorde",
      alone: "Alleen",
      helped: "Met hulp",
      right: (right, of) => (of === 0 ? "nog geen antwoorde nie" : `${right} van ${of} reg`),
      key: { right: "reg", notYet: "nog nie reg nie" },
      answersNote:
        "Alleen: 'n eerste probeerslag, sonder hulp, op 'n vraag wat nuut was. Met hulp: alles anders, soos ná 'n wenk, ná 'n les daardie dag, of 'n vraag wat al gesien is. Net antwoorde alleen kan wys wat u kind alleen kan doen. Die vrae verskil, so hierdie getalle is nie 'n punt nie.",
      improvedTitle: "Wat verbeter het",
      improved: (n, x, day, level) =>
        level === "remembers_it"
          ? `${x}: ${n} het dit met 'n latere toets steeds onthou (${day}).`
          : `${x}: ${n} kan dit nou alleen doen (gesien op ${day}). Voor dit nog nie.`,
      improvedNone: "Dit is nog te vroeg om te sê wat verbeter het.",
      improvedNoneWeek: "Ons kan nie net uit hierdie week sê wat verbeter het nie.",
      taughtTitle: "Wat ons geleer het, en hoe dit gegaan het",
      taughtNone: "Nog geen lesse om van te vertel nie.",
      taught: (x, day) => `${x}: 'n les op ${day}.`,
      before: "Alleen, voor die les:",
      after: "Alleen, op 'n ander dag daarna:",
      verdict: {
        improved_after_teaching: (n) => `${n} het ná die les beter alleen gevaar.`,
        not_improved_yet: () => "Nog nie daar nie. Dit het dalk nog 'n les nodig.",
        not_checked_another_day: (n) =>
          `Ons het nog nie genoeg antwoorde van ${n} alleen op 'n ander dag gesien nie, so ons kan nie sê hoe dit gegaan het nie.`,
        no_gap_before: () =>
          "Dit gaan goed. Ons het nie voor die les 'n probleem gesien nie, so ons kan nie sê dit het verbeter nie.",
      },
      laterGood: "Steeds reg met 'n latere toets.",
      whole: "Sien alles wat Wraggies weet",
      nextTitle: "Wat Wraggies volgende doen",
      offer: {
        resume: (n, x) => `Volgende kan ${n} aangaan met ${x}.`,
        diagnose: (n, x) =>
          `Volgende bied Wraggies 'n paar vrae aan om te sien waar ${n} nou is met ${x}.`,
        teach: (_n, x) => `Volgende bied Wraggies 'n kort les aan oor ${x}.`,
        independent_check: (n, x) => `Volgende laat Wraggies ${n} alleen probeer met ${x}.`,
        retention_check: (n, x) =>
          `Volgende bied Wraggies 'n kort toets aan: weet ${n} dit nog? ${x}.`,
        transfer_check: (n, x) =>
          `Volgende laat Wraggies ${n} dit in 'n nuwe soort vraag gebruik: ${x}.`,
        practice: (_n, x) => `Volgende bied Wraggies oefening aan met ${x}.`,
        test_preparation: (_n, x, day) =>
          `Volgende bied Wraggies oefening aan met ${x}${day ? ` vir die toets op ${day}` : ""}.`,
        explore: (_n, x) => `Volgende bied Wraggies iets nuuts aan om te verken: ${x}.`,
      },
      choice: (n) => `${n} kies self of hulle dit wil doen, of iets anders.`,
      none: {
        first_login: (n) => `Volgende kan ${n} enige vak kies om mee te begin.`,
        completed: () => "Alles wat ons beplan het, is vir eers klaar.",
        nothing_due: (n) => `Niks wag nou nie. ${n} kan enige vak kies.`,
        safeguard_rest: () =>
          "Een vaardigheid rus vir eers, so ons bied dit nie nou aan nie. Alles anders is oop.",
        holiday: (n) => `Dit is vakansie, so niks is beplan nie. ${n} kan steeds enigiets kies.`,
      },
      noneOther: (n) => `Ons het nie nou 'n voorstel nie. ${n} kan enige vak kies.`,
      off: (n) =>
        `U het daaglikse voorstelle afgeskakel, so Wraggies stel niks voor nie. ${n} kies self.`,
      unavailable: "Ons kan nie nou die volgende stap wys nie. Kyk asseblief later weer.",
      youTitle: "Wat u kan doen",
      you: {
        asked: (_n, x) =>
          `Help asseblief 'n bietjie hiermee: ${x}. Ons verduidelik wat om te doen. Daar is geen haas nie.`,
        askedLink: "Sien hoe u kan help",
        check: (n, count) =>
          `Net u kan ${s(count, "geskrewe antwoord", "geskrewe antwoorde")} van ${n} nagaan.`,
        checkLink: "Gaan die antwoorde na",
        together: (n, x) =>
          `As u wil, vra ${n} om u een voorbeeld hiervan te wys en gesels daaroor: ${x}. 'n Paar minute is genoeg.`,
        chat: (n) => `As u wil, vra ${n} om u te vertel van iets nuuts wat hulle geleer het.`,
        nothing: "U hoef nou niks te doen nie.",
      },
      week: {
        of: (from, to) => `${from} tot ${to}`,
        link: "Sien die week",
        all: "Sien hoe dit oor die algemeen gaan",
        before: "Die week voor dit",
        after: "Die volgende week",
        nothing: (n) =>
          `Daar is niks van ${n} om vir hierdie week te wys nie. 'n Blaaskans is reg.`,
        did: "Onderwerpe geoefen",
        context: (sessions, minutes) =>
          `${s(sessions, "sessie", "sessies")}, omtrent ${s(minutes, "minuut", "minute")}. Tyd is nie dieselfde as leer nie.`,
        taughtNone: "Geen lesse hierdie week nie.",
      },
      how: "Wat beteken hierdie woorde?",
      open: (n) => `Hoe dit met ${n} gaan`,
    },
    overview: {
      chart: "Verbetering",
      steps: { before: "Nog nie", now: "Alleen", later: "Weet dit nog" },
      noChange: "Nog nie genoeg om 'n verandering te wys nie",
      overTimeTitle: "Hoekom is daar geen lyn oor tyd nie?",
      overTime:
        "Die vrae verskil van week tot week en van toets tot toets, en so 'n lyn kan 'n verandering wys wat nie werklik is nie. Ons sal een teken wanneer resultate billik vergelyk kan word.",
      tests: "Oefentoetse, alleen gedoen",
      mark: (n, of) => `${n} van ${of}`,
      testSays: (day, n, of) => `Oefentoets op ${day}: ${n} van ${of} punte`,
      different: "Elke toets het ander vrae.",
      waiting: (n) =>
        n === 1
          ? "Nog 1 toets wys hier sodra u die geskrewe antwoorde nagegaan het."
          : `Nog ${n} toetse wys hier sodra u die geskrewe antwoorde nagegaan het.`,
      allTests: "Sien al die oefentoetse",
      skills: "Vaardighede wat beter gaan",
      now: "Hoe dit nou staan",
      counted: (n) =>
        n === 1 ? "1 onderwerp of vaardigheid geoefen" : `${n} onderwerpe en vaardighede geoefen`,
      more: (n) => `+${n} meer`,
      few: "Te min antwoorde om iets te sê. Dit is nie 'n probleem nie.",
      child: "Kind",
      children: "U kinders",
      grade: (g) => `Graad ${g}`,
      coming: "Kom binnekort",
      test: (day) => `Toets op ${day}`,
      exam: (day) => `Eksamen op ${day}`,
      ready: (n, of) => `${n} van ${of} onderwerpe gereed`,
      noTopics: "Nog geen onderwerpe gekies nie",
      detail: "Onderwerpe, antwoorde en lesse",
      back: "Terug na die oorsig",
    },
    filter: {
      show: "Kies wat u wil sien",
      subject: "Vak",
      allSubjects: "Alle vakke",
      period: "Tydperk",
      periods: { all: "Alles tot dusver", month: "Hierdie maand", week: "Hierdie week" },
      now: "Net onderwerpe wat in hierdie tydperk geoefen is. Die etikette is oor nou, uit al die werk tot dusver.",
      nothing: (n) =>
        `Geen oefenantwoorde van ${n} om vir hierdie tydperk te wys nie. 'n Blaaskans is reg.`,
      improvedNone:
        "Niks om vir hierdie keuse te vertel nie. Dit beteken nie dat niks geleer is nie.",
      taughtNone: "Geen lesse om van te vertel vir hierdie keuse nie.",
      taughtElsewhere:
        "Lesse in stappe wat klaar is, word nie vir 'n tydperk gewys nie. Kies “Alles tot dusver” om hulle te sien.",
    },
    period: {
      month: {
        title: "Een maand",
        link: "Sien die maand",
        before: "Die maand voor dit",
        after: "Die volgende maand",
        nothing: (n) =>
          `Daar is niks van ${n} om vir hierdie maand te wys nie. 'n Blaaskans is reg.`,
        improvedNone:
          "Niks nuuts om hierdie maand te vertel nie. Dit beteken nie dat niks geleer is nie.",
        taughtNone: "Geen lesse hierdie maand nie.",
      },
      games: (n, count) =>
        `${n} het ${count === 1 ? "1 Pizzawinkel-speletjie" : `${count} Pizzawinkel-speletjies`} klaargemaak. Ons tel dit as speel, nie as bewys van leer nie.`,
      tests: (n, count) =>
        `${n} het ${count === 1 ? "1 oefentoets" : `${count} oefentoetse`} klaargemaak.`,
      testsLink: "Sien die oefentoetse",
      taught: (count) =>
        `Wraggies het in ${count === 1 ? "1 sessie" : `${count} sessies`} hier onderrig gegee.`,
      taughtElsewhere:
        "Hoe daardie onderrig gaan, staan by “Sien hoe dit oor die algemeen gaan”, want dit word as een storie vertel, nie per week of maand nie.",
      soFar: (done, of, grade) =>
        `Tot dusver geoefen: ${done} van die ${of} onderwerpe wat Wraggies vir Graad ${grade} het. Dit tel wat geoefen is, nie wat u kind verstaan nie.`,
    },
    box: {
      wordingNote:
        "Konsep: 'n eerstetaalspreker moet die Afrikaans op hierdie bladsy nog nagaan. Die feite en getalle is dieselfde as op die Engelse bladsy.",
      journey: {
        heading: (episode, what) =>
          `${episode > 1 ? `Ons werk weer hieraan (keer ${episode})` : "Ons werk hieraan"}: ${what}`,
        label: {
          Learning: "Leer",
          Practising: "Oefen",
          Checking: "Toets",
          Waiting: "Wag",
          "Going over it": "Gaan dit weer deur",
          Finished: "Klaar",
          "Stopped early": "Vroeg gestop",
        },
        next: "Volgende:",
        askedTitle: "Help asseblief hiermee",
        tryTogether: "Probeer saam:",
        askedTeacher: "As dit moeilik bly, kan 'n gesprek met die onderwyser help.",
        nothingToDo: "U hoef nou niks te doen nie.",
        timeline: "Wat tot dusver gebeur het",
      },
    },
    parent: {
      grade: (n) => `Graad ${n}`,
      today: "Vandag",
      yesterday: "Gister",
      tomorrow: "Môre",
      inDays: (n) => `Oor ${n} dae`,
      kinds: {
        test: "Toets",
        exam: "Eksamen",
        project: "Projek of werkopdrag",
        homework: "Huiswerk",
        sport: "Sport",
        school_event: "Skoolgeleentheid",
        other: "Ander",
      },
      home: {
        comingTests: "Toetse wat kom",
        children: "U kinders",
        noChildren: "Nog geen kinders bygevoeg nie.",
        lastActive: "Laas besig",
        notYet: "Het nog nie geoefen nie",
        calendar: "Kalender",
        noReminders: "Geen herinnerings vir die volgende paar dae nie.",
        openCalendar: "Maak die kalender oop",
      },
      calendar: {
        title: "Kalender",
        reminders: "Herinnerings",
        nextWeeks: (n) => `Volgende ${n} weke`,
        nothing: "Niks op die kalender nie.",
        show12: "Wys die volgende 12 weke",
        upTo: (day) => `Tot ${day}.`,
        done: "Klaar",
        topicsChosen: (n, chosen) =>
          `${s(n, "onderwerp", "onderwerpe")}${chosen ? " wat u gekies het" : ""}`,
        topicsUnknown: "onderwerpe nog nie bekend nie",
        everyWeek: "elke week",
      },
      ready: {
        title: "Gereed vir die toets?",
        words: {
          ready: "Gereed",
          nearly: "Amper daar",
          needs_work: "Het nog werk nodig",
          not_started: "Nog nie begin nie",
          too_early: "Nog te vroeg om te sê",
        },
        isToday: (n, kind) => `${n}: die ${KIND[kind]} is vandag`,
        readyFor: (n, when) => `${n}: gereed vir ${when}?`,
        noTopics: "Nog geen onderwerpe vir hierdie toets gemerk nie.",
        book: "Hersien uit die skoolboek",
        count: (ready, of) => `${ready} van ${of} ${of === 1 ? "onderwerp" : "onderwerpe"} gereed`,
        check: "Waar staan ons?-toets",
        rehearsal: "Kleedrepetisie",
        marks: (got, of, waiting) =>
          `${got} uit ${of}${waiting > 0 ? ` (${waiting} moet nog nagegaan word)` : ""}`,
        metBefore: (marks, n) =>
          `${s(marks, "punt", "punte")} van die kleedrepetisie was vir vrae wat ${n} al vantevore gesien het. Dit tel in die punt, maar nie vir "Gereed" nie.`,
        short: "Daar is nie genoeg studiedae oor vir elke onderwerp nie.",
        over: "Hierdie toets is verby. Sterkte met die uitslag!",
        meaning: "Wat die woorde beteken",
        means: {
          ready:
            ": in ten minste twee sessies geoefen en dit gaan goed, of die meeste punte vir hierdie onderwerp reg in die kleedrepetisie.",
          nearly: ": in ten minste twee sessies geoefen en bou nog op.",
          needs_work: ": foute oor ten minste twee sessies, so die plan gee dit meer tyd.",
          too_early:
            ": net een sessie tot dusver. Ons oordeel nooit 'n onderwerp op een sessie nie.",
        },
        tooEarlyHome:
          ": nog nie genoeg werk om te sê nie. Ons oordeel nooit 'n onderwerp op een sessie nie.",
      },
      help: {
        title: "Help vanaand (omtrent 5 minute)",
        topic: "Onderwerp:",
        ask: "Vra by aandete",
        choices: (c) => `Keuses: ${c}`,
        show: "Wys die antwoord",
        watch: "Let op vir",
        own: (n) => `'n Verwarring wat ${n} al meer as een keer gehad het:`,
        national: (n) =>
          `Baie Suid-Afrikaanse leerders vind dit moeilik (nasionale toetse, nie oor ${n} nie):`,
        note: 'U hoef nie les te gee nie: vra, luister, en as nie een van julle seker is nie, sê "kom ons soek dit saam op" in die skoolboek.',
      },
      tests: {
        title: "Oefentoetse",
        introCentre: (n) =>
          `Oefentoetse wat ${n} in die Eksamensentrum gedoen het, of voor 'n toets of eksamen op die kalender. Dit word apart gehou van gewone oefening en verander nie ${n} se vordering nie. Dit bly hier totdat u dit uitvee.`,
        noneCentre: (n) =>
          `Nog geen oefentoetse nie. ${n} kan een in die Eksamensentrum begin, of by 'n toets of eksamen op hul kalender, oor onderwerpe met vrae in die toep.`,
        quick: "Vinnige toets: ",
        marks: (got, of) => `${got} uit ${of} punte`,
        notFinished: (n, of) => `Nie klaar nie (${n} van ${of} beantwoord)`,
        toCheck: (n) => `${s(n, "antwoord", "antwoorde")} om na te gaan`,
      },
      report: {
        title: "Oefentoetsuitslag",
        shaped: (x) => ` · in die vorm van: ${x}`,
        notFinished: (n, of) => `Nie klaar nie: ${n} van ${of} beantwoord`,
        waiting: (n, marks) =>
          `${n === 1 ? "1 geskrewe antwoord wag dat u dit nagaan" : `${n} geskrewe antwoorde wag dat u dit nagaan`} (${s(marks, "punt", "punte")} werd, nog nie getel nie).`,
        taken: (n, about) =>
          `Tyd gebruik: ${s(n, "minuut", "minute")} (voorgestel omtrent ${about}).`,
        suggested: (about) => `Voorgestelde tyd: omtrent ${about} minute.`,
        guide:
          "Die toep merk 'n antwoord self net wanneer dit seker is. Geskrewe antwoorde waaroor dit nie seker kan wees nie, moet u met die nasienriglyn nagaan. Die toets is 'n riglyn, nie die skool se punt nie, en een toets is nie genoeg om te sê 'n onderwerp is moeilik nie.",
        metBefore: (k, n) =>
          `${k} van hierdie vrae was nie vir ${n} nuut nie. 'n Toets vra eers nuwe vrae en gebruik vroeëre vrae wanneer daar nie genoeg is nie. 'n Regte antwoord op 'n vraag wat al gesien is, wys dalk net dat ${n} dit onthou.`,
        perTopic: "Punte per onderwerp",
        notAnswered: (n) => ` (${n} nie beantwoord nie)`,
        toCheck: "Om na te gaan",
        question: (n) => `Vraag ${n}`,
        next: "Waaraan om volgende te werk",
        nextNote: (n) =>
          `Hierdie onderwerpe het minder as omtrent 6 uit 10 reg gehad. Die studieplan gee reeds meer tyd aan onderwerpe wat ${n} in gewone oefening moeilik vind.`,
        mistakes: "Soorte foute",
        times: (n) => ` (${n} keer)`,
        notIn: "Nie in hierdie oefentoets nie",
        onPaper: "Die skooltoets het ook dele wat op papier gedoen word:",
        noQuestions:
          "Hierdie gemerkte onderwerpe het nog geen vrae in die toep nie (hersien uit die skoolboek):",
        every: "Elke antwoord",
        answer: (n) => `${n} se antwoord:`,
        right: "reg",
        rightAnswer: (x) => `regte antwoord: ${x}`,
        all: (n) => `Al ${n} se oefentoetse`,
        wroteOnPaper: (n) => `${n} het dit op papier geskryf. Kyk na die bladsy terwyl u merk.`,
        waitingFor: (marks) => `Wag dat u dit nagaan (${s(marks, "punt", "punte")}).`,
        outOf: (got, of) => `${got} uit ${of}`,
        byYou: "(deur u nagegaan)",
        byApp: "(deur die toep gemerk)",
        slip: "Dit lyk soos 'n spelfout van",
        slipCounts: "Hierdie vraag toets spelling, so skoolmemo's sou nie die punt gee nie.",
        slipFine:
          "Skoolmemo's trek nie punte af vir spelling in lees- en inhoudsvrae nie, tensy die spelling die betekenis verander.",
        memo: "Nasienriglyn (konsep, nog nie deur 'n onderwyser nagegaan nie; die punte is in Engels)",
        good: "'n Goeie antwoord:",
        also: "Ook reg:",
        reason: "Soos in skoolmemo's: die punte vir die rede tel net as die eerste punt reg is.",
      },
    },
    own: OWN_AF,
  },
];
module.exports = { WORDS };

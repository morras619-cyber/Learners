/**
 * The words of the parent's own pages in English (LE8.25). The Afrikaans (af.ts) has the same
 * parts; TypeScript checks it. The English is exactly what the pages said before there were two
 * languages. NOT here, on purpose: consent, legal and privacy words (what you agreed to, download
 * and delete). They stay in English until a lawyer and a language reviewer have worked on them.
 */
import type { EventKind } from "@/lib/calendar";
import type { Readiness } from "@/exams/readiness";

const s = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;

export const parentEn = {
  loading: "Loading...",
  language: "Language",
  englishOnly: null as string | null,
  backToAccount: "Back to your account",
  backToCalendar: "Back to the calendar",
  backToProgress: (n: string) => `Back to ${n}'s progress`,
  grade: (n: number) => `Grade ${n}`,
  term: (n: number) => `Term ${n}`,
  today: "Today",
  yesterday: "Yesterday",
  tomorrow: "Tomorrow",
  inDays: (n: number) => `In ${n} days`,
  kinds: {
    test: "Test",
    exam: "Exam",
    project: "Project or assignment",
    homework: "Homework",
    sport: "Sport",
    school_event: "School event",
    other: "Other",
  } satisfies Record<EventKind, string> as Record<EventKind, string>,

  home: {
    title: "Your account",
    notices: {
      child_added: "Child added.",
      child_updated: "Changes saved.",
      child_deleted: "The child's profile and all their data have been deleted.",
      device_removed: "Phone removed. Children can no longer log in on it.",
      grade_year_saved: "Thank you. The grade is saved.",
      grade_year_unchanged:
        "This was already answered, or the grade has changed since. Nothing was changed. You can check the grade on the child's edit page.",
      grade_year_finished: "Thank you. The profile stays as it is until you change or delete it.",
      grade_year_later:
        "We will ask again in about a week. You can also change the grade any time on the child's edit page.",
      grade_year_closed:
        "This question is no longer open. You can change a grade on the child's edit page.",
      grade_year_invalid: "Please choose a grade.",
    } as Record<string, string>,
    signedInAs: "Signed in as",
    admin: "Admin area: curriculum review",
    comingTests: "Coming tests",
    newYear: "New school year",
    children: "Your children",
    noChildren: "No children added yet.",
    progress: "Progress",
    locked: "Closed for a while after too many wrong PINs. You can open it now under Progress.",
    lastActive: "Last active",
    notYet: "Has not practised yet",
    sessions: "Sessions this week",
    time: "Time this week",
    topics: "Topics this week",
    weeks: "Weeks start on Monday. Times are South African.",
    add: "Add a child",
    calendar: "Calendar",
    noReminders: "No reminders for the coming days.",
    openCalendar: "Open the calendar",
    phones: "Children's phones and tablets",
    phonesHow:
      "Children log in on a phone or tablet you have linked. They tap their picture and type their PIN.",
    link: "Link a child's phone",
    linkHow:
      "Shows a one-time code (and a QR code) to type on your child's own phone. You do not log in on their phone.",
    setUp: "Set up this device for my children",
    setUpHow:
      "For one device shared by the family: it then shows all your children, and you are logged out here, so your child cannot open your account.",
    linked: "Linked",
    wasSetUp: "Set up",
    forNames: (names: string) => `For ${names || "nobody (child deleted)"}`,
    forAll: "For all your children",
    lastUsed: (day: string) => `Last used ${day}`,
    notUsed: "Not used yet",
    remove: "Remove",
    notifications: "Notifications on your phone",
    logOut: "Log out",
  },

  gradeYear: {
    question: (n: string) => `New school year: which grade is ${n} in now?`,
    now: (n: string, g: number) =>
      `Wraggies shows ${n} in Grade ${g}. We only change the grade when you tell us. ${n}'s earlier work is kept.`,
    up: (g: number) => `Moved up to Grade ${g}`,
    upLabel: (n: string, g: number) => `${n}: moved up to Grade ${g}`,
    last: (n: string, g: number) =>
      `Grade ${g} is the last grade Wraggies covers. ${n} can keep using Wraggies for revision. You do not need to do anything now. If you want, you can download ${n}'s data or delete it.`,
    download: (n: string) => `Download ${n}'s data`,
    delete: (n: string) => `Delete ${n}'s data`,
    same: (g: number) => `Still in Grade ${g}`,
    sameLabel: (n: string, g: number) => `${n}: still in Grade ${g}`,
    finished: "Finished primary school",
    finishedLabel: (n: string) => `${n}: finished primary school`,
    other: "Or choose a different grade",
    choose: "Choose a grade",
    save: "Save grade",
    saveLabel: (n: string) => `${n}: save the grade chosen`,
    later: "Ask me later",
    laterLabel: (n: string) => `${n}: ask me later`,
  },

  child: {
    title: "Progress",
    homeLanguage: "Home Language",
    fal: "First Additional Language",
    arts: "Creative Arts:",
    artNames: {
      CADANCE: "Dance",
      CADRAMA: "Drama",
      CAMUSIC: "Music",
      CAVISUAL: "Visual Arts",
    } as Record<string, string>,
    and: " and ",
    artsNotChosen: "not chosen yet (all four shown).",
    chooseTwo: "Choose two",
    checkups: "Check-ups",
    checkupsHow:
      "Short check-ups that look for which part of a topic is hard, and why. Labels only appear once there is enough evidence.",
    checkupsLink: "See what the check-ups show",
    recent: "Recent activity",
    nothing: "Nothing yet.",
    activity: {
      round: "Practice",
      quick: "Quick challenge",
      memory: "Memory challenge",
      mastery: "Mastery challenge",
      puzzle: "Puzzles",
      game_check: "Pizza Shop check",
    } as Record<string, string>,
    kind: {
      checkup: "Check-up",
      lesson: "Lesson",
      guided: "Practice with hints",
      independent: "Practice on their own",
      retest: "Retest",
      journey: "Teaching session",
    } as Record<string, string>,
    questions: (n: number, soFar: boolean) =>
      `${s(n, "question", "questions")}${soFar ? " so far" : ""}`,
    right: (right: number, of: number) => `${right} of ${of} right`,
    stopped: (n: number) => `Stopped after ${s(n, "question", "questions")}`,
    inClass: "In class now",
    inClassNone: (n: string) =>
      `Not chosen yet. Tell us what ${n}'s class is busy with, and it is shown first.`,
    inClassChoose: (n: string) => `Choose what ${n} is doing in class`,
    said: (n: string) => `What ${n} told us`,
    enjoys: "Enjoys:",
    hard: "Finds hard:",
    saidNote: (n: string) =>
      `This is what ${n} said, not a result. We use it only to choose where to look first; ${n}'s answers decide what we teach.`,
    missions: "Daily missions",
    missionsLink: "Today's mission and the last 14 days",
    tests: (toCheck: number) =>
      toCheck > 0
        ? `Practice test results (${s(toCheck, "answer", "answers")} to check)`
        : "Practice test results",
    addEvent: "Add a test, project or sport to the calendar",
    edit: "Edit profile or change PIN",
  },

  /** With the intelligent homepage there is no daily mission: the same switch, truly named. */
  suggestions: {
    title: "Suggestions",
    state: (n: string, on: boolean) => `Suggestions for ${n} are ${on ? "on" : "off"}.`,
    turn: (on: boolean): string => (on ? "Turn suggestions off" : "Turn suggestions on"),
    note: (n: string) =>
      `Off: Wraggies does not suggest what to do next, on ${n}'s home page or anywhere else, and ${n} chooses. The study plan, calendar, tests and every topic stay the same.`,
    earlier: "Earlier daily missions",
  },

  calendar: {
    title: "Calendar",
    notices: {
      added: "Added to the calendar.",
      saved: "Changes saved.",
      deleted: "Event deleted.",
    } as Record<string, string>,
    intro:
      "Tests, projects, homework, sport and school events, so nobody forgets. Your children see their own on their home screen and can tick homework and projects done.",
    addChildFirst: "Add a child first.",
    schoolDates: "School dates",
    term: (n: number, from: string, to: string) => `Term ${n}: ${from} to ${to}.`,
    holiday: "School holiday.",
    back: (n: number, day: string) => `Term ${n} starts on ${day}.`,
    official:
      "These are the official dates for government schools. An independent school's dates may differ. What the class is busy with can also be ahead of or behind the term.",
    addFor: (n: string) => `Add for ${n}`,
    planFor: (n: string) => `Study plan for ${n}`,
    reminders: "Reminders",
    nextWeeks: (n: number) => `Next ${n} weeks`,
    nothing: "Nothing on the calendar.",
    show12: "Show the next 12 weeks",
    upTo: (day: string) => `Up to ${day}.`,
    removed: "Past events are removed 3 months after their date.",
    done: "Done",
    topicsChosen: (n: number, chosen: boolean) =>
      `${s(n, "topic", "topics")}${chosen ? " you chose" : ""}`,
    topicsUnknown: "topics not known yet",
    everyWeek: "every week",
  },

  event: {
    addTitle: "Add to the calendar",
    changeTitle: "Change an event",
    for: "For",
    notDone: "Not done yet",
    markDone: "Mark as done",
    save: "Save changes",
    ready: "Ready for the test? How to help tonight",
    plan: "See the study plan",
    deleteEvery: "Deleting removes every week of this event.",
    deleteOne: "Deleting removes it from the calendar.",
    delete: "Delete this event",
    checkFields: "Please check the fields marked below.",
    what: "What is it?",
    name: "Short name",
    nameHint:
      'Keep it short, for example "Project A" or "Rugby". Don\'t add names, addresses or school names.',
    handIn: "Hand in on",
    date: "Date",
    starts: "Starts (optional)",
    ends: "Ends (optional)",
    weekly: "Every week on the same day",
    lastWeek: "Last week",
    atMostYear: "At most a year.",
    subject: "Subject",
    optional: " (optional)",
    chooseSubject: "Choose a subject",
    cover: (kind: "test" | "exam") => `What will the ${kind} cover? (optional)`,
    tick: "Tick the topics from the class notice. This helps plan revision later.",
    ticked: (n: number) => ` (${n} ticked)`,
    remind: "Remind us",
    noReminder: "No reminder",
    before: { 1: "1 day before", 2: "2 days before", 7: "A week before" } as Record<number, string>,
    remindHint: "Shown in the app, on your account page and your child's home screen.",
    also: "Also add it for (optional)",
    youChose: (n: number) =>
      `You chose ${s(n, "topic", "topics")}. Only the topics you tick and save are used.`,
    unknown: (kind: "test" | "exam") =>
      `We don't know yet what the ${kind} covers. Until you choose, nothing is planned for it.`,
    suggestion: "A suggestion, not confirmed",
    suggestionHow:
      'From the school plan: the topics of the term the class is busy with, up to the topic marked "in class now". The school decides what is in the test, so check the class notice first.',
    tickThese: "Tick these, then check them",
    /** #176, steps 5 and 6: what is really in the test. */
    sure: (kind: "test" | "exam") => `Do you know what is in the ${kind}?`,
    scopes: {
      confirmed: "Yes, from the school's notice",
      partly: "Only partly",
      unknown: "Not yet",
    },
    notAnswered: "Choose",
    unknownPlan:
      "Until you know, the plan has general revision of the class work, as soon as you mark what the class is busy with. It may not be what the school asks.",
    parts: "Only some parts of this topic?",
    partsHint: "Tick only what is in the test. Nothing ticked means the whole topic.",
    partsTicked: (n: number) => `${s(n, "part", "parts")} chosen`,
    partsFailed: "The parts could not be opened. Please try again.",
    works: "Is there a book, story, play or poem in it?",
    worksHint:
      "Only its name, and which part. Leave out names of people and schools. Wraggies does not have the book: your child reads on in their own copy, and practises reading and understanding in general.",
    work: (n: number) => `Book, story, play or poem ${n}`,
    workKinds: {
      novel: "Book (novel)",
      short_story: "Short story",
      drama: "Play",
      folktale: "Folktale",
      poem: "Poem",
      other: "Something else to read",
    },
    workKind: "What kind?",
    workTitle: "Name",
    workRange: "Which part?",
    workRanges: { all: "All of it", chapters: "Chapters", pages: "Pages" },
    workFrom: "From",
    workTo: "To",
    addWork: "Add a book, story, play or poem",
    removeWork: "Take this one away",
  },
  /** Messages the server sends back in English, by their English words (none in English). */
  /** The titles of pages whose other words are in their own files next to this one. */
  titles: {
    addChild: "Add a child",
    childProfile: "Child profile",
    linkPhone: "Link a child's phone",
    checkup: "Check-up",
    missions: "Daily missions",
  },
  errors: {} as Record<string, string>,

  ready: {
    title: "Ready for the test?",
    words: {
      ready: "Ready",
      nearly: "Nearly there",
      needs_work: "Needs more work",
      not_started: "Not started yet",
      too_early: "Too early to tell",
    } satisfies Record<Readiness, string> as Record<Readiness, string>,
    isToday: (n: string, kind: "test" | "exam") => `${n}: the ${kind} is today`,
    readyFor: (n: string, when: string) => `${n}: ready for ${when}?`,
    /** How sure the parent is of what the test covers (#176). Not answered: nothing extra. */
    scopes: {
      confirmed: "You said this is what the school asks.",
      partly: "You know only part of what is in this test. Nothing here is about the rest.",
      unknown:
        "It is not known yet what is in this test, so we cannot say how ready your child is. Tick the topics as soon as you know them.",
    },
    /** A prescribed work: what we do, what we cannot see, and one thing to ask. */
    works: (names: string) =>
      `${names}: your child reads this in their own copy. Wraggies does not have it and cannot check it. Ask tonight: what is this part about, and how do you know?`,
    planned: (n: number, when: string) =>
      n === 0
        ? "No study session is planned for it yet."
        : `${s(n, "study session is", "study sessions are")} planned before ${when}.`,
    noTopics: "No topics ticked for this test yet.",
    /** The short answer (exams/ready-brief.ts). */
    brief: {
      well: "Going well",
      needs: "Needs attention",
      learning: "Getting there",
      unknown: "Not checked enough yet",
      parts: (n: number, topic: string) => `${s(n, "part", "parts")} of ${topic}`,
      more: (n: number) => `${n} more`,
      scope:
        "This is only about the topics ticked for this test, and what was practised here. The school's paper may ask other things too.",
    },
    book: "Revise from the school book",
    onlyParts: "Only the parts you ticked",
    count: (ready: number, of: number) =>
      `${ready} of ${of} ${of === 1 ? "topic" : "topics"} ready`,
    check: "Where are we? check",
    rehearsal: "Dress rehearsal",
    marks: (got: number, of: number, waiting: number) =>
      `${of === 0 && waiting > 0 ? "No marks yet" : `${got} out of ${of}`}${waiting > 0 ? ` (${s(waiting, "answer", "answers")} still to check)` : ""}`,
    metBefore: (marks: number, n: string) =>
      `${marks} of the dress rehearsal marks ${marks === 1 ? "was" : "were"} on questions ${n} had seen before. They count in the mark, but not towards "Ready".`,
    notAlone: (marks: number) =>
      `${marks} of the dress rehearsal marks ${marks === 1 ? "was" : "were"} on work taught just before the test, or we cannot be sure. They count in the mark, but not towards "Ready".`,
    byParent: (test: string, marks: number, of: number) =>
      marks < of
        ? `${test}: a parent marked answers worth ${marks} of these ${of} marks. Wraggies marked the rest.`
        : `${test}: a parent marked everything counted here.`,
    topicByParent: "A parent marked some answers on this topic in the dress rehearsal.",
    short: "There are not enough study days left for every topic.",
    addDay: "Add a study day",
    all: "See every topic and how to help tonight",
    over: "This test is over. Good luck with the results!",
    tick: "Tick the test's topics to see how ready your child is.",
    meaning: "What the words mean",
    means: {
      ready:
        ": practised in at least two sessions and going well, or most marks right on this topic in the dress rehearsal.",
      nearly:
        ": practised in at least two sessions and still building up, or done alone in check-ups with more practice to come.",
      needs_work: ": mistakes over at least two sessions, so the plan gives it more time.",
      too_early: ": only one session so far. We never judge a topic from one session.",
    },
    /** With INTELLIGENT_HOME, where the Brain's evidence counts too. */
    tooEarlyHome: ": not enough work yet to say. We never judge a topic from one session.",
    change: "Change the test",
  },

  help: {
    title: "Help tonight (about 5 minutes)",
    topic: "Topic:",
    ask: "Ask at supper",
    choices: (c: string) => `Choices: ${c}`,
    show: "Show the answer",
    watch: "Watch out for",
    own: (n: string) => `A mix-up ${n} has made more than once:`,
    national: (n: string) =>
      `Many South African learners find this hard (national tests, not about ${n}):`,
    note: 'No need to teach: ask, listen, and if neither of you is sure, say "let\'s look it up together" in the school book.',
  },

  plan: {
    title: "Study plan",
    notices: {
      skipped: "Day skipped. The other days have been rearranged.",
      unskipped: "The day is back in the plan.",
      added: "Extra study day added.",
      removed: "Extra day removed.",
      bad_day: "Please choose a date from today onwards.",
    } as Record<string, string>,
    kind: {
      study: "Study",
      review: "Go over all the topics, or try a practice test",
      /** Only something to read: there is no practice test about it. */
      read_again: "Read it through once more",
      test_day: "Test day: a short warm-up at most",
      next_paper: "Only if wanted: 10 minutes at most for this paper, after the one written today",
    },
    shared: "Two papers share this day: something short for each.",
    noRoom: (x: string) =>
      `No session fits before this test for: ${x}. Add a study day below, or go over it together.`,
    intro: (n: string) =>
      `A suggested plan for ${n}'s tests and exams, made from the topics you ticked and what ${n} has practised. It changes by itself after each session and when a day is missed. You decide: skip days, add days or change the topics on the test.`,
    none: "No plan yet. Add a test or exam with its topics to the calendar, and a plan appears here.",
    topics: (n: number) => s(n, "topic", "topics"),
    changeTopics: "change topics",
    resting: (x: string) => `${x} is resting for now, so nothing is planned on it.`,
    noTopics:
      "The topics chosen for this test are no longer in the app. Open the test in the calendar to choose its topics again.",
    noDays: "No study days are left before this test. Add an extra day below if you like.",
    book: " (revise from the school book: no practice in the app yet)",
    reads: " (read in their own copy)",
    onlyParts: " (only the parts you ticked)",
    general: " (general revision, not from the test)",
    unknown: (planned: boolean) =>
      `It is not known yet what is in this test. ${planned ? "Until you tick the topics, this is general revision of the class work." : "Mark what the class is busy with now, and general revision of it is planned here."}`,
    hard: " · extra time: found hard",
    skip: "Skip this day",
    change: "Change the days",
    addExtra: "Add an extra study day",
    addThis: "Add this day",
    skipped: "Skipped days",
    undo: "Undo",
    extra: "Extra days",
    remove: "Remove",
    times: "Study times",
    timesDefault: "Not chosen yet, so the plan uses Monday to Thursday, about 20 minutes.",
    missions: "Daily missions",
    missionsNote: (n: string) => `The study times also set how long ${n}'s daily mission is.`,
    saved: "Study times saved. The plan has been updated.",
    whichDays: "Days your child can usually study",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    howLong: "How long each session",
    minutes: (n: number) => `About ${n} minutes`,
    busy: "No studying on days with sport or other events",
    saveTimes: "Save study times",
  },

  tests: {
    title: "Practice tests",
    deleted: "Practice test deleted.",
    intro: (n: string) =>
      `Practice tests ${n} took before a test or exam on the calendar. They are kept apart from everyday practice and do not change ${n}'s progress. They are kept until you delete them.`,
    /** LE4.21: with the Exam Centre a child also starts tests there, without a calendar event. */
    introCentre: (n: string) =>
      `Practice tests ${n} took in the Exam Centre, or before a test or exam on the calendar. They are kept apart from everyday practice and do not change ${n}'s progress. They are kept until you delete them.`,
    none: (n: string) =>
      `No practice tests yet. ${n} can start one from a test or exam on their calendar, once it has topics with questions in the app.`,
    noneCentre: (n: string) =>
      `No practice tests yet. ${n} can start one in the Exam Centre, or from a test or exam on their calendar, on topics with questions in the app.`,
    quick: "Quick check: ",
    marks: (got: number, of: number) => `${got} out of ${of} marks`,
    notFinished: (n: number, of: number) => `Not finished (${n} of ${of} answered)`,
    toCheck: (n: number) => `${s(n, "answer", "answers")} to check`,
  },

  report: {
    title: "Practice test result",
    checked: "Marks saved.",
    bad: "Those marks could not be saved. Try again.",
    shaped: (x: string) => ` · shaped like: ${x}`,
    notFinished: (n: number, of: number) => `Not finished: ${n} of ${of} answered`,
    waiting: (n: number, marks: number) =>
      `${n === 1 ? "1 written answer is waiting for you to check" : `${n} written answers are waiting for you to check`} (worth ${s(marks, "mark", "marks")}, not counted yet).`,
    taken: (n: number, about: number) =>
      `Time taken: ${s(n, "minute", "minutes")} (suggested about ${about}).`,
    suggested: (about: number) => `Suggested time: about ${about} minutes.`,
    guide:
      "The app marks an answer by itself only when it is certain. Written answers it cannot be sure of are for you to check with the marking guide. The test is a guide, not the school's mark, and one test is not enough to say a topic is hard.",
    metBefore: (k: number, n: string) =>
      `${k} of these questions ${k === 1 ? "was" : "were"} not new to ${n}. A test asks new questions first and uses earlier ones when there are not enough. A right answer to a question seen before may only show that ${n} remembers it.`,
    perTopic: "Marks per topic",
    notAnswered: (n: number) => ` (${n} not answered)`,
    toCheck: "To check",
    question: (n: number) => `Question ${n}`,
    next: "What to work on next",
    nextNote: (n: string) =>
      `These topics had fewer than about 6 in 10 right. The study plan already gives more time to topics ${n} finds hard in everyday practice.`,
    mistakes: "Kinds of mistakes",
    times: (n: number) => ` (${n} times)`,
    notIn: "Not in this practice test",
    onPaper: "The school test also has parts done on paper:",
    noQuestions:
      "These ticked topics have no questions in the app yet (revise from the school book):",
    partsNotAsked: "Ticked parts that this practice test did not ask:",
    every: "Every answer",
    answer: (n: string) => `${n}'s answer:`,
    right: "right",
    rightAnswer: (x: string) => `right answer: ${x}`,
    delete: "Delete this practice test",
    all: (n: string) => `All of ${n}'s practice tests`,
    wroteOnPaper: (n: string) => `${n} wrote this on paper. Look at the page while you mark.`,
    waitingFor: (marks: number) => `Waiting for you to check (${s(marks, "mark", "marks")}).`,
    outOf: (got: number | null, of: number) => `${got} out of ${of}`,
    byYou: "(checked by you)",
    byApp: "(marked by the app)",
    slip: "This looks like a spelling slip of",
    slipCounts: "This question tests spelling, so school memos would not give the mark.",
    slipFine:
      "School memos do not take marks off for spelling in reading and content questions, unless the spelling changes the meaning.",
    memo: "Marking guide (draft, not yet checked by a teacher)",
    good: "A good answer:",
    also: "Also right:",
    reason: "As in school memos: the marks for the reason count only if the first point is right.",
    tick: (n: string) => `Tick what ${n}'s answer has (1 mark each):`,
    saveMarks: "Save the marks",
    changeMarks: "Change the marks",
  },

  class: {
    title: "In class now",
    intro: (n: string) =>
      `Choose the topic ${n}'s class is busy with in each subject. It is shown first on ${n}'s screens. Classes are often ahead of or behind the plan's weeks, so choose what the class is really doing. ${n} can also choose it on the topic's screen.`,
    back: "Back to progress",
    saved: "Saved.",
    none: "Not chosen",
    // "Not given in CAPS" is no week.
    weeks: (w: string) => (/\d/.test(w) ? `(Week${/^\d+$/.test(w) ? "" : "s"} ${w})` : ""),
    /** Under the form, where a topic has no Afrikaans name yet; never in English. */
    englishNames: "",
    save: "Save",
  },

  notify: {
    title: "Notifications",
    notices: {
      saved: "Saved.",
      all_off: "Notifications stopped on all your phones.",
      bad_time: "Please choose a time in the allowed range.",
    } as Record<string, string>,
    intro:
      "Wraggies can send short messages to your phone, free of charge. They never show your child's name or anything you typed, and nothing is sent between 20:00 and 07:00.",
    thisPhone: "This phone",
    button: {
      turnOn: "Get notifications on this phone",
      turnOff: "Stop notifications on this phone",
      on: "This phone gets notifications.",
      blocked:
        "Notifications are blocked for Wraggies on this phone. You can allow them in the browser's settings.",
      unsupported: "This browser cannot get notifications.",
      iphone:
        "On an iPhone: open Wraggies in Safari, tap Share, then 'Add to Home Screen', and open it from there.",
    },
    notSetUp: "Notifications are not set up on this server yet.",
    iphone:
      "On an iPhone, notifications work only after you add Wraggies to your home screen (in Safari: Share, then 'Add to Home Screen').",
    stopAll: (n: number) => `Stop on all my phones (${n})`,
    what: "What to send",
    choices: {
      answersToCheck: ["Answers to check", "Soon after a practice test with written answers."],
      testReminders: ["Coming up", "Calendar reminders on the days you chose for each event."],
      readyCard: ["Ready for the test?", "Two days before a test or exam."],
      helpTonight: ["Help tonight", "On study days: two questions to ask at supper."],
    } as Record<string, [label: string, hint: string]>,
    time: "Time for reminders and Help tonight",
    between: (from: string, to: string) => `Between ${from} and ${to}.`,
    save: "Save",
    kids: "Children's phones",
    kidsHow: (words: string) =>
      `You can let a child's own phone show one friendly reminder on study days: "${words}". Never a score, never "you missed", never after 19:00. After you switch it on, your child taps "Allow" on their phone.`,
    noPhone: "No child's phone is linked yet.",
    linkOne: "Link one from your account page.",
    phoneFor: (names: string) => `Phone for ${names || "nobody"}`,
    family: "Family device (all children)",
    linked: (day: string) => `Linked ${day}`,
    daily: "Daily reminder on study days",
    at: "Time",
    savePhone: "Save for this phone",
  },
};
export type ParentWords = typeof parentEn;

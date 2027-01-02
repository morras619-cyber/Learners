/**
 * A-PLN-2 (#38): the intelligent homepage's words (LE2). Kept outside the frozen catalogue
 * (en.ts, af.ts). Reviewed bilingual templates with bounded substitutions only: topic and
 * subject names from the curriculum (LE2 section 4). They never name a difficulty, a rest, a
 * score or a diagnosis, never promise a game, never use fear of tests, and never give an answer
 * or a hint. No time estimate is shown: none is supportable for a single invitation yet.
 */
export type HomeMessages = {
  /** The six LE2 destinations, in board order. */
  destinations: {
    learn: string;
    exams: string;
    homework: string;
    world: string;
    calendar: string;
    progress: string;
  };
  /** Shown when a destination is not built yet (no dead link, no pretend screen). */
  notReady: string;
  close: string;
  /** The equally clear alternative to the invitation. It only moves to the six destinations.
   * `short` fits the board beside the invitation; `name` is what a screen reader says. */
  somethingElse: { short: string; name: string };
  /** The board when the planner has an activity, by its purpose. */
  invitation: Record<
    | "resume"
    | "diagnose"
    | "teach"
    | "independent_check"
    | "retention_check"
    | "transfer_check"
    | "practice"
    | "test_preparation"
    | "explore",
    { title: string; line: (topic: string, subject: string) => string; action: string }
  >;
  /** The board with no activity to invite to, by situation. */
  noInvitation: Record<
    "first_login" | "completed" | "nothing_due" | "safeguard_rest" | "holiday" | "unavailable",
    { title: string; line: string }
  >;
  /** The button when there is no invitation: it opens Learn & Practise. */
  choose: string;
  /** Not shown now (founder decision 5: one invitation). Kept until the founder decides how a
   *  parent-requested daily mission is reached on this home (open question in the spec). */
  todaysAdventure: string;
  /** The Sketchbook look (founder approval, 24 December 2026). */
  sketch: {
    /** Short word beside the logo; the full notice is its accessible name. */
    prototype: string;
    homeName: string;
    logoAlt: string;
    /** After "Hi <name>!", before the grade. */
    ready: string;
    pinned: string;
    /** One small line under each destination, in board order. `soon` replaces it on a
     *  destination that is not built yet; the calendar shows its own line. */
    notes: { learn: string; exams: string; world: string; soon: string };
  };
  /** FD-0077: an "on my own" question after a hint or help: the answer is now supported. */
  withHelpNow: string;
};

export const homeEn: HomeMessages = {
  destinations: {
    learn: "Learn & Practise",
    exams: "Exam Centre",
    homework: "Homework Helper",
    world: "Wraggies World",
    calendar: "My Calendar",
    progress: "My Progress",
  },
  notReady: "This part isn't ready yet.",
  close: "Close",
  somethingElse: { short: "Something else", name: "Something else: see all choices" },
  invitation: {
    resume: { title: "Welcome back!", line: (t) => `Carry on: ${t}`, action: "Carry on" },
    diagnose: {
      title: "Let's find out together",
      line: (t) => `A few questions: ${t}`,
      action: "Start",
    },
    teach: { title: "Let's learn", line: (t) => `Learn about ${t}`, action: "Start" },
    independent_check: {
      title: "Your turn",
      line: (t) => `On your own: ${t}`,
      action: "I'll try",
    },
    retention_check: {
      title: "Remember this?",
      line: (t) => `See if you still remember: ${t}`,
      action: "Let's see",
    },
    transfer_check: {
      title: "Something new",
      line: (t) => `Use what you know: ${t}`,
      action: "I'll try",
    },
    practice: { title: "Want to practise?", line: (t) => `Practise: ${t}`, action: "Practise" },
    test_preparation: {
      title: "Get ready",
      line: (t, s) => `For your ${s} test: ${t}`,
      action: "Let's practise",
    },
    explore: { title: "Let's explore", line: (t) => `Have a look: ${t}`, action: "Let's look" },
  },
  noInvitation: {
    first_login: { title: "Welcome!", line: "Choose where to start" },
    completed: { title: "All done for now", line: "Well done! Choose anything you like" },
    nothing_due: { title: "Nothing waiting", line: "Choose anything you like" },
    safeguard_rest: { title: "Something different", line: "Choose anything you like" },
    holiday: { title: "Enjoy your holiday!", line: "Learn whenever you like" },
    unavailable: { title: "Your choice", line: "Choose anything you like" },
  },
  choose: "Choose",
  todaysAdventure: "Today's adventure",
  sketch: {
    prototype: "Prototype",
    homeName: "Home",
    logoAlt: "Wraggies: Nou verstaan ek!",
    ready: "Today's page is ready.",
    pinned: "Pinned to my page",
    notes: {
      learn: "Every subject",
      exams: "Get ready for tests",
      world: "Play and learn",
      soon: "Coming soon",
    },
  },
  withHelpNow: "You had help with this one",
};

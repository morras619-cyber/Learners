/**
 * I3: English words for teaching sittings (shared teaching engine; development and preview
 * only). journey-af.ts has exactly the same shape (TypeScript checks it). Kept apart from
 * dx-en.ts, which is frozen. Never "mastered", never a mark during finding-out questions.
 */
export const journeyEn = {
  title: "Let's learn this together",
  start: "Let's learn this",
  resume: "Carry on",
  ready: "Today's learning",
  waitTomorrow: "Done for today. Come back tomorrow.",
  waitOn: (date: string) => `Next time: ${date}`,
  memoryOn: (date: string) => `On ${date}, let's see what you remember.`,
  finishedAlone: "You can do this on your own. Well done!",
  finishedGrownUp: "Let's do this one with a grown-up next.",
  finishedNotYet: "We'll come back to this one another time.",
  mode: {
    "lesson-check": "Now try a few on your own. You'll see your progress at the end.",
    example: "Look at the example first. Then try one like it.",
    hint: "A hint is here if you need it.",
    "try-first": "Try first this time. If it's not right yet, we'll help.",
    alone: "On your own now, with no hints, so we can see what you know.",
    memory: "Time to remember! On your own, with no hints.",
    extra: "Extra practice! You'll see if each one is right.",
  },
  exampleTitle: "Example",
  exampleAnswer: (answer: string) => `Answer: ${answer}`,
  sittingDone: "Done for today. Well done!",
  extraDone: "Great practising. Well done!",
  answered: (n: number) => `You answered ${n} ${n === 1 ? "question" : "questions"} today.`,
  practiseMore: "Practise more",
  homeTitle: "Your learning",
  backToTopic: "Back to the topic",
};

export type JourneyMessages = typeof journeyEn;

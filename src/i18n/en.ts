/**
 * English words for everything a child sees: screens, questions, worked steps and the tutor.
 * Afrikaans (af.ts) has exactly the same shape; TypeScript checks that nothing is missing.
 * Numbers are passed in already formatted ("8 964").
 *
 * Curriculum names (subjects, topics, objectives) are NOT here: they come from the database,
 * from the official ATP documents.
 */
import { dxEn } from "./dx-en";
import { mathsEn } from "./maths-en";
type S = string;

export const en = {
  places: ["units", "tens", "hundreds", "thousands", "ten thousands"],
  placeShort: ["U", "T", "H", "Th", "TTh"],
  fractionNames: (d: number) =>
    ({
      2: "halves",
      3: "thirds",
      4: "quarters",
      5: "fifths",
      6: "sixths",
      7: "sevenths",
      8: "eighths",
      9: "ninths",
      10: "tenths",
    })[d] ?? `${d}ths`,

  /** Child screens. */
  /** The yellow banner on screens showing curriculum content no teacher has approved yet. */
  prototype: "Prototype - content not yet teacher-reviewed",
  kids: {
    loading: "Loading...",
    back: "Back",
    hi: (name: S) => `Hi ${name}!`,
    typePin: "Type your PIN",
    notYou: (name: S) => `Not ${name}? Go back`,
    pinTyped: (n: number) => `${n} of 4 numbers typed`,
    pinWrong: "Not quite. Try again.",
    pinLocked: "Too many tries. Ask a grown-up for help, or wait 15 minutes.",
    pinDeviceBusy: "Lots of tries on this phone. Please wait 15 minutes, or ask a grown-up.",
    deleteKey: "Delete",
    grade: (n: number) => `Grade ${n}`,
    nothingForGrade: "Nothing to practise for your grade yet. Check again soon!",
    dressUp: "Dress up",
    logOut: "Log out",
    soundsOn: "Sounds on",
    soundsOff: "Sounds off",
    term: (n: number) => `Term ${n}`,
    startPractice: "Start practice",
    noQuestions: "No practice questions for this topic yet.",
    forGrownUps: "For grown-ups: what this topic covers",
    /** "What I'm doing in class now" (one topic per subject, shown first). */
    inClassNow: "In class now",
    markInClass: "We're doing this in class",
    unmarkInClass: "Not in class any more",
    /** Under the grown-ups list when some lines have no official wording in this language. */
    stillEnglish: "",
    questionOf: (i: number, n: number) => `Question ${i} of ${n}`,
    levelOf: (l: number) => `Level ${l} of 3`,
    progress: "Progress",
    yourAnswer: "Your answer",
    typeANumber: "Please type a number.",
    check: "Check",
    checkAnswer: "Check answer",
    /** Tap questions (Stage 25a). */
    trueWord: "True",
    falseWord: "False",
    hint: "Hint",
    tapAll: "Tap every right answer, then Check.",
    tapInOrder: "Tap them in order.",
    yourOrder: "Your order",
    tapToMatch: "Tap one on the left, then its partner on the right.",
    spellIt: "Spell the word with the letters.",
    makeWord: "Tap the letters in order.",
    readToMe: "Read to me",
    letters: "Letters",
    startAgain: "Start again",
    rightAnswerWas: "The right answer:",
    finishFirst: "Finish your answer first, then tap Check.",
    goodMorning: "Good morning",
    goodAfternoon: "Good afternoon",
    goodEvening: "Good evening",
    readyToLearn: "Ready to learn something new?",
    notify: {
      title: "Your grown-up turned on a daily reminder for this phone.",
      allow: "Allow reminders",
      on: "Reminders are on.",
      blocked: "Reminders are blocked on this phone. Ask your grown-up.",
      unsupported: "This phone cannot show reminders.",
      iphone: "On an iPhone, your grown-up adds Learners Kids to the home screen first.",
      turnOff: "Stop reminders",
    },
    continueLearning: "Continue learning",
    continueBtn: "Continue",
    whatToLearn: "What would you like to learn?",
    yourProgress: "Your XP",
    nextUnlockAt: (item: S, xp: number) => `Next: ${item} at ${xp} XP`,
    allUnlocked: "You have unlocked everything!",
    progressSaved: "Your answers are saved as you go",
    close: "Close",
    needHint: "Need a hint?",
    greatWork: "Great work!",
    youEarned: "You earned",
    praise: [
      "Well done!",
      "Super!",
      "You got it!",
      "Brilliant!",
      "Sharp sharp!",
      "Great thinking!",
    ],
    encourage: ["Nice try!", "Almost!", "Good effort!", "Keep going!"],
    theAnswerIs: (a: S) => `The answer is ${a}.`,
    levelUp: "Level up! Bigger numbers next.",
    next: "Next",
    seeResults: "See my results",
    youGot: (right: number, total: number) => `You got ${right} out of ${total}!`,
    dailyCapReached: (cap: number) =>
      `You have earned all ${cap} XP for today. You can still keep practising!`,
    practiseAgain: "Practise again",
    chooseAnotherTopic: "Choose another topic",
    unlockedNew: (items: S) => `New! You unlocked: ${items}`,
    dressUpAnimal: "Dress up your animal",
    moreXpToUnlock: (xp: number, item: S) => `${xp} more XP to unlock the ${item.toLowerCase()}.`,
    dressUpYour: (animal: S) => `Dress up your ${animal.toLowerCase()}`,
    earnXp: "Earn XP by practising to unlock more!",
    hats: "Hats",
    backgrounds: "Backgrounds",
    noHat: "No hat",
    lockedUntil: (item: S, xp: number) => `${item}, locked until ${xp} XP`,
  },

  /** Names of the built-in pictures, hats and backgrounds (keys as in avatars.ts / outfits.ts). */
  /** The child's calendar (Stage 31b). Titles are shown as the parent typed them. */
  calendar: {
    title: "My calendar",
    open: "My calendar",
    comingUp: "Coming up",
    dontForget: "Don't forget!",
    thisWeek: "This week",
    prevWeek: "Week before",
    nextWeek: "Next week",
    weekOf: (day: S) => `Week of ${day}`,
    today: "Today",
    tomorrow: "Tomorrow",
    inDays: (n: number) => `In ${n} days`,
    nothing: "Nothing coming up.",
    free: "Nothing on",
    done: "Done!",
    tapDone: "I'm done",
    notDone: "Not done yet",
    kinds: {
      test: "Test",
      exam: "Exam",
      project: "Project",
      homework: "Homework",
      sport: "Sport",
      school_event: "School",
      other: "Other",
    },
  },
  /** Today's study session (Stage 31c). */
  study: {
    title: "Today's session",
    none: "No study session today.",
    forTest: (title: S, when: S) => `For: ${title}, ${when}`,
    minutes: (n: number) => `About ${n} minutes`,
    rounds: (done: number, of: number) => `${done} of ${of} practice rounds done`,
    done: "All done for today. Well done!",
    review: "Today: go over all the topics.",
    book: "Revise this from your school book",
    didIt: "I did it",
    goodLuck: "Good luck today!",
    warmUp: "A quick warm-up, if you want:",
  },
  /** Practice tests (Stage 31d). */
  test: {
    title: "Practice test",
    start: "Try a practice test",
    today: "Try a practice test today, just like the real one.",
    noHints: "Just like the real test: no hints. You see all the answers at the end.",
    clock: (used: number, of: number) => `${used} of about ${of} minutes`,
    takeYourTime: "Take your time. You may finish after the clock.",
    next: "Next",
    finish: "Finish",
    done: "Test done!",
    outOf: (n: number, of: number) => `${n} out of ${of}`,
    upFrom: (n: number) => `Up from ${n} last time`,
    lastTime: (n: number, of: number) => `Last time: ${n} out of ${of}`,
    yourAnswers: "Your answers",
    youSaid: "You said:",
    rightAnswer: "Right answer:",
    onPaper: "The real test also has parts on paper:",
    again: "Try another practice test",
    // Stage 46: written answers.
    yourAnswerHere: "Write your answer here",
    lettersLeft: (n: number) => (n === 1 ? "1 letter left" : `${n} letters left`),
    worth: (n: number) => (n === 1 ? "1 mark" : `${n} marks`),
    onPaperNow: "Write this part on paper. Show a grown-up when you're done.",
    wroteOnPaper: "I wrote it on paper",
    typed: {
      empty: "Write your answer first.",
      too_long: "That's too long. Make it a bit shorter.",
      not_allowed: "Use only letters, numbers and ordinary punctuation.",
      long_number: "Numbers that long aren't needed here.",
    },
    waiting: "A grown-up will check this one.",
    goodAnswer: "A good answer:",
    youWrote: "You wrote:",
    writtenOnPaper: "You wrote this one on paper.",
    marksGot: (n: number, of: number) => `${n} of ${of} ${of === 1 ? "mark" : "marks"}`,
    waitingMarks: (n: number) =>
      n === 1
        ? "1 mark is waiting for a grown-up to check."
        : `${n} marks are waiting for a grown-up to check.`,
    checkedByGrownUp: "Checked by a grown-up",
    // Stage 47: the "Where are we?" check and the dress rehearsal.
    checkStart: "Quick check: where are we?",
    checkContinue: "Carry on with the quick check",
    checkIntro: "A few questions to see where to start. It's not a test, just a look.",
    checkTitle: "Quick check",
    checkDone: "Thanks! Your plan is ready.",
    checkNext: "Your study plan now knows what to practise first.",
    rehearsal: "Dress rehearsal",
  },
  /** Daily missions, "Today's adventure" (Stage 32). */
  mission: {
    title: "Today's adventure",
    steps: (n: number) => (n === 1 ? "1 step" : `${n} steps`),
    about: (n: number) => `about ${n} minutes`,
    doneOf: (done: number, of: number) => `${done} of ${of} done`,
    letsGo: "Let's go",
    backToAdventure: "Back to my adventure",
    carryOn: "Carry on",
    carryOnAt: (n: number, of: number) => `Carry on (${n} of ${of} done)`,
    start: "Start",
    somethingElse: "Something else",
    done: "Done",
    questions: (n: number) => `${n} questions`,
    intro: "Here's your adventure for today!",
    noneToday: "No adventure today. You can still practise anything you like.",
    kinds: {
      get_ready: "Get ready",
      book: "Book revision",
      fix: "Fix a mix-up",
      remember: "Remember",
      keep_strong: "Keep it strong",
      in_class: "In class now",
      new: "Something new",
    },
    stepName: (kind: S, topic: S) => `${kind}: ${topic}`,
    bookHint: "Revise this from your school book, then tap",
    lines: {
      finished: "You did it! On to the next one.",
      better: "Better than last time. Brilliant!",
      levelUp: "You moved up a level!",
      tricky: "That was a tricky one. You kept going!",
    },
    end: {
      title: "Adventure done!",
      whatYouDid: "What you did",
      practised: "What you practised",
      earned: "XP from your adventure",
      bonus: (n: number) => `+${n} XP adventure bonus`,
      capped: "You've earned all your XP for today. Your animal is still proud of you!",
      levelUp: (topic: S) => `${topic}: up a level!`,
      home: "Back home",
    },
  },
  /** Activity types (Stage 34): never a clock, never a lock. */
  activity: {
    quick: "Quick challenge",
    memory: "Memory challenge",
    mastery: "Mastery challenge",
    puzzle: "Puzzles",
    quickAbout: "5 questions from topics you have practised",
    memoryAbout: "Bring back what you learned a while ago",
    masteryAbout: "Show what you know about this whole topic. No hints!",
    puzzleAbout: "3 maths puzzles to work out",
    quickPick: "Pick a subject for your quick challenge",
    quickNone:
      "A quick challenge mixes topics you have practised. Practise two topics in a subject first.",
    memoryDone: (n: number) =>
      n === 0
        ? "You kept going! Practise again and it will come back."
        : n === 1
          ? "You remembered 1 thing from earlier!"
          : `You remembered ${n} things from earlier!`,
    masteryPassed: "Mastery challenge done!",
    masteryNotYet: "Not yet. Practise a bit more and try again tomorrow.",
    masteryTomorrow: "You did the mastery challenge today. Try again tomorrow!",
    starLabel: "Mastery challenge done",
    puzzlesDone: "Puzzles done!",
    anotherQuick: "Another quick challenge",
    morePuzzles: "More puzzles",
    backToSubject: "Back to the subject",
    noHints: "No hints in this challenge. Try your best!",
    moreWays: "More ways to practise",
  },
  names: {
    lion: "Lion",
    giraffe: "Giraffe",
    elephant: "Elephant",
    zebra: "Zebra",
    rhino: "Rhino",
    hippo: "Hippo",
    leopard: "Leopard",
    penguin: "Penguin",
    turtle: "Turtle",
    owl: "Owl",
    butterfly: "Butterfly",
    dolphin: "Dolphin",
    cap: "Cap",
    bow: "Bow",
    flower: "Flower",
    "top-hat": "Top hat",
    crown: "Crown",
    star: "Star",
    "grad-cap": "Graduation cap",
    sky: "Sky",
    sunshine: "Sunshine",
    grass: "Grass",
    sunset: "Sunset",
    ocean: "Ocean",
    night: "Night sky",
    rainbow: "Rainbow",
  } as Record<string, string>,

  /** Spoken descriptions of the question pictures (for screen readers). */
  visuals: {
    dots: (rows: S, cols: S) => `${rows} rows of ${cols} dots`,
    pairs: (n: S) => `${n} dots put into pairs`,
    numberLine: (step: S) => `A number line jumping in ${step}s`,
    roundLine: (n: S, below: S, above: S) => `${n} on a number line between ${below} and ${above}`,
    placeValue: (numbers: S) => `A place value chart for ${numbers}`,
    placeMarked: (place: S) => `, with the ${place} marked`,
    and: "and",
    columns: (a: S, plus: boolean, b: S) =>
      `${a} ${plus ? "plus" : "minus"} ${b} written in columns`,
    fractionBars: (d: S, a: S, b: S) =>
      `A bar cut into ${d} equal parts, ${a} shaded blue and ${b} shaded orange`,
    fractionStrip: (d: S, n: S) => `A bar cut into ${d} equal parts, with ${n} coloured in`,
    barModel: (total: S, part: S) => `A bar of ${total}, with a part of ${part} and a missing part`,
    halfway: "halfway",
  },

  /** Question wording and the worked step shown after answering. */
  q: {
    countOn: (forwards: boolean, step: S, list: S) =>
      `Count ${forwards ? "forwards" : "backwards"} in ${step}s. What number comes next?\n${list}, ___`,
    countOnStep: (forwards: boolean, step: S, last: S, ans: S) =>
      `Each number is ${step} ${forwards ? "more" : "less"} than the one before: ${last} ${
        forwards ? "+" : "−"
      } ${step} = ${ans}.`,
    compare: (bigger: boolean) => `Which number is ${bigger ? "bigger" : "smaller"}?`,
    compareMoreDigits: (big: S) => `${big} has more digits, so it is bigger.`,
    compareFromLeft: (place: S, x: S, y: S, big: S) =>
      `Compare from the left. The first digits that differ are in the ${place}: ${x} and ${y}. So ${big} is bigger.`,
    oddOrEven: (n: S) => `Is ${n} odd or even?`,
    odd: "Odd",
    even: "Even",
    oddEvenStep: (last: S, n: S, isEven: boolean) =>
      `Look at the last digit: ${last}. Numbers ending in 0, 2, 4, 6 or 8 are even; numbers ending in 1, 3, 5, 7 or 9 are odd. So ${n} is ${
        isEven ? "even" : "odd"
      }.`,
    placeValue: (d: S, n: S) => `What is the value of the digit ${d} in ${n}?`,
    placeValueStep: (d: S, place: S, pv: S, value: S) =>
      `The ${d} is in the ${place} place, so its value is ${d} × ${pv} = ${value}.`,
    placeValueWords: (d: S, place: S, value: S) =>
      `The ${d} is in the ${place} place, so it is worth ${value}.`,
    roundOff: (n: S, unit: S) => `Round ${n} off to the nearest ${unit}.`,
    roundAlready: (n: S, unit: S) => `${n} is already a multiple of ${unit}, so it stays ${n}.`,
    roundStep: (n: S, below: S, above: S, place: S, digit: S, up: boolean, ans: S) =>
      `${n} is between ${below} and ${above}. Look at the ${place} digit: ${digit}. ${
        up ? "5 or more, so round up" : "Less than 5, so round down"
      } to ${ans}.`,
    missingAddend: (a: S, total: S) => `What number goes in the box?\n${a} + □ = ${total}`,
    missingAddendStep: (total: S, a: S, ans: S) =>
      `${total} − ${a} = ${ans}. Check: ${a} + ${ans} = ${total}.`,
    addZeroStep: (n: S) => `Adding 0 does not change a number, so the answer is ${n}.`,
    addStep: (parts: S, ans: S) =>
      `Break the numbers up by place value and add each part: ${parts} = ${ans}.`,
    subtractStep: (a: S, b: S, ans: S) =>
      `${a} − ${b} = ${ans}. Check with addition: ${b} + ${ans} = ${a}.`,
    multiplyBreak: (a: S, tens: S, units: S, b: S, tb: S, ub: S, ans: S) =>
      `Break up ${a} into ${tens} and ${units}: ${tens} × ${b} = ${tb} and ${units} × ${b} = ${ub}. Add them: ${tb} + ${ub} = ${ans}.`,
    multiplyOneMore: (a: S, bm1: S, prod: S, ans: S) =>
      `${a} × ${bm1} = ${prod}. Add one more ${a}: ${prod} + ${a} = ${ans}.`,
    multiplyByOne: (a: S, ans: S) => `Any number times 1 stays the same: ${a} × 1 = ${ans}.`,
    multipleOf: (d: S) => `Which number is a multiple of ${d}?`,
    multipleOfStep: (ans: S, d: S, k: S) =>
      `${ans} ÷ ${d} = ${k} with nothing left over, so ${ans} is a multiple of ${d}.`,
    factorOf: (n: S) => `Which number is a factor of ${n}?`,
    factorOfStep: (n: S, ans: S, k: S) =>
      `${n} ÷ ${ans} = ${k} with nothing left over, so ${ans} is a factor of ${n}.`,
    divideStep: (n: S, d: S, q: S) =>
      `${n} ÷ ${d} = ${q}. Check with multiplication: ${d} × ${q} = ${n}.`,
    fractionStep: (d: S, a: S, b: S, sum: S, ans: S) =>
      `The denominators (bottom numbers) are the same, so keep ${d} and add the numerators (top numbers): ${a} + ${b} = ${sum}. Answer: ${ans}.`,
  },

  tutor: {
    // Adding: building up and breaking down numbers, then estimation to check
    addStart: (a: S, b: S) => `Let's work out ${a} + ${b}. Break the numbers into parts!`,
    addBrokenUp: () => `Split each number by place value.`,
    addPlace: (place: S, x: S, y: S, sum: S) => `Add the ${place}: ${x} + ${y} = ${sum}`,
    addTogether: (parts: S, total: S) => `Now put the parts together: ${parts} = ${total}`,
    estimateCheck: (a: S, ra: S, b: S, rb: S, sum: S) =>
      `Check: ${a} is about ${ra}, ${b} is about ${rb}. ${ra} + ${rb} = ${sum}. Close! ✓`,

    // Subtracting / missing numbers: count up on a number line, then check with adding
    subStart: (a: S, b: S) => `${a} − ${b}: start at ${b} and jump up to ${a}.`,
    missingStart: (a: S, total: S) => `${a} + □ = ${total}: start at ${a} and jump up to ${total}.`,
    jump: (size: S, to: S) => `Jump ${size} to ${to}.`,
    jumpsTotal: (sum: S, total: S) => `Add up the jumps: ${sum} = ${total}`,
    sameNumbers: (a: S) => `${a} take away ${a} leaves nothing: 0.`,
    checkAdd: (b: S, ans: S, a: S) => `Check: ${b} + ${ans} = ${a} ✓`,

    // Multiplying
    rowsOf: (a: S, b: S) => `${a} × ${b} means ${a} rows of ${b}.`,
    times1: (n: S) => `Times 1 keeps a number the same: ${n} × 1 = ${n}`,
    times10: (n: S, ans: S) => `Times 10: put a 0 on the end! ${n} × 10 = ${ans}`,
    times2: (n: S, ans: S) => `Times 2 means double: ${n} + ${n} = ${ans}`,
    times9Idea: (n: S) => `Smart trick: × 9 is × 10, take away one ${n}.`,
    times9a: (n: S, ten: S) => `${n} × 10 = ${ten}`,
    times9b: (ten: S, n: S, ans: S) => `${ten} − ${n} = ${ans}`,
    times5Idea: () => `Smart trick: × 5 is half of × 10.`,
    times5a: (n: S, ten: S) => `${n} × 10 = ${ten}`,
    times5b: (ten: S, ans: S) => `Half of ${ten} is ${ans}.`,
    times4Idea: () => `Smart trick: × 4 is double, then double again.`,
    double: (n: S, ans: S) => `Double ${n}: ${n} + ${n} = ${ans}`,
    splitRows: (b: S, x: S, y: S) => `Break ${b} into ${x} and ${y}: easier pieces!`,
    product: (x: S, y: S, ans: S) => `${x} × ${y} = ${ans}`,
    addParts: (parts: S, total: S) => `Add the pieces: ${parts} = ${total}`,
    breakFactor: (n: S, parts: S) => `Break ${n} into ${parts}.`,
    breakBoth: (a: S, aParts: S, b: S, bParts: S) =>
      `Break ${a} into ${aParts} and ${b} into ${bParts}.`,

    // Dividing: inverse operations, building up and breaking down
    divStart: (n: S, d: S) => `${n} ÷ ${d}: how many jumps of ${d} take you from 0 to ${n}?`,
    countIn: (d: S, list: S) => `Count in ${d}s: ${list}.`,
    jumpsCount: (q: S, n: S, d: S) => `That's ${q} jumps, so ${n} ÷ ${d} = ${q}`,
    divBreak: (n: S, parts: S) => `Break ${n} into easy parts: ${parts}.`,
    divPart: (x: S, d: S, q: S) => `${x} ÷ ${d} = ${q}`,
    checkTimes: (d: S, q: S, n: S) => `Check: ${d} × ${q} = ${n} ✓`,

    // Counting on
    eachJump: (sign: S, step: S) => `Each jump is ${sign}${step}.`,
    oneMoreJump: (from: S, op: S, step: S, ans: S) =>
      `One more jump: ${from} ${op} ${step} = ${ans}`,

    // Comparing
    lineUp: () => `Line the numbers up in a place value chart.`,
    moreDigits: (big: S) => `${big} has more digits, so it is bigger.`,
    samePlaces: (places: S) => `The ${places} are the same. Look at the next place.`,
    differentPlace: (place: S, x: S, y: S, more: S, big: S) =>
      `${place}: ${x} and ${y}. ${more} is more, so ${big} is bigger.`,
    soBigger: (ans: S) => `So the bigger number is ${ans}.`,
    soSmaller: (ans: S) => `So the smaller number is ${ans}.`,

    // Odd and even
    pairsStart: (n: S) => `Put ${n} dots into pairs.`,
    leftOver: (n: S) => `One dot is left over, so ${n} is odd.`,
    noneLeft: (n: S) => `No dots left over, so ${n} is even.`,
    lastDigit: () => `Big number? Just look at the last digit!`,
    lastDigitIs: (d: S, kind: S, n: S) => `${d} is ${kind}, so ${n} is ${kind}.`,
    odd: "odd",
    even: "even",

    // Place value
    putInChart: (n: S) => `Put ${n} in the place value chart.`,
    digitIn: (digit: S, place: S) => `The ${digit} is in the ${place} column.`,
    worth: (digit: S, pv: S, value: S) => `${digit} × ${pv} = ${value}. That's what it is worth!`,
    worthWords: (digit: S, place: S, value: S) =>
      `The ${digit} in the ${place} column is worth ${value}.`,

    // Rounding off
    between: (n: S, below: S, above: S) => `${n} is between ${below} and ${above}.`,
    halfway: (half: S) => `Halfway is ${half}.`,
    roundUp: (n: S, ans: S) => `${n} is halfway or past it, so round up to ${ans}.`,
    roundDown: (n: S, ans: S) => `${n} is before halfway, so round down to ${ans}.`,
    alreadyRound: (n: S, unit: S) => `${n} is already a multiple of ${unit}. It stays ${n}.`,
    roundTip: (place: S, digit: S) =>
      `Shortcut: look at the ${place} digit (${digit}). 5 or more? Round up. Less? Round down.`,

    // Adding 0
    addZero: () => `Adding 0 means adding nothing at all.`,
    addZeroAns: (sum: S, n: S) => `${sum} = ${n}`,

    // Multiples and factors
    multiplesAre: (d: S) =>
      `Multiples of ${d} are the numbers you land on when you count in ${d}s.`,
    isMultiple: (ans: S, d: S) => `${ans} is a multiple of ${d}!`,
    divideNoneLeft: (n: S, d: S, k: S) => `${n} ÷ ${d} = ${k} with nothing left over.`,
    groupsOf: (n: S, f: S) => `Can ${n} dots go into equal groups of ${f}?`,
    isFactor: (k: S, f: S, n: S) =>
      `Yes! ${k} groups of ${f}, nothing left over. ${f} is a factor of ${n}.`,
    factorTimes: (k: S, f: S, n: S) => `${k} × ${f} = ${n}`,

    // Fractions
    barParts: (d: S, name: S) => `The bar has ${d} equal parts: ${name}.`,
    colourA: (a: S, d: S) => `${a}/${d}: colour ${a} parts.`,
    colourB: (b: S, d: S) => `${b}/${d}: colour ${b} more parts.`,
    fractionSum: (a: S, b: S, sum: S, d: S) => `${a} + ${b} = ${sum} parts. So it's ${sum}/${d}!`,
    sameBottom: (d: S) => `The bottom number stays ${d}: the parts are the same size.`,
  },

  /** Stage 49a: help, then try again, after a wrong answer in practice. */
  help: {
    notQuite: "Not quite. Have another look.",
    youSaid: (a: string) => `You said ${a}.`,
    showAnswer: "Show me the answer",
    alreadyTried: "already tried",
    gotIt: "You got it! Well done for trying again.",
    hereIsHow: "Here's how it works.",
    nowYou: "Now try this one on your own.",
    twinRight: "Well done! You did that one on your own.",
    twinWrong: "This one is tricky. Let's keep practising it.",
    shown: "Here's the answer. Let's keep practising it.",
    rightWithHelp: (n: number) =>
      n === 1 ? "You worked out 1 more with help." : `You worked out ${n} more with help.`,
  },
  /** Stage 49b: the "Never gave up" sticker (persistence, never mistakes). */
  sticker: {
    name: "Never gave up",
    earned: "New sticker!",
    why: {
      kept_going: "You kept going, and you did it!",
      came_back: "You came back to a tricky one. That takes courage.",
      finished_hard_one: "You finished a hard one on your own.",
    },
    count: (n: number) =>
      n === 1 ? "You have 1 Never gave up sticker." : `You have ${n} Never gave up stickers.`,
  },
  tutorUi: {
    showMeHow: "Show me how",
    smartWay: "See the smart way",
    title: "Let's learn!",
    example: "An example",
    yourQuestion: "Your question",
    next: "Next",
    back: "Back",
    again: "Watch again",
    done: "I'm ready!",
    close: "Close",
    showAgain: "Show me again",
    stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  },
  /** Check-up (diagnosis) questions, lessons and screens. */
  dx: dxEn,
  /** Stage 23 maths questions. */
  mq: mathsEn,
};

export type Messages = typeof en;

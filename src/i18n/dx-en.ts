/**
 * English words for the check-up (diagnosis) questions, lessons and screens.
 * dx-af.ts has exactly the same shape (TypeScript checks it).
 *
 * Fractions are passed in already written ("3/4", "2 1/4"). The questions are OUR wording,
 * inspired by the style of the DBE workbooks (nothing copied); a teacher should review them.
 */
type S = string;

export const dxEn = {
  /** Questions. */
  q: {
    whichBigger: "Which is bigger?",
    whichOrder: "Which list goes from smallest to biggest?",
    sameAs: (a: S) => `Which fraction is the same as ${a}?`,
    missingTop: (a: S, d: S) => `Fill in the missing top number:\n${a} = ?/${d}`,
    missingBottom: (a: S, n: S) => `Fill in the missing bottom number:\n${a} = ${n}/?`,
    whoAteMore: (p: S, a: S, q: S, b: S) =>
      `${p} ate ${a} of a pizza. ${q} ate ${b} of a pizza of the same size. Who ate more?`,
    ateSame: "They ate the same amount",
    sameSum: (a: S, op: S, b: S) => `Which sum has the same answer as ${a} ${op} ${b}?`,
    sum: (a: S, op: S, b: S) => `${a} ${op} ${b} = ?`,
    juice: (p: S, a: S, b: S) =>
      `${p} drank ${a} litre of juice in the morning and ${b} litre in the afternoon. How much juice is that altogether?`,
    cake: (a: S, b: S) =>
      `There was ${a} of a cake on the table. The family ate ${b} of the whole cake. How much of the cake is left?`,
    planks: (a: S, b: S) =>
      `One plank is ${a} metres long. Another plank is ${b} metres long. How long are they together, in metres?`,
    rope: (a: S, b: S) =>
      `A rope is ${a} metres long. ${b} metres is cut off. How many metres of rope are left?`,
    howManyParts: (parts: S, a: S) => `How many ${parts} are there in ${a}?`,
    fractionOf: (a: S, n: S) => `What is ${a} of ${n}?`,
    whichWay: (a: S, n: S) => `Which way gives ${a} of ${n}?`,
    spends: (p: S, n: S, a: S) =>
      `${p} has R${n} and spends ${a} of it. How many rand does ${p} spend?`,
    spendsLeft: (p: S, n: S, a: S) =>
      `${p} has R${n} and spends ${a} of it. How many rand are left?`,
    asPercent: (a: S) => `${a} is the same as what percentage?`,
    percentOf: (p: S, n: S) => `What is ${p}% of ${n}?`,
    discount: (n: S, p: S) =>
      `A shirt costs R${n}. The shop takes ${p}% off the price. How many rand is taken off?`,
    discountPay: (n: S, p: S) =>
      `A shirt costs R${n}. The shop takes ${p}% off the price. How many rand do you pay now?`,
    shaded: "What fraction of the bar is coloured in?",
    /** Someone's claim, then "Is that right?" */
    claim: (p: S, said: S) => `${p} says:\n"${said}"\nIs that right?`,
    claimBigger: (a: S, b: S) => `${a} is bigger than ${b}.`,
    claimSame: (a: S, b: S) => `${a} is the same as ${b}.`,
    claimSum: (a: S, op: S, b: S, c: S) => `${a} ${op} ${b} = ${c}`,
    claimPercent: (a: S, p: S) => `${a} is the same as ${p}%.`,
    yes: "Yes, that's right",
    no: "No, that's not right",
  },

  /** Short hints (guided practice only) and worked steps (after answering, in practice). */
  step: {
    morePieces: (big: S) =>
      `${big} is bigger. Cut a whole into more pieces and each piece gets smaller.`,
    morePiecesHint: "Picture two bars the same size. Which one is cut into bigger pieces?",
    sameBottom: (a: S, a2: S, big: S) =>
      `Make the bottom numbers the same: ${a} = ${a2}. Now compare the top numbers: ${big} is bigger.`,
    sameBottomHint: "Change one fraction so both have the same bottom number, then compare.",
    order: (list: S) => `From smallest to biggest: ${list}.`,
    timesBoth: (a: S, k: S, b: S) =>
      `Multiply the top AND the bottom by the same number: ${a} = ${b} (both × ${k}).`,
    timesBothHint: "What did the bottom number get multiplied by? Do the same to the top.",
    sameAmount: (a: S, b: S) =>
      `${a} and ${b} are the same amount: ${b} is ${a} cut into smaller pieces.`,
    addSameBottom: (a: S, op: S, b: S, a2: S, ans: S) =>
      `First make the bottom numbers the same: ${a} = ${a2}. Then ${a2} ${op} ${b} = ${ans}. The bottom number stays the same.`,
    addSameBottomHint:
      "Only add or take away the top numbers, once the bottom numbers are the same.",
    sameBottomAlready: (a: S, op: S, b: S, ans: S) =>
      `The bottom numbers are already the same, so ${a} ${op} ${b} = ${ans}. The bottom number stays the same.`,
    mixedAdd: (ans: S) => `Add the whole numbers, then add the fractions: ${ans}.`,
    mixedAddHint: "Wholes with wholes, fractions with fractions.",
    mixedTake: (a: S, a2: S, ans: S) =>
      `The fraction part is too small to take away from, so swap one whole for parts: ${a} = ${a2}. The answer is ${ans}.`,
    mixedTakeHint: "Can you take the fraction away? If not, break one whole into parts.",
    countParts: (w: S, d: S, wd: S, n: S, total: S) =>
      `Each whole has ${d} parts: ${w} × ${d} = ${wd}. Add the ${n} extra parts: ${total}.`,
    countPartsHint: "How many parts are in ONE whole? Then count all the wholes.",
    ofWhole: (n: S, d: S, each: S, k: S, ans: S) =>
      `${n} ÷ ${d} = ${each} in each part. ${k} parts: ${k} × ${each} = ${ans}.`,
    ofWholeHint:
      "Share into equal parts using the bottom number, then take as many parts as the top number.",
    percent: (a: S, b: S, p: S) => `Percent means "out of 100": ${a} = ${b}, which is ${p}%.`,
    percentHint: "Make the bottom number 100.",
    percentOf: (p: S, n: S, ans: S) => `${p}% of ${n} = ${p}/100 of ${n} = ${ans}.`,
    percentOfHint: "Find 1% or 10% first, then build up.",
    secondStep: (first: S, ans: S) => `First ${first}, then the answer: ${ans}.`,
    shaded: (n: S, d: S) => `${n} of the ${d} equal parts are coloured: ${n}/${d}.`,
    shadedHint: "The bottom number is ALL the parts. The top number is the coloured parts.",
    claimHint: "Picture it, or try it with real things, before you decide.",
    claimRight: "Yes, that is right.",
    claimWrong: (why: S) => `No. ${why}`,
  },

  /** Check-up and next-steps screens. */
  ui: {
    checkupTitle: "Check-up",
    checkupIntro:
      "A check-up shows what you know well and what to practise next. No marks and no stars. Just do your best.",
    notSure: "I'm not sure yet",
    saved: "Thanks! On to the next one.",
    savedNotSure: "That's OK. Saying 'not sure' helps us help you.",
    startCheckup: "Start the check-up",
    continueCheckup: "Carry on with the check-up",
    checkupDoneToday: "Check-up done for today. Come back tomorrow for the next one.",
    checkupFinished: "Check-up finished. Well done!",
    checkupThanks: "Your grown-up can see what to practise next.",
    nextSteps: "My next steps",
    stepLesson: "Learn it",
    stepGuided: "Practise with hints",
    stepIndependent: "Practise on my own",
    stepRetest: "Show what you learnt",
    stepRetestTomorrow: "Show what you learnt (tomorrow)",
    hint: "Hint",
    lessonNext: "Next",
    lessonDone: "I've got it!",
    lessonOf: (i: number, n: number) => `${i} of ${n}`,
    wholeBox: "whole",
    topBox: "top number",
    bottomBox: "bottom number",
    typeAFraction: "Fill in the top and bottom numbers.",
    fractionHelp: "Top number first. Tap ⬇ for the bottom number.",
    nextBox: "Next box",
    addWhole: "+ whole number",
    removeWhole: "Remove",
    backToTopic: "Back",
  },
};

export type DxMessages = typeof dxEn;

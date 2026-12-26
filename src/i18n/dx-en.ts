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
    // ---- Stage 24c: re-check question forms ----
    whichSign: (a: S, b: S) => `Which sign goes in the box?\n${a} □ ${b}`,
    whichBiggest: "Which fraction is the biggest?",
    walkedFurther: (p: S, a: S, q: S, b: S) =>
      `${p} walked ${a} km to school. ${q} walked ${b} km to school. Who walked further?`,
    sameDistance: "They walked the same distance",
    notSameAs: (a: S) => `Which fraction is NOT the same as ${a}?`,
    simplest: (a: S) => `Write ${a} in its simplest form.`,
    cakePieces: (p: S, d: S, n: S, q: S, dk: S) =>
      `${p} cut a cake into ${d} equal pieces and ate ${n} of them. ${q} cut a cake of the same size into ${dk} equal pieces. How many pieces must ${q} eat to eat the same amount?`,
    missingPart: (a: S, t: S) => `What is missing?\n${a} + ? = ${t}`,
    moreOrLessOne: (a: S, b: S) => `Is ${a} + ${b} more than 1, less than 1, or exactly 1?`,
    moreThanOne: "More than 1",
    lessThanOne: "Less than 1",
    exactlyOne: "Exactly 1",
    howMuchFurther: (p: S, a: S, q: S, b: S) =>
      `${p} walked ${a} km. ${q} walked ${b} km. How many km further did ${p} walk than ${q}?`,
    noWhole: (a: S) => `Write ${a} as a fraction with no whole number.`,
    mixedSameAs: (a: S) => `Which mixed number is the same as ${a}?`,
    whichMore: "Which is more?",
    sameSize: "They are the same",
    ofWhatNumber: (a: S, x: S) => `${a} of a number is ${x}. What is the number?`,
    ofDots: (n: S, d: S, a: S) => `There are ${n} dots in ${d} equal rows. What is ${a} of ${n}?`,
    ofLabel: (a: S, n: S) => `${a} of ${n}`,
    percentLabel: (p: S, n: S) => `${p}% of ${n}`,
    fractionForPercent: (p: S) => `Which fraction is the same as ${p}%?`,
    percentWhatNumber: (p: S, x: S) => `${p}% of a number is ${x}. What is the number?`,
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
    addSameBottom: (a: S, a2: S, left: S, op: S, right: S, ans: S) =>
      `First make the bottom numbers the same: ${a} = ${a2}. Then ${left} ${op} ${right} = ${ans}. The bottom number stays the same.`,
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
      `Each whole has ${d} parts: ${w} × ${d} = ${wd}. Add the ${n} extra ${n === "1" ? "part" : "parts"}: ${total}.`,
    countPartsHint: "How many parts are in ONE whole? Then count all the wholes.",
    ofWhole: (n: S, d: S, each: S, k: S, ans: S) =>
      k === "1"
        ? `${n} ÷ ${d} = ${each} in each part. One part is ${ans}.`
        : `${n} ÷ ${d} = ${each} in each part. ${k} parts: ${k} × ${each} = ${ans}.`,
    ofWholeHint:
      "Share into equal parts using the bottom number, then take as many parts as the top number.",
    percent: (a: S, b: S, p: S) => `Percent means "out of 100": ${a} = ${b}, which is ${p}%.`,
    percentHint: "Make the bottom number 100.",
    percentOf: (p: S, n: S, ans: S) => `${p}% of ${n} = ${p}/100 of ${n} = ${ans}.`,
    percentOfHint:
      "Write the per cent as a fraction first (25% = 1/4), then find that fraction of the number.",
    secondStep: (first: S, ans: S) => `First ${first.replace(/\.$/, "")}, then the answer: ${ans}.`,
    shaded: (n: S, d: S) => `${n} of the ${d} equal parts are coloured: ${n}/${d}.`,
    shadedHint: "The bottom number is ALL the parts. The top number is the coloured parts.",
    claimHint: "Picture it, or try it with real things, before you decide.",
    claimRight: "Yes, that is right.",
    claimWrong: (why: S) => `No. ${why}`,
    // ---- Stage 24c ----
    signIs: (a: S, s: S, b: S) => `${a} ${s} ${b}`,
    biggestCommon: (list: S, big: S) =>
      `Make all the bottom numbers the same: ${list}. Now compare the top numbers: ${big} is the biggest.`,
    simplest: (a: S, k: S, b: S) =>
      `Divide the top AND the bottom by ${k}: ${a} = ${b}. Now only 1 divides both the top and the bottom of ${b}, so ${b} is the simplest form.`,
    simplestHint: "Find a number that divides the top and the bottom exactly.",
    cakePieces: (a: S, k: S, b: S) =>
      `The pieces are ${k} times smaller, so eat ${k} times as many: ${a} = ${b}.`,
    missingPart: (t: S, a: S, ans: S) =>
      `Take away to find the missing part: ${t} − ${a} = ${ans}.`,
    missingPartHint: "Missing part = the total take away the part you know.",
    compareToOne: (sum: S, answer: S) => `Work it out: ${sum}. ${answer}.`,
    compareToOneHint: "Is each fraction more or less than a half?",
    toImproper: (a: S, d: S, wd: S, total: S, ans: S) =>
      `Each whole has ${d} parts, so the wholes give ${wd} parts. With the extra parts that is ${total}: ${a} = ${ans}.`,
    toMixed: (a: S, q: S, r: S, ans: S) =>
      `How many wholes fit? ${q}, with ${r} ${r === "1" ? "part" : "parts"} left over. So ${a} = ${ans}.`,
    toMixedHint: "How many times does the bottom number fit into the top number?",
    compareMixed: (a: S, a2: S, verdict: S) => `${a} = ${a2}. ${verdict}`,
    ofWhatNumber: (a: S, x: S, d: S, one: S, n: S) =>
      `${a} is ${x}, so one part is ${one}. All ${d} parts: ${d} × ${one} = ${n}.`,
    ofWhatNumberHint: "First find ONE part. Then how many parts make the whole?",
    ofCompare: (a: S, x: S, b: S, y: S, verdict: S) => `${a} = ${x} and ${b} = ${y}. ${verdict}`,
    percentFraction: (p: S, f100: S, f: S) => `${p}% = ${f100} = ${f}.`,
    percentWhatNumber: (p: S, x: S, n: S) =>
      `${p}% is ${x}. 100% is ${n} (100% is the whole number).`,
  },

  /** Check-up and next-steps screens. */
  /** For the child after a wrong answer that matches a common mix-up (practise with hints). */
  mixUp: {
    WHOLE_NUMBER_THINKING:
      "A bigger bottom number means the whole is cut into MORE pieces, so each piece is SMALLER. 1/8 is less than 1/4.",
    EQUIV_ADDS_SAME_NUMBER:
      "Adding the same number to the top and bottom changes the amount. To keep the same amount, multiply (or divide) both by the same number.",
    EQUIV_CHANGES_ONE_PART:
      "If the pieces are cut smaller, there are more coloured pieces too. Change the top AND the bottom, by the same number.",
    ADDS_TOPS_AND_BOTTOMS:
      "Don't add the bottom numbers: they tell the size of the pieces. Make the pieces the same size, then add only the tops.",
    NO_COMMON_DENOMINATOR:
      "The pieces are different sizes, so they can't be counted together yet. First make the bottom numbers the same.",
    MIXED_DROPS_WHOLE:
      "Don't forget the whole numbers! Work out the wholes and the fractions, then put them together.",
    MIXED_SUBTRACTS_BACKWARDS:
      "You can't swap the fractions round to make it easier. If the top fraction is too small, break one whole into pieces first.",
    MIXED_CONVERSION:
      "Each whole is made of pieces too. For quarters, every whole is 4 quarters: count those, then add the extra pieces.",
    OF_DIVIDES_ONLY:
      "Nearly! Dividing by the bottom number gives ONE part. Now multiply by the top number to get all the parts you need.",
    OF_MULTIPLIES_BY_BOTTOM:
      "A fraction of an amount is smaller than the amount. Divide by the bottom number, don't multiply.",
    OF_SWAPS_NUMBERS:
      "Divide by the bottom number (how many parts), then multiply by the top number (how many parts you take).",
    PERCENT_FROM_DIGITS:
      "Per cent means 'out of 100'. Make the bottom number 100 first: 1/4 = 25/100 = 25%.",
    PERCENT_AS_PLAIN_NUMBER:
      "A percentage is a part of the amount, not an amount of rand. 25% of something is a quarter of it.",
    PART_TO_PART: "The bottom number counts ALL the parts, coloured and not coloured.",
    FRACTION_UPSIDE_DOWN:
      "The top number is the parts you have; the bottom number is all the parts. Swap them round.",
    STOPS_AFTER_FIRST_STEP:
      "Good start! That was the first step. Read the question again: what does it ask for in the end?",
    ANSWERS_A_DIFFERENT_QUESTION:
      "Your sum is right, but for a different question. Read again what the question asks for.",
    WRONG_OPERATION: "Read the story again: does something get more (add) or less (take away)?",
  },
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
    mixUpTitle: "Look again:",
    learnOtherWay: "Learn it another way",
    backToTopic: "Back",
    // Stage 24d: why this round (a short note above the steps), and the end of "show what you learnt".
    whyOnceMore: "Nearly there! Practise on your own once more, then show what you learnt.",
    whyAnotherWay: "Let's learn it a different way this time.",
    whyFellBack: "Let's practise this one again to keep it strong.",
    whyGoBack: (name: string) => `First, a step back. It helps with: ${name}`,
    retestLearnt: "You've learnt it! Well done.",
    retestTitleNotYet: "Good effort!",
    retestNearly: "Nearly there! A little more practice and you'll have it.",
    retestAnotherWay: "Not yet, and that's OK. Next we'll learn it a different way.",
    retestGoBack: "Not yet, and that's OK. First we'll practise something that helps.",
    retestBreak: "Let's rest this one for now and come back to it later.",
  },
};

export type DxMessages = typeof dxEn;

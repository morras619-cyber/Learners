/**
 * DRAFT words for the doing part of "Show me how" (src/practice/how-to/act.ts): what to tap, and
 * what to look at after a wrong tap. AI-written and AI-checked only; no teacher has read them.
 *
 * One short instruction. A wrong tap gets one sentence that says what to look at, never a score.
 */
import type { TapAsk } from "@/practice/how-to/act";
import type { Why } from "@/practice/how-to/wrong-ideas";
import { inThe } from "./how-to-2-af";
import { toLanguage } from "./languages";

type S = string;
type Reply = (n: S, m: S) => S;

const en = {
  /** The three parts of a lesson. */
  watch: "I show you",
  together: "We do it together",
  you: "Now you",
  showMe: "Show me",
  /** Read out for a child who listens to the page: something can be tapped. */
  tapHere: "Tap here",
  choose: "Choose an answer",

  tap: {
    drawn: (text) => text,
    jump: () => "Tap to make the jump.",
    deal: () => "Tap the pile. Give everyone 1 more.",
    group: (n) => `Tap to make a group of ${n}.`,
    row: (n) => `Tap to put down a row of ${n}.`,
    plate: (n) => `Tap the empty box. Put in ${n}.`,
    sayPlate: (n) => `Tap the next box. Count in ${n}s.`,
    turn: () => "Tap the dots to turn them.",
    split: () => "Tap the dots to split them.",
    colour: (n) => (n === "1" ? "Tap the bar. Colour 1 part." : `Tap the bar. Colour ${n} parts.`),
    takeColour: (n) =>
      n === "1" ? "Tap the bar. Take 1 part away." : `Tap the bar. Take ${n} parts away.`,
    cut: () => "Tap the bar to cut the pieces smaller.",
    together: () => "Tap to put the pieces together.",
    openTen: () => "Tap one bundle of ten to open it.",
    openHundred: () => "Tap one hundred to open it.",
    openTenBlock: () => "Tap a ten to open it.",
    openHundredBlock: () => "Tap a hundred to open it.",
    tieOnes: () => "Tap the loose sticks to tie 10 together.",
    makeTen: () => "Tap the loose ones. Make one ten.",
    makeHundred: () => "Tap the tens. Make one hundred.",
    addSticks: (n) => (n === "1" ? "Tap to put in 1 more." : `Tap to put in ${n} more.`),
    takeSticks: (n) => `Tap the loose sticks. Take ${n} away.`,
    addTens: (n) => (n === "1" ? "Tap to put in 1 ten." : `Tap to put in ${n} tens.`),
    takeTens: (n) =>
      n === "1" ? "Tap a ten. Take 1 ten away." : `Tap a ten. Take ${n} tens away.`,
    left: () => "Start at the left. Tap that column.",
    right: () => "Go one place to the right. Tap it.",
    findDigit: (n) => `Find the ${n}. Tap it.`,
    gap: () => "Tap the gap.",
    land: () => "Tap where you land.",
    fives: () => "Count in 5s. Tap the next number.",
    line: () => "Count the lines. Tap the next one.",
    side: () => "Look at the numbers on the side. Tap the next one.",
  } satisfies Record<TapAsk, (n: S) => S>,

  pick: {
    box: "What goes in the box?",
    digit: "Tap the digit.",
    differ: "Start at the left. Tap the first place where the digits are different.",
    find: "Keep counting. Tap your next number.",
    /** After "Find Pears at the bottom." */
    bar: "Tap its bar.",
    near: (n: S) => `Which one is ${n} closer to? Tap it.`,
  },
  /** Added to the step's own question when the answer is in the picture. */
  tapIt: "Tap it.",

  why: {
    lostTen: () => "Look at the ones. They make a new ten. Count that ten too.",
    zeros: (n, m) => `Look at the zeros. ${n} is not the same as ${m}.`,
    start: (n) => `Do not count ${n}. The first jump is the next number.`,
    add: () => "Look at the sign. + means put together, so there is more.",
    take: () => "Look at the sign. − means take away, so there is less.",
    groups: (n, m) => `Look at the sign. ${n} × ${m} means ${n} groups of ${m}.`,
    swapped: () => "Take the second number away from the first. Do not swap the digits.",
    partOut: () => "One part is not in your answer yet. Look at every part.",
    oneGroup: (n, m) => `Count the groups again. There must be ${n} groups of ${m}.`,
    tooMany: (n, m) => `Check it: ${n} = ${m}. That is too many.`,
    tooFew: (n, m) => `Check it: ${n} = ${m}. That is not enough yet.`,
    order: () => "Look at the signs. Do × and ÷ before + and −.",
    bottoms: () => "The pieces did not get smaller. So the bottom number stays the same.",
    skipped: (n) => `Say it slowly: ${n}, and then? Do not skip one.`,
    same: (n) => `Both have ${n} here. The same. Go one place to the right.`,
    later: () => "Start at the left. An earlier place is already different.",
    countUp: (n, m) => `Count up from 0. You say ${n} before ${m}. So ${n} is smaller.`,
    half: (n, m) => `Halfway is ${m}. On which side of halfway is ${n}?`,
    notNext: () => "Go one number at a time. Read the question at the top again.",
    otherBar: (n) => `That is the bar of ${n}. Look at the names under the bars.`,
  } satisfies Record<Why, Reply>,

  picture: {
    sharing: (kids: S, each: S, left: S) =>
      `Children: ${kids}. Each has ${each}. Still in the pile: ${left}.`,
    blocks: (h: S, t: S, o: S) => `Blocks. Hundreds: ${h}. Tens: ${t}. Ones: ${o}.`,
    dots: (n: S) => `Loose dots: ${n}.`,
    plates: (all: S, full: S, size: S) =>
      `Boxes: ${all}. Full: ${full}. Dots in a full box: ${size}.`,
    said: (run: S) => `Counted: ${run}.`,
  },
};

export type DoItMessages = typeof en;

const af: DoItMessages = {
  watch: "Ek wys jou",
  together: "Ons doen dit saam",
  you: "Nou jy",
  showMe: "Wys my",
  tapHere: "Tik hier",
  choose: "Kies 'n antwoord",

  tap: {
    drawn: (text) => text,
    jump: () => "Tik om die sprong te maak.",
    deal: () => "Tik op die hopie. Gee vir elkeen nog 1.",
    group: (n) => `Tik om 'n groep van ${n} te maak.`,
    row: (n) => `Tik om 'n ry van ${n} neer te sit.`,
    plate: (n) => `Tik op die leë boks. Sit ${n} in.`,
    sayPlate: (n) => `Tik op die volgende boks. Tel in ${inThe(n)}.`,
    turn: () => "Tik op die kolletjies om hulle te draai.",
    split: () => "Tik op die kolletjies om hulle te verdeel.",
    colour: (n) =>
      n === "1" ? "Tik op die staaf. Kleur 1 deel in." : `Tik op die staaf. Kleur ${n} dele in.`,
    takeColour: (n) =>
      n === "1" ? "Tik op die staaf. Neem 1 deel weg." : `Tik op die staaf. Neem ${n} dele weg.`,
    cut: () => "Tik op die staaf. Sny die stukke kleiner.",
    together: () => "Tik om die stukke bymekaar te sit.",
    openTen: () => "Tik op een bondel van tien. Maak dit los.",
    openHundred: () => "Tik op een honderd. Maak dit los.",
    openTenBlock: () => "Tik op 'n tien om dit los te maak.",
    openHundredBlock: () => "Tik op 'n honderd om dit los te maak.",
    tieOnes: () => "Tik op die los stokkies. Bind 10 saam.",
    makeTen: () => "Tik op die los ene. Maak een tien.",
    makeHundred: () => "Tik op die tiene. Maak een honderd.",
    addSticks: (n) => `Tik om nog ${n} by te sit.`,
    takeSticks: (n) => `Tik op die los stokkies. Vat ${n} weg.`,
    addTens: (n) => (n === "1" ? "Tik om 1 tien by te sit." : `Tik om ${n} tiene by te sit.`),
    takeTens: (n) =>
      n === "1" ? "Tik op 'n tien. Vat 1 tien weg." : `Tik op 'n tien. Vat ${n} tiene weg.`,
    left: () => "Begin links. Tik op daardie kolom.",
    right: () => "Gaan een plek na regs. Tik daarop.",
    findDigit: (n) => `Soek die ${n}. Tik daarop.`,
    gap: () => "Tik op die gaping.",
    land: () => "Tik waar jy land.",
    fives: () => "Tel in 5'e. Tik op die volgende getal.",
    line: () => "Tel die lyne. Tik op die volgende een.",
    side: () => "Kyk na die getalle aan die kant. Tik op die volgende een.",
  },

  pick: {
    box: "Wat kom in die blokkie?",
    digit: "Tik op die syfer.",
    differ: "Begin links. Tik op die eerste plek waar die syfers verskil.",
    find: "Tel verder. Tik op jou volgende getal.",
    bar: "Tik op sy staaf.",
    near: (n) => `Naaste aan watter een is ${n}? Tik daarop.`,
  },
  tapIt: "Tik daarop.",

  why: {
    lostTen: () => "Kyk na die ene. Hulle maak 'n nuwe tien. Tel daardie tien ook.",
    zeros: (n, m) => `Kyk na die nulle. ${n} is nie dieselfde as ${m} nie.`,
    start: (n) => `Moenie ${n} tel nie. Die eerste sprong is die volgende getal.`,
    add: () => "Kyk na die teken. + beteken sit bymekaar. Dus is daar meer.",
    take: () => "Kyk na die teken. − beteken neem weg. Dus is daar minder.",
    groups: (n, m) => `Kyk na die teken. ${n} × ${m} beteken ${n} groepe van ${m}.`,
    swapped: () => "Neem die tweede getal weg van die eerste. Moenie die syfers omruil nie.",
    partOut: () => "Een deel is nog nie in jou antwoord nie. Kyk na elke deel.",
    oneGroup: (n, m) => `Tel weer die groepe. Daar moet ${n} groepe van ${m} wees.`,
    tooMany: (n, m) => `Kontroleer: ${n} = ${m}. Dit is te veel.`,
    tooFew: (n, m) => `Kontroleer: ${n} = ${m}. Dit is nog nie genoeg nie.`,
    order: () => "Kyk na die tekens. Doen × en ÷ voor + en −.",
    bottoms: () => "Die stukke het nie kleiner geword nie. Die onderste getal bly dus dieselfde.",
    skipped: (n) => `Sê dit stadig: ${n}, en dan? Moenie een oorslaan nie.`,
    same: (n) => `Albei het ${n} hier. Dieselfde. Gaan een plek na regs.`,
    later: () => "Begin links. 'n Vorige plek verskil al klaar.",
    countUp: (n, m) => `Tel van 0 af. Jy sê ${n} voor ${m}. Dus is ${n} kleiner.`,
    half: (n, m) => `Halfpad is ${m}. Aan watter kant van halfpad is ${n}?`,
    notNext: () => "Gaan een getal op 'n slag. Lees weer die vraag bo.",
    otherBar: (n) => `Dit is die staaf van ${n}. Kyk na die name onder die stawe.`,
  },

  picture: {
    sharing: (kids, each, left) =>
      `Kinders: ${kids}. Elkeen het ${each}. Nog in die hopie: ${left}.`,
    blocks: (h, t, o) => `Blokkies. Honderde: ${h}. Tiene: ${t}. Ene: ${o}.`,
    dots: (n) => `Los kolletjies: ${n}.`,
    plates: (all, full, size) => `Bokse: ${all}. Vol: ${full}. Kolletjies in 'n vol boks: ${size}.`,
    said: (run) => `Getel: ${run}.`,
  },
};

export const doItMessagesFor = (language: unknown): DoItMessages =>
  toLanguage(language) === "af" ? af : en;
export const doItWords = { en, af };

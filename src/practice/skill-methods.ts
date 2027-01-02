/**
 * The way a maths lesson works, told by the line it ends with ("Now you. Jump on in tens only."). That
 * line says what the child must do next, so two lessons with another one may teach something else
 * (issue #6, open question 621). Here every kind whose lessons end in more than one way is written
 * down, in both languages, with its numbers taken out, and count-on, which goes both ways. `id` is a
 * part of the skill's name that is kept in a child's round: never change one or use it for another
 * way. `special`: a short cut that fits only some numbers (10 × 27, a cube): never a skill.
 *
 * A line that is not here is not known, and then no check follows. skill-methods.test.ts makes
 * thousands of lessons and fails on a new or a changed line: read it, and only then write it down.
 */
import type { Step } from "./tutor";

export type Method = { id: string; en: string; af: string; special?: true };

const NAMES = /\b(Kagiso|Pieter|Lerato|Johan|Thandi|Zanele|Sipho|Ayesha)\b/g;
/** A line without its numbers, names, pictures and quoted words. */
export const withoutNumbers = (text: string) =>
  text
    .replace(/\u00a0/g, " ")
    .replace(/["“][^"”]*["”]/g, "Q")
    .replace(/\p{Extended_Pictographic}️?/gu, "E")
    .replace(NAMES, "P")
    .replace(/\d+(?: \d{3})*(?:,\d+)?/g, "N")
    .replace(/N(, N)+/g, "N")
    .replace(/(E )+E/g, "E");

export const METHODS: Record<string, Method[]> = {
  "count-on": [
    {
      id: "jump once more",
      en: "Now you. Look at your last number. Jump once more.",
      af: "Nou jy. Kyk na jou laaste getal. Spring weer.",
    },
  ],
  "number-neighbours": [
    {
      id: "jumps",
      en: "Now you. Count the jumps, not the start.",
      af: "Nou jy. Tel die spronge, nie die begin nie.",
    },
    {
      id: "tens and ones",
      en: "Now you. How many tens? How many ones?",
      af: "Nou jy. Hoeveel tiene? Hoeveel ene?",
    },
    {
      id: "just after",
      en: "Now you. Count to your number. What comes next?",
      af: "Nou jy. Tel tot by jou getal. Wat kom volgende?",
    },
    {
      id: "just before",
      en: "Now you. Count to your number. What came before it?",
      af: "Nou jy. Tel tot by jou getal. Wat was daarvoor?",
    },
    {
      id: "between",
      en: "Now you. Start on your first number. What comes next?",
      af: "Nou jy. Begin by jou eerste getal. Wat kom volgende?",
    },
    {
      id: "tens and ones",
      en: "Now you. Show your number with sticks or fingers.",
      af: "Nou jy. Wys jou getal met stokkies of vingers.",
    },
    {
      id: "tens and ones",
      en: "Now you. Break up your number. Which part changes?",
      af: "Nou jy. Breek jou getal op. Watter deel verander?",
    },
  ],
  "number-names": [
    {
      id: "tens first",
      en: "Now your word. Write the tens first.",
      af: "Nou jou woord. Skryf die tiene eerste.",
    },
    {
      id: "count",
      en: "Now your word. Count until you say it.",
      af: "Nou jou woord. Tel totdat jy dit sê.",
    },
    {
      id: "count",
      en: "Now your number. Count that many fingers.",
      af: "Nou jou getal. Tel soveel vingers.",
    },
    {
      id: "hundreds first",
      en: "Now your word. What comes before the word hundred?",
      af: "Nou jou woord. Wat staan voor honderd?",
    },
    {
      id: "teens",
      en: "Now your word. Does it end in teen?",
      af: "Nou jou woord. Eindig dit op tien?",
    },
    {
      id: "tens first",
      en: "Now your number. Say the tens first, then ones.",
      af: "Nou jou getal. Sê die ene eerste, dan die tiene.",
    },
    {
      id: "hundreds first",
      en: "Now your number. Say the hundreds first.",
      af: "Nou jou getal. Sê die honderde eerste.",
    },
    {
      id: "on from ten",
      en: "Now you. Count on from ten with your fingers.",
      af: "Nou jy. Tel van tien af met jou vingers.",
    },
    {
      id: "teens",
      en: "Now your number. First the ones, then teen.",
      af: "Nou jou getal. Dink aan die ene en tien.",
    },
  ],
  "add-subtract-within": [
    {
      id: "jumps",
      en: "Now you. Count the jumps, not the start.",
      af: "Nou jy. Tel die spronge, nie die begin nie.",
    },
    {
      id: "break up",
      en: "Now you. Break up the second number. Biggest part first.",
      af: "Nou jy. Breek die tweede getal op. Grootste deel eerste.",
    },
    {
      id: "bigger first, jump",
      en: "Now you. Start on the bigger number. Then jump.",
      af: "Nou jy. Begin by die groter getal. Spring dan.",
    },
    {
      id: "jump up",
      en: "Now you. Start on the smaller number. Jump up.",
      af: "Nou jy. Begin by die kleiner getal. Spring verder.",
    },
    {
      id: "bigger first, break up",
      en: "Start on the bigger one. Break up the other.",
      af: "Begin by die groter een. Breek die ander een op.",
    },
    {
      id: "round number",
      en: "Now you. Jump to a round number first.",
      af: "Nou jy. Spring eers tot by 'n ronde getal.",
    },
    {
      id: "open ten",
      en: "Now you. Start with the units. Not enough? Open N from the next place. Is that a N? Go one place further.",
      af: "Nou jy. Begin by die eenhede. Te min? Maak N van die volgende plek los. Is dit 'n N? Gaan een plek verder.",
    },
    {
      id: "swap ten",
      en: "Now you. Start with the units. Ten or more in one place? Swap N for N in the next place.",
      af: "Nou jy. Begin by die eenhede. Tien of meer in een plek? Ruil N vir N in die volgende plek.",
    },
    {
      id: "under each other",
      en: "Now you. Write units under units. Work from the units to the left, one place at a time.",
      af: "Nou jy. Skryf eenhede onder eenhede. Werk van die eenhede af na links, een plek op 'n slag.",
    },
    {
      id: "tens",
      en: "Now you. Jump on in tens only.",
      af: "Nou jy. Spring net in tiene vorentoe.",
    },
    {
      id: "tens",
      en: "Now you. Jump back in tens only.",
      af: "Nou jy. Spring net in tiene terug.",
    },
    {
      id: "hundreds",
      en: "Now you. Jump on in hundreds only.",
      af: "Nou jy. Spring net in honderde vorentoe.",
    },
    {
      id: "hundreds",
      en: "Now you. Jump back in hundreds only.",
      af: "Nou jy. Spring net in honderde terug.",
    },
  ],
  add: [
    {
      id: "swap ten",
      en: "Now you. Start with the units. Ten or more in one place? Swap N for N in the next place.",
      af: "Nou jy. Begin by die eenhede. Tien of meer in een plek? Ruil N vir N in die volgende plek.",
    },
    {
      id: "bigger first, break up",
      en: "Start on the bigger one. Break up the other.",
      af: "Begin by die groter een. Breek die ander een op.",
    },
    {
      id: "break up",
      en: "Now you. Break up the second number. Biggest part first.",
      af: "Nou jy. Breek die tweede getal op. Grootste deel eerste.",
    },
    {
      id: "under each other",
      en: "Now you. Write units under units. Work from the units to the left, one place at a time.",
      af: "Nou jy. Skryf eenhede onder eenhede. Werk van die eenhede af na links, een plek op 'n slag.",
    },
    {
      id: "tens",
      en: "Now you. Jump on in tens only.",
      af: "Nou jy. Spring net in tiene vorentoe.",
    },
  ],
  subtract: [
    {
      id: "open ten",
      en: "Now you. Start with the units. Not enough? Open N from the next place. Is that a N? Go one place further.",
      af: "Nou jy. Begin by die eenhede. Te min? Maak N van die volgende plek los. Is dit 'n N? Gaan een plek verder.",
    },
    {
      id: "break up",
      en: "Now you. Break up the second number. Biggest part first.",
      af: "Nou jy. Breek die tweede getal op. Grootste deel eerste.",
    },
    {
      id: "under each other",
      en: "Now you. Write units under units. Work from the units to the left, one place at a time.",
      af: "Nou jy. Skryf eenhede onder eenhede. Werk van die eenhede af na links, een plek op 'n slag.",
    },
    {
      id: "jump up",
      en: "Now you. Start on the smaller number. Jump up.",
      af: "Nou jy. Begin by die kleiner getal. Spring verder.",
    },
    {
      id: "tens",
      en: "Now you. Jump back in tens only.",
      af: "Nou jy. Spring net in tiene terug.",
    },
  ],
  divide: [
    {
      id: "tens of groups",
      en: "How many tens of groups fit into your number? Take them off. How many more groups fit then?",
      af: "Hoeveel tiene groepe pas in jou getal? Haal hulle af. Hoeveel groepe pas dan nog?",
    },
    {
      id: "try a few",
      en: "How many groups fit into your number? Try a few. Do not go over.",
      af: "Hoeveel groepe pas in jou getal? Probeer 'n paar. Moenie verbygaan nie.",
    },
    {
      id: "tables",
      en: "Now you. How many groups of the second number fit?",
      af: "Nou jy. Hoeveel groepe van die tweede getal pas?",
    },
    {
      id: "digits move",
      special: true,
      en: "Your digits move right: one place for every N after the N.",
      af: "Jou syfers skuif na regs: een plek vir elke N ná die N.",
    },
  ],
  "order-numbers": [
    {
      id: "one by one",
      en: "Now you. Find the smallest. Then the next smallest.",
      af: "Nou jy. Soek die kleinste. Soek dan die volgende kleinste.",
    },
    {
      id: "one by one",
      en: "Now you. Find the biggest. Then the next biggest.",
      af: "Nou jy. Soek die grootste. Soek dan die volgende grootste.",
    },
    {
      id: "one by one",
      en: "Now you. Count up. The last one is the biggest.",
      af: "Nou jy. Tel aan. Die laaste een is die grootste.",
    },
  ],
  "compare-symbol": [
    {
      id: "count",
      en: "Now your numbers. Make two rows. Which row is longer?",
      af: "Nou jou getalle. Maak twee rye. Watter ry is langer?",
    },
    {
      id: "count",
      en: "Now your numbers. Which one do you say last?",
      af: "Nou jou getalle. Watter een sê jy laaste?",
    },
    {
      id: "tens and ones",
      en: "Now your numbers. First compare the tens, then the ones.",
      af: "Nou jou getalle. Vergelyk eers die tiene, dan die ene.",
    },
    {
      id: "digits",
      en: "Your numbers: which has more digits? The same? Start left.",
      af: "Watter getal het meer syfers? Ewe veel? Begin links.",
    },
  ],
  "expand-number": [
    {
      id: "parts",
      en: "Now your number. What is missing? Tens end in N.",
      af: "Nou jou getal. Wat ontbreek? 'n Tien eindig op N.",
    },
    {
      id: "parts",
      en: "Now your number. What is missing? Tens end in N.",
      af: "Nou jou getal. Watter deel ontbreek? Tiene eindig op N.",
    },
    {
      id: "parts",
      en: "Which digit has no part? What is it worth?",
      af: "Watter syfer se deel ontbreek? Hoeveel is dit werd?",
    },
  ],
  "round-off": [
    {
      id: "nearer end",
      en: "Now you. Between which two numbers is yours? Which one is nearer? Exactly halfway? Round up.",
      af: "Nou jy. Tussen watter twee getalle lê joune? Watter een is nader? Presies in die middel? Rond op.",
    },
    {
      id: "already there",
      special: true,
      en: "Now you. Count in the same steps. Do you land on your number, or go past it?",
      af: "Nou jy. Tel in dieselfde treë. Land jy op jou getal, of gaan jy daar verby?",
    },
  ],
  "missing-addend": [
    {
      id: "part and whole",
      en: "Now you. Draw the whole. Colour the part you know.",
      af: "Nou jy. Teken die geheel. Kleur in wat jy ken.",
    },
    {
      id: "part and whole",
      en: "Now you. How far from the part to the whole?",
      af: "Nou jy. Hoe ver van die deel tot die geheel?",
    },
  ],
  "missing-number": [
    {
      id: "part and whole",
      en: "Now you. Draw the whole. Colour the part you know.",
      af: "Nou jy. Teken die geheel. Kleur in wat jy ken.",
    },
    {
      id: "part and whole",
      en: "Now you. How far from the part to the whole?",
      af: "Nou jy. Hoe ver van die deel tot die geheel?",
    },
  ],
  multiply: [
    {
      id: "break up",
      en: "Break up your numbers into easy parts. How many blocks do you get? Fill them all. Then add.",
      af: "Breek jou getalle in maklike dele op. Hoeveel blokke kry jy? Vul almal in. Tel dan op.",
    },
    {
      id: "tables",
      en: "Now you. How many groups? How many in each?",
      af: "Nou jy. Hoeveel groepe? Hoeveel in elkeen?",
    },
    {
      id: "whole tens",
      special: true,
      en: "How many tens are in your number? Use the times table on them. Then say it as tens.",
      af: "Hoeveel tiene is in jou getal? Gebruik die maaltafel daarmee. Sê dit dan weer as tiene.",
    },
    {
      id: "whole tens twice",
      special: true,
      en: "Now you. Use your times table first. How many times must it go × N after that?",
      af: "Nou jy. Gebruik eers jou tafel. Hoeveel keer moet dit daarna nog × N?",
    },
    {
      id: "digits move",
      special: true,
      en: "Your digits move left: one place for every N after the N.",
      af: "Jou syfers skuif na links: een plek vir elke N ná die N.",
    },
  ],
  "equivalent-fraction": [
    {
      id: "cut smaller",
      en: "Cut your parts smaller. Then count the coloured ones.",
      af: "Sny jou dele kleiner. Tel dan die ingekleurdes.",
    },
    {
      id: "grow as many times",
      en: "How many times did your bottom number grow? The top number must grow just as many times.",
      af: "Hoeveel keer het jou onderste getal gegroei? Die boonste getal moet net soveel keer groei.",
    },
    {
      id: "grow as many times",
      en: "How many times did your top number grow? The bottom number must grow just as many times.",
      af: "Hoeveel keer het jou boonste getal gegroei? Die onderste getal moet net soveel keer groei.",
    },
  ],
  "area-count": [
    {
      id: "rows",
      en: "How many squares are in one of your rows? How many rows are there? Multiply.",
      af: "Hoeveel blokkies is daar in een van jou rye? Hoeveel rye is daar? Vermenigvuldig.",
    },
    {
      id: "rows",
      en: "Are all your rows the same length? Then multiply. If one is longer, add it on its own.",
      af: "Is al jou rye ewe lank? Vermenigvuldig dan. As een langer is, tel dit apart by.",
    },
  ],
  "surface-area": [
    {
      id: "pairs of faces",
      en: "Now you. How big is the front? One side? The top? Each of them is there twice.",
      af: "Nou jy. Hoe groot is die voorkant? Een sykant? Die bokant? Elkeen is twee keer daar.",
    },
    {
      id: "cube",
      special: true,
      en: "Now you. All your faces are equal. How big is one face, and how many are there?",
      af: "Nou jy. Al jou vlakke is gelyk. Hoe groot is een vlak, en hoeveel is daar?",
    },
  ],
  "time-interval": [
    {
      id: "past the hour",
      en: "Now your lesson. How many minutes to the next full hour?",
      af: "Nou jou les. Hoeveel minute is dit tot by die volgende volle uur?",
    },
    {
      id: "past the hour",
      en: "Now your lesson. How many full hours first? What is left after that?",
      af: "Nou jou les. Hoeveel vol ure is daar eers? Wat bly daarna oor?",
    },
    {
      id: "same hour",
      special: true,
      en: "Now your lesson. Is the hour the same? Then look only at the minutes.",
      af: "Nou jou les. Is die uur dieselfde? Kyk dan net na die minute.",
    },
  ],
  "count-objects": [
    {
      id: "every one",
      en: "Touch each one once. What number comes last?",
      af: "Raak elkeen een keer aan. Watter getal kom laaste?",
    },
    {
      id: "every one",
      en: "Two full rows make N. Then count on.",
      af: "Twee vol rye maak N. Tel dan verder.",
    },
  ],
  "read-clock": [
    {
      id: "two hands",
      en: "Now you. Where is the long hand? The short one?",
      af: "Nou jy. Waar is die lang wyser? Die kort een?",
    },
    {
      id: "two hands",
      en: "Now you. Which hour did the short hand pass?",
      af: "Nou jy. Verby watter uur is die kort wyser?",
    },
  ],
};

/** Its part of a skill's name: none where the kind has only this way. */
export const methodName = (kind: string, method: Method) =>
  METHODS[kind].every((m) => m.special || m.id === method.id) ? "" : method.id;

/** The way this lesson works. Undefined: its kind always ends the same. Null: a line nobody read. */
export function methodOf(kind: string, lesson: { steps: readonly Pick<Step, "say">[] }) {
  const known = Object.hasOwn(METHODS, kind) ? METHODS[kind] : undefined;
  if (!known) return undefined;
  const end = withoutNumbers(lesson.steps.at(-1)?.say ?? "");
  return known.find((m) => m.en === end || m.af === end) ?? null;
}
